import React, { useEffect, useState, useRef } from "react";
import Productsitem from "../components/Productsitems";

import StockMovementLog from "../components/StockMovementLog";
const SIDEBAR_WIDTH = 300; // Match your sidebar width

const NAV_ITEMS = [
  { key: "Items Master", label: "Items Master" },
  { key: "Stock Movement", label: "Stock Movement" },
];

const Products = () => {
  const [activeTab, setActiveTab] = useState("Items Master");

  const pendingAction = useRef(null);

  // NEW: Fire pending action after correct tab/type are set and component is mounted
  useEffect(() => {
    if (pendingAction.current) {
      if (
        pendingAction.current === "open-add-product" &&
        activeTab === "Items Master"
      ) {
        setTimeout(() => {
          window.dispatchEvent(new CustomEvent(pendingAction.current));
          pendingAction.current = null;
        }, 50);
      }
    }
  }, [activeTab]);

  useEffect(() => {
    function handleSetTab(e) {
      setActiveTab(e.detail);
    }
    window.addEventListener("set-inventory-tab", handleSetTab);

    function handleInventoryAction(e) {
      // If we're already on the correct tab and correct stockMovementType, fire immediately
      if (e.detail === "open-add-product" && activeTab === "Items Master") {
        window.dispatchEvent(new CustomEvent(e.detail));
      } else {
        // Otherwise, set as pending and switch tab/type
        if (e.detail === "open-add-product") {
          setActiveTab("Items Master");
        }
        pendingAction.current = e.detail;
      }
    }
    window.addEventListener("inventory-action", handleInventoryAction);

    function handleStockMovementFilter(e) {
      // Forward to StockMovementLog via custom event
      window.dispatchEvent(
        new CustomEvent("stock-movement-filter-forward", { detail: e.detail })
      );
    }
    window.addEventListener("stock-movement-filter", handleStockMovementFilter);

    return () => {
      window.removeEventListener("set-inventory-tab", handleSetTab);
      window.removeEventListener("inventory-action", handleInventoryAction);
      window.removeEventListener(
        "stock-movement-filter",
        handleStockMovementFilter
      );
    };
  }, [activeTab]);

  const renderTabContent = () => {
    switch (activeTab) {
      case "Items Master":
        return (
          <div style={{ width: "100%" }}>
            <Productsitem />
          </div>
        );
      case "Stock Movement":
        return (
          <div style={{ width: "100%" }}>
            <StockMovementLog />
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
              color: activeTab === item.key ? "#d32f2f" : "#374151",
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

export default Products;
