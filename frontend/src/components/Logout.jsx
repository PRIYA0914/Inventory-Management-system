import { useEffect } from "react";
import { useNavigate } from "react-router-dom";

const Logout = () => {
  const navigate = useNavigate();

  useEffect(() => {
    // Remove authentication token and any user data
    localStorage.removeItem("token");
    // Optionally clear other user-related data here
    navigate("/login", { replace: true });
  }, [navigate]);

  return null;
};

export default Logout;
