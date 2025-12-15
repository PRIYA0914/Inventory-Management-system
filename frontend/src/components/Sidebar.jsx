import React, { useState, useEffect } from "react";
import { Link, useLocation, useNavigate } from "react-router-dom";
import { useAuth } from "../context/AuthContext";
import SecondarySidebar from "./SecondarySidebar";
import {
  FiHome,
  FiBox,
  FiGrid,
  FiShoppingCart,
  FiTruck,
  FiUsers,
  FiUser,
  FiLogOut,
  FiArrowDownCircle,
  FiArrowUpCircle,
  FiMenu,
  FiX,
  FiPackage,
  FiFileText,
  FiDollarSign,
  FiShoppingBag,
  FiPlus,
  FiCalendar, // <-- ADD THIS
  FiCheckCircle, // <-- Add this
} from "react-icons/fi";

// Enhanced nav links with actions configuration
const navLinks = [
  {
    to: "/admin/dashboard",
    label: "Dashboard",
    icon: <FiHome />,
    description: "Overview & Analytics",
  },
  {
    to: "/sales-and-purchase?tab=Sales&Purchase",
    label: "Sales & Purchase",
    icon: <FiArrowDownCircle />,
    description: "Manage sales and purchases",
    subItems: [
      {
        to: "/sales-and-purchase?tab=Sales&Purchase",
        label: "Sales & Purchase",
        icon: <FiShoppingCart />,
        description: "Main dashboard",
      },
      {
        to: "/sales-and-purchase?tab=Invoice",
        label: "Invoice",
        icon: <FiFileText />,
        description: "Manage invoices",
      },
      {
        to: "/sales-and-purchase?tab=quotation",
        label: "Quotation",
        icon: <FiDollarSign />,
        description: "Manage quotations",
      },
    ],
    actions: [
      {
        label: "Create Sales Order",
        icon: <FiShoppingCart />,
        navigateTo: "/sales-and-purchase?tab=Sales&Purchase",
        eventName: "open-create-sales-order",
        delay: 100,
      },
      {
        label: "Create Sales Quotation",
        icon: <FiDollarSign />,
        navigateTo: "/sales-and-purchase?tab=quotation",
        eventName: "open-create-sales-quotation",
        delay: 100,
      },
      {
        label: "Create Sales Invoice",
        icon: <FiFileText />,
        navigateTo: "/sales-and-purchase?tab=Invoice",
        eventName: "open-create-sales-invoice",
        delay: 100,
      },
      {
        label: "Create Purchase Order",
        icon: <FiShoppingBag />,
        navigateTo: "/sales-and-purchase?tab=Sales&Purchase",
        eventName: "open-create-purchase-order",
        delay: 100,
      },
      {
        label: "Create Purchase Quotation",
        icon: <FiDollarSign />,
        navigateTo: "/sales-and-purchase?tab=quotation",
        eventName: "open-create-purchase-quotation",
        delay: 100,
      },
      {
        label: "Create Purchase Invoice",
        icon: <FiFileText />,
        navigateTo: "/sales-and-purchase?tab=Invoice",
        eventName: "open-create-purchase-invoice",
        delay: 100,
      },
    ],
  },
  {
    to: "/inventory",
    label: "Inventory",
    icon: <FiArrowUpCircle />,
    description: "Manage inventory",
    subItems: [
      {
        to: "/inventory",
        label: "Manual Adjustment",
        icon: <FiShoppingBag />,
        description: "Stock in/out",
        eventName: "set-inventory-tab",
        eventData: "Manual Adjustment",
        activeCheck: (location) =>
          location.pathname === "/inventory" &&
          location.hash === "#ManualAdjustments",
      },
      {
        to: "/inventory",
        label: "Stock Movement",
        icon: <FiTruck />,
        description: "Stock Movements",
        eventName: "set-inventory-tab",
        eventData: "Stock Movement",
        activeCheck: (location) =>
          location.pathname === "/inventory" &&
          location.hash === "#StockMovement",
      },
    ],
    actions: [
      {
        label: "Stock In Adjust",
        icon: <FiShoppingBag />,
        navigateTo: "/inventory",
        eventName: "inventory-action",
        eventData: "open-stock-in",
        delay: 50,
      },
      {
        label: "Stock Out Adjust",
        icon: <FiShoppingCart />,
        navigateTo: "/inventory",
        eventName: "inventory-action",
        eventData: "open-stock-out",
        delay: 50,
      },
      {
        label: "Stock In Movements",
        icon: <FiArrowDownCircle />,
        navigateTo: "/inventory",
        eventName: "set-inventory-tab",
        eventData: "Stock Movement",
        secondaryEvent: "stock-movement-filter",
        secondaryEventData: { movementType: "in" },
        delay: 50,
        secondaryDelay: 100,
      },
      {
        label: "Stock Out Movements",
        icon: <FiArrowUpCircle />,
        navigateTo: "/inventory",
        eventName: "set-inventory-tab",
        eventData: "Stock Movement",
        secondaryEvent: "stock-movement-filter",
        secondaryEventData: { movementType: "out" },
        delay: 50,
        secondaryDelay: 100,
      },
    ],
  },
  {
    to: "/admin/products",
    label: "Products",
    icon: <FiBox />,
    description: "Manage products",
    subItems: [
      {
        to: "/admin/products",
        label: "Item Master",
        icon: <FiBox />,
        description: "Item Master",
      },
      {
        to: "/admin/products",
        label: "Stock Movement",
        icon: <FiTruck />,
        description: "Stock Movements",
        eventName: "set-inventory-tab",
        eventData: "Stock Movement",
        activeCheck: (location) =>
          location.pathname === "/admin/products" &&
          location.hash === "#StockMovement",
      },
    ],
    actions: [
      {
        label: "Add Single Item",
        icon: <FiPlus />,
        navigateTo: "/admin/products",
        eventName: "open-add-product",
        delay: 50,
      },
      {
        label: "Stock In Movements",
        icon: <FiArrowDownCircle />,
        navigateTo: "/admin/products",
        eventName: "set-inventory-tab",
        eventData: "Stock Movement",
        secondaryEvent: "stock-movement-filter",
        secondaryEventData: { movementType: "in" },
        delay: 50,
        secondaryDelay: 100,
      },
      {
        label: "Stock Out Movements",
        icon: <FiArrowUpCircle />,
        navigateTo: "/admin/products",
        eventName: "set-inventory-tab",
        eventData: "Stock Movement",
        secondaryEvent: "stock-movement-filter",
        secondaryEventData: { movementType: "out" },
        delay: 50,
        secondaryDelay: 100,
      },
    ],
  },
  {
    to: "/admin/approvals",
    label: "Approvals",
    icon: <FiCheckCircle />, // <-- Changed from FiArrowUpCircle to FiCheckCircle
    description: "Manage Approvals of purchase sell orders",
    subItems: [
      {
        to: "/admin/approvals",
        label: "Purchase Approvals",
        icon: <FiShoppingBag />,
        description: "Purchase approvals",
        eventName: "set-approvals-filters",
        eventData: { type: "purchase", status: "all" },
      },
      {
        to: "/admin/approvals",
        label: "Sales Approvals",
        icon: <FiShoppingCart />,
        description: "Sales approvals",
        eventName: "set-approvals-filters",
        eventData: { type: "sales", status: "all" },
      },
    ],
    actions: [
      {
        label: "Approve Pending Sales",
        icon: <FiShoppingCart />,
        navigateTo: "/admin/approvals",
        eventName: "set-approvals-filters",
        eventData: { type: "sales", status: "pending" },
        secondaryEvent: "approve-pending-sales",
        secondaryDelay: 100,
      },
      {
        label: "Approve Pending Purchase",
        icon: <FiShoppingBag />,
        navigateTo: "/admin/approvals",
        eventName: "set-approvals-filters",
        eventData: { type: "purchase", status: "pending" },
        secondaryEvent: "approve-pending-purchase",
        secondaryDelay: 100,
      },
    ],
  },
  {
    to: "/admin/suppliers",
    label: "Buyers & Suppliers",
    icon: <FiTruck />,
    description: "Vendor management",
  },
  {
    to: "/admin/planner",
    label: "Planner",
    icon: <FiCalendar />, // Use calendar icon
    description: "Plan your tasks and deadlines",
    subItems: [
      {
        to: "/admin/planner#day",
        label: "Today's Plans",
        icon: <FiCalendar />,
        description: "View today's plans",
        eventName: "planner-set-view",
        eventData: { view: "day" },
        activeCheck: (location) =>
          location.pathname === "/admin/planner" &&
          window.location.hash === "#day",
      },
      {
        to: "/admin/planner#week",
        label: "Weekly Plans",
        icon: <FiCalendar />,
        description: "View weekly plans",
        eventName: "planner-set-view",
        eventData: { view: "week" },
        activeCheck: (location) =>
          location.pathname === "/admin/planner" &&
          window.location.hash === "#week",
      },
      {
        to: "/admin/planner#month",
        label: "Monthly Plans",
        icon: <FiCalendar />,
        description: "View monthly plans",
        eventName: "planner-set-view",
        eventData: { view: "month" },
        activeCheck: (location) =>
          location.pathname === "/admin/planner" &&
          window.location.hash === "#month",
      },
      {
        to: "/admin/planner#year",
        label: "Yearly Plans",
        icon: <FiCalendar />,
        description: "View yearly plans",
        eventName: "planner-set-view",
        eventData: { view: "year" },
        activeCheck: (location) =>
          location.pathname === "/admin/planner" &&
          window.location.hash === "#year",
      },
    ],
    actions: [
      {
        label: "Create Plan",
        icon: <FiPlus />,
        navigateTo: "/admin/planner",
        eventName: "open-create-plan",
        delay: 50,
      },
    ],
  },

  {
    to: "/admin/buyerplanner",
    label: "Buyer Planner",
    icon: <FiCalendar />, // Use calendar icon
    description: "Plan your tasks and deadlines",
    subItems: [
      {
        to: "/admin/buyerplanner#day",
        label: "Today's Plans",
        icon: <FiCalendar />,
        description: "View today's plans",
        eventName: "planner-set-view",
        eventData: { view: "day" },
        activeCheck: (location) =>
          location.pathname === "/admin/buyerplanner" &&
          window.location.hash === "#day",
      },
      {
        to: "/admin/buyerplanner#week",
        label: "Weekly Plans",
        icon: <FiCalendar />,
        description: "View weekly plans",
        eventName: "planner-set-view",
        eventData: { view: "week" },
        activeCheck: (location) =>
          location.pathname === "/admin/buyerplanner" &&
          window.location.hash === "#week",
      },
      {
        to: "/admin/buyerplanner#month",
        label: "Monthly Plans",
        icon: <FiCalendar />,
        description: "View monthly plans",
        eventName: "planner-set-view",
        eventData: { view: "month" },
        activeCheck: (location) =>
          location.pathname === "/admin/buyerplanner" &&
          window.location.hash === "#month",
      },
      {
        to: "/admin/buyerplanner#year",
        label: "Yearly Plans",
        icon: <FiCalendar />,
        description: "View yearly plans",
        eventName: "planner-set-view",
        eventData: { view: "year" },
        activeCheck: (location) =>
          location.pathname === "/admin/buyerplanner" &&
          window.location.hash === "#year",
      },
    ],
    actions: [
      {
        label: "Create Plan",
        icon: <FiPlus />,
        navigateTo: "/admin/buyerplanner",
        eventName: "open-create-plan",
        delay: 50,
      },
    ],
  },
  {
    to: "/admin/categories",
    label: "Categories",
    icon: <FiGrid />,
    description: "Product categories",
  },
  {
    to: "/admin/profile",
    label: "Settings",
    icon: <FiUser />,
    description: "Account and Settings",
  },
];

