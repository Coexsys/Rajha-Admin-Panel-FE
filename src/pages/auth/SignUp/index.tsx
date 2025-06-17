import React, { useState, useEffect } from 'react';
import { Space, Input, Flex, Alert, Checkbox, InputNumber, Typography, Button } from "antd";
import { IconUser } from "@tabler/icons-react";
import { useNavigate, useLocation, Link } from 'react-router-dom';
import axios from 'axios';
import styles from "./styles.module.css";

const { Text } = Typography;

function useQuery() {
  return new URLSearchParams(useLocation().search);
}

const SignUp = () => {
  const navigate = useNavigate();
  const query = useQuery();
  const path = `${process.env.REACT_APP_BASE_URL || ""}`;
  const baseURL = `${process.env.REACT_APP_BACKEND_URL || ""}api/`;
  const image_path = path + "/images/header_logo.jpg";

  const [formData, setFormData] = useState({
    email: '',
    company_name: '',
    acceptTerms: false,
    licenses: 5 // Default minimum licenses
  });

  const [errors, setErrors] = useState({
    email: '',
    company_name: '',
    acceptTerms: '',
    licenses: '',
    general: ''
  });

  const [loading, setLoading] = useState(false);
  const [planLoading, setPlanLoading] = useState(true);
  const [isPlanValid, setIsPlanValid] = useState(true);
  const [displayPlanName, setDisplayPlanName] = useState("");
  const [displayinterval, setDisplayinterval] = useState("");
  const [intervalPerUser, setIntervalPerUser] = useState("");
  const plan_id = query.get('plan_id');
  const [planDetails, setPlanDetails] = useState({
    planCode: '',
    planPrice: 0,
    isMonthly: false,
    trial_period: null
  });
  const [totalPrice, setTotalPrice] = useState(0);
  
  // Function to get display price (monthly equivalent for yearly plans)
  const getDisplayPrice = () => {
    if (planDetails.isMonthly) {
      return planDetails.planPrice;
    } else {
      // For yearly plans, show monthly equivalent
      return planDetails.planPrice / 12;
    }
  };

  // Function to get display price text
  const getDisplayPriceText = () => {
    const displayPrice = getDisplayPrice();
    if (planDetails.isMonthly) {
      return `${displayPlanName} at ${displayPrice.toFixed(2)} per user/month, Billed monthly`;
    } else {
      return `${displayPlanName} at ${displayPrice.toFixed(2)} per user/month, Billed annually`;
    }
  };
  
  // Fetch plan details using plan_id
  useEffect(() => {
    const fetchPlanDetails = async () => {
      if (!plan_id) {
        setErrors(prev => ({
          ...prev,
          general: 'No plan selected. Please go back and select a plan.'
        }));
        setIsPlanValid(false);
        setPlanLoading(false);
        return;
      }

      try {
        setPlanLoading(true);
        const response = await axios.get(`${baseURL}plans`);
        // const allPlans  = response.data;
        const allPlans = Object.values(response.data) as any[];
        const selectedPlan = allPlans.find((plan:any) => plan.plan_id === plan_id);
        console.log(selectedPlan);
        
        if (!selectedPlan) {
          setIsPlanValid(false);
          throw new Error('Selected plan not found');
        }
        
        // Update plan display name for better readability
        if (selectedPlan.interval_unit == 'months') {
          setDisplayPlanName('Project Cloud - Monthly Subscription');
          setDisplayinterval('Monthly');
          setIntervalPerUser('month');
        }else {
          setDisplayPlanName('Project Cloud - Yearly Subscription');
          setDisplayinterval('annually');
          setIntervalPerUser('year')
        }
        
        setPlanDetails({
          planCode: selectedPlan.plan_code,
          planPrice: parseFloat(selectedPlan.recurring_price),
          isMonthly: selectedPlan.plan_code.toLowerCase().includes('month'),
          trial_period: selectedPlan.trial_period
        });
        
        // Calculate initial total price using actual plan price (not display price)
        setTotalPrice(parseFloat(selectedPlan.recurring_price) * formData.licenses); 
      } catch (error) {
        setErrors(prev => ({
          ...prev,
          general: 'Invalid plan selected. Please go back and select a valid plan.'
        }));
        setIsPlanValid(false);
      } finally {
        setPlanLoading(false);
      }
    };

    fetchPlanDetails();
  }, [plan_id, baseURL]);
  
  
  // Calculate total price when licenses change (using actual plan price, not display price)
  useEffect(() => {
    setTotalPrice(planDetails.planPrice * formData.licenses);
  }, [formData.licenses, planDetails.planPrice]);

  const validateForm = () => {
    const newErrors = {
      email: '',
      company_name: '',
      acceptTerms: '',
      licenses: '',
      general: ''
    };

    // Email validation
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!formData.email) {
      newErrors.email = 'Email is required';
    } else if (!emailRegex.test(formData.email)) {
      newErrors.email = 'Please enter a valid email address';
    }

    // Company name validation
    if (!formData.company_name) {
      newErrors.company_name = 'Company name is required';
    }

    // Terms acceptance validation
    if (!formData.acceptTerms) {
      newErrors.acceptTerms = 'You must accept the Terms of Use';
    }

    // Licenses validation
    if (formData.licenses < 5) {
      newErrors.licenses = 'Minimum 5 licenses required at the time of upgrade';
    }

    setErrors(newErrors);
    return !Object.values(newErrors).some(error => error !== '');
  };

  const handleInputChange = (e:any) => {    
    const { name, value, type, checked } = e.target;
    setFormData(prev => ({
      ...prev,
      [name]: type === 'checkbox' ? checked : value
    }));
    // Clear error when user starts typing
    setErrors(prev => ({
      ...prev,
      [name]: '',
      general: ''
    }));
  };

  const handleLicensesChange = (value:any) => {
    setFormData(prev => ({
      ...prev,
      licenses: value || 5 // Ensure we always have at least 5 licenses
    }));
    setErrors(prev => ({
      ...prev,
      licenses: '',
      general: ''
    }));
  };
  
  let trialText = '';
  if (loading) {
    trialText = `Activating`;
  } else {
    trialText = 'Activate Trial';
  } 

  const handleSubmit = async (e:any) => {
    e.preventDefault();
    
    if (!validateForm()) {
      return;
    }

    setLoading(true);
    try {
      // Submit with the actual plan price (not display price)
      const response = await axios.post(baseURL + 'signup', {
        email: formData.email,
        company_name: formData.company_name,
        plan: planDetails.planCode,
        licenses: formData.licenses
      });
      
      navigate(path + `/auth/signup-confirmation`);
    } catch (error) {
      if (axios.isAxiosError(error) && error.response) {
        const serverErrors = error.response.data;
        
        // Handle Laravel validation errors
        if (error.response.status === 422) {
          const newErrors = {
            email: serverErrors.email?.[0] || '',
            company_name: serverErrors.company_name?.[0] || '',
            licenses: serverErrors.licenses?.[0] || '',
            general: ''
          };
          setErrors(prev => ({ ...prev, ...newErrors }));
        } else {
          // Handle other errors
          setErrors(prev => ({
            ...prev,
            general: error.response.data.message || 'An error occurred during signup'
          }));
        }
      } else {
        setErrors(prev => ({
          ...prev,
          general: 'An unexpected error occurred. Please try again.'
        }));
      }
    } finally {
      setLoading(false);
    }
  };

  // Show loading state while fetching plan details
  if (planLoading) {
    return (
      <Flex className={styles.loader}>
        <div>Loading plan details...</div>
      </Flex>
    );
  }

  // Show error message with login button if plan is not valid
  if (!isPlanValid) {
    return (
      <Flex className={styles.loader}>
        <Space direction="vertical" size="large" className={styles.side}>
          <Space direction="vertical" size="small" className={styles.main}>
            <img src={image_path} alt="logo" className={styles.logo} />
          </Space>
          
          <Space direction="vertical" size="small" className={styles.main}>
            <Alert
              message="Invalid Plan"
              description={errors.general || "The selected plan is not valid. Please go back and select a valid plan."}
              type="error"
              showIcon
              style={{ marginBottom: "20px" }}
            />
            
            <Link to={path + "/auth/signin"}  className={styles.link} >
              <button className={styles.submitbutton}>
                GO TO LOGIN
              </button>
            </Link>
          </Space>
        </Space>
      </Flex>
    );
  }

  return (
    <Flex className={styles.loader}>
      <Space direction="vertical" size="large" className={styles.side}>
        <Space direction="vertical" size="small" className={styles.main}>
          <img src={image_path} alt="logo" className={styles.logo} />
          <p className={styles.leading}>
            Plan Selected: <span><strong>{displayPlanName}</strong> at ${getDisplayPrice().toFixed(2)} per user/month, Billed {displayinterval.toLowerCase()}</span>
          </p>
          
          {/* Trial Benefits Section */}
          <div className={styles.trialBenefits}>
            <div className={styles.trialBenefitsDiv}>
              <Text strong className={styles.trialBenefitsText}>
              • Free 14-day trial.
              </Text>
            </div>
            <div  className={styles.trialBenefitsDiv}>
              <Text strong className={styles.trialBenefitsText}>
                • No credit card required during trial.
              </Text>
            </div>
            <div  className={styles.trialBenefitsDiv}>
              <Text strong className={styles.trialBenefitsText}>
                • Cancel anytime, No contracts.
              </Text>
            </div>
            <div className={styles.trialBenefitsDiv}>
              <Text strong className={styles.trialBenefitsText}>
                • Minimum 5 licenses required at the time of upgrade.
              </Text>
            </div>
          </div>
        </Space>

        <form onSubmit={handleSubmit} className="w-full">
          {errors.general && (
            <Alert
              message={errors.general}
              type="error"
              className="mb-4"
              closable
              onClose={() => setErrors(prev => ({ ...prev, general: '' }))}
            />
          )}
          
          {/* <Space direction="vertical" size="small" className={styles.main}>
            <p className={styles.leading}>
              <strong>Total Price: ${totalPrice.toFixed(2)}</strong>
            </p>
          </Space> */}
          
          <Space direction="vertical" size="small" className={styles.main}>
            <p className={styles.leading}>Email</p>
            <Input
              prefix={<IconUser size={18} />}
              size="large"
              name="email"
              value={formData.email}
              onChange={handleInputChange}
              status={errors.email ? 'error' : ''}
            />
            {errors.email && (
              <p className={styles.error}>{errors.email}</p>
            )}
          </Space>

          <Space direction="vertical" size="small" className={styles.main}>
            <p className={styles.leading}>Company Name</p>
            <Input
              size="large"
              name="company_name"
              value={formData.company_name}
              onChange={handleInputChange}
              status={errors.company_name ? 'error' : ''}
            />
            {errors.company_name && (
              <p className={styles.error}>{errors.company_name}</p>
            )}
          </Space>

          <Space direction="vertical" size="small" className={styles.main}>
            <Checkbox
              name="acceptTerms"
              checked={formData.acceptTerms}
              onChange={handleInputChange}
            >
              <span className="text-sm">
                I agree to the <a href="https://help.coexsys.com/coexsys-terms-of-use/" target="_blank" rel="noopener noreferrer">Terms of Use</a>
              </span>
            </Checkbox>
            {errors.acceptTerms && (
              <p className={styles.error}>{errors.acceptTerms}</p>
            )}
          </Space>

          <button
            type="submit"
            className={styles.submitbutton}
            disabled={loading}
            style={{ fontWeight: 'bold', color: 'white' }}
          >
            {trialText}
          </button>
        </form>
      </Space>
    </Flex>
  );
};

export default SignUp;