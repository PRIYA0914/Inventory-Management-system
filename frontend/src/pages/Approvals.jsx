import React, { useState, useEffect } from "react";
import SalesPurchaseOrderApproval from "../components/Salespurchaseorderapproval";
const SIDEBAR_WIDTH = 300; // Match your sidebar width

const NAV_ITEMS = [
  { key: "SalesOrderConfirmation", label: "Purchase / Sales Approval" },
];

const Approvals = () => {
  const [activeTab, setActiveTab] = useState("SalesOrderConfirmation");
  const [filters, setFilters] = useState({ type: "all", status: "all" });

  useEffect(() => {
    function handleSetFilters(e) {
      if (e.detail.type === "purchase") {
        setActiveTab("SalesOrderConfirmation");
        setFilters({ type: "purchase", status: e.detail.status });
      } else if (e.detail.type === "sales") {
        setActiveTab("SalesOrderConfirmation");
        setFilters({ type: "sales", status: e.detail.status });
      }
    }
    window.addEventListener("set-approvals-filters", handleSetFilters);
    return () =>
      window.removeEventListener("set-approvals-filters", handleSetFilters);
  }, []);

  useEffect(() => {
    function syncViewWithHash() {
      const hash = window.location.hash.replace("#", "");
      if (["day", "week", "month", "year"].includes(hash)) {
        setView(hash);
      }
    }
    syncViewWithHash();
    window.addEventListener("hashchange", syncViewWithHash);
    return () => window.removeEventListener("hashchange", syncViewWithHash);
  }, []);

  const renderTabContent = () => {
    switch (activeTab) {
      case "SalesOrderConfirmation":
        return (
          <div style={{ width: "100%" }}>
            <SalesPurchaseOrderApproval filters={filters} />
          </div>
        );

      default:
        return null;
    }
  };

  return (
    <div
      style={{
        padding: "32px",
        background: "linear-gradient(135deg, #f8fafc 0%, #e0f2fe 100%)",
        minHeight: "100vh",
        fontFamily: "'Inter', -apple-system, BlinkMacSystemFont, sans-serif",
        marginLeft: SIDEBAR_WIDTH,
        transition: "margin-left 0.3s ease",
        width: "calc(100% - 300px)",
        boxSizing: "border-box",
      }}
      className="product-out-main"
    >
      <div
        style={{
          display: "flex",
          gap: "24px",
          marginBottom: "32px",
          borderBottom: "2px solid #e2e8f0",
          paddingBottom: "8px",
        }}
      >
        {NAV_ITEMS.map((item) => (
          <button
            key={item.key}
            onClick={() => setActiveTab(item.key)}
            style={{
              background: "none",
              border: "none",
              fontSize: "16px",
              fontWeight: activeTab === item.key ? "700" : "500",
              color: activeTab === item.key ? "#d32f2f" : "#374151", // Use red for active tab
              borderBottom:
                activeTab === item.key
                  ? "3px solid #d32f2f"
                  : "3px solid transparent",
              padding: "8px 0",
              cursor: "pointer",
              transition: "color 0.2s, border-bottom 0.2s",
            }}
          >
            {item.label}
          </button>
        ))}
      </div>

      {/* Tab Content fills the page */}
      <div style={{ width: "100%" }}>{renderTabContent()}</div>

      {/* Responsive Styles */}
      <style jsx>{`
        .product-out-main {
          margin-left: ${SIDEBAR_WIDTH}px;
          width: 100%;
        }
        @media (max-width: 1024px) {
          .product-out-main {
            margin-left: 0 !important;
            padding: 16px !important;
          }
        }
        @media (max-width: 768px) {
          .product-out-main {
            padding: 12px !important;
          }
        }
      `}</style>
    </div>
  );
};

export default Approvals;
