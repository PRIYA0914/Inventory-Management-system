import { createContext, useContext, useState } from "react";

const AuthContext = createContext();

export const AuthProvider = ({ children }) => {
  const [user, setUser] = useState(() => {
    const savedUser = localStorage.getItem("pos-user");
    return savedUser ? JSON.parse(savedUser) : null;
  });
  const [authMessage, setAuthMessage] = useState(null);

  // Login with subscription information
  const login = (userObj, token) => {
    setUser(userObj);
    localStorage.setItem("pos-user", JSON.stringify(userObj));
    localStorage.setItem("token", token);
    setAuthMessage({ type: "success", text: "Login successful!" });
  };

  // Update user subscription status
  const updateUserSubscription = (subscriptionData) => {
    const updatedUser = {
      ...user,
      isActive: true,
      subscriptionStatus: {
        isActive: true,
        isExpired: false,
        plan: subscriptionData.plan,
        endDate: subscriptionData.endDate,
      },
    };
    setUser(updatedUser);
    localStorage.setItem("pos-user", JSON.stringify(updatedUser));
  };

  const logout = async () => {
    setUser(null);
    localStorage.removeItem("pos-user");
    localStorage.removeItem("token");
    setAuthMessage({ type: "success", text: "Logged out successfully." });
  };

  return (
    <AuthContext.Provider
      value={{
        user,
        setUser,
        login,
        logout,
        authMessage,
        setAuthMessage,
        updateUserSubscription,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
};

export const useAuth = () => useContext(AuthContext);
