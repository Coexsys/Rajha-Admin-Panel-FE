import { useContext, useState, useEffect } from "react";
import { Link } from "react-router-dom";
import { Card, Button, Input } from "../../../components/common";
import { Checkbox, message, Alert } from 'antd';
import { GlobalContext } from "../../../lib/context";
import { IconMail, IconLock, IconShieldLock } from "@tabler/icons-react";
import request from "../../../utils/request";
import { useNavigate, useLocation } from 'react-router-dom';
import axios from 'axios';
import styles from "./styles.module.css";
import { TrialUpdate } from "../../../components/header";

type FieldType = {
  email: string;
  password: string;
  other: string;
  otp?: string;
  isTrialExpired?: boolean;
  isTrialPeriodExpired?: boolean;
};

const SignIn = () => {
  const { setAuth, setCurrentProject, setProjects, setProfile, setOwners } =
    useContext(GlobalContext);
  const navigate = useNavigate();
  const location = useLocation();
  const [error, setError] = useState<FieldType>({
    email: "",
    password: "",
    otp: "",
    other: "",
    isTrialExpired: false,
    isTrialPeriodExpired: false,
  });
  const [loading, setLoading] = useState<boolean>(false);
  const [resetLoading, setResetLoading] = useState<boolean>(false);
  const [upgradeLoading, setUpgradeLoading] = useState<boolean>(false);
  const [reactivateLoading, setReactivateLoading] = useState<boolean>(false);
  const [rememberMe, setRememberMe] = useState<boolean>(false);
  const [showOTP, setShowOTP] = useState(false);
  const [credentials, setCredentials] = useState({
    email: "",
    password: "",
  });
  const [otp, setOtp] = useState("");
  const path = `${process.env.REACT_APP_BASE_URL || ""}`;
  const image_path = path + "/images/header_logo.jpg";
  const baseURL = process.env.REACT_APP_API_BASE_URL || '';
  const plans_url = `${process.env.REACT_APP_PLAN_URL || ""}`;


  // Check for hostedpage_id in URL on component mount
  useEffect(() => {
    const urlParams = new URLSearchParams(location.search);
    const hostedPageId = urlParams.get('hostedpage_id');
    if (hostedPageId) {
      message.success({
        content: "Thank you for upgrading your trial. Your subscription details have been updated and an email has been sent. Please sign in again using your credentials below",
        duration: 5, // Show for 5 seconds
      });

      // Optional: Clean up the URL by removing the parameter after showing the message
      setTimeout(() => {
        const newUrl = window.location.pathname;
        window.history.replaceState({}, document.title, newUrl);
      }, 100); // Small delay to ensure message is shown first
    }
  }, [location.search]);

  // Function to check if error message indicates trial-related issues
  const checkTrialError = (errorMessage: string) => {
    const trialMessages = [
      "Valid credit card information is required.",
      "You have 1 day remaining in your trial.",
      "Your Subscription had been Trial Expired."
    ];

    return trialMessages.some(msg => errorMessage.includes(msg));
  };

  // Upgrade subscription function
  const handleUpgradeSubscription = async () => {
    try {
      setUpgradeLoading(true);

      const formData = new FormData();
      formData.append('email', credentials.email);

      const response = await axios.post(baseURL + 'update-card-details', formData, {
        headers: {
          'Content-Type': 'application/json',
        },
      });

      if (response.data.success) {
        const hostedPageUrl = response.data.hostedpage_url;

        if (hostedPageUrl) {
          window.location.href = hostedPageUrl;
        } else {
          message.success('Subscription upgraded successfully');
          setProfile(response.data.user);
          // Clear the trial expired error after successful upgrade
          setError(prev => ({
            ...prev,
            other: "",
            isTrialExpired: false,
            isTrialPeriodExpired: false,
          }));
        }
      } else {
        message.error(response.data.message || 'Upgrade failed');
      }
    } catch (error) {
      console.error('Upgrade subscription error:', error);
      message.error('An error occurred while upgrading subscription');
    } finally {
      setUpgradeLoading(false);
    }
  };

  const handleLogin = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();

    try {
      setLoading(true);
      const result: any = await request.post("auth/login", {
        ...credentials,
        rememberMe,
      });
      setError({
        email: "",
        password: "",
        other: "",
        otp: "",
        isTrialExpired: false,
        isTrialPeriodExpired: false
      });
      setShowOTP(true);
    } catch (error: any) {
      if (error.target && error.target.trim() !== "") {
        setError({
          email: "",
          password: "",
          other: "",
          otp: "",
          isTrialExpired: false,
          isTrialPeriodExpired: false,
          [error.target]: error.message,
        });
      } else {
        const errorMessage = error.message || error.error || '';
        const isTrialError = checkTrialError(errorMessage);

        setError({
          email: "",
          password: "",
          other: errorMessage,
          otp: "",
          isTrialExpired: isTrialError,
          isTrialPeriodExpired: isTrialError,
        });
      }
    } finally {
      setLoading(false);
    }
  };

  const handleOTPVerify = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();

    try {
      setLoading(true);
      const result: any = await request.post("auth/login/verify-otp", {
        ...credentials,
        otp,
      });
      setError({
        email: "",
        password: "",
        otp: "",
        other: "",
        isTrialExpired: false,
        isTrialPeriodExpired: false
      });
      request.setToken(result.token);
      setAuth(true);
      setProfile(result.user);
      setCurrentProject(result.projects[0]);
      setProjects(result.projects);
      setOwners(result.owners);
      console.log(result.user?.hasCard === false && result.user?.is_trial === true)
      if (result.user?.hasCard === false) {
        if (result.user?.is_trial === true) {
          <TrialUpdate />
        }
      }
      // if (result.user?.hasCard === false && result.user?.is_trial === true) {
      //   <TrialUpdate />
      // }
    } catch (error: any) {
      if (error.target && error.target.trim() !== "") {
        setError(prev => ({
          ...prev,
          [error.target]: error.message,
          isTrialExpired: false,
          isTrialPeriodExpired: false,
        }));
      } else {
        let errorMessage = error.error || error.message || '';
        console.log(errorMessage);

        const isTrialError = checkTrialError(errorMessage);

        setError(prev => ({
          ...prev,
          other: errorMessage,
          isTrialExpired: isTrialError,
          isTrialPeriodExpired: isTrialError,
        }));
      }
    } finally {
      setLoading(false);
    }
  };

  const resendOTP = async () => {
    try {
      setResetLoading(true);
      await request.post("auth/login/resend-otp", credentials);
      message.success('OTP sent successfully');
    } catch (error: any) {
      setError(prev => ({
        ...prev,
        other: "Failed to resend OTP. Please try again.",
        isTrialExpired: false,
        isTrialPeriodExpired: false,
      }));
    } finally {
      setResetLoading(false);
    }
  };

  const handleLoginPageClick = () => {
    navigate(`${path}/auth/signin`);
  };

  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const { name, value } = e.target;
    setCredentials(prev => ({
      ...prev,
      [name]: value,
    }));
  };

  // Component to render error messages
  const renderErrorMessage = () => {
    if (!error.other) return null;

    // Check if this is a trial-related error
    const isTrialError = error.isTrialExpired || error.isTrialPeriodExpired || checkTrialError(error.other);

    if (isTrialError) {
      // Special styling for trial-related errors
      return (
        <div>
          <div className={styles.trialErrors}>
            {error.other}
            <div style={{ marginTop: '8px' }}>
              Please{' '}
              <button
                onClick={handleUpgradeSubscription}
                disabled={upgradeLoading}
                style={{
                  textDecoration: 'underline',
                  color: '#066fd1',
                  background: 'inherit',
                  border: 'none',
                  cursor: upgradeLoading ? 'not-allowed' : 'pointer',
                  padding: '2px 4px',
                  borderRadius: '4px',
                  fontWeight: 'bold',
                }}
              >
                {upgradeLoading ? 'Updating...' : 'Upgrade your Subscription'}
              </button>{' '}
              of your subscription to continue using Coexys Project Cloud.
            </div>
          </div>
          <Link to={`${path}`} className="mb-2 text-center text-primary">
            Click here to login page
          </Link>
        </div>
      );
    }

    // Default styling for all other errors
    return (
      <div>
        <div className="bg-danger mb-6 px-4 py-3 text-white">
          {error.other}
        </div>
        <Link to={`${path}`} className="mb-2 text-center text-primary">
          Click here to login page
        </Link>
      </div>
    );
  };

  // Check if trial-related errors are present
  const hasTrialError = error.isTrialExpired || error.isTrialPeriodExpired || (error.other && checkTrialError(error.other));

  return (
    <div className="d-flex flex-column justify-center items-center h-screen">
      <Card width={400} className={styles.loginContainer}>
        <div className={styles.logoContainer}>
          <img
            src={image_path}
            alt="Logo"
            className={styles.logo}
            style={{ textAlign: "center" }}
          />
        </div>
        <p className="mb-6 text-center title">
          {showOTP ? "Enter OTP" : "Login to your account"}
        </p>

        {!showOTP ? (
          <form onSubmit={handleLogin}>
            <p className="mb-2">Email</p>
            <Input
              type="text"
              name="email"
              value={credentials.email}
              onChange={handleInputChange}
              mb={16}
              prefix={<IconMail size={18} color="#666" />}
              error={error.email}
              block
            />
            <p className="mb-2">Password</p>
            <Input
              type="password"
              name="password"
              value={credentials.password}
              onChange={handleInputChange}
              mb={24}
              prefix={<IconLock size={18} color="#666" />}
              error={error.password}
              block
            />
            <Checkbox
              checked={rememberMe}
              onChange={(e) => setRememberMe(e.target.checked)}
              className="mb-16"
            >
              Keep me signed in
            </Checkbox>

            {renderErrorMessage()}

            {/* Hide Sign in button if there's any error */}
            {!error.other && (
              <Button type="submit" disabled={loading} block>
                {loading ? 'Signing in...' : 'Sign in'}
              </Button>
            )}
          </form>
        ) : (
          <form onSubmit={handleOTPVerify}>
            <p className="mb-2">Enter OTP sent to your email</p>
            <Alert
              message="Your OTP has been sent to your registered email. It is valid for 15 minutes, after which you'll need to log in again."
              type="warning"
              showIcon
              className="mb-4 text-sm"
            />
            <Input
              type="text"
              value={otp}
              onChange={(e) => setOtp(e.target.value)}
              mb={16}
              prefix={<IconShieldLock size={18} color="#666" />}
              error={error.otp}
              block
            />

            {renderErrorMessage()}

            {/* Only show OTP buttons when there are no errors at all */}
            {!error.other && (
              <>
                <Button type="submit" disabled={loading} className="mb-4" block>
                  {loading ? 'Verifying OTP...' : 'Verify OTP'}
                </Button>

                <Button type="button" onClick={resendOTP} disabled={resetLoading} block>
                  {resetLoading ? 'Resending OTP...' : 'Resend OTP'}
                </Button>
              </>
            )}
          </form>
        )}
      </Card>
      <p className="text-secondary">
        <Link to={`${path}/auth/reset-password`} className="mb-2 text-center text-primary">
          Password Help
        </Link>
        {process.env.REACT_APP_ENV === "development" && (
          <>
            <span> | </span>
            <Link to={`${path}/auth/promotion-signup`} className="mb-2 text-center text-primary">
              Promotion Space
            </Link>
          </>
        )}
      </p>

      <p className="text-secondary">
        Don't have account?{" "}
        <Link to={`${plans_url}`} className="text-primary">
          {/* <Link to={"https://www.coexsys.com/pricing-2/"} className="text-primary"> */}
          Create an Account
        </Link>
      </p>
    </div>
  );
};

export default SignIn;