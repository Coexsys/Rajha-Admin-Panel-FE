import { Tabs, Button } from "antd";
import type { TabsProps } from "antd";
import React, { useState, useEffect, useContext } from "react";
import {
  DashboardTab,
  ManageSubscriptionsTab,
  TechSupportTab,
  PaymentHistoryTab,
  AccountInformationTab,
  HolidayCalendarTab,
} from "../../components/dashboard";
import styles from "./styles.module.css";
import { driver } from "driver.js";
import "driver.js/dist/driver.css";
import { GlobalContext } from "../../lib/context";

interface DashboardProps {
  // No longer need showTour prop since we're using profile context
}

const Dashboard: React.FC<DashboardProps> = () => {
  const [activeKey, setActiveKey] = useState("1");
  const [isSwitchingForTour, setIsSwitchingForTour] = useState(false);
  const [hasShownAutoTour, setHasShownAutoTour] = useState(false);
  const { profile, setProfile } = useContext(GlobalContext);
  
  // Check if user is on trial
  const isTrialUser = profile?.is_trial === true || profile?.is_trial === 1;
  
  // Updated logic: Show tour for both trial and non-trial users when profile.show_tour is 1
  const shouldShowTour = profile?.show_tour === 1 || profile?.show_tour === true;
  
  console.log("isTrialUser:", isTrialUser);
  console.log("shouldShowTour value:", shouldShowTour);
  console.log("profile.show_tour:", profile?.show_tour);
  console.log("profile.is_trial:", profile?.is_trial);

  // Add custom data attributes to tabs for better targeting
  const items: TabsProps["items"] = [
    {
      key: "1",
      label: <span data-tour-id="dashboard-tab">Dashboard</span>,
      children: <DashboardTab />,
    },
    {
      key: "2", 
      label: <span data-tour-id="manage-subscriptions-tab">Manage Subscriptions</span>,
      children: <ManageSubscriptionsTab />,
    },
    {
      key: "3",
      label: <span data-tour-id="tech-support-tab">Tech Support</span>,
      children: <TechSupportTab />,
    },
    {
      key: "4",
      label: <span data-tour-id="holiday-calendar-tab">Holiday Calendar</span>,
      children: <HolidayCalendarTab />,
    },
  ];

  // Get tour steps based on user type
  const getTourSteps = () => {
    // Base steps that all users see
    const baseSteps = [
      {
        element: 'body',
        popover: {
          title: 'Welcome to Your Dashboard!',
          description: 'This is your main Admin-Dashboard where you can manage all aspects of your account and subscriptions. Let\'s take a comprehensive tour of all the features.',
          side: "top" as const,
          align: 'start' as const
        }
      },
      {
        element: '[data-tour-id="dashboard-tab"]',
        popover: {
          title: 'Dashboard Tab',
          description: 'This is the main Dashboard tab where you can view your subscription overview, plan details, billing information, and payment history.',
          side: "bottom" as const,
          align: 'start' as const
        }
      },
      {
        element: '[data-tour-id="manage-subscriptions-tab"]',
        popover: {
          title: 'Manage Subscriptions',
          description: 'The manage subscriptions tab allows user administration, add new users here, or inactivate existing user accounts and change access roles.',
          side: "bottom" as const,
          align: 'start' as const
        }
      },
      {
        element: '[data-tour-id="tech-support-tab"]',
        popover: {
          title: 'Tech Support',
          description: 'Need help? Access technical support, submit tickets, and get assistance with any issues you encounter.',
          side: "bottom" as const,
          align: 'start' as const
        }
      },
      {
        element: '[data-tour-id="holiday-calendar-tab"]',
        popover: {
          title: 'Holiday Calendar',
          description: 'View and manage holiday schedules, important dates, and calendar events that affect your business operations.',
          side: "bottom" as const,
          align: 'start' as const
        }
      },
      {
        element: '[data-intro="my-projects-button"]',
        popover: {
          title: 'My Projects',
          description: 'Click here to access your active projects, create new ones, manage your project. Use my project workbench to manage all your projects in one place.',
          side: "bottom" as const,
          align: 'start' as const
        }
      }
    ];

    // Billing-related steps that trial users should skip
    const billingSteps = [
      {
        element: '[data-intro="plan-details"]',
        popover: {
          title: 'Plan Details Section',
          description: 'Here you can view your current subscription plan details including plan name, billing cycle, and license information. This section shows comprehensive information about your active subscription.',
          side: "bottom" as const,
          align: 'start' as const
        }
      },
      {
        element: '[data-intro="billing-details"]',
        popover: {
          title: 'Billing Information',
          description: 'This section displays your billing details including next billing date, renewal status, and total amount. You can track when your next payment is due and manage your billing preferences.',
          side: "bottom" as const,
          align: 'start' as const
        }
      },
      {
        element: '[data-intro="card-details"]',
        popover: {
          title: 'Payment Method',
          description: 'View your saved payment method details including card type, masked card number, and expiry date. This helps you keep track of which payment method is being used for your subscriptions.',
          side: "bottom" as const,
          align: 'start' as const
        }
      },
      {
        element: '[data-intro="purchase-history"]',
        popover: {
          title: 'License Purchase History',
          description: 'Track all your license purchases with detailed transaction information including transaction IDs, dates, types, status, and amounts. This provides a complete audit trail of your license acquisitions.',
          side: "top" as const,
          align: 'start' as const
        }
      },
    ];

    // Final steps that all users see
    const finalSteps = [
      {
        element: '[data-intro="payment-history"]',
        popover: {
          title: 'Payment History & Next Payments',
          description: isTrialUser 
            ? 'This section will show your payment information once you upgrade from your trial account.'
            : 'Monitor your upcoming payments and view historical payment information. This section shows your next scheduled payments with plan details, payment dates and payment amounts.',
          side: "top" as const,
          align: 'start' as const
        }
      },
      {
        element: '[data-intro="update-card"]',
        popover: {
          title: 'Update Card Details',
          description: 'Use this button to update your payment method. This will redirect you to a secure payment page where you can modify your billing information.',
          side: "bottom" as const,
          align: 'start' as const
        }
      },
    ];

    // For trial users, skip billing steps
    if (isTrialUser) {
      return [...baseSteps, ...finalSteps];
    } else {
      return [...baseSteps, ...billingSteps, ...finalSteps];
    }
  };

  // Complete Dashboard tour that targets individual tabs
  const startCompleteDashboardTour = () => {
    const tourSteps = getTourSteps();

    const driverObj = driver({
      showProgress: true,
      steps: tourSteps,
      nextBtnText: 'Next →',
      prevBtnText: '← Previous',
      doneBtnText: 'Done!',
      showButtons: ['next', 'previous', 'close'],
      onDestroyed: () => {
        console.log(`Complete dashboard tour completed for ${isTrialUser ? 'trial' : 'regular'} user`);
        // Mark that auto tour has been shown to prevent showing it again
        if (shouldShowTour && !hasShownAutoTour) {
          setHasShownAutoTour(true);
        }
      }
    });

    driverObj.drive();
  };

  // Original main dashboard tour for header trigger (navigation focused)
  const startMainDashboardTour = () => {
    const driverObj = driver({
      showProgress: true,
      steps: [
        {
          element: '[data-intro="main-dashboard"]',
          popover: {
            title: 'Welcome to Your Dashboard!',
            description: 'This is your main dashboard where you can manage all aspects of your account and subscriptions. Let\'s explore the navigation first.',
            side: "bottom" as const,
            align: 'start' as const
          }
        },
        {
          element: '[data-tour-id="dashboard-tab"]',
          popover: {
            title: 'Dashboard Tab',
            description: 'This is the main Dashboard tab - currently active. Here you view subscription overview and account details.',
            side: "bottom" as const,
            align: 'start' as const
          }
        },
        {
          element: '[data-tour-id="manage-subscriptions-tab"]',
          popover: {
            title: 'Manage Subscriptions',
            description: 'Click here to manage your subscriptions and billing preferences.',
            side: "bottom" as const,
            align: 'start' as const
          }
        },
        {
          element: '[data-tour-id="tech-support-tab"]',
          popover: {
            title: 'Tech Support',
            description: 'Access technical support and submit help tickets.',
            side: "bottom" as const,
            align: 'start' as const
          }
        },
        {
          element: '[data-tour-id="holiday-calendar-tab"]',
          popover: {
            title: 'Holiday Calendar',
            description: 'View and manage holiday schedules and important dates.',
            side: "bottom" as const,
            align: 'start' as const
          }
        },
        {
          element: '[data-intro="my-projects-button"]',
          popover: {
            title: 'My Projects',
            description: 'Click here to access your active projects and work on your tasks.',
            side: "bottom" as const,
            align: 'start' as const
          }
        }
      ],
      nextBtnText: 'Next →',
      prevBtnText: '← Previous',
      doneBtnText: 'Continue to Dashboard Details →',
      showButtons: ['next', 'previous', 'close'],
      onDestroyed: () => {
        // After main tour, start the dashboard tab specific tour
        setTimeout(() => {
          window.dispatchEvent(new CustomEvent('startDashboardTour'));
        }, 500);
      }
    });

    driverObj.drive();
  };

  const handleTabChange = (key: string) => {
    setActiveKey(key);
    
    // Communicate the active tab to the header via custom event
    window.dispatchEvent(new CustomEvent('dashboardTabChange', {
      detail: { activeTab: key }
    }));

    // Only start individual tours for manual tab changes, not programmatic ones
    if (key === "1" && !isSwitchingForTour) {
      // Dashboard tab - trigger the DashboardTab tour after a short delay
      setTimeout(() => {
        window.dispatchEvent(new CustomEvent('startDashboardTour'));
      }, 100);
    }
  };

  // Function to handle tab switching from external events
  const handleTabSwitch = (event: CustomEvent) => {
    const targetTab = event.detail.targetTab;
    
    // Set flag to indicate this is a programmatic tab switch for tour purposes
    setIsSwitchingForTour(true);
    
    setActiveKey(targetTab);
    
    // Communicate the active tab to the header via custom event
    window.dispatchEvent(new CustomEvent('dashboardTabChange', {
      detail: { activeTab: targetTab }
    }));
    
    // Clear the flag after a short delay
    setTimeout(() => {
      setIsSwitchingForTour(false);
    }, 500);
  };

  // Initialize the tab communication on mount
  useEffect(() => {
    // Send initial tab state
    window.dispatchEvent(new CustomEvent('dashboardTabChange', {
      detail: { activeTab: activeKey }
    }));

    // Listen for main dashboard tour trigger (from header)
    const handleStartMainTour = () => {
      startMainDashboardTour();
    };

    // Listen for complete dashboard tour trigger (new comprehensive tour)
    const handleStartCompleteTour = () => {
      startCompleteDashboardTour();
    };

    // Listen for tab switch requests
    const handleSwitchToDashboardTab = (event: CustomEvent) => {
      handleTabSwitch(event);
    };

    window.addEventListener('startMainDashboardTour', handleStartMainTour);
    window.addEventListener('startCompleteDashboardTour', handleStartCompleteTour);
    window.addEventListener('switchToDashboardTab', handleSwitchToDashboardTab);

    // Cleanup
    return () => {
      window.removeEventListener('startMainDashboardTour', handleStartMainTour);
      window.removeEventListener('startCompleteDashboardTour', handleStartCompleteTour);
      window.removeEventListener('switchToDashboardTab', handleSwitchToDashboardTab);
    };
  }, []);

  // Auto-start tour for users when profile.show_tour is 1 (both trial and regular users)
  useEffect(() => {
    console.log('Auto tour useEffect triggered:', { 
      shouldShowTour, 
      hasShownAutoTour, 
      profileShowTour: profile?.show_tour,
      profileExists: !!profile,
      isTrialUser
    });
    
    // Start tour if:
    // 1. profile exists and is loaded
    // 2. show_tour is 1 or true (for both trial and regular users)
    // 3. tour hasn't been shown yet in this session
    if (profile && shouldShowTour && !hasShownAutoTour) {
      // Add a small delay to ensure all components are rendered
      const timer = setTimeout(() => {
        console.log(`Starting auto tour for ${isTrialUser ? 'trial' : 'regular'} user...`);
        setHasShownAutoTour(true); // Set this immediately to prevent multiple triggers
        startCompleteDashboardTour();
      }, 1500); // 1.5 second delay to ensure everything is loaded

      return () => clearTimeout(timer);
    }
  }, [profile, shouldShowTour, hasShownAutoTour, isTrialUser]); // Watch for profile changes

  return (
    <div data-intro="main-dashboard">
      <Tabs 
        defaultActiveKey="1" 
        activeKey={activeKey}
        items={items} 
        tabPosition="top"
        onChange={handleTabChange}
        tabBarExtraContent={{
          right: (
            <div style={{ marginRight: "0px" }} data-intro="my-projects-button">
              <Button type="primary" danger ghost href={`${process.env.REACT_APP_PSA_URL || ""}/navigation`}>
                My Projects
              </Button>
            </div>
          ),
        }}
      />
    </div>
  );
};

export default Dashboard;