const SIDEBAR_WIDTH = 320;
const SECONDARY_SIDEBAR_WIDTH = 280;

const Sidebar = () => {
  const [isMobileOpen, setIsMobileOpen] = useState(false);
  const [hoveredItem, setHoveredItem] = useState(null);
  const [secondarySidebarVisible, setSecondarySidebarVisible] = useState(false);
  const [windowWidth, setWindowWidth] = useState(
    typeof window !== "undefined" ? window.innerWidth : 1024
  );
  const location = useLocation();
  const { logout } = useAuth();
  const navigate = useNavigate();

  // Handle window resize
  useEffect(() => {
    const handleResize = () => {
      setWindowWidth(window.innerWidth);
    };

    if (typeof window !== "undefined") {
      window.addEventListener("resize", handleResize);
      return () => window.removeEventListener("resize", handleResize);
    }
  }, []);

  const handleLogout = () => {
    logout();
    navigate("/login");
  };

  const handleMouseEnter = (item, index) => {
    if (item.subItems && item.subItems.length > 0 && windowWidth >= 1024) {
      setHoveredItem({ item, index });
      setSecondarySidebarVisible(true);
    } else {
      setSecondarySidebarVisible(false);
      setHoveredItem(null);
    }
  };

  const handleMouseLeave = () => {
    setTimeout(() => {
      if (
        !document.querySelector(".secondary-sidebar:hover") &&
        !document.querySelector(".nav-item:hover")
      ) {
        setSecondarySidebarVisible(false);
        setHoveredItem(null);
      }
    }, 100);
  };

  const handleSecondarySidebarItemClick = () => {
    setIsMobileOpen(false);
    setSecondarySidebarVisible(false);
  };

  const getThemeForItem = (itemLabel) => {
    const themeMap = {
      "Sales & Purchase": "sales",
      Inventory: "inventory",
      Approvals: "approvals",
    };
    return themeMap[itemLabel] || "default";
  };

  const isDesktop = windowWidth >= 1024;

  return (
    <>
      {/* Mobile Overlay */}
      {isMobileOpen && (
        <div
          style={{
            position: "fixed",
            inset: 0,
            backgroundColor: "rgba(0, 0, 0, 0.5)",
            backdropFilter: "blur(4px)",
            zIndex: 40,
          }}
          onClick={() => setIsMobileOpen(false)}
        />
      )}

      {/* Mobile Toggle Button */}
      <button
        onClick={() => setIsMobileOpen(!isMobileOpen)}
        style={{
          position: "fixed",
          top: "16px",
          left: "16px",
          zIndex: 50,
          display: isDesktop ? "none" : "flex",
          alignItems: "center",
          justifyContent: "center",
          backgroundColor: "rgba(255, 255, 255, 0.9)",
          backdropFilter: "blur(4px)",
          borderRadius: "12px",
          padding: "12px",
          boxShadow: "0 10px 15px -3px rgba(0, 0, 0, 0.1)",
          border: "1px solid rgba(229, 231, 235, 1)",
          color: "#374151",
          cursor: "pointer",
          transition: "all 0.3s ease",
        }}
      >
        {isMobileOpen ? <FiX size={20} /> : <FiMenu size={20} />}
      </button>

      {/* Main Sidebar */}
      <div
        style={{
          position: "fixed",
          top: 0,
          left: 0,
          height: "100vh",
          width: SIDEBAR_WIDTH,
          background: "linear-gradient(to bottom, #0f172a, #1e293b, #0f172a)",
          color: "white",
          boxShadow: "0 25px 50px -12px rgba(0, 0, 0, 0.25)",
          zIndex: 50,
          borderRight: "1px solid rgba(51, 65, 85, 0.5)",
          transition: "all 0.3s ease-in-out",
          transform:
            isMobileOpen || isDesktop ? "translateX(0)" : "translateX(-100%)",
          display: "flex",
          flexDirection: "column",
        }}
      >
        {/* Header */}
        <div
          style={{
            position: "relative",
            padding: "24px",
            borderBottom: "1px solid rgba(51, 65, 85, 0.5)",
            background:
              "linear-gradient(to right, rgba(37, 99, 235, 0.1), rgba(147, 51, 234, 0.1))",
            flexShrink: 0,
          }}
        >
          <div
            style={{
              position: "absolute",
              inset: 0,
              opacity: 0.05,
              background: "linear-gradient(to bottom right, #60a5fa, #a855f7)",
            }}
          />

          <div
            style={{
              position: "relative",
              display: "flex",
              alignItems: "center",
              justifyContent: "flex-start",
            }}
          >
            <div style={{ display: "flex", alignItems: "center", flex: 1 }}>
              <div
                style={{
                  padding: "12px",
                  borderRadius: "16px",
                  background: "linear-gradient(to right, #3b82f6, #8b5cf6)",
                  boxShadow: "0 10px 15px -3px rgba(0, 0, 0, 0.1)",
                  marginRight: "16px",
                }}
              >
                <FiPackage size={32} />
              </div>
              <div>
                <h2
                  style={{
                    fontSize: "24px",
                    fontWeight: "bold",
                    background:
                      "linear-gradient(to right, #60a5fa, #a855f7, #ec4899)",
                    WebkitBackgroundClip: "text",
                    backgroundClip: "text",
                    color: "transparent",
                    margin: 0,
                  }}
                >
                  Inventory Pro
                </h2>
                <p
                  style={{
                    color: "#94a3b8",
                    fontSize: "14px",
                    margin: "4px 0 0 0",
                    fontWeight: 500,
                  }}
                >
                  Management Portal
                </p>
              </div>
            </div>
          </div>
        </div>

        {/* Navigation */}
        <nav
          style={{
            flex: 1,
            padding: "16px",
            overflowY: "auto",
            overflowX: "hidden",
            scrollbarWidth: "thin",
            scrollbarColor: "#374151 transparent",
            maxHeight: "unset",
          }}
        >
          <ul style={{ listStyle: "none", padding: 0, margin: 0 }}>
            {navLinks.map((link, index) => {
              const isActive =
                location.pathname === link.to ||
                (link.subItems &&
                  link.subItems.some(
                    (subItem) => location.pathname === subItem.to
                  ));
              const hasSubItems = link.subItems && link.subItems.length > 0;

              return (
                <li
                  key={link.to}
                  style={{ marginBottom: "8px", position: "relative" }}
                  className="nav-item"
                  onMouseEnter={() => handleMouseEnter(link, index)}
                  onMouseLeave={handleMouseLeave}
                >
                  <Link
                    to={link.to}
                    onClick={() => setIsMobileOpen(false)}
                    style={{
                      display: "flex",
                      alignItems: "center",
                      gap: "16px",
                      justifyContent: "flex-start",
                      padding: "12px 16px",
                      borderRadius: "16px",
                      transition: "all 0.3s ease",
                      position: "relative",
                      overflow: "hidden",
                      textDecoration: "none",
                      color: "white",
                      background: isActive
                        ? "linear-gradient(to right, #2563eb, #7c3aed)"
                        : "transparent",
                      boxShadow: isActive
                        ? "0 10px 15px -3px rgba(37, 99, 235, 0.25)"
                        : "none",
                      transform: isActive ? "scale(1.05)" : "scale(1)",
                      animation: `slideInLeft 0.3s ease-out forwards`,
                      animationDelay: `${index * 50}ms`,
                    }}
                    onMouseEnter={(e) => {
                      if (!isActive) {
                        e.currentTarget.style.background =
                          "rgba(59, 130, 246, 0.1)";
                      }
                    }}
                    onMouseLeave={(e) => {
                      if (!isActive) {
                        e.currentTarget.style.background = "transparent";
                      }
                    }}
                  >
                    {/* Active Indicator */}
                    {isActive && (
                      <div
                        style={{
                          position: "absolute",
                          left: 0,
                          top: 0,
                          bottom: 0,
                          width: "4px",
                          backgroundColor: "white",
                          borderTopRightRadius: "999px",
                          borderBottomRightRadius: "999px",
                        }}
                      />
                    )}

                    {/* Icon */}
                    <span
                      style={{
                        fontSize: "24px",
                        transition: "all 0.3s ease",
                        animation: isActive ? "pulse 2s infinite" : "none",
                      }}
                    >
                      {link.icon}
                    </span>

                    {/* Text Content */}
                    <div style={{ flex: 1, minWidth: 0 }}>
                      <div
                        style={{
                          display: "flex",
                          alignItems: "center",
                          justifyContent: "space-between",
                        }}
                      >
                        <span
                          style={{
                            fontWeight: 600,
                            fontSize: "14px",
                            overflow: "hidden",
                            textOverflow: "ellipsis",
                            whiteSpace: "nowrap",
                          }}
                        >
                          {link.label}
                        </span>
                        <div
                          style={{
                            display: "flex",
                            alignItems: "center",
                            gap: "8px",
                          }}
                        >
                          {isActive && (
                            <div
                              style={{
                                width: "8px",
                                height: "8px",
                                backgroundColor: "white",
                                borderRadius: "50%",
                                animation:
                                  "ping 1s cubic-bezier(0, 0, 0.2, 1) infinite",
                              }}
                            />
                          )}
                        </div>
                      </div>
                      <p
                        style={{
                          fontSize: "12px",
                          color: "#cbd5e1",
                          overflow: "hidden",
                          textOverflow: "ellipsis",
                          whiteSpace: "nowrap",
                          margin: "2px 0 0 0",
                        }}
                      >
                        {link.description}
                      </p>
                    </div>
                  </Link>
                </li>
              );
            })}
          </ul>
        </nav>

        {/* Logout Button */}
        <div
          style={{
            marginTop: "auto",
            padding: "16px",
            borderTop: "1px solid rgba(51, 65, 85, 0.5)",
            backgroundColor: "rgba(30, 41, 59, 0.3)",
            flexShrink: 0,
          }}
        >
          <button
            onClick={handleLogout}
            style={{
              display: "flex",
              alignItems: "center",
              gap: "12px",
              justifyContent: "flex-start",
              padding: "12px 16px",
              borderRadius: "16px",
              width: "100%",
              color: "#f87171",
              backgroundColor: "transparent",
              border: "1px solid rgba(185, 28, 28, 0.3)",
              cursor: "pointer",
              transition: "all 0.3s ease",
              fontSize: "14px",
              fontWeight: 600,
            }}
            onMouseEnter={(e) => {
              e.currentTarget.style.backgroundColor = "rgba(185, 28, 28, 0.1)";
            }}
            onMouseLeave={(e) => {
              e.currentTarget.style.backgroundColor = "transparent";
            }}
          >
            <FiLogOut size={20} />
            <span>Logout</span>
          </button>
        </div>
      </div>

      {/* Secondary Sidebar using the boilerplate */}
      <SecondarySidebar
        isVisible={secondarySidebarVisible && isDesktop}
        hoveredItem={hoveredItem}
        sidebarWidth={SIDEBAR_WIDTH}
        secondaryWidth={SECONDARY_SIDEBAR_WIDTH}
        onMouseEnter={() => setSecondarySidebarVisible(true)}
        onMouseLeave={handleMouseLeave}
        onItemClick={handleSecondarySidebarItemClick}
        theme={
          hoveredItem ? getThemeForItem(hoveredItem.item.label) : "default"
        }
      />

      {/* Enhanced CSS Animations and Scrollbar Styles */}
      <style jsx>{`
        @keyframes slideInLeft {
          from {
            opacity: 0;
            transform: translateX(-20px);
          }
          to {
            opacity: 1;
            transform: translateX(0);
          }
        }

        @keyframes pulse {
          0%,
          100% {
            opacity: 1;
          }
          50% {
            opacity: 0.5;
          }
        }

        @keyframes ping {
          75%,
          100% {
            transform: scale(2);
            opacity: 0;
          }
        }

        /* Enhanced Scrollbar Styles */
        nav::-webkit-scrollbar {
          width: 8px;
        }

        nav::-webkit-scrollbar-track {
          background: rgba(51, 65, 85, 0.2);
          border-radius: 10px;
          margin: 8px 0;
        }

        nav::-webkit-scrollbar-thumb {
          background: linear-gradient(180deg, #374151, #4b5563);
          border-radius: 10px;
          border: 1px solid rgba(71, 85, 105, 0.3);
        }

        nav::-webkit-scrollbar-thumb:hover {
          background: linear-gradient(180deg, #4b5563, #6b7280);
        }

        nav::-webkit-scrollbar-thumb:active {
          background: linear-gradient(180deg, #6b7280, #9ca3af);
        }

        /* Firefox scrollbar */
        nav {
          scrollbar-width: thin;
          scrollbar-color: #374151 rgba(51, 65, 85, 0.2);
        }

        /* Smooth scrolling */
        nav {
          scroll-behavior: smooth;
        }

        /* Hide scrollbar when not hovering (optional) */
        nav:not(:hover)::-webkit-scrollbar-thumb {
          background: rgba(55, 65, 81, 0.3);
        }

        /* Secondary sidebar responsive behavior */
        @media (max-width: 1024px) {
          .secondary-sidebar {
            display: none !important;
          }
        }
      `}</style>
    </>
  );
};

export default Sidebar;
