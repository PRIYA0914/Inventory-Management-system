import React from "react";
import { Link, useLocation } from "react-router-dom";
import {
  FiHome,
  FiUsers,
  FiSettings,
  FiLogOut,
  FiShield,
} from "react-icons/fi";
import { useAuth } from "../context/AuthContext";

const sidebarItems = [
  { name: "Dashboard", href: "/superadmin/dashboard", icon: FiHome },
  { name: "Users", href: "/superadmin/users", icon: FiUsers },
  { name: "Settings", href: "/superadmin/settings", icon: FiSettings },
];

const SIDEBAR_WIDTH = 280;

const SuperAdminSidebar = () => {
  const location = useLocation();
  const { logout } = useAuth();

  const handleLogout = () => {
    logout();
    window.location.href = "/login";
  };

  return (
    <div
      style={{
        position: "fixed",
        left: 0,
        top: 0,
        width: SIDEBAR_WIDTH,
        height: "100vh",
        backgroundColor: "#1f2937",
        zIndex: 100,
        display: "flex",
        flexDirection: "column",
        boxShadow: "2px 0 8px rgba(0,0,0,0.04)",
      }}
    >
      {/* Header */}
      <div
        style={{
          padding: "20px",
          borderBottom: "1px solid #374151",
          display: "flex",
          alignItems: "center",
          gap: "12px",
        }}
      >
        <div
          style={{
            width: "40px",
            height: "40px",
            backgroundColor: "#3b82f6",
            borderRadius: "8px",
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
          }}
        >
          <FiShield size={20} style={{ color: "white" }} />
        </div>
        <div>
          <h2
            style={{
              fontSize: "18px",
              fontWeight: "700",
              color: "white",
              margin: 0,
            }}
          >
            Super Admin
          </h2>
          <p
            style={{
              fontSize: "12px",
              color: "#9ca3af",
              margin: 0,
            }}
          >
            Inventory Universal
          </p>
        </div>
      </div>

      {/* Navigation */}
      <nav style={{ flex: 1, padding: "20px 0" }}>
        {sidebarItems.map((item) => {
          const Icon = item.icon;
          const isActive = location.pathname === item.href;
          return (
            <Link
              key={item.name}
              to={item.href}
              style={{
                display: "flex",
                alignItems: "center",
                gap: "12px",
                padding: "12px 20px",
                margin: "4px 12px",
                borderRadius: "8px",
                textDecoration: "none",
                color: isActive ? "#3b82f6" : "#d1d5db",
                backgroundColor: isActive
                  ? "rgba(59, 130, 246, 0.1)"
                  : "transparent",
                fontSize: "14px",
                fontWeight: "500",
                transition: "all 0.2s ease",
              }}
              onMouseEnter={(e) => {
                if (!isActive) {
                  e.target.style.backgroundColor = "rgba(75, 85, 99, 0.5)";
                }
              }}
              onMouseLeave={(e) => {
                if (!isActive) {
                  e.target.style.backgroundColor = "transparent";
                }
              }}
            >
              <Icon size={18} />
              {item.name}
            </Link>
          );
        })}
      </nav>

      {/* Logout */}
      <div style={{ padding: "20px", borderTop: "1px solid #374151" }}>
        <button
          onClick={handleLogout}
          style={{
            display: "flex",
            alignItems: "center",
            gap: "12px",
            width: "100%",
            padding: "12px 20px",
            backgroundColor: "transparent",
            border: "none",
            borderRadius: "8px",
            color: "#ef4444",
            fontSize: "14px",
            fontWeight: "500",
            cursor: "pointer",
            transition: "background-color 0.2s ease",
          }}
          onMouseEnter={(e) => {
            e.target.style.backgroundColor = "rgba(239, 68, 68, 0.1)";
          }}
          onMouseLeave={(e) => {
            e.target.style.backgroundColor = "transparent";
          }}
        >
          <FiLogOut size={18} />
          Logout
        </button>
      </div>
    </div>
  );
};

export default SuperAdminSidebar;
