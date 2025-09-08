import { Flex, Space, Table, Button, Modal, Form, List, Tabs, InputNumber, Spin, Checkbox, Avatar, Card, message } from "antd";
import type { TabsProps } from 'antd';
import styles from "./styles.module.css";
import { Row, Col, Typography } from 'antd';
import React, { useEffect, useState, useRef, useMemo, useContext } from 'react';
import axios from 'axios';
import { useSearchParams } from "react-router-dom";
import { GlobalContext } from "../../../lib/context";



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
// Define the structure of the license response
interface LicenseResponse {
  total_licenses: number;
  licenses_available: number;
  licenses_used: number;
  plan_data: {
    years: LicenseData; // Extracting years as PlanData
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

// Define a new interface that includes the subscription IDs
interface OrganizedPlan extends ZohoPlan {
  subscriptionId?: string; // Optional number since some plans might not have a subscription
}

const DashboardTab: React.FC = () => {
  // Use the auth hook
  const { token, isLoading: authLoading } = useAuth();
  const hasFetchedData = useRef(false); // useRef persists across re-renders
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

  // New states for billing display logic
  const [activeBillingTab, setActiveBillingTab] = useState<string>("1");
  const [selectedSubscriptionId, setSelectedSubscriptionId] = useState<string>('');
  const [availableTabs, setAvailableTabs] = useState<{ monthly: boolean; yearly: boolean }>({
    monthly: false,
    yearly: false
  });

  const [searchParams] = useSearchParams();
  const hostedId = searchParams.get("hostedpage_id");
  const [billingDetailsLoading, setBillingDetailsLoading] = useState(false);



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
      const result = await response.json(); // Assuming the API returns JSON data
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
        // Simulating response from backend
        setLoading(false);
      }, 3000); // Simulate 3 seconds delay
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
      const result = await response.json(); // Assuming the API returns JSON data
      const paymentData = result.subscriptions;
      const nextPaymentDetails = result.next_payment_details
      setNextPaymentDetails(nextPaymentDetails);
      const plansLicenseArray: LicenseData[] = [];
      if (paymentData.code === 0) {
        if (result.licenses.years) {
          plansLicenseArray.push(result.licenses.years);
        }
        // Add the monthly plan if it exists
        if (result.licenses.months) {
          plansLicenseArray.push(result.licenses.months);
        }
        setSubscriptions(plansLicenseArray);
      }
    } catch (error) {
      console.error('Error fetching data:', error);
    } finally {
      setTimeout(() => {
        // Simulating response from backend
        setLoading(false);
      }, 3000); // Simulate 3 seconds delay
    }
  };

  // Fetch plans from Laravel backend
  const fetchPlans = async () => {
    try {
      setLoading(true);
      const response = await axios.get(baseURL + 'plans');
      const response_plans = response.data || [];
      if (Array.isArray(response_plans)) {

        // Add quantity and totalAmount fields to each plan
        const updatedPlans: ZohoPlan[] = response_plans.map((plan, index) => ({
          key: index.toString(),
          name: plan.name,
          plan_code: plan.plan_code,
          image: plan.image,
          price: plan.recurring_price,
          interval_unit: plan.interval_unit,
          licenseQty: 1, // Default initial quantity is 1
          total: plan.recurring_price, // Initial totalAmount is price * quantity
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
        // Simulating response from backend
        setLoading(false);
      }, 3000); // Simulate 3 seconds delay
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
      const result = await response.json(); // Assuming the API returns JSON data
      console.log("Updated Subscription Details:", result);

      // Handle subscription update in the UI or state
      // alert(result.message);
      message.success(result.message);


    } catch (error) {
      // console.error('Error fetching data:', error);
      console.error("Error fetching subscription details:", error.response?.data || error.message);
      alert("Failed to verify your subscription upgrade. Please contact support.");
    } finally {
      setTimeout(() => {
        // Simulating response from backend
        setLoading(false);
      }, 3000); // Simulate 3 seconds delay
    }
  }

  // New function to determine available tabs and set default selection
  const determineAvailableTabs = () => {
    const hasMonthly = monthlyLicensePlans.length > 0 && monthlyLicensePlans.some(plan => plan.subscription_id);
    const hasYearly = yearlyLicensePlans.length > 0 && yearlyLicensePlans.some(plan => plan.subscription_id);

    setAvailableTabs({ monthly: hasMonthly, yearly: hasYearly });

    // Set initial loading state when auto-loading billing details
    if (hasMonthly || hasYearly) {
      setBillingDetailsLoading(true);
    }

    // Set default active tab and auto-load billing details
    if (hasMonthly && hasYearly) {
      // Both plans exist, default to Monthly
      setActiveBillingTab("1");
      const monthlyPlan = monthlyLicensePlans.find(plan => plan.subscription_id);
      if (monthlyPlan?.subscription_id) {
        setSelectedSubscriptionId(monthlyPlan.subscription_id);
        handleListClick(monthlyPlan.subscription_id);
      }
    } else if (hasMonthly) {
      // Only monthly exists
      setActiveBillingTab("1");
      const monthlyPlan = monthlyLicensePlans.find(plan => plan.subscription_id);
      if (monthlyPlan?.subscription_id) {
        setSelectedSubscriptionId(monthlyPlan.subscription_id);
        handleListClick(monthlyPlan.subscription_id);
      }
    } else if (hasYearly) {
      // Only yearly exists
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
      // setLoading(true)
      if (!hasFetchedData.current) {
        fetchData();
        fetchNextPaymentDetails();
        fetchPlans();
        if (hostedId) {
          fetchSubscriptionDetails(hostedId);
          // Remove query parameters from the URL
          const newUrl = window.location.pathname; // Get the base path
          window.history.replaceState(null, "", newUrl); // Replace URL without params
        }
        hasFetchedData.current = true;
      }
    }
  }, [token, authLoading, hostedId]);

  // Call determineAvailableTabs when license plans change
  useEffect(() => {
    if (monthlyLicensePlans.length > 0 || yearlyLicensePlans.length > 0) {
      determineAvailableTabs();
    }
  }, [monthlyLicensePlans, yearlyLicensePlans]);

  // }, [loading]);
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
    // Create an object to hold the organized data
    const organizedSubscriptions: { [key: string]: OrganizedPlan } = {};
    allPlans.forEach(plan => {
      organizedSubscriptions[plan.plan_code] = {
        ...plan,
        subscriptionId: undefined, // Initialize with undefined
      };
    });

    // Loop through subscription plans and push the subscription IDs to their corresponding plan codes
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
  }, [plans, subscriptions]); // Only recompute when allPlans or subscriptionPlans change
  useEffect(() => {
    const organizedData = organizeSubscriptionsByPlanCode(plans, subscriptions);
    const month_plans = organizedData.filter((plan) => plan.interval_unit === 'months');
    // const year_plans = organizedData.filter((plan) => plan.interval_unit === 'years');
    const year_plans = organizedData.filter((plan) =>
      plan.interval_unit === 'years' && !plan.name.toLowerCase().includes('promo')
    );

    // console.log(organizedData)
    setMonthlyPlans(month_plans);
    setYearlyPlans(year_plans);
  }, [plans, subscriptions]);

  const [selectedPlanId, setSelectedPlanId] = useState<string | null>(null);

  const [activeTab, setActiveTab] = useState<string>("1"); // "1" for monthly, "2" for yearly

  const [hasSelectedLicenses, setHasSelectedLicenses] = useState(false);

  const handleListClick = async (subscription_id: string) => {
    if (!token) {
      message.error('Authentication required');
      return;
    }
    if (typeof subscription_id !== "undefined") {
      const formDataToSend = new FormData();
      formDataToSend.append('subscription_id', subscription_id);
      try {
        setBillingDetailsLoading(true); // Start loading for billing details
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
        setBillingDetailsLoading(false); // Stop loading for billing details
      }
    }
  };

  const image_path = `${process.env.REACT_APP_BASE_URL || ""}` + "/images/default_face.png";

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

        const numericAmount = Number(amount); // Convert to number
        return isNaN(numericAmount)
          ? "-" // Handle non-numeric cases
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
  // Transform the object into an array for Ant Design table
  const planDetailsdataSource = Object.keys(planDetails).map((key, index) => ({
    key: index,
    name: key,  
    value: planDetails[key],
  }));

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
          // 'Content-Type':'multipart/form-data',
          'Authorization': `Bearer ${token}`,
        },
      });
      const result = await response.json(); // Parse the JSON response
      if (response.ok && result.success) {
        // Show success message if the operation was successful
        if (result.redirect_url) {
          // window.open(result.redirect_url, '_blank');
          message.success(result.message || "Subscription updated successfully!");
        }
      } else {
        // Show error message from the API if available
        message.error(result.message || "Failed to update subscription.");
      }
    } catch (error) {
      // Handle network or unexpected errors
      message.error("An error occurred while updating the subscription.");
      console.error("Error updating subscription:", error);
    } finally {
      setTimeout(() => {
        // Simulating response from backend
        setLoading(false);
      }, 3000); // Simulate 3 seconds delay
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
        const numericAmount = Number(str); // Convert to number
        console.log(numericAmount)
        return isNaN(numericAmount)
          ? "-" // Handle non-numeric cases
          : `${numericAmount.toFixed(2)}`;
      },
    },
  ];
  const purchaseHistory = planBillingData && planBillingData.purchaseHistory ? planBillingData.purchaseHistory : [];



  return (
    <div className={styles.container}>
      <Spin spinning={loading} tip="Loading...">
        <Space direction="vertical" size="large" className={styles.main}>
          {/* <Space direction="vertical" size="small" className={styles.main + ' ' + styles.spaceItem}>
            <Row justify="space-between" align="middle">
              <Col>
                <Title level={4}>License Usage </Title>
              </Col>
              <Col>
              
              </Col>
              {profile?.is_trial === false && (
                <Col>
                <Button type="primary" onClick={updateSubscription} disabled={loading} style={{ marginRight: '10px' }}>
                  {loading ? ' Updating...' : ' Update Payment Details'}
                </Button>
                  <Button type="primary" onClick={showModal}>
                    Buy New License
                  </Button>
                  <Button
                    type="default"
                    onClick={openRemoveLicense}
                    style={{ marginLeft: '10px' }}
                  >
                    Remove License
                  </Button>
                </Col>
              )}

            </Row>
            <Row gutter={24}>
              <Col span={8} className={styles["row-gap"]}>
                <Card>
                  <p className={styles["card-title"]}>{totalLicenses}</p>
                  <p className={styles["card-description"]}>
                    Total License Inventory
                  </p>
                </Card>
              </Col>
              <Col span={8} className={styles["row-gap"]}>
                <Card>
                  <p className={styles["card-title"]}>{licensesAvailable}</p>
                  <p className={styles["card-description"]}>
                    Available Licenses
                  </p>
                </Card>
              </Col>
              <Col span={8} className={styles["row-gap"]}>
                <Card>
                  <p className={styles["card-title"]}>{licensesUsed}</p>
                  <p className={styles["card-description"]}>Used Licenses</p>
                </Card>
              </Col>
            </Row>
          </Space> */}

          {/* Updated Billing Section */}
          <Space
  direction="vertical"
  size="small"
  className={styles.main + ' ' + styles.spaceItem}
>
  {profile?.is_trial === false ? (
    selectedSubscriptionId ? (
      <Title level={4}>Plan Details</Title>
    ) : (
      <Title level={5}>No active subscriptions found</Title>
    )
  ) : profile?.hasCard === false ? (
    <Title level={5}>
      You are in a trial period, click the Upgrade button to purchase a license
    </Title>
  ) : (
    <Title level={5}>
      Your account has been upgraded, your payment will be processed at the end
      of the trial period. Trial remaining days:{' '}
      {profile?.trial_remaining_days ?? 'N/A'} day(s)
    </Title>
  )}

  {/* Billing Details Section */}
  {selectedSubscriptionId &&
    (billingDetailsLoading ? (
      <div style={{ textAlign: 'center', padding: '40px' }}>
        <Spin size="large" tip="Loading billing details..." />
      </div>
    ) : planBillingData ? (
      <>
        <Row
          style={{ paddingLeft: '20px' }}
          className={styles.main + ' ' + styles.spaceItem}
        >
          <Col span={24}>
            <Title level={5} style={{ color: '#1677ff', textAlign: 'center' }}>{planDetails.Name}</Title>
            <Title level={5}>Billing Details</Title>
          </Col>

          <Col span={8} style={{ paddingRight: '15px' }}>
            <Table
              columns={planColumns}
              dataSource={planDetailsdataSource}
              pagination={false}
              bordered
              size="small"
            />
          </Col>

          <Col span={8} style={{ paddingRight: '15px' }}>
            <Table
              columns={billingColumns}
              dataSource={billingData}
              pagination={false}
              bordered
              size="small"
            />
          </Col>

          <Col span={8}>
            <Table
              columns={cardColumns}
              dataSource={cardData}
              pagination={false}
              bordered
              size="small"
            />
          </Col>
        </Row>

        {/* Purchase History Section */}
        <Row
          style={{ paddingLeft: '20px' }}
          className={styles.main + ' ' + styles.spaceItem}
        >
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
    ) : null)}
</Space>



          {/* Payment History Section */}
          <Space direction="vertical" size="small" className={styles.main + ' ' + styles.spaceItem}>
            <Row justify="space-between" align="middle">
              <Col>
                <Title level={4}>Payment History</Title>
              </Col>
            </Row>
            <Row justify="space-between" align="middle">
              <Col>
                <Title level={5}>Your Next Payments</Title>
              </Col>
              <Col>
                
              </Col>
            </Row>

            <Row className="mt-5">
              <Col span={24}>
                <Table
                  columns={subscriptionColumns}
                  dataSource={nextPaymentDetails}
                  pagination={false}
                  bordered
                  size="small"
                />
              </Col>
            </Row>
          </Space>
        </Space>
      </Spin>
    </div >
  );

}

export { DashboardTab };