import { useEffect } from "react";
import { useAuth } from "../context/AuthContext";
import { useNavigate, useLocation } from "react-router-dom";

const Root = () => {
  const { user } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();

  useEffect(() => {
    // If no user (no cookie/session), redirect to login
    if (!user) {
      if (location.pathname !== "/login") {
        navigate("/login", { replace: true });
      }
      return;
    }
    // If user exists and is admin, redirect to admin dashboard from / or /login
    if (
      user.role === "admin" &&
      (location.pathname === "/" || location.pathname === "/login")
    ) {
      navigate("/admin/dashboard", { replace: true });
    }
    
    
  }, [user, navigate, location]);

  return <div />;
};

export default Root;
