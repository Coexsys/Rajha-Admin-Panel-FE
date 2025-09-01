import { useRoutes } from "react-router-dom";
import { Navigate } from "react-router-dom";

import "./app.css";
import './globals.d.ts';

// Layouts
import AdminLayout from "./pages/AdminLayout";
import AuthLayout from "./pages/AuthLayout";
import NavLayout from "./pages/NavLayout";

// Pages
import SignIn from "./pages/auth/SignIn";
import Promotion from "./pages/auth/Promotion";
import SignUp from "./pages/auth/SignUp";
import Zoho from "./pages/auth/Zoho";
import Plans from "./pages/auth/Plans";
import SignupConfirmation from "./pages/auth/SignupConfirmation";
import UsersList from "./pages/UserList"
import OTP from "./pages/auth/OTP";
import SignInHelp from "./pages/auth/SignInHelp";
import ForgotPassword from "./pages/auth/ForgotPassword";
import Dashboard from "./pages/Dashboard";
// import Navigation from "./pages/Navigation";
// import Collaboration from "./pages/Collaboration";
// import Requirements from "./pages/Requirements";
// import Requirement from "./pages/Requirement";
// import Assumptions from "./pages/Assumptions";
// import Assumption from "./pages/Assumption";
// import ProjectDocuments from "./pages/ProjectDocuments";
// import AdminDashboard from "./pages/AdminDashboard";
// import Activity from "./pages/Activity";
// import Stakeholders from "./pages/Stakeholders";
// import RiskManagement from "./pages/RiskManagement";
// import TimeTracking from "./pages/TimeTracking";
// import ChangeManagement from "./pages/ChangeManagement";
// import Issues from "./pages/Issues";
// import ChangeControlBoard from "./pages/ChangeControlBoard";
// import ProjectSummary from "./pages/ProjectSummary";
// import ProjectContacts from "./pages/ProjectContacts";
// import ShareProject from "./pages/ShareProject";
// import ChangeManagementEntry from "./pages/ChangeManagementEntry";
import NotFound from "./pages/NotFound";

function App() {
  const routes = [
    {
      path: `${process.env.REACT_APP_BASE_URL || ""}`,
      element: <AdminLayout />,
      children: [
        { path: `${process.env.REACT_APP_BASE_URL || ""}`, element: <Dashboard /> },
        {
          path: `${process.env.REACT_APP_BASE_URL || ""}`,
          element: <NavLayout />,
          children: [
            { path: "", element: <Navigate to="dashboard" replace /> },
            { path: "dashboard", element: <Dashboard /> },
            { path: "users_list", element: <UsersList /> },
            // { path: "navigation", element: <Navigation /> },
            // { path: "collaboration", element: <Collaboration /> },
            // { path: "requirements", element: <Requirements /> },
            // { path: "requirements/:id", element: <Requirement /> },
            // { path: "assumptions", element: <Assumptions /> },
            // { path: "assumptions/:id", element: <Assumption /> },
            // { path: "project_documents", element: <ProjectDocuments /> },
            // { path: "activity", element: <Activity /> },
            // { path: "stakeholders", element: <Stakeholders /> },
            // { path: "risk_management", element: <RiskManagement /> },
            // { path: "time_tracking", element: <TimeTracking /> },
            // { path: "change_management", element: <ChangeManagement /> },
            // { path: "issues", element: <Issues /> },
            // { path: "ccb", element: <ChangeControlBoard /> },
            // { path: "project_summary", element: <ProjectSummary /> },
            // { path: "project_contacts", element: <ProjectContacts /> },
            // { path: "share_project", element: <ShareProject /> },
            // {
            //   path: "change_management_entry",
            //   element: <ChangeManagementEntry />,
            // },
          ],
        },
      ],
    },
    {
      path: `${process.env.REACT_APP_BASE_URL || ""}/auth`,
      element: <AuthLayout />,
      children: [
        { path: "signin", element: <SignIn /> },
        { path: "promotion-signup", element: <Promotion /> },
        { path: "signup", element: <SignUp /> },
        { path: "signup-confirmation", element: <SignupConfirmation /> },
        // { path: "zoho", element: <Zoho />},
        { path: "plans", element: <Plans />},
        { path: "otp", element: <OTP /> },
        {path: "reset-password", element: <SignInHelp/>},
        {path:"forgot-password/:id/:time", element: <ForgotPassword/>}
      ],
    },
    {
      path: "*",
      element: <NotFound />,
    },
  ];

  return useRoutes(routes);
}

export default App;
