import React, { useEffect, useState, useRef } from "react";
import Productsitem from "../components/Productsitems";
import ManageProductIn from "../components/manageproductin";
import ManageProductOut from "../components/manageproductout";
import StockMovementLog from "../components/StockMovementLog";

const SIDEBAR_WIDTH = 300; // Match your sidebar width

const NAV_ITEMS = [
  { key: "Manual Adjustment", label: "Manual Adjustment" },
  { key: "Stock Movement", label: "Stock Movement" },
];

const ProductOut = () => {
  const [activeTab, setActiveTab] = useState("Manual Adjustment");
  const [manualAdjustmentType, setManualAdjustmentType] = useState("Add"); // "Add" or "Remove"
  const pendingAction = useRef(null);

  // NEW: Fire pending action after correct tab/type are set and component is mounted
  useEffect(() => {
    if (pendingAction.current) {
      if (
        (pendingAction.current === "open-stock-in" &&
          activeTab === "Manual Adjustment" &&
          manualAdjustmentType === "Add") ||
        (pendingAction.current === "open-stock-out" &&
          activeTab === "Manual Adjustment" &&
          manualAdjustmentType === "Remove")
      ) {
        setTimeout(() => {
          window.dispatchEvent(new CustomEvent(pendingAction.current));
          pendingAction.current = null;
        }, 50);
      }
    }
  }, [activeTab, manualAdjustmentType]);

  useEffect(() => {
    function handleSetTab(e) {
      setActiveTab(e.detail);
    }
    window.addEventListener("set-inventory-tab", handleSetTab);

    function handleInventoryAction(e) {
      // If we're already on the correct tab and correct stockMovementType, fire immediately
      if (
        (e.detail === "open-stock-in" &&
          activeTab === "Manual Adjustment" &&
          manualAdjustmentType === "Add") ||
        (e.detail === "open-stock-out" &&
          activeTab === "Manual Adjustment" &&
          manualAdjustmentType === "Remove")
      ) {
        window.dispatchEvent(new CustomEvent(e.detail));
      } else {
        // Otherwise, set as pending and switch tab/type
        if (e.detail === "open-stock-in") {
          setActiveTab("Manual Adjustment");
          setManualAdjustmentType("Add");
        } else if (e.detail === "open-stock-out") {
          setActiveTab("Manual Adjustment");
          setManualAdjustmentType("Remove");
        }
        pendingAction.current = e.detail;
      }
    }
    window.addEventListener("inventory-action", handleInventoryAction);

    return () => {
      window.removeEventListener("set-inventory-tab", handleSetTab);
      window.removeEventListener("inventory-action", handleInventoryAction);
    };
  }, [activeTab, manualAdjustmentType]);

  const renderTabContent = () => {
    switch (activeTab) {
      case "Manual Adjustment":
        return (
          <div>
            <div style={{ marginBottom: 16, display: "flex", gap: 12 }}>
              <button
                onClick={() => setManualAdjustmentType("Add")}
                style={{
                  background:
                    manualAdjustmentType === "Add" ? "#059669" : "#f1f5f9",
                  color: manualAdjustmentType === "Add" ? "#fff" : "#374151",
                  border: "none",
                  borderRadius: 6,
                  padding: "8px 24px",
                  fontWeight: 600,
                  cursor: "pointer",
                  boxShadow:
                    manualAdjustmentType === "Add"
                      ? "0 2px 8px #05966922"
                      : "none",
                  transition: "background 0.2s, color 0.2s",
                }}
              >
                Add
              </button>
              <button
                onClick={() => setManualAdjustmentType("Remove")}
                style={{
                  background:
                    manualAdjustmentType === "Remove" ? "#d32f2f" : "#f1f5f9",
                  color: manualAdjustmentType === "Remove" ? "#fff" : "#374151",
                  border: "none",
                  borderRadius: 6,
                  padding: "8px 24px",
                  fontWeight: 600,
                  cursor: "pointer",
                  boxShadow:
                    manualAdjustmentType === "Remove"
                      ? "0 2px 8px #d32f2f22"
                      : "none",
                  transition: "background 0.2s, color 0.2s",
                }}
              >
                Remove
              </button>
            </div>
            {manualAdjustmentType === "Add" ? (
              <div style={{ width: "102%" }}>
                <ManageProductIn />
              </div>
            ) : (
              <div style={{ width: "95%" }}>
                <ManageProductOut />
              </div>
            )}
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

export default ProductOut;
