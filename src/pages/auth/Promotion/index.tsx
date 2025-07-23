// import React, { useState } from 'react';
// import { Space, Input, Flex, Alert, Checkbox } from "antd";
// import { IconUser } from "@tabler/icons-react";
// import { useNavigate, useLocation } from 'react-router-dom';
// import axios from 'axios';
// import styles from "./styles.module.css";

// function useQuery() {
//   return new URLSearchParams(useLocation().search);
// }

// const Promotion = () => {
//   const navigate = useNavigate();
//   const query = useQuery();
//   const path = `${process.env.REACT_APP_BASE_URL || ""}`;
//   const baseURL = `${process.env.REACT_APP_BACKEND_URL || ""}api/`;
//   const image_path = path + "/images/header_logo.jpg";

//   const [formData, setFormData] = useState({
//     email: '',
//     // company_name: '',
//     acceptTerms: false
//   });

//   const [errors, setErrors] = useState({
//     email: '',
//     // company_name: '',
//     acceptTerms: '',
//     general: ''
//   });

//   const [loading, setLoading] = useState(false);
//   const plan = "PROMO PLAN";

//   const validateForm = () => {
//     const newErrors = {
//       email: '',
//       // company_name: '',
//       acceptTerms: '',
//       general: ''
//     };

//     // Email validation
//     const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
//     if (!formData.email) {
//       newErrors.email = 'Email is required';
//     } else if (!emailRegex.test(formData.email)) {
//       newErrors.email = 'Please enter a valid email address';
//     }

//     // Company name validation
//     // if (!formData.company_name) {
//     //   newErrors.company_name = 'Company name is required';
//     // }

//     // Terms acceptance validation
//     if (!formData.acceptTerms) {
//       newErrors.acceptTerms = 'You must accept the Terms of Use';
//     }

//     setErrors(newErrors);
//     return !Object.values(newErrors).some(error => error !== '');
//   };

//   const handleInputChange = (e:any) => {
//     const { name, value, type, checked } = e.target;
//     setFormData(prev => ({
//       ...prev,
//       [name]: type === 'checkbox' ? checked : value
//     }));
//     // Clear error when user starts typing
//     setErrors(prev => ({
//       ...prev,
//       [name]: '',
//       general: ''
//     }));
//   };

//   const handleSubmit = async (e:any) => {
//     e.preventDefault();
    
//     if (!validateForm()) {
//       return;
//     }

//     setLoading(true);
//     try {
//       const response = await axios.post(baseURL + 'promotion-signup', {
//         email: formData.email,
//         plan_code: "PROMO",
//         // company_name: formData.company_name,
//         // plan
//       });
      
      
//       navigate(path + `/auth/signup-confirmation`);
//     } catch (error) {
//       if (axios.isAxiosError(error) && error.response) {
//         const serverErrors = error.response.data;
        
//         // Handle Laravel validation errors
//         if (error.response.status === 422) {
//           const newErrors = {
//             email: serverErrors.email?.[0] || '',
//             company_name: serverErrors.company_name?.[0] || '',
//             general: ''
//           };
//           setErrors(prev => ({ ...prev, ...newErrors }));
//         } else {
//           // Handle other errors
//           setErrors(prev => ({
//             ...prev,
//             general: error.response.data.message || 'An error occurred during signup'
//           }));
//         }
//       } else {
//         setErrors(prev => ({
//           ...prev,
//           general: 'An unexpected error occurred. Please try again.'
//         }));
//       }
//     } finally {
//       setLoading(false);
//     }
//   };

//   return (
//     <Flex style={{ height: "70vh", justifyContent: "center", alignItems: "center", paddingTop: "40px" }}>
//       <Space direction="vertical" size="large" className={styles.side}>
//         <Space direction="vertical" size="small"  className={styles.main}>
//         <img src={image_path} alt="logo" className={styles.logo} />
//           <p  className={styles.leading}>
//             Plan Selected: <span><strong>{plan}</strong></span>
//           </p>
//         </Space>

//         <form onSubmit={handleSubmit} className="w-full">
//           {errors.general && (
//             <Alert
//               message={errors.general}
//               type="error"
//               className="mb-4"
//               closable
//               onClose={() => setErrors(prev => ({ ...prev, general: '' }))}
//             />
//           )}

//           <Space direction="vertical" size="small" className={styles.main}>
//             <p className={styles.leading}>Email</p>
//             <Input
//               prefix={<IconUser size={18} />}
//               size="large"
//               name="email"
//               value={formData.email}
//               onChange={handleInputChange}
//               status={errors.email ? 'error' : ''}
//             />
//             {errors.email && (
//               <p className={styles.error}>{errors.email}</p>
//             )}
//           </Space>

