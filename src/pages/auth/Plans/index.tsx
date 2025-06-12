import React, { useEffect, useState } from 'react';
import axios from 'axios';
const baseURL = `${process.env.REACT_APP_BACKEND_URL || ""}api/`;
const path = `${process.env.REACT_APP_WINDOW_URL || ""}`;
import styles from "./styles.module.css";

interface Plan {
  plan_code: string;
  plan_id: string;
  name: string;
  recurring_price: number;
  interval_unit: string;
  trial_period: number;
  url: string;
  store_markup_description: string;
  status: string;
}

interface PlanTabProps {
  activeTab: string;
  onTabChange: (tab: string) => void;
}

const PlanTabs: React.FC<PlanTabProps> = ({ activeTab, onTabChange }) => {
  return (
    <div className={styles.planTabs}>
      <button
        className={`${styles.tabButton} ${activeTab === 'months' ? styles.active : ''}`}
        onClick={() => onTabChange('months')}
      >
        Monthly
      </button>
      <button
        className={`${styles.tabButton} ${activeTab === 'years' ? styles.active : ''}`}
        onClick={() => onTabChange('years')}
      >
        Yearly
      </button>
    </div>
  );
};

const PlanCard: React.FC<{ plan: Plan }> = ({ plan }) => {
  const features = plan.store_markup_description
    ? plan.store_markup_description.split('|')
    : [];

  const handleSubscribe = () => {
    window.location.href = path+`/auth/signup?plan_id=${plan.plan_id}`;
  };

  const trialText = plan.trial_period > 0
    ? `${plan.trial_period} DAYS TRIAL`
    : 'SUBSCRIBE NOW';

  return (
    <div className={styles.planCard}>
      <div className={styles.planHeader}>
        {plan.name}
      </div>
      <div className={styles.planPrice}>
        <div className={styles.price}>${plan.recurring_price.toFixed(2)}</div>
        <div className={styles.billingCycle}>
          Billed {plan.interval_unit === 'months' ? 'Monthly' : 'Yearly'}
        </div>
      </div>
      <button className={styles.trialBtn} onClick={handleSubscribe}>
        {trialText}
      </button>
      <div className={styles.features}>
        {features.length > 0 ? (
          features.map((feature, index) => (
            <div key={index} className={styles.feature}>
              <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                <polyline points="20 6 9 17 4 12"></polyline>
              </svg>
              {feature.trim()}
            </div>
          ))
        ) : (
          <div className={styles.feature}>No features listed</div>
        )}
      </div>
    </div>
  );
};

const Plans: React.FC = () => {
  const [plans, setPlans] = useState<Plan[]>([]);
  const [loading, setLoading] = useState<boolean>(true);
  const [error, setError] = useState<string | null>(null);
  const [activeTab, setActiveTab] = useState<string>('months');

  // Fetch plans from Laravel backend
  const fetchPlans = async () => {
    try {
      setLoading(true);
      const response = await axios.get(`${baseURL}plans`);
      const plansData = response.data || [];
      
      // Filter out plans that are not active
      const activePlans = (Object.values(plansData) as Plan[]).filter(
        (plan: Plan) => plan.status === 'active'
      );
      
      setPlans(activePlans);
      setLoading(false);
    } catch (error) {
      console.error('Error fetching plans:', error);
      setError('Failed to load subscription plans. Please try again later.');
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchPlans();
  }, []);

  // Filter plans based on active tab
  const filteredPlans = plans.filter(plan => plan.interval_unit === activeTab);

  if (loading) {
    return <div className={styles.loading}>Loading plans...</div>;
  }

  if (error) {
    return <div className={styles.error}>{error}</div>;
  }

  return (
    <div className={styles.plansContainer}>
      <PlanTabs activeTab={activeTab} onTabChange={setActiveTab} />
      
      {filteredPlans.length > 0 ? (
        <div className={styles.plansGrid}>
          {filteredPlans.map((plan) => (
            <PlanCard key={plan.plan_id} plan={plan} />
          ))}
        </div>
      ) : (
        <div className={styles.noPlans}>
          No {activeTab === 'months' ? 'monthly' : 'yearly'} plans available.
        </div>
      )}
      
    </div>
  );
};

export default Plans;