import React from "react";
import {
  BrowserRouter as Router,
  Routes,
  Route,
  Navigate,
} from "react-router-dom";

import Salesandpurchase from "./pages/Salesandpurchase.jsx";
import Inventory from "./pages/Inventory.jsx";
import Login from "./pages/Login";
import Signup from "./pages/Signup";
import AdminLayout from "./components/AdminLayout";
import SuperAdminLayout from "./components/SuperAdminLayout.jsx";
import Categories from "./components/Categories.jsx";
import Productsitem from "./components/Productsitems.jsx";
import Suppliers from "./components/BuyerandSupplier.jsx";
import NotFound from "./components/notfound.jsx"; // Import NotFound component
import AdminDashboard from "./pages/AdminDashboard";
import SuperAdminDashboard from "./pages/SuperAdminDashboard.jsx";
import SuperAdminUsers from "./pages/SuperAdminUsers.jsx";
import SuperAdminSettings from "./pages/SuperAdminSettings.jsx";
import Approvals from "./pages/Approvals";
import Profile from "./components/Profile.jsx";
import Products from "./pages/Products.jsx";
import Planner from "./pages/Planner.jsx";
import BuyerPlanner from "./pages/BuyerPlanner.jsx";
import SubscriptionPlans from "./components/SubscriptionPlans.jsx";

function App() {
  const isAuthenticated = () => {
    return localStorage.getItem("token") !== null;
  };

  const getUserRole = () => {
    const user = localStorage.getItem("pos-user");
    if (user) {
      try {
        const userData = JSON.parse(user);
        return userData.role;
      } catch {
        return null;
      }
    }
    return null;
  };

  const isSuperAdmin = () => {
    return getUserRole() === "superadmin";
  };

  const ProtectedRoute = ({ children }) => {
    return isAuthenticated() ? (
      <AdminLayout>{children}</AdminLayout>
    ) : (
      <Navigate to="/login" />
    );
  };

  const SuperAdminProtectedRoute = ({ children }) => {
    if (!isAuthenticated()) {
      return <Navigate to="/login" />;
    }
    if (!isSuperAdmin()) {
      return <Navigate to="/admin/dashboard" />;
    }
    return <SuperAdminLayout>{children}</SuperAdminLayout>;
  };

  const PublicRoute = ({ children }) => {
    if (!isAuthenticated()) {
      return children;
    }

    if (isSuperAdmin()) {
      return <Navigate to="/superadmin/dashboard" />;
    }

    return <Navigate to="/admin/dashboard" />;
  };

  return (
    <Router>
      <Routes>
        {/* Public Routes */}
        <Route
          path="/login"
          element={
            <PublicRoute>
              <Login />
            </PublicRoute>
          }
        />
        <Route
          path="/signup"
          element={
            <PublicRoute>
              <Signup />
            </PublicRoute>
          }
        />
        <Route
          path="/subscription-plans"
          element={
            <SubscriptionPlans
              onSubscriptionSuccess={() =>
                (window.location.href = "/admin/dashboard")
              }
            />
          }
        />

        {/* Super Admin Routes */}
        <Route
          path="/superadmin/dashboard"
          element={
            <SuperAdminProtectedRoute>
              <SuperAdminDashboard />
            </SuperAdminProtectedRoute>
          }
        />
        <Route
          path="/superadmin/users"
          element={
            <SuperAdminProtectedRoute>
              <SuperAdminUsers />
            </SuperAdminProtectedRoute>
          }
        />
        <Route
          path="/superadmin/settings"
          element={
            <SuperAdminProtectedRoute>
              <SuperAdminSettings />
            </SuperAdminProtectedRoute>
          }
        />

        {/* Protected Routes */}
        <Route
          path="/dashboard"
          element={
            <ProtectedRoute>
              <AdminDashboard />
            </ProtectedRoute>
          }
        />
        <Route
          path="/sales-and-purchase"
          element={
            <ProtectedRoute>
              <Salesandpurchase />
            </ProtectedRoute>
          }
        />
        <Route
          path="/inventory"
          element={
            <ProtectedRoute>
              <Inventory />
            </ProtectedRoute>
          }
        />
        <Route
          path="/admin/dashboard"
          element={
            <ProtectedRoute>
              <AdminDashboard />
            </ProtectedRoute>
          }
        />
        <Route
          path="/admin/productsitem"
          element={
            <ProtectedRoute>
              <Productsitem />
            </ProtectedRoute>
          }
        />
        <Route
          path="/admin/products"
          element={
            <ProtectedRoute>
              <Products />
            </ProtectedRoute>
          }
        />

        <Route
          path="/admin/categories"
          element={
            <ProtectedRoute>
              <Categories />
            </ProtectedRoute>
          }
        />
        <Route
          path="/admin/suppliers"
          element={
            <ProtectedRoute>
              <Suppliers />
            </ProtectedRoute>
          }
        />
        <Route
          path="/admin/planner"
          element={
            <ProtectedRoute>
              <Planner />
            </ProtectedRoute>
          }
        />
        <Route
          path="/admin/buyerplanner"
          element={
            <ProtectedRoute>
              <BuyerPlanner />
            </ProtectedRoute>
          }
        />
        <Route
          path="/admin/approvals"
          element={
            <ProtectedRoute>
              <Approvals />
            </ProtectedRoute>
          }
        />
        <Route
          path="/admin/profile"
          element={
            <ProtectedRoute>
              <Profile />
            </ProtectedRoute>
          }
        />

        {/* Root Redirect */}
        <Route path="/" element={<Navigate to="/admin/dashboard" replace />} />

        {/* Catch All Unlisted Routes - Must be last */}
        <Route path="*" element={<NotFound />} />
      </Routes>
    </Router>
  );
}

export default App;
