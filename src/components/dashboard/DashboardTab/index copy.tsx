import { Flex, Space, Table, Button, Modal, Form, List, Tabs, InputNumber, Spin, Checkbox, Avatar, Card, message } from "antd";
import type { TabsProps } from 'antd';
import styles from "./styles.module.css";
import { Row, Col, Typography } from 'antd';
import React, { useEffect, useState, useRef, useMemo, useContext } from 'react';
import axios from 'axios';
import { useSearchParams } from "react-router-dom";
import { GlobalContext } from "../../../lib/context";
// Add Intro.js imports
import introJs from 'intro.js';
import 'intro.js/introjs.css';

// Add custom styles for intro.js (you can put this in your CSS file)
const introStyles = `
  .introjs-tooltip {
    border-radius: 8px;
    box-shadow: 0 4px 15px rgba(0, 0, 0, 0.2);
    background: #ffffff;
    border: 1px solid #e8e8e8;
  }
  
  .introjs-tooltiptext {
    font-size: 14px;
    line-height: 1.5;
    color: #333;
  }
  
  .introjs-button {
    background: #1890ff;
    color: white;
    border: none;
    padding: 8px 16px;
    border-radius: 4px;
    font-size: 12px;
    margin: 0 4px;
    cursor: pointer;
    transition: background 0.3s;
  }
  
  .introjs-button:hover {
    background: #40a9ff;
  }
  
  .introjs-skipbutton {
    background: #f0f0f0;
    color: #666;
    font-size: 10px;
  }
  
  .introjs-skipbutton:hover {
    background: #d9d9d9;
  }
  
  .introjs-prevbutton {
    background: #f0f0f0;
    color: #666;
  }
  
  .introjs-prevbutton:hover {
    background: #d9d9d9;
  }
`;

// const token = localStorage.getItem('cxspsa') || '';
const useAuth = () => {
  const [token, setToken] = useState<string | null>(null);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    const getToken = async () => {
      try {
        const storedToken = localStorage.getItem('cxspsa');
        if (storedToken) {
          setToken(storedToken);
        }
      } catch (error) {
        console.error('Error getting auth token:', error);
      } finally {
        setIsLoading(false);
      }
    };

    getToken();
  }, []);

  return { token, isLoading };
};

interface LicenseData {
  total_licenses: number;
  plan_name: string;
  plan_code: string;
  licenses_available: number;
  licenses_used: number;
  subscription_id: string;
  licenses_to_remove: number;
}

interface LicenseResponse {
  total_licenses: number;
  licenses_available: number;
  licenses_used: number;
  plan_data: {
    years: LicenseData;
    months: LicenseData;
  };
}

interface Subscription {
  plan_name: string;
  interval_unit: string;
  next_billing_at: string;
  amount: number;
  plan_code: string;
}

interface LicenseMap {
  [key: string]: LicenseData;
}

interface ZohoPlan {
  key: string;
  name: string;
  plan_code: string;
  image: string;
  price: number;
  interval_unit: string;
  licenseQty: number;
  total: number;
  licenses_available: number;
  licenses_used: number;
  total_licenses: number;
}

interface PlansResponse {
  plans: ZohoPlan[];
}

interface OrganizedPlan extends ZohoPlan {
  subscriptionId?: string;
}

