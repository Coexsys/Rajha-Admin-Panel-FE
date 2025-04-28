import React, { useState, useEffect } from 'react';
import { useLocation, useNavigate, useParams } from 'react-router-dom';
import { Space, Input, Flex, Alert } from "antd";
import { IconLock, IconKey } from "@tabler/icons-react";
import styles from "./styles.module.css";
import axios from 'axios';

const ForgotPassword = () => {
  const location = useLocation();
  const navigate = useNavigate();
  const { id } = useParams<{ id: string }>();
  const path = `${process.env.REACT_APP_BASE_URL || ""}`;
  const image_path = path + "/images/header_logo.jpg";
  const baseURL = `${process.env.REACT_APP_BACKEND_URL || ""}api/`;

  // Form states
  const [password, setPassword] = useState<string>('');
  const [retypepassword, setReTypePassword] = useState<string>('');
  const [otp, setOtp] = useState<string>('');
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState<boolean>(false);
  const [showPasswordFields, setShowPasswordFields] = useState<boolean>(false);
  const [requiresOtp, setRequiresOtp] = useState<boolean>(false);

  useEffect(() => {
    checkUserStatus();
  }, [id]);

  const checkUserStatus = async () => {
    try {
      const response = await axios.get(baseURL + `check-user-status/${id}`);
      setRequiresOtp(response.data.requiresOtp);
      setShowPasswordFields(!response.data.requiresOtp);
    } catch (error) {
      if (axios.isAxiosError(error) && error.response) {
        setError(error.response.data.message || 'Failed to check user status');
      } else {
        setError('An error occurred while checking user status');
      }
    }
  };

  const handleOtpSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    if (!otp) {
      setError('Please enter OTP');
      return;
    }

    setLoading(true);
    try {
      const response = await axios.post(baseURL + 'verify-otp', {
        id,
        otp
      });

      if (response.data.verified) {
        setShowPasswordFields(true);
        setRequiresOtp(false);
        setError(null);
      } else {
        setError('Invalid OTP. Please try again.');
      }
    } catch (error) {
      if (axios.isAxiosError(error) && error.response) {
        setError(error.response.data.message || 'Invalid OTP');
      } else {
        setError('An error occurred during OTP verification');
      }
    } finally {
      setLoading(false);
    }
  };

  const handlePasswordReset = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();

    if (password === '' || retypepassword === '') {
      setError('Both password fields are required.');
      return;
    }

    if (password !== retypepassword) {
      setError('Passwords do not match.');
      return;
    }

    // Password validation
    const passwordRules = {
      minLength: 8,
      uppercase: /[A-Z]/,
      lowercase: /[a-z]/,
      number: /[0-9]/,
      specialChar: /[!@#$%^&*(),.?":{}|<>]/,
    };

    if (password.length < passwordRules.minLength) {
      setError(`Password must be at least ${passwordRules.minLength} characters long.`);
      return;
    }
    if (!passwordRules.uppercase.test(password)) {
      setError('Password must contain at least one uppercase letter.');
      return;
    }
    if (!passwordRules.lowercase.test(password)) {
      setError('Password must contain at least one lowercase letter.');
      return;
    }
    if (!passwordRules.number.test(password)) {
      setError('Password must contain at least one number.');
      return;
    }
    if (!passwordRules.specialChar.test(password)) {
      setError('Password must contain at least one special character.');
      return;
    }

    setLoading(true);
    try {
      const response = await axios.post(baseURL + `reset-password`, {
        password,
        id
      });

      // Redirect to login page on success
      navigate(path + '/auth/signin');
    } catch (error) {
      if (axios.isAxiosError(error) && error.response) {
        setError(error.response.data.message || 'Password reset failed');
      } else {
        setError('An error occurred during password reset');
      }
    } finally {
      setLoading(false);
    }
  };

  return (
    <Flex style={{ height: "70vh", justifyContent: "center", alignItems: "center", paddingTop: "40px" }}>
      <Space direction="vertical" size="large" className={styles.side}>
        <Space direction="vertical" size="small" className={styles.main}>
          <img src={image_path} alt="logo" className={styles.logo} />

          {requiresOtp && <h3 className={styles.content}>One Time Password</h3>}
          {showPasswordFields && !requiresOtp && (
            <h3 className={styles.content}>Reset Password</h3>
          )}
        </Space>

        {error && (
          <Alert message={error} type="error" closable onClose={() => setError(null)} />
        )}

        {requiresOtp && (
          <form onSubmit={handleOtpSubmit}>
            <Space direction="vertical" size="small" className={styles.main}>
              <p className={styles.leading}>Enter OTP</p>
              <Input
                prefix={<IconKey size={18} />}
                size="large"
                value={otp}
                onChange={(e) => setOtp(e.target.value)}
                maxLength={8}
                placeholder="Enter OTP"
              />
            </Space>
            <Flex justify="end" style={{ marginTop: "20px" }}>
              <button
                type="submit"
                className={styles.submitbutton}
                disabled={loading}
              >
                {loading ? 'Verifying...' : 'Verify OTP'}
              </button>
            </Flex>
          </form>
        )}

        {showPasswordFields && (
          <form onSubmit={handlePasswordReset}>
            <Space direction="vertical" size="small" className={styles.main}>
              <p className={styles.leading}>New Password</p>
              <Input
                type="password"
                prefix={<IconLock size={18} />}
                size="large"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="Enter new password"
              />
            </Space>
            <Space direction="vertical" size="small" className={styles.main} style={{ marginTop: "15px" }}>
              <p className={styles.leading}>Confirm Password</p>
              <Input
                type="password"
                prefix={<IconLock size={18} />}
                size="large"
                value={retypepassword}
                onChange={(e) => setReTypePassword(e.target.value)}
                placeholder="Confirm new password"
              />
            </Space>
            <Flex justify="end" style={{ marginTop: "20px" }}>
              <button
                type="submit"
                className={styles.submitbutton}
                disabled={loading}
              >
                {loading ? 'Resetting...' : 'Reset Password'}
              </button>
            </Flex>
          </form>
        )}
      </Space>
    </Flex>
  );
};

export default ForgotPassword;
