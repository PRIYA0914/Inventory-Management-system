import React from "react";
import SuperAdminSidebar from "./SuperAdminSidebar";

const SIDEBAR_WIDTH = 280;

const SuperAdminLayout = ({ children }) => {
  return (
    <div
      style={{
        display: "flex",
        minHeight: "100vh",
        backgroundColor: "#f8fafc",
      }}
    >
      <SuperAdminSidebar />
      <div
        style={{
          flex: 1,
          marginLeft: SIDEBAR_WIDTH,
          display: "flex",
          flexDirection: "column",
          minHeight: "100vh",
          transition: "margin-left 0.3s ease",
        }}
      >
        {/* Header */}
        <div
          style={{
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
            padding: "16px 20px",
            backgroundColor: "white",
            borderBottom: "1px solid #e5e7eb",
            position: "sticky",
            top: 0,
            zIndex: 30,
          }}
        >
          <h1
            style={{
              fontSize: "20px",
              fontWeight: "600",
              color: "#1f2937",
              margin: 0,
            }}
          >
            Super Admin Panel
          </h1>
        </div>
        <main style={{ flex: 1, padding: "24px", overflow: "auto" }}>
          {children}
        </main>
      </div>
    </div>
  );
};

export default SuperAdminLayout;