const DashboardTab: React.FC = () => {
  // Add intro.js style injection
  useEffect(() => {
    const styleElement = document.createElement('style');
    styleElement.innerHTML = introStyles;
    document.head.appendChild(styleElement);
    
    return () => {
      document.head.removeChild(styleElement);
    };
  }, []);

  // Use the auth hook
  const { token, isLoading: authLoading } = useAuth();
  const hasFetchedData = useRef(false);
  const [licenses, setLicenses] = useState<LicenseData[]>([]);
  const [subscriptions, setSubscriptions] = useState<LicenseData[]>([]);
  const [totalLicenses, setTotalLicenses] = useState(0);
  const [licensesAvailable, setLicensesAvailable] = useState(0);
  const [licensesUsed, setLicensesUsed] = useState(0);
  const [plans, setPlans] = useState<ZohoPlan[]>([]);
  const [cardType, setCardType] = useState<string>('');
  const [paylicenses, setPayLicenses] = useState<LicenseMap>({});
  const [planCode, setPlanCode] = useState<string>('');
  const [planQnt, setPlanQnt] = useState<any>();
  const [subscriptionId, setSubscriptionId] = useState<string>('');
  const [planBillingData, setplanBillingData] = useState<any>(null);
  const [nextPaymentDetails, setNextPaymentDetails] = useState([]);
  const [loading, setLoading] = useState(true);
  const [isModalVisible, setIsModalVisible] = useState(false);
  const [removeModalVisible, setIsRemoveModalVisible] = useState(false);
  const [form] = Form.useForm();
  const [monthlyPlans, setMonthlyPlans] = useState<OrganizedPlan[]>([]);
  const [yearlyPlans, setYearlyPlans] = useState<OrganizedPlan[]>([]);
  const [monthlyLicensePlans, setMonthlyLicensePlans] = useState<LicenseData[]>([]);
  const [yearlyLicensePlans, setYearlyLicensePlans] = useState<LicenseData[]>([]);
  const [licensedPlan, setLicensedPlan] = useState<LicenseData[]>([]);
  const baseURL = `${process.env.REACT_APP_BACKEND_URL || ""}api/`;
  const { profile, setProfile } = useContext(GlobalContext);
  const [activeBillingTab, setActiveBillingTab] = useState<string>("1");
  const [selectedSubscriptionId, setSelectedSubscriptionId] = useState<string>('');
  const [availableTabs, setAvailableTabs] = useState<{ monthly: boolean; yearly: boolean }>({
    monthly: false,
    yearly: false
  });
  const [searchParams] = useSearchParams();
  const hostedId = searchParams.get("hostedpage_id");
  const [billingDetailsLoading, setBillingDetailsLoading] = useState(false);

  // Function to start the dashboard tour
  // const startDashboardTour = () => {
  //   introJs().setOptions({
  //     nextLabel: 'Next →',
  //     prevLabel: '← Back',
  //     skipLabel: 'Skip Tour',
  //     doneLabel: 'Finish Tour',
  //     showProgress: true,
  //     showBullets: false,
  //     exitOnOverlayClick: false,
  //     exitOnEsc: true,
  //     // tooltipPosition: 'auto',
  //     positionPrecedence: ['left', 'right', 'bottom', 'top'],
  //     disableInteraction: true,
  //     scrollToElement: true,
  //     scrollPadding: 30,
  //   }).onBeforeChange (function(targetElement) {
  //     // Scroll the target element into view
  //     if (targetElement) {
  //       targetElement.scrollIntoView({ 
  //         behavior: 'smooth', 
  //         block: 'center' 
  //       });
  //     }
  //   }).onComplete(function() {
  //     message.success('Dashboard tour completed! You can restart the tour anytime by clicking the "Take Tour" button.');
  //   }).onExit(function() {
  //     console.log('Dashboard tour exited');
  //   }).start();
  // };
  const startDashboardTour = () => {
    introJs()
      .setOptions({
        nextLabel: 'Next →',
        prevLabel: '← Back',
        skipLabel: 'X',
        doneLabel: 'Finish Tour',
        showProgress: true,
        showBullets: false,
        exitOnOverlayClick: false,
        exitOnEsc: true,
        positionPrecedence: ['left', 'right', 'bottom', 'top'],
        disableInteraction: true,
        scrollToElement: true,
        scrollPadding: 30,
      })
      .onBeforeChange(function (targetElement:any) {
        // Scroll the target element into view
        if (targetElement) {
          targetElement.scrollIntoView({
            behavior: 'smooth',
            block: 'center',
          });
        }
        return true; // ✅ must return boolean
      })
      .onComplete(function () {
        message.success(
          'Dashboard tour completed! You can restart the tour anytime by clicking the "Take Tour" button.'
        );
      })
      .onExit(function () {
        console.log('Dashboard tour exited');
      })
      .start();
  };
  

  // Create an axios instance with authentication
  const api = useMemo(() => {
    return axios.create({
      baseURL,
      headers: token ? {
        'Authorization': `Bearer ${token}`,
        'Content-Type': 'application/json',
      } : {}
    });
  }, [token, baseURL]);

  const fetchData = async () => {
    if (!token) {
      message.error('Authentication required');
      return;
    }
    try {
      setLoading(true);
      const response = await fetch(baseURL + 'licenses', {
        method: 'GET',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}`,
        },
      });
      const result = await response.json();
      const licenseData = result;
      if (licenseData.plan_data?.years) {
        setYearlyLicensePlans(licenseData.plan_data.years);
      }

      if (licenseData.plan_data?.months) {
        setMonthlyLicensePlans(licenseData.plan_data.months);
      }

      const combinedArray = [
        ...(licenseData.plan_data?.months || []),
        ...(licenseData.plan_data?.years || []),
      ];

      setLicensedPlan(combinedArray);
      setLicenses(licenseData);
      setTotalLicenses(licenseData.total_licenses);
      setLicensesAvailable(licenseData.licenses_available);
      setLicensesUsed(licenseData.licenses_used);

    } catch (error) {
      console.error('Error fetching data:', error);
    } finally {
      setTimeout(() => {
        setLoading(false);
      }, 3000);
    }
  };

  const fetchNextPaymentDetails = async () => {
    if (!token) {
      message.error('Authentication required');
      return;
    }
    try {
      setLoading(true);
      const response = await fetch(baseURL + 'get-next-payment-details', {
        method: 'GET',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}`,
        },
      });
      const result = await response.json();
      const paymentData = result.subscriptions;
      const nextPaymentDetails = result.next_payment_details
      setNextPaymentDetails(nextPaymentDetails);
      const plansLicenseArray: LicenseData[] = [];
      if (paymentData.code === 0) {
        if (result.licenses.years) {
          plansLicenseArray.push(result.licenses.years);
        }
        if (result.licenses.months) {
          plansLicenseArray.push(result.licenses.months);
        }
        setSubscriptions(plansLicenseArray);
      }
    } catch (error) {
      console.error('Error fetching data:', error);
    } finally {
      setTimeout(() => {
        setLoading(false);
      }, 3000);
    }
  };

  const fetchPlans = async () => {
    try {
      setLoading(true);
      const response = await axios.get(baseURL + 'plans');
      const response_plans = response.data || [];
      if (Array.isArray(response_plans)) {
        const updatedPlans: ZohoPlan[] = response_plans.map((plan, index) => ({
          key: index.toString(),
          name: plan.name,
          plan_code: plan.plan_code,
          image: plan.image,
          price: plan.recurring_price,
          interval_unit: plan.interval_unit,
          licenseQty: 1,
          total: plan.recurring_price,
          licenses_available: 0,
          licenses_used: 0,
          total_licenses: 0
        }));
        setPlans(updatedPlans);
      } else {
        console.error("Invalid response format: plans is not an array");
      }
    } catch (error) {
      console.error('Error fetching plans:', error);
    } finally {
      setTimeout(() => {
        setLoading(false);
      }, 3000);
    }
  };

  const fetchSubscriptionDetails = async (id: string) => {
    if (!token) {
      message.error('Authentication required');
      return;
    }
    try {
      setLoading(true);
      const response = await fetch(baseURL + `hostedpage/${id}`, {
        method: 'GET',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}`,
        },
      });
      const result = await response.json();
      console.log("Updated Subscription Details:", result);
      message.success(result.message);
    } catch (error) {
      console.error("Error fetching subscription details:", error.response?.data || error.message);
      alert("Failed to verify your subscription upgrade. Please contact support.");
    } finally {
      setTimeout(() => {
        setLoading(false);
      }, 3000);
    }
  }

  const determineAvailableTabs = () => {
    const hasMonthly = monthlyLicensePlans.length > 0 && monthlyLicensePlans.some(plan => plan.subscription_id);
    const hasYearly = yearlyLicensePlans.length > 0 && yearlyLicensePlans.some(plan => plan.subscription_id);

    setAvailableTabs({ monthly: hasMonthly, yearly: hasYearly });

    if (hasMonthly || hasYearly) {
      setBillingDetailsLoading(true);
    }

    if (hasMonthly && hasYearly) {
      setActiveBillingTab("1");
      const monthlyPlan = monthlyLicensePlans.find(plan => plan.subscription_id);
      if (monthlyPlan?.subscription_id) {
        setSelectedSubscriptionId(monthlyPlan.subscription_id);
        handleListClick(monthlyPlan.subscription_id);
      }
    } else if (hasMonthly) {
      setActiveBillingTab("1");
      const monthlyPlan = monthlyLicensePlans.find(plan => plan.subscription_id);
      if (monthlyPlan?.subscription_id) {
        setSelectedSubscriptionId(monthlyPlan.subscription_id);
        handleListClick(monthlyPlan.subscription_id);
      }
    } else if (hasYearly) {
      setActiveBillingTab("2");
      const yearlyPlan = yearlyLicensePlans.find(plan => plan.subscription_id);
      if (yearlyPlan?.subscription_id) {
        setSelectedSubscriptionId(yearlyPlan.subscription_id);
        handleListClick(yearlyPlan.subscription_id);
      }
    }
  };

  useEffect(() => {
    if (!authLoading && token) {
      if (!hasFetchedData.current) {
        fetchData();
        fetchNextPaymentDetails();
        fetchPlans();
        if (hostedId) {
          fetchSubscriptionDetails(hostedId);
          const newUrl = window.location.pathname;
          window.history.replaceState(null, "", newUrl);
        }
        hasFetchedData.current = true;
      }
    }
  }, [token, authLoading, hostedId]);

  useEffect(() => {
    if (monthlyLicensePlans.length > 0 || yearlyLicensePlans.length > 0) {
      determineAvailableTabs();
    }
  }, [monthlyLicensePlans, yearlyLicensePlans]);

  useEffect(() => {
  }, [totalLicenses, licensesAvailable, licensesUsed])
  useEffect(() => {
  }, [licensedPlan])
  useEffect(() => {
  }, [monthlyLicensePlans])
  useEffect(() => {
  }, [yearlyLicensePlans])
  useEffect(() => {
  }, [subscriptions])
  useEffect(() => {
  }, [nextPaymentDetails])
  useEffect(() => {
  }, [plans])

  const organizeSubscriptionsByPlanCode = (
    allPlans: ZohoPlan[],
    subscriptionPlans: LicenseData[]
  ): OrganizedPlan[] => {
    const organizedSubscriptions: { [key: string]: OrganizedPlan } = {};
    allPlans.forEach(plan => {
      organizedSubscriptions[plan.plan_code] = {
        ...plan,
        subscriptionId: undefined,
      };
    });

    subscriptionPlans.forEach(subscription => {
      const { plan_code, subscription_id, licenses_available, total_licenses, licenses_used } = subscription;
      if (organizedSubscriptions[plan_code]) {
        organizedSubscriptions[plan_code].subscriptionId = subscription_id;
        organizedSubscriptions[plan_code].licenses_available = licenses_available;
        organizedSubscriptions[plan_code].total_licenses = total_licenses;
        organizedSubscriptions[plan_code].licenses_used = licenses_used;
      }
    });
    return Object.values(organizedSubscriptions);
  };

  const organizedData = useMemo(() => {
    return organizeSubscriptionsByPlanCode(plans, subscriptions);
  }, [plans, subscriptions]);

  useEffect(() => {
    const organizedData = organizeSubscriptionsByPlanCode(plans, subscriptions);
    const month_plans = organizedData.filter((plan) => plan.interval_unit === 'months');
    const year_plans = organizedData.filter((plan) =>
      plan.interval_unit === 'years' && !plan.name.toLowerCase().includes('promo')
    );

    setMonthlyPlans(month_plans);
    setYearlyPlans(year_plans);
  }, [plans, subscriptions]);

  const [selectedPlanId, setSelectedPlanId] = useState<string | null>(null);

  const openRemoveLicense = () => {
    const resetLicensedPlan = licensedPlan.map(record => ({
      ...record,
      licenses_to_remove: 0
    }));
    setLicensedPlan(resetLicensedPlan);
    setHasSelectedLicenses(false);
    setSelectedPlanId(null);
    setIsRemoveModalVisible(true);
  };

  const showModal = () => {
    setIsModalVisible(true);
  };

  const handleCancel = () => {
    setIsModalVisible(false);
    setIsRemoveModalVisible(false);
    form.resetFields();
    setSelectedPlanId(null);
    setHasSelectedLicenses(false);
  };
  const [activeTab, setActiveTab] = useState<string>("1");

  const getSelectedPlanDetails = (): { planCode: string; quantity: number } | null => {
    const relevantPlans = activeTab === "1" ? monthlyPlans : yearlyPlans;
    const selectedPlan = relevantPlans.find(plan => plan.licenseQty > 0);

    if (selectedPlan) {
      return {
        planCode: selectedPlan.plan_code,
        quantity: selectedPlan.licenseQty
      };
    }
    return null;
  };

  const handleLicenseQtyChange = (value: number, record: ZohoPlan) => {
    const updatedPlans = plans.map(plan => {
      if (plan.key === record.key) {
        setPlanCode(plan.plan_code)
        const updatedTotal = plan.price * value;
        setPlanQnt(value);
        return { ...plan, licenseQty: value, total: updatedTotal };
      }
      return plan;
    });
    setPlans(updatedPlans);
  };
  const [hasSelectedLicenses, setHasSelectedLicenses] = useState(false);

  const handleLicenseChange = (value: number | null, recordKey: string, maxAvailable: number) => {
    const numericValue = value === null ? 0 : value;

    if (selectedPlanId && selectedPlanId !== recordKey && numericValue > 0) {
      message.error('You can only remove licenses from one plan at a time');
      return;
    }

    const validatedValue = Math.min(Math.max(0, numericValue), maxAvailable);

    const updatedDataSource = licensedPlan.map((record) => {
      if (record.subscription_id === recordKey) {
        if (validatedValue > 0) {
          setSelectedPlanId(recordKey);
          setPlanCode(record.plan_code);
          setPlanQnt(validatedValue);
          setSubscriptionId(record.subscription_id);
        } else if (validatedValue === 0 && selectedPlanId === recordKey) {
          setSelectedPlanId(null);
        }

        return {
          ...record,
          licenses_to_remove: validatedValue
        };
      }
      return record;
    });

    const hasLicenses = updatedDataSource.some(record => record.licenses_to_remove > 0);
    setHasSelectedLicenses(hasLicenses);

    setLicensedPlan(updatedDataSource);
  };

  const proceedSubscription = async () => {
    if (!token) {
      message.error('Authentication required');
      return;
    }
    try {
      await form.validateFields();
      const selectedPlan = getSelectedPlanDetails();

      if (!selectedPlan) {
        message.error("Please select a plan and set license quantity greater than 0");
        return;
      }

      const formDataToSend = new FormData();
      formDataToSend.append('planCode', selectedPlan.planCode);
      formDataToSend.append('planQnt', selectedPlan.quantity.toString());

      setLoading(true);

      const response = await fetch(baseURL + 'buy_new_licenses', {
        method: 'POST',
        headers: {
          'Authorization': `Bearer ${token}`,
        },
        body: formDataToSend,
      });

      if (response.ok) {
        message.success('Licenses purchased successfully');
        handleCancel();
        await fetchData();
      } else {
        const errorData = await response.json();
        message.error(errorData.error || 'Failed to purchase licenses');
      }

    } catch (error) {
      if (axios.isAxiosError(error) && error.response) {
        message.error(error.response.data.message || 'Purchase failed');
      } else {
        message.error('An error occurred during purchase');
      }
    } finally {
      setLoading(false);
    }
  };

  const removeLicense = async () => {
    if (!token) {
      message.error('Authentication required');
      return;
    }
    try {
      const selectedPlans = licensedPlan.filter(record => record.licenses_to_remove > 0);

      if (selectedPlans.length === 0) {
        message.error('Please select licenses to remove');
        return;
      }

      if (selectedPlans.length > 1) {
        message.error('You can only remove licenses from one plan at a time');
        return;
      }

      await form.validateFields();

      const formDataToSend = new FormData();
      formDataToSend.append('plan_code', planCode);
      formDataToSend.append('qty', planQnt.toString());
      formDataToSend.append('subscription_id', subscriptionId);

      setLoading(true);

      const response = await fetch(baseURL + 'remove_licenses', {
        method: 'POST',
        headers: {
          'Authorization': `Bearer ${token}`,
        },
        body: formDataToSend,
      });

      if (response.ok) {
        message.success('Licenses removed successfully');
        handleCancel();
        await fetchData();
      } else {
        const errorData = await response.json();
        message.error(errorData.message || 'Failed to remove licenses');
      }
    } catch (error) {
      if (axios.isAxiosError(error) && error.response) {
        message.error(error.response.data.message || 'License removal failed');
      } else {
        message.error('An error occurred during license removal');
      }
    } finally {
      setLoading(false);
    }
  };

  const calculateGrandTotal = (filteredPlans: ZohoPlan[]) =>
    filteredPlans.reduce((acc, plan) => acc + plan.total, 0);

  const columns = [
    {
      title: 'Zoho Plan',
      dataIndex: 'name',
      key: 'name',
    },
    {
      title: 'Price (per license)',
      dataIndex: 'price',
      key: 'price',
      render: (price: number) => `$${price.toFixed(2)}`,
    },
    {
      title: 'License Quantity',
      dataIndex: 'licenseQty',
      key: 'licenseQty',
      render: (licenseQty: number, record: ZohoPlan) => (
        <InputNumber
          min={0}
          max={100}
          value={licenseQty}
          onChange={(value) => handleLicenseQtyChange(value as number, record)}
        />
      ),
    },
    {
      title: 'Total',
      dataIndex: 'total',
      key: 'total',
      render: (total: number) => `$${total.toFixed(2)}`,
    },
  ]

  const remove_license_columns = [
    {
      title: 'Subscription ID',
      dataIndex: 'subscription_id',
      key: 'subscription_id',
    },
    {
      title: 'Plan Name',
      dataIndex: 'plan_name',
      key: 'plan_name',
    },
    {
      title: 'Plan Code',
      dataIndex: 'plan_code',
      key: 'plan_code',
    },
    {
      title: 'Total Licenses',
      dataIndex: 'total_licenses',
      key: 'total_licenses',
    },
    {
      title: 'Licenses to Remove',
      dataIndex: 'licenses_to_remove',
      key: 'licenses_to_remove',
      render: (_: any, record: any) => (
        <InputNumber
          min={0}
          max={record.licenses_available}
          value={record.licenses_to_remove || 0}
          onChange={(value) => handleLicenseChange(value, record.subscription_id, record.licenses_available)}
          keyboard={true}
          controls={true}
          precision={0}
          style={{ width: '100px' }}
        />
      ),
    },
    {
      title: 'Licenses Used',
      dataIndex: 'licenses_used',
      key: 'licenses_used',
    },
  ];

  const handleListClick = async (subscription_id: string) => {
    if (!token) {
      message.error('Authentication required');
      return;
    }
    if (typeof subscription_id !== "undefined") {
      const formDataToSend = new FormData();
      formDataToSend.append('subscription_id', subscription_id);
      try {
        setBillingDetailsLoading(true);
        const response = await fetch(baseURL + 'get_subscription_plan_detials', {
          method: 'POST',
          headers: {
            'Authorization': `Bearer ${token}`,
          },
          body: formDataToSend,
        });
        if (response.ok) {
          const result = await response.json();
          setplanBillingData(result);
          setSelectedSubscriptionId(subscription_id);
        } else {
          console.error('Failed to save the data.');
        }
      } catch (error) {
        console.error('Error fetching plans:', error);
      } finally {
        setBillingDetailsLoading(false);
      }
    }
  };

  const handleBillingTabChange = (key: string) => {
    setActiveBillingTab(key);
    setBillingDetailsLoading(true);

    if (key === "1" && monthlyLicensePlans.length > 0) {
      const monthlyPlan = monthlyLicensePlans.find(plan => plan.subscription_id);
      if (monthlyPlan?.subscription_id) {
        handleListClick(monthlyPlan.subscription_id);
      }
    } else if (key === "2" && yearlyLicensePlans.length > 0) {
      const yearlyPlan = yearlyLicensePlans.find(plan => plan.subscription_id);
      if (yearlyPlan?.subscription_id) {
        handleListClick(yearlyPlan.subscription_id);
      }
    }
  };

  const tabItems: TabsProps['items'] = [
    {
      key: '1',
      label: 'Monthly Plans',
      children: (
        <Table
          columns={columns}
          dataSource={monthlyPlans}
          pagination={false}
          rowKey="plan_code"
          summary={() => (
            <Table.Summary.Row>
              <Table.Summary.Cell index={0} colSpan={3}>
                <strong>Grand Total</strong>
              </Table.Summary.Cell>
              <Table.Summary.Cell index={3}>
                <strong>${calculateGrandTotal(monthlyPlans).toFixed(2)}</strong>
              </Table.Summary.Cell>
            </Table.Summary.Row>
          )}
        />
      ),
    },
    {
      key: '2',
      label: 'Yearly Plans',
      children: (
        <Table
          columns={columns}
          dataSource={yearlyPlans}
          pagination={false}
          rowKey="plan_code"
          summary={() => (
            <Table.Summary.Row>
              <Table.Summary.Cell index={0} colSpan={3}>
                <strong>Grand Total</strong>
              </Table.Summary.Cell>
              <Table.Summary.Cell index={3}>
                <strong>${calculateGrandTotal(yearlyPlans).toFixed(2)}</strong>
              </Table.Summary.Cell>
            </Table.Summary.Row>
          )}
        />
      ),
    },
  ];

  const image_path = `${process.env.REACT_APP_BASE_URL || ""}` + "/images/default_face.png";

  const createBillingTabItems = (): TabsProps['items'] => {
    const items = [];

    if (availableTabs.monthly) {
      items.push({
        key: '1',
        label: 'Monthly',
        children: (
          <List
            itemLayout="horizontal"
            dataSource={monthlyLicensePlans}
            rowKey="subscription_id"
            renderItem={(plan) => (
              <List.Item
                key={plan.subscription_id}
                style={{
                  cursor:'default',
                  backgroundColor: selectedSubscriptionId === plan.subscription_id ? '#f0f8ff' : 'transparent'
                }}
              >
                <List.Item.Meta
                  avatar={<Avatar src={image_path} />}
                  title={
                    plan.subscription_id ? (
                      <a style={{ cursor:'default',color: '#1890ff' }}>{plan.plan_name}</a>
                    ) : (
                      plan.plan_name
                    )
                  }
                  description={
                    plan.subscription_id ? (
                      <a style={{ cursor:'default',color: '#1890ff' }}>
                        Total Licenses: {plan.total_licenses}, Available Licenses: {plan.licenses_available}
                      </a>
                    ) : (
                      `Total Licenses: ${plan.total_licenses}, Available Licenses: ${plan.licenses_available}`
                    )
                  }
                />
              </List.Item>
            )}
          />
        ),
      });
    }

    if (availableTabs.yearly) {
      items.push({
        key: '2',
        label: 'Yearly',
        children: (
          <List
            itemLayout="horizontal"
            dataSource={yearlyLicensePlans}
            rowKey="subscription_id"
            renderItem={(plan) => (
              <List.Item
                key={plan.subscription_id}
                style={{
                  cursor:'default',
                  backgroundColor: selectedSubscriptionId === plan.subscription_id ? '#f0f8ff' : 'transparent'
                }}
              >
                <List.Item.Meta
                  avatar={<Avatar src={image_path} />}
                  title={
                    plan.subscription_id ? (
                      <a style={{ cursor:'default',color: '#1890ff' }}>{plan.plan_name}</a>
                    ) : (
                      plan.plan_name
                    )
                  }
                  description={
                    plan.subscription_id ? (
                      <a style={{ cursor:'default',color: '#1890ff' }}>
                        Total Licenses: {plan.total_licenses}, Available Licenses: {plan.licenses_available}
                      </a>
                    ) : (
                      `Total Licenses: ${plan.total_licenses}, Available Licenses: ${plan.licenses_available}`
                    )
                  }
                />
              </List.Item>
            )}
          />
        ),
      });
    }

    return items;
  };

  const onChange = (key: string) => {
  };

  const { Title } = Typography;
  const subscriptionColumns = [
    { title: 'Plan', dataIndex: 'plan_name', key: 'plan_name' },
    { title: 'Plan Type', dataIndex: 'plan_type', key: 'plan_type' },
    { title: 'Payment Date', dataIndex: 'next_billing_at', key: 'next_billing_at' },
    { title: 'Total License', dataIndex: 'total_licenses', key: 'total_licenses' },
    {
      title: 'Amount', dataIndex: 'amount', key: 'amount', render: (amount: string | number | null) => {
        return `${amount}`

        const numericAmount = Number(amount);
        return isNaN(numericAmount)
          ? "-"
          : `${numericAmount.toFixed(2)}`;
      },
    },
    { title: 'Payment Method', dataIndex: 'payment_method', key: 'payment_method' },
  ];

  const nextBillingDate = planBillingData && planBillingData.next_billing_date ? planBillingData.next_billing_date : "";
  const amount = planBillingData && planBillingData.amount ? planBillingData.amount : "";
  const billcardType = planBillingData && planBillingData.card_type ? planBillingData.card_type : "";
  const billcardNumber = planBillingData && planBillingData.card_number ? planBillingData.card_number : "";
  const billcardExpiesAt = planBillingData && planBillingData.card_expiry_date ? planBillingData.card_expiry_date : "";

  const billingColumns = [
    { title: 'Plan', dataIndex: 'field', key: 'field' },
    { title: 'Value', dataIndex: 'value', key: 'value' },
  ];

  const billingData = [
    { key: '1', field: 'Next Billing Date', value: nextBillingDate },
    { key: '2', field: 'Renew Until Cancelled', value: '-' },
    {
      key: '3', field: 'Amount', value: amount, render: (amount: string | number | null) => {
        return `${amount}`

        const numericAmount = Number(amount);
        return isNaN(numericAmount)
          ? "-"
          : `${numericAmount.toFixed(2)}`;
      },
    },
  ];

  const cardColumns = [
    { title: 'Field', dataIndex: 'field', key: 'field' },
    { title: 'Value', dataIndex: 'value', key: 'value' },
  ];

  const cardData = [
    { key: '1', field: 'Type', value: billcardType },
    { key: '2', field: 'Card Number', value: billcardNumber },
    { key: '3', field: 'Card Expiry Date', value: billcardExpiesAt },
  ];

  let planDetails = planBillingData && planBillingData.planDetails ? planBillingData.planDetails : {};
  const planDetailsdataSource = Object.keys(planDetails).map((key, index) => ({
    key: index,
    name: key,
    value: planDetails[key],
  }));

  const showConfirm = () => {
    Modal.confirm({
      title: 'Are you sure you want to update your payment details?',
      okText: 'Yes',
      cancelText: 'No',
      onOk: updateSubscription,
    });
  };

  const updateSubscription = async () => {
    if (!token) {
      message.error('Authentication required');
      return;
    }
    try {
      setLoading(true);
      const response = await fetch(baseURL + 'update-subscription-card', {
        method: 'POST',
        headers: {
          'Authorization': `Bearer ${token}`,
        },
      });
      const result = await response.json();
      if (response.ok && result.success) {
        if (result.redirect_url) {
          message.success(result.message || "Subscription updated successfully!");
        }
      } else {
        message.error(result.message || "Failed to update subscription.");
      }
    } catch (error) {
      message.error("An error occurred while updating the subscription.");
      console.error("Error updating subscription:", error);
    } finally {
      setTimeout(() => {
        setLoading(false);
      }, 3000);
    }
  };

  const planColumns = [
    { title: 'Field', dataIndex: 'name', key: 'name' },
    { title: 'Value', dataIndex: 'value', key: 'value' },
  ];

  const purchaseHistoryColumns = [
    {
      title: 'Transaction ID',
      dataIndex: 'transaction_id',
      key: 'transaction_id',
    },
    {
      title: 'Reference ID',
      dataIndex: 'reference_id',
      key: 'reference_id',
    },
    {
      title: 'Date',
      dataIndex: 'date',
      key: 'date',
    },
    {
      title: 'Type',
      dataIndex: 'type',
      key: 'type',
    },
    {
      title: 'Status',
      dataIndex: 'status',
      key: 'status',
    },
    {
      title: 'Amount ($)',
      dataIndex: 'amount',
      key: 'amount',
      render: (amount: string | null) => {
        return `${amount}`
        const str: string = amount;
        const numericAmount = Number(str);
        console.log(numericAmount)
        return isNaN(numericAmount)
          ? "-"
          : `${numericAmount.toFixed(2)}`;
      },
    },
  ];
  const purchaseHistory = planBillingData && planBillingData.purchaseHistory ? planBillingData.purchaseHistory : [];

  return (
    <div className={styles.container}>
      <Spin spinning={loading} tip="Loading...">
        <Space direction="vertical" size="large" className={styles.main}>
          {/* Header section with Tour Button */}
          <Space direction="vertical" size="small" className={styles.main + ' ' + styles.spaceItem}>
            <Row justify="space-between" align="middle">
              <Col>
                <Title level={4}>License Usage Dashboard</Title>
              </Col>
              <Col>
                <Button 
                  type="default" 
                  onClick={startDashboardTour}
                  style={{ marginRight: '10px' }}
                  data-intro="Click this button anytime to restart the dashboard tour and get explanations for all sections."
                  data-step="1"
                >
                  Take Tour
                </Button>
                {profile?.is_trial === false && (
                  <>
                    <Button 
                      type="primary" 
                      onClick={updateSubscription} 
                      disabled={loading} 
                      style={{ marginRight: '10px' }}
                      data-intro="Use this button to update your payment method. This will redirect you to a secure payment page where you can modify your billing information."
                      data-step="2"
                    >
                      {loading ? ' Updating...' : ' Update Payment Details'}
                    </Button>
                    <Button 
                      type="primary" 
                      onClick={showModal}
                      data-intro="Click here to purchase additional licenses for your account. You can choose between monthly and yearly plans based on your needs."
                      data-step="3"
                    >
                      Buy New License
                    </Button>
                    <Button
                      type="default"
                      onClick={openRemoveLicense}
                      style={{ marginLeft: '10px' }}
                      data-intro="Use this button to remove unused licenses from your account. This will help reduce your monthly/yearly costs."
                      data-step="4"
                    >
                      Remove License
                    </Button>
                  </>
                )}
              </Col>
            </Row>

            {/* License Overview Cards */}
            <Row gutter={24} 
                 data-intro="These cards show your license overview: Total licenses purchased, Available licenses for new users, and Currently used licenses by active users."
                 data-step="5">
              <Col span={8} className={styles["row-gap"]}>
                <Card data-intro="This shows the total number of licenses you have purchased across all plans." data-step="6">
                  <p className={styles["card-title"]}>{totalLicenses}</p>
                  <p className={styles["card-description"]}>
                    Total License Inventory
                  </p>
                </Card>
              </Col>
              <Col span={8} className={styles["row-gap"]}>
                <Card data-intro="This shows how many licenses are still available to assign to new users." data-step="7">
                  <p className={styles["card-title"]}>{licensesAvailable}</p>
                  <p className={styles["card-description"]}>
                    Available Licenses
                  </p>
                </Card>
              </Col>
              <Col span={8} className={styles["row-gap"]}>
                <Card data-intro="This shows how many licenses are currently being used by active users in your organization." data-step="8">
                  <p className={styles["card-title"]}>{licensesUsed}</p>
                  <p className={styles["card-description"]}>Used Licenses</p>
                </Card>
              </Col>
            </Row>
          </Space>

          {/* Billing Section */}
          <Space direction="vertical" size="small" className={styles.main + ' ' + styles.spaceItem}
                 data-intro="This section shows your active subscriptions organized by billing frequency (Monthly/Yearly). Here you can view your current subscription details."
                 data-step="9">
            {profile?.is_trial === false ? (
              (availableTabs.monthly || availableTabs.yearly) ? (
                <Tabs
                  activeKey={activeBillingTab}
                  items={createBillingTabItems()}
                  onChange={handleBillingTabChange}
                />
              ) : (
                <Title level={5}>No active subscriptions found</Title>
              )
            ) : profile?.hasCard === false ? (
              <Title level={5}>
                You are in a trial period, click the Upgrade button to purchase a license
              </Title>
            ) : (
              <Title level={5}>
                Your account has been upgraded, your payment will be processed at the end of the trial period.
                Trial remaining days: {profile?.trial_remaining_days ?? 'N/A'} day(s)
              </Title>
            )}

            {/* Billing Details Section */}
            {(availableTabs.monthly || availableTabs.yearly) && (
              billingDetailsLoading ? (
                <div style={{ textAlign: 'center', padding: '40px' }}>
                  <Spin size="large" tip="Loading billing details..." />
                </div>
              ) : planBillingData && selectedSubscriptionId ? (
                <>
                  <Row style={{ paddingLeft: '20px' }} className={styles.main + ' ' + styles.spaceItem}
                       data-intro="This section displays detailed information about your selected subscription plan including billing schedule, payment method, and plan specifications."
                       data-step="10">
                    <Col span={24}>
                      <Title level={4}>Plan Selected: {planDetails.Name} </Title>
                      <Title level={5}>Billing Details</Title>
                    </Col>
                    <Col span={8} style={{ paddingRight: '15px' }}>
                      <Table
                        columns={planColumns}
                        dataSource={planDetailsdataSource}
                        pagination={false}
                        bordered
                        size="small"
                        data-intro="This table shows your current plan specifications including name, features, and pricing details."
                        data-step="11"
                      />
                    </Col>
                    <Col span={8} style={{ paddingRight: '15px' }}>
                      <Table
                        columns={billingColumns}
                        dataSource={billingData}
                        pagination={false}
                        bordered
                        size="small"
                        data-intro="This shows your billing schedule including next payment date and amount to be charged."
                        data-step="12"
                      />
                    </Col>
                    <Col span={8}>
                      <Table
                        columns={cardColumns}
                        dataSource={cardData}
                        pagination={false}
                        bordered
                        size="small"
                        data-intro="This displays your payment method details including card type, masked card number, and expiry date for security."
                        data-step="13"
                      />
                    </Col>
                  </Row>

                  {/* Purchase History Section */}
                  <Row style={{ paddingLeft: '20px' }} className={styles.main + ' ' + styles.spaceItem}
                       data-intro="This section shows the complete history of license purchases for the selected subscription, including transaction details, dates, and amounts."
                       data-step="14">
                    <Col span={24}>
                      <div className="d-flex justify-content-between">
                        <Title level={5}>License Purchase History</Title>
                      </div>
                      <Table
                        loading={false}
                        columns={purchaseHistoryColumns}
                        dataSource={purchaseHistory}
                        rowKey="transaction_id"
                        pagination={false}
                        bordered
                        size="small"
                      />
                    </Col>
                  </Row>
                </>
              ) : null
            )}
          </Space>

          {/* Payment History Section */}
          <Space direction="vertical" size="small" className={styles.main + ' ' + styles.spaceItem}
                 data-intro="This section shows your upcoming payment schedule across all active subscriptions, helping you plan your budget and track renewal dates."
                 data-step="15">
            <Row justify="space-between" align="middle">
              <Col>
                <Title level={4}>Payment History</Title>
              </Col>
            </Row>
            <Row justify="space-between" align="middle">
              <Col>
                <Title level={5}>Your Next Payments</Title>
              </Col>
              <Col></Col>
            </Row>

            <Row className="mt-5">
              <Col span={24}>
                <Table
                  columns={subscriptionColumns}
                  dataSource={nextPaymentDetails}
                  pagination={false}
                  bordered
                  size="small"
                  data-intro="This table shows all your upcoming payments across different plans, including payment dates, amounts, and payment methods. Use this to track when your next charges will occur."
                  data-step="16"
                />
              </Col>
            </Row>
          </Space>

          {/* Modal for buying new licenses */}
          <Modal
            title="Buy New License"
            open={isModalVisible}
            onCancel={handleCancel}
            footer={[
              <Button key="cancel" onClick={handleCancel}>
                Cancel
              </Button>,
              <Button key="submit" type="primary" onClick={proceedSubscription} disabled={loading}>
                {loading ? 'Buying...' : 'Buy'}
              </Button>,
            ]}
            width={600}
          >
            <Space direction="vertical" size="small" className={styles.main}>
              <Form form={form} layout="vertical">
                <Tabs defaultActiveKey="1" items={tabItems} onChange={(key) => setActiveTab(key)} />
                <Form.Item
                  name="acceptTerms"
                  valuePropName="checked"
                  rules={[{ required: true, message: 'You must accept the terms and conditions!' }]}
                >
                  <Checkbox id="terms" required> 
                    <label htmlFor="terms">
                      I agree to the <a target="_blank" href="https://www.coexsys.com/terms-of-use-2/">Terms of Use</a>
                    </label>
                  </Checkbox>
                </Form.Item>
              </Form>
            </Space>
          </Modal>

          {/* Modal for removing licenses */}
          <Modal
            title="Remove License"
            open={removeModalVisible}
            onCancel={handleCancel}
            footer={[
              <Button key="cancel" onClick={handleCancel}>
                Cancel
              </Button>,
              <Button
                key="submit"
                type="primary"
                onClick={removeLicense}
                disabled={!hasSelectedLicenses || loading}
              >
                {loading ? 'Removing...' : 'Remove'}
              </Button>,
            ]}
            width={800}
            style={{ overflowY: 'hidden' }}
          >
            <Space direction="vertical" size="small" className={styles.main}>
              <Form form={form} layout="vertical">
                <Table
                  dataSource={licensedPlan}
                  columns={remove_license_columns}
                  scroll={{ y: 300 }}
                  rowKey="subscription_id"
                />
                <Form.Item
                  name="acceptTerms"
                  valuePropName="checked"
                  rules={[{ required: true, message: 'You must accept the terms and conditions!' }]}
                >
                  <Checkbox id="terms" required> 
                    <label htmlFor="terms">
                      I agree to the <a target="_blank" href="https://www.coexsys.com/terms-of-use-2/">Terms of Use</a>
                    </label>
                  </Checkbox>
                </Form.Item>
              </Form>
            </Space>
          </Modal>
        </Space>
      </Spin>
    </div>
  );
};

export { DashboardTab };