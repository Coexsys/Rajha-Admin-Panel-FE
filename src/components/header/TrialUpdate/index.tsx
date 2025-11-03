import React, { useState, useContext, useCallback, useEffect } from 'react';
import { Button, Modal, Card, Input, message } from "antd";
import { GlobalContext } from "../../../lib/context";
import axios from 'axios';

interface Profile {
  is_trial: boolean;
  trial_remaining_days: number;
}

// interface CardDetails {
//   cardNumber: string;
//   expiryDate: string;
//   cvv: string;
// }

const TrialUpdate: React.FC = () => {
  const token = localStorage.getItem('cxspsa') || '';
  const baseURL = `${process.env.REACT_APP_BACKEND_URL || ""}api/`;
  const { profile, setProfile } = useContext(GlobalContext);
  const [isModalVisible, setIsModalVisible] = useState<boolean>(false);
  const [isLoading, setIsLoading] = useState(false);

  useEffect(() => {
    const urlParams = new URLSearchParams(window.location.search);
    const hostedPageId = urlParams.get('hostedpage_id');
    
    if (hostedPageId) {
      const messageInstance = message.success({
        content: "Thank you for upgrading your trial. Your subscription details have been updated and an email has been sent.",
        duration: 5, // Show for 5 seconds
      });

      // Optional: Clean up the URL by removing the parameter after showing the message
      setTimeout(() => {
        const newUrl = window.location.pathname;
        window.history.replaceState({}, document.title, newUrl);
      }, 100); // Small delay to ensure message is shown first
    }
  }, []);


  // Ensure the component only renders for trial users
  useEffect(() => {
    console.log(profile?.hasCard === false && profile?.is_trial === true)
    if (profile?.hasCard === false && profile?.is_trial === true && profile?.trial_remaining_days <=1) {
      setIsModalVisible(true);
    }
  }, [profile]);
  if (profile?.hasCard === true) {
    return null;
    
  }
  // if (!profile?.is_trial) {
  //   return null;
  // }

  const showModal = (): void => {
    setIsModalVisible(true);
  };

  const handleOk = useCallback(async () => {
    // const isValid = validateForm();
    // if (isValid) {
      setIsLoading(true);
      try {
        // const formDataToSend = new FormData();
        // formDataToSend.append('card_number', cardDetails.cardNumber);
        // formDataToSend.append('expiry_date', cardDetails.expiryDate);
        // formDataToSend.append('cvv', cardDetails.cvv);

        const response = await axios.post(baseURL + 'upgrade-subscription', {},{
          headers: {
            'Content-Type': 'application/json',
            'Authorization': `Bearer ${token}`,
          },
        });

        if (response.data.success) {
          const hostedPageUrl = response.data.hostedpage_url;

          if (hostedPageUrl) {
            // Redirect to the hosted page URL
            window.location.href = hostedPageUrl;
            // window.open(hostedPageUrl, '_blank');
          } else {
            // If no hosted page URL, handle success normally
            message.success('Subscription upgraded successfully');
            setProfile(response.data.user);
            setIsModalVisible(false);
          }
        } else {
          message.error(response.data.message || 'Upgrade failed');
        }
      } catch (error) {
        if (axios.isAxiosError(error) && error.response) {
          message.error(error.response.data.message || 'Upgrade failed');
        } else {
          message.error('An error occurred while upgrading subscription');
        }
      } finally {
        setIsLoading(false);
      }
    // }
  }, [setProfile, token]);



  const handleCancel = (): void => {
    setIsModalVisible(false);
  };

  return (
    <div style={{ padding: "10px", width: "300px", textAlign: "center" }}>
      <Button size="small" onClick={showModal} style={{  backgroundColor: '#c30a6e',
                borderColor: '#c30a6e', color:'white',
                boxShadow: '0 2px 4px rgba(0,0,0,0.1)',
                 marginLeft: '10px' }}
      >
        <b>UPGRADE</b>
      </Button>

      <div
        style={{
          marginTop: "10px",
          color: "red",
          fontWeight: "500",
          fontSize: "smaller",
        }}
      >
        {profile.trial_remaining_days} days trial remaining
      </div>

      <Modal
        title="Upgrade Your Plan"
        open={isModalVisible}
        confirmLoading={isLoading}
        closable={profile?.trial_remaining_days !== 1 || profile?.hasCard == true} // Make it closable only if days are not zero
        onCancel={() => {
          if (profile?.trial_remaining_days !== 1 || profile?.hasCard == true) {
            setIsModalVisible(false);
            // setErrors({ cardNumber: "", expiryDate: "", cvv: "" }); 
          }
        }} // Close modal only if closable
        footer={
            <Button type="primary" onClick={handleOk}  disabled={isLoading}>
              {isLoading ? 'Upgrading...' : 'Upgrade Now'}
            </Button>
        } 
      >
      </Modal>
    </div>
  );
};

export { TrialUpdate };