//           {/* <Space direction="vertical" size="small"  className={styles.main}>
//             <p className={styles.leading}>Company Name</p>
//             <Input
//               size="large"
//               name="company_name"
//               value={formData.company_name}
//               onChange={handleInputChange}
//               status={errors.company_name ? 'error' : ''}
//             />
//             {errors.company_name && (
//               <p className={styles.error}>{errors.company_name}</p>
//             )}
//           </Space> */}

//           <Space direction="vertical" size="small" className={styles.main}>
//             <Checkbox
//               name="acceptTerms"
//               checked={formData.acceptTerms}
//               onChange={handleInputChange}
//             >
//               <span className="text-sm">
//                 I agree to the <a href="https://help.coexsys.com/coexsys-terms-of-use/" target="_blank" rel="noopener noreferrer">Terms of Use</a>
//               </span>
//             </Checkbox>
//             {errors.acceptTerms && (
//               <p className={styles.error}>{errors.acceptTerms}</p>
//             )}
//           </Space>

//           <button
//             type="submit"
//             className={styles.submitbutton}
//             disabled={loading}
//           >
//             {loading ? 'Registering...' : 'Register'}
//           </button>
//         </form>
//       </Space>
//     </Flex>
//   );
// };

// export default Promotion;


import React, { useState } from 'react';
import { Space, Input, Flex, Alert, Checkbox, InputNumber } from "antd";
import { IconUser } from "@tabler/icons-react";
import { useNavigate, useLocation } from 'react-router-dom';
import axios from 'axios';
import styles from "./styles.module.css";

function useQuery() {
  return new URLSearchParams(useLocation().search);
}

const Promotion = () => {
  const navigate = useNavigate();
  const query = useQuery();
  const path = `${process.env.REACT_APP_BASE_URL || ""}`;
  const baseURL = `${process.env.REACT_APP_BACKEND_URL || ""}api/`;
  const image_path = path + "/images/header_logo.jpg";

  const [formData, setFormData] = useState({
    email: '',
    company_name: '',
    user_count: 1,
    acceptTerms: false
  });

  const [errors, setErrors] = useState({
    email: '',
    company_name: '',
    user_count: '',
    acceptTerms: '',
    general: ''
  });

  const [loading, setLoading] = useState(false);
  const plan = "PROMO PLAN";

  const validateForm = () => {
    const newErrors = {
      email: '',
      company_name: '',
      user_count: '',
      acceptTerms: '',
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

    // User count validation
    if (!formData.user_count) {
      newErrors.user_count = 'User count is required';
    } else if (formData.user_count < 1 || formData.user_count > 4) {
      newErrors.user_count = 'User count must be between 1 and 4';
    }

    // Terms acceptance validation
    if (!formData.acceptTerms) {
      newErrors.acceptTerms = 'You must accept the Terms of Use';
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

  const handleUserCountChange = (value: number | null) => {
    setFormData(prev => ({
      ...prev,
      user_count: value || 1
    }));
    // Clear error when user changes value
    setErrors(prev => ({
      ...prev,
      user_count: '',
      general: ''
    }));
  };

  const handleSubmit = async (e:any) => {
    e.preventDefault();
    
    if (!validateForm()) {
      return;
    }

    setLoading(true);
    try {
      const response = await axios.post(baseURL + 'promotion-signup', {
        email: formData.email,
        plan_code: "PROMO",
        company_name: formData.company_name,
        user_count: formData.user_count,
        // plan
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
            user_count: serverErrors.user_count?.[0] || '',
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

  return (
    <Flex style={{ height: "70vh", justifyContent: "center", alignItems: "center", paddingTop: "40px" }}>
      <Space direction="vertical" size="large" className={styles.side}>
        <Space direction="vertical" size="small"  className={styles.main}>
        <img src={image_path} alt="logo" className={styles.logo} />
          <p  className={styles.leading}>
            Plan Selected: <span><strong>{plan}</strong></span>
          </p>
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

          <Space direction="vertical" size="small"  className={styles.main}>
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
            <p className={styles.leading}>Number of Users (Max 4)</p>
            <InputNumber
              size="large"
              min={1}
              max={4}
              value={formData.user_count}
              onChange={handleUserCountChange}
              status={errors.user_count ? 'error' : ''}
              style={{ width: '100%' }}
            />
            {errors.user_count && (
              <p className={styles.error}>{errors.user_count}</p>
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
          >
            {loading ? 'Signing Up...' : 'Sign Up'}
          </button>
        </form>
      </Space>
    </Flex>
  );
};

export default Promotion;