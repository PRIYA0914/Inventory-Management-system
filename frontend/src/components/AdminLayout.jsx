import React from "react";
import Sidebar from "./Sidebar";

const AdminLayout = ({ children }) => (
  <div
    style={{
      display: "flex",
      minHeight: "100vh",
      background: "linear-gradient(135deg, #f3f4f6 0%, #e0e7ff 100%)",
      overflow: "hidden",
    }}
  >
    <Sidebar />
    <main
      style={{
        flex: 1,
        padding: "32px 24px",
        overflowY: "auto",
        minHeight: "100vh",
        boxSizing: "border-box",
      }}
    >
      {children}
    </main>
  </div>
);

export default AdminLayout;
