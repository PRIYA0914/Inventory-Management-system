import React, { useState, useEffect } from "react";
import { useLocation, useNavigate } from "react-router-dom";

import PurchaseOrder from "../components/purchaseorder";
import Quotation from "../components/Quotation.tsx";
import Invoice from "../components/invoice.tsx";
const SIDEBAR_WIDTH = 300;
const NAV_ITEMS = [
  { key: "Sales&Purchase", label: "Sales & Purchase" },
  { key: "quotation", label: "Quotation" },
  { key: "Invoice", label: "Invoice" },
];

// Read tab from query string, fallback to default
function getTabFromQuery(location) {
  const params = new URLSearchParams(location.search);
  const tab = params.get("tab");
  const validTabs = NAV_ITEMS.map((item) => item.key);
  return validTabs.includes(tab) ? tab : "Sales&Purchase";
}

const Salesandpurchase = () => {
  const location = useLocation();
  const navigate = useNavigate();

  const [activeTab, setActiveTab] = useState(getTabFromQuery(location));

  // Sync tab with URL
  useEffect(() => {
    const tab = getTabFromQuery(location);
    if (tab !== activeTab) setActiveTab(tab);
    // eslint-disable-next-line
  }, [location.search]);

  // When tab changes, update URL
  const handleTabClick = (key) => {
    setActiveTab(key);
    navigate(`/sales-and-purchase?tab=${key}`);
  };

  // Render logic for each tab
  const renderTabContent = () => {
    switch (activeTab) {
      case "Sales&Purchase":
        // Make ManageProduct cover the whole page
        return (
          <div style={{ width: "100%" }}>
            <PurchaseOrder />
          </div>
        );

      case "quotation":
        return (
          <div style={{ width: "100%" }}>
            <Quotation />
          </div>
        );
      case "Invoice":
        return (
          <div style={{ width: "100%" }}>
            <Invoice />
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
      className="product-in-main"
    >
      {/* Top Navigation Bar */}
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
            onClick={() => handleTabClick(item.key)}
            style={{
              background: "none",
              border: "none",
              fontSize: "16px",
              fontWeight: activeTab === item.key ? "700" : "500",
              color: activeTab === item.key ? "#388e3c" : "#374151",
              borderBottom:
                activeTab === item.key
                  ? "3px solid #388e3c"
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
        .product-in-main {
          margin-left: ${SIDEBAR_WIDTH}px;
          width: 100%;
        }
        @media (max-width: 1024px) {
          .product-in-main {
            margin-left: 0 !important;
            padding: 16px !important;
          }
        }
        @media (max-width: 768px) {
          .product-in-main {
            padding: 12px !important;
          }
        }
      `}</style>
    </div>
  );
};

export default Salesandpurchase;
