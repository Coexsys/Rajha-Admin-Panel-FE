import { Flex, Button, message } from "antd";
import { IconHelp } from "@tabler/icons-react";
import { QuestionCircleOutlined } from '@ant-design/icons';
import { Notification, ProfileButton } from "../../components/header";
import { TrialUpdate } from "../../components/header";
import { IconButton } from "../../components/common/index";
import { GlobalContext } from "../../lib/context";
import styles from "./styles.module.css";
import React, { useState, useEffect, useContext } from 'react';

const imageBaseURL = `${process.env.REACT_APP_IMAGE_URL || ""}`;
  const baseURL = `${process.env.REACT_APP_BACKEND_URL || ""}api/`;

const getFileNameFromPath = (imagePath: string) => {
  return imagePath ? imagePath.split('/').pop() || "" : "";
};

interface HeaderProps {
  onHelpClick?: () => void;
  showHelp?: boolean;
}

const Header: React.FC<HeaderProps> = ({ onHelpClick, showHelp = false }) => {
  const { profile } = useContext(GlobalContext);
  const [logo, setLogo] = useState(null);
  const [currentDashboardTab, setCurrentDashboardTab] = useState("1");
  const [isOnDashboardPage, setIsOnDashboardPage] = useState(false);
  const [loading, setLoading] = useState(false);
  
  const path = `${process.env.REACT_APP_BASE_URL || ""}`;
  const image_path = path + "/images/header_logo.jpg";
  
  // Get token from localStorage or context
  const token = localStorage.getItem('cxspsa') || profile?.token;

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
          window.open(result.redirect_url, '_blank');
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

  useEffect(() => {
    // Retrieve the image from localStorage
    const storedLogo = profile.company_logo;
    const UpdatedLogo = localStorage.getItem('company_logo') || '';
    if (UpdatedLogo) {
      setLogo(UpdatedLogo);
    } else {
      setLogo(storedLogo);
    }
  }, []);

  useEffect(() => {
    // Check if we're on the dashboard page
    const currentPath = window.location.pathname;
    const isDashboard = currentPath.includes('/dashboard');
    setIsOnDashboardPage(isDashboard);

    // Listen for dashboard tab changes
    const handleTabChange = (event: CustomEvent) => {
      setCurrentDashboardTab(event.detail.activeTab);
    };

    window.addEventListener('dashboardTabChange' as any, handleTabChange);

    return () => {
      window.removeEventListener('dashboardTabChange' as any, handleTabChange);
    };
  }, []);

  const handleHelpClick = () => {
    if (isOnDashboardPage) {
      // If we're on dashboard page but not on Dashboard tab, switch to it first
      if (currentDashboardTab !== "1") {
        // Dispatch event to switch to Dashboard tab
        window.dispatchEvent(new CustomEvent('switchToDashboardTab', {
          detail: { targetTab: "1" }
        }));
        
        // Wait for tab switch to complete, then start tour
        setTimeout(() => {
          window.dispatchEvent(new CustomEvent('startCompleteDashboardTour'));
        }, 300);
      } else {
        // Already on Dashboard tab, start tour immediately
        window.dispatchEvent(new CustomEvent('startCompleteDashboardTour'));
      }
    }
    
    // Call the passed callback if it exists
    if (onHelpClick) {
      onHelpClick();
    }
  };

  // Show help button when on dashboard page AND profile is not trial
  const shouldShowHelp = (showHelp || isOnDashboardPage);

  return (
    <header className={styles.header}>
      <div className="d-flex justify-between items-center h-15 container">
        {logo ? (
          <a
            href={`${process.env.REACT_APP_BASE_URL || ""}/dashboard`}
            className={styles.logo}
          >
            <img 
              src={imageBaseURL + getFileNameFromPath(logo)}
              alt="COEXSYS"
              className={styles.companyLogo}
            />
          </a>
        ) : (
          <a
            href={`${process.env.REACT_APP_BASE_URL || ""}/`}
            className={styles.logo}
          >
            <img src={image_path} alt="COEXSYS" style={{height:"40px"}} />
          </a>
        )}
                
        <Button
          type="primary"
          size="small"
          href={`${process.env.REACT_APP_PSA_URL || ""}/`}
        >
          Dashboard
        </Button>
                
        <TrialUpdate/>
                
        <Flex align="center" gap={4}>
          {/* Show update subscription button for trial users */}
          {profile?.is_trial === true && (
            <Button
              type="primary"
              onClick={updateSubscription}
              disabled={loading}
                style={{ 
                backgroundColor: '#c30a6e',
                borderColor: '#c30a6e',
                boxShadow: '0 2px 4px rgba(0,0,0,0.1)',
                 marginLeft: '10px'
              }}
            >
              {loading ? ' Updating...' : ' Update Card'}
            </Button>
          )}
          
          <Button
            type="link"
            href={`${process.env.REACT_APP_BASE_URL || ""}/dashboard`}
          >
            Admin Workbench
          </Button>
                    
          {/* <Notification /> */}
                    
          {/* Show help button when on dashboard page AND user is not on trial */}
          {shouldShowHelp && (
            <Button
              type="primary"
              shape="circle"
              icon={<QuestionCircleOutlined />}
              onClick={handleHelpClick}
              title="Start complete guided tour"
              style={{ 
                backgroundColor: '#c30a6e',
                borderColor: '#c30a6e',
                boxShadow: '0 2px 4px rgba(0,0,0,0.1)'
              }}
            />
          )}
                    
          <ProfileButton />
        </Flex>
      </div>
    </header>
  );
};

export default Header;