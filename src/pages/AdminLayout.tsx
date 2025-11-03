import { useContext } from "react";
import { Outlet, Navigate } from "react-router-dom";
import { Header } from "../layouts";
import Loading from "./Loading";
import { GlobalContext } from "../lib/context";

const AdminLayout = () => {
  const { auth, loading, profile } = useContext(GlobalContext);
  return loading ? (
    <Loading />
  ) : auth ? (
    profile.user_role === "Admin" ? (
      <>
        <Header />
        <Outlet />
        {/* Authenticated as Admin */}
      </>
    ) : (
      // Redirect normal users to "ylot.com/psa"
      (():any => {
        window.location.href = `${process.env.REACT_APP_PSA_URL || ""}/`;

        
        return null; // Prevent rendering further React components
      })()
    )
  ) : (
    // If not authenticated, redirect to sign-in
    <Navigate to="/cxspsa/auth/signin" />
  );
  

};

export default AdminLayout;