import React from 'react';
import { useLocation, useNavigate } from 'react-router-dom';
import { Space, Input, Flex, Button, Checkbox } from "antd";
import styles from "./styles.module.css";


const SignupConfirmation = () => {
  const location = useLocation(); // Access the state passed from the previous page
  const navigate = useNavigate();
  const path= `${process.env.REACT_APP_BASE_URL || ""}`;
  const image_path = path + "/images/header_logo.jpg";


  return (
    <Flex style={{ height: "70vh", justifyContent: "center", alignItems: "center", paddingTop: "40px" }}>
      <Space direction="vertical" size="large" className={styles.side}>
        <Space direction="vertical" size="small" className={styles.main}>
          <img src={image_path} alt="logo" className={styles.logo} />
          <p className={styles.content}>Thanks for subscribing to <strong>Coexsys Project Management Cloud!</strong></p>
          <p className={styles.content}>Check your email for subscription details and follow the instructions to complete sign-up.</p>
        </Space>
        <Flex justify="center" gap={8} className={styles.footer}>
          <a href={`${process.env.REACT_APP_BASE_URL || ""}/auth/signin`}>Login Here</a>
        </Flex>
      </Space>
    </Flex>
  );

};

export default SignupConfirmation;


//Ylot server

// import React, { useEffect } from 'react';
// import { useLocation, useNavigate } from 'react-router-dom';
// import { Space, Input, Flex, Button, Checkbox } from "antd";
// import styles from "./styles.module.css";

// // Declare gtag as a global function
// declare global {
//   interface Window {
//     gtag: (...args: any[]) => void;
//   }
// }


// const SignupConfirmation = () => {
//   const location = useLocation(); // Access the state passed from the previous page
//   const navigate = useNavigate();
//   const path= `${process.env.REACT_APP_BASE_URL || ""}`;
//   const image_path = path + "/images/header_logo.jpg";

//   useEffect(() => {
//     // Google Analytics conversion tracking
//     if (typeof window.gtag !== 'undefined') {
//       window.gtag('event', 'conversion', { 
//         'send_to': 'AW-17046569427/eqoQCK-jne4aENODuMA_', 
//         'value': 10.0, 
//         'currency': 'USD' 
//       });
//     }
//   }, []);

//   return (
//     <Flex style={{ height: "70vh", justifyContent: "center", alignItems: "center", paddingTop: "40px" }}>
//       <Space direction="vertical" size="large" className={styles.side}>
//         <Space direction="vertical" size="small" className={styles.main}>
//           <img src={image_path} alt="logo" className={styles.logo} />
//           <p className={styles.content}>Thanks for subscribing to <strong>Coexsys Project Management Cloud!</strong></p>
//           <p className={styles.content}>Check your email for subscription details and follow the instructions to complete sign-up.</p>
//         </Space>
//         <Flex justify="center" gap={8} className={styles.footer}>
//           <a href={`${process.env.REACT_APP_BASE_URL || ""}/auth/signin`}>Login Here</a>
//         </Flex>
//       </Space>
//     </Flex>
//   );

// };

// export default SignupConfirmation;


//production server
// import React, { useEffect } from 'react';
// import { useLocation, useNavigate } from 'react-router-dom';
// import { Space, Input, Flex, Button, Checkbox } from "antd";
// import styles from "./styles.module.css";

// // TypeScript declarations for Google Tag Manager
// declare global {
//   interface Window {
//     gtag: (...args: any[]) => void;
//     dataLayer: any[];
//   }
// }

// const SignupConfirmation = () => {
//   const location = useLocation();
//   const navigate = useNavigate();
//   const path = `${process.env.REACT_APP_BASE_URL || ""}`;
//   const image_path = path + "/images/header_logo.jpg";

//   // Initialize Google Tag Manager and fire conversion event
//   useEffect(() => {
//     const initGTMAndFireConversion = () => {
//       // Initialize GTM if not already loaded
//       if (!window.dataLayer) {
//         window.dataLayer = [];
//       }

//       // Add GTM script if not already present
//       if (!document.querySelector('script[src*="googletagmanager.com/gtag/js"]')) {
//         const script = document.createElement('script');
//         script.async = true;
//         script.src = 'https://www.googletagmanager.com/gtag/js?id=AW-17046569427';
//         document.head.appendChild(script);

//         // Initialize gtag function
//         function gtag(...args: any[]) {
//           window.dataLayer.push(args);
//         }
//         window.gtag = gtag;

//         // Configure GTM
//         gtag('js', new Date());
//         gtag('config', 'AW-17046569427');

//         console.log('GTM initialized on confirmation page');
//       }

//       // Function to fire conversion event
//       const fireConversionEvent = () => {
//         if (window.gtag && typeof window.gtag === 'function') {
//           window.gtag('event', 'conversion', {
//             'send_to': 'AW-17046569427/eqoQCK-jne4aENODuMA_',
//             'value': 10.0,
//             'currency': 'USD'
//           });
//           console.log('Conversion event fired successfully');
//         } else {
//           console.warn('gtag function not available for conversion tracking');
//         }
//       };

//       // Check if gtag is immediately available
//       if (window.gtag && typeof window.gtag === 'function') {
//         fireConversionEvent();
//       } else {
//         // Wait for gtag to be available with multiple retry attempts
//         let retryCount = 0;
//         const maxRetries = 10;
//         const checkInterval = 200; // 200ms intervals

//         const checkGtagAvailability = () => {
//           if (window.gtag && typeof window.gtag === 'function') {
//             fireConversionEvent();
//           } else if (retryCount < maxRetries) {
//             retryCount++;
//             setTimeout(checkGtagAvailability, checkInterval);
//           } else {
//             console.error('gtag failed to load after maximum retries');
//           }
//         };

//         checkGtagAvailability();
//       }
//     };

//     // Only fire on this specific URL
//     // if (window.location.pathname === '/auth/signup-confirmation') {
//       initGTMAndFireConversion();
//     // }
//   }, []);

//   return (
//     <Flex style={{ height: "70vh", justifyContent: "center", alignItems: "center", paddingTop: "40px" }}>
//       <Space direction="vertical" size="large" className={styles.side}>
//         <Space direction="vertical" size="small" className={styles.main}>
//           <img src={image_path} alt="logo" className={styles.logo} />
//           <p className={styles.content}>Thanks for subscribing to <strong>Coexsys Project Management Cloud!</strong></p>
//           <p className={styles.content}>Check your email for subscription details and follow the instructions to complete sign-up.</p>
//         </Space>
//         <Flex justify="center" gap={8} className={styles.footer}>
//           <a href={`${process.env.REACT_APP_BASE_URL || ""}/auth/signin`}>Login Here</a>
//         </Flex>
//       </Space>
//     </Flex>
//   );
// };

// export default SignupConfirmation;
