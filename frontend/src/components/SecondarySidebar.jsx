import React from "react";
import { Link, useLocation, useNavigate } from "react-router-dom";

const SecondarySidebar = ({
  isVisible,
  hoveredItem,
  sidebarWidth,
  secondaryWidth,
  onMouseEnter,
  onMouseLeave,
  onItemClick,
  theme = "default",
}) => {
  const location = useLocation();
  const navigate = useNavigate();

  if (!isVisible || !hoveredItem) return null;

  const { item } = hoveredItem;

  // Theme configurations
  const themes = {
    default: {
      primary: "rgba(59, 130, 246, 0.15)",
      secondary: "rgba(139, 92, 246, 0.15)",
      accent: "#3b82f6",
      accentSecondary: "#6366f1",
      icon: "#3b82f6",
      iconSecondary: "#8b5cf6",
    },
    sales: {
      primary: "rgba(59, 130, 246, 0.2)",
      secondary: "rgba(139, 92, 246, 0.15)",
      accent: "#3b82f6",
      accentSecondary: "#6366f1",
      icon: "#3b82f6",
      iconSecondary: "#8b5cf6",
    },
    inventory: {
      primary: "rgba(34, 197, 94, 0.2)",
      secondary: "rgba(59, 130, 246, 0.15)",
      accent: "#22c55e",
      accentSecondary: "#3b82f6",
      icon: "#22c55e",
      iconSecondary: "#3b82f6",
    },
    approvals: {
      primary: "rgba(168, 85, 247, 0.2)",
      secondary: "rgba(59, 130, 246, 0.15)",
      accent: "#a855f7",
      accentSecondary: "#6366f1",
      icon: "#a855f7",
      iconSecondary: "#6366f1",
    },
  };

  const currentTheme = themes[theme] || themes.default;

  const handlePageClick = (subItem) => {
    onItemClick?.();
    if (subItem.customAction) {
      subItem.customAction();
    } else {
      navigate(subItem.to);
      if (subItem.eventName) {
        setTimeout(() => {
          window.dispatchEvent(
            new CustomEvent(subItem.eventName, { detail: subItem.eventData })
          );
        }, 50);
      }
    }
  };

  const handleActionClick = (action) => {
    onItemClick?.();
    navigate(action.navigateTo || item.to);
    setTimeout(() => {
      if (action.eventName) {
        window.dispatchEvent(
          new CustomEvent(action.eventName, { detail: action.eventData })
        );
      }
      if (action.secondaryEvent) {
        setTimeout(() => {
          window.dispatchEvent(
            new CustomEvent(action.secondaryEvent, {
              detail: action.secondaryEventData,
            })
          );
        }, action.secondaryDelay || 100);
      }
    }, action.delay || 50);
  };

  const isPageActive = (subItem) => {
    if (subItem.activeCheck) {
      return subItem.activeCheck(location);
    }
    return location.pathname + location.search === subItem.to;
  };

  return (
    <div
      className="secondary-sidebar"
      style={{
        position: "fixed",
        top: 0,
        left: sidebarWidth,
        height: "100vh",
        width: secondaryWidth,
        background:
          "linear-gradient(135deg, #1e293b 0%, #334155 50%, #1e293b 100%)",
        color: "white",
        boxShadow:
          "0 25px 50px -12px rgba(0, 0, 0, 0.6), inset 0 1px 0 rgba(255, 255, 255, 0.1)",
        zIndex: 45,
        borderRight: "1px solid rgba(71, 85, 105, 0.7)",
        transition: "all 0.4s cubic-bezier(0.4, 0, 0.2, 1)",
        display: "flex",
        flexDirection: "column",
        backdropFilter: "blur(16px)",
        transform: "translateX(0)",
        opacity: 1,
        animation: "slideInFromRight 0.3s ease-out",
      }}
      onMouseEnter={onMouseEnter}
      onMouseLeave={onMouseLeave}
    >
      {/* Enhanced Header */}
      <div
        style={{
          padding: "24px 20px 16px 20px",
          borderBottom: "1px solid rgba(71, 85, 105, 0.6)",
          background: `linear-gradient(135deg, ${currentTheme.primary} 0%, ${currentTheme.secondary} 50%, rgba(139, 92, 246, 0.1) 100%)`,
          position: "relative",
          overflow: "hidden",
          flexShrink: 0,
        }}
      >
        {/* Animated Background Pattern */}
        <div
          style={{
            position: "absolute",
            top: 0,
            left: 0,
            right: 0,
            bottom: 0,
            background: `radial-gradient(circle at 20% 80%, ${currentTheme.primary} 0%, transparent 50%), radial-gradient(circle at 80% 20%, ${currentTheme.secondary} 0%, transparent 50%)`,
            animation: "float 6s ease-in-out infinite",
          }}
        />

        <div style={{ position: "relative", zIndex: 1 }}>
          <div
            style={{
              display: "flex",
              alignItems: "center",
              gap: "12px",
              marginBottom: "8px",
            }}
          >
            <div
              style={{
                padding: "8px",
                borderRadius: "12px",
                background: `linear-gradient(135deg, ${currentTheme.icon}, ${currentTheme.iconSecondary})`,
                boxShadow: `0 8px 16px ${currentTheme.icon}30`,
              }}
            >
              <span style={{ fontSize: "20px" }}>{item.icon}</span>
            </div>
            <h3
              style={{
                fontSize: "18px",
                fontWeight: "700",
                margin: 0,
                background: "linear-gradient(135deg, #e2e8f0, #94a3b8)",
                WebkitBackgroundClip: "text",
                backgroundClip: "text",
                color: "transparent",
                letterSpacing: "0.5px",
              }}
            >
              {item.label}
            </h3>
          </div>
          <p
            style={{
              fontSize: "12px",
              color: "#94a3b8",
              margin: 0,
              fontWeight: "500",
              letterSpacing: "0.3px",
            }}
          >
            {item.description}
          </p>
        </div>
      </div>

      {/* Enhanced Navigation Section */}
      <nav
        style={{
          flex: 1,
          padding: "20px 16px",
          overflowY: "auto",
          overflowX: "hidden",
        }}
      >
        {/* Pages Section */}
        {item.subItems && item.subItems.length > 0 && (
          <div style={{ marginBottom: "24px" }}>
            <div
              style={{
                display: "flex",
                alignItems: "center",
                gap: "8px",
                marginBottom: "12px",
                paddingLeft: "4px",
              }}
            >
              <div
                style={{
                  width: "3px",
                  height: "16px",
                  background: `linear-gradient(135deg, ${currentTheme.accent}, ${currentTheme.accentSecondary})`,
                  borderRadius: "2px",
                }}
              />
              <h4
                style={{
                  fontSize: "13px",
                  fontWeight: "700",
                  color: "#e2e8f0",
                  margin: 0,
                  textTransform: "uppercase",
                  letterSpacing: "1px",
                }}
              >
                Pages
              </h4>
            </div>

            <ul style={{ listStyle: "none", padding: 0, margin: 0 }}>
              {item.subItems.map((subItem, subIndex) => {
                const isSubActive = isPageActive(subItem);

                return (
                  <li key={subItem.label} style={{ marginBottom: "6px" }}>
                    <Link
                      to={subItem.to}
                      onClick={() => handlePageClick(subItem)}
                      style={{
                        display: "flex",
                        alignItems: "center",
                        gap: "12px",
                        padding: "12px 16px",
                        borderRadius: "12px",
                        textDecoration: "none",
                        color: isSubActive ? "#ffffff" : "#cbd5e1",
                        background: isSubActive
                          ? `linear-gradient(135deg, ${currentTheme.accent} 0%, ${currentTheme.accentSecondary} 100%)`
                          : "transparent",
                        fontWeight: isSubActive ? "600" : "500",
                        fontSize: "14px",
                        border: isSubActive
                          ? "1px solid rgba(255, 255, 255, 0.2)"
                          : "1px solid transparent",
                        boxShadow: isSubActive
                          ? `0 8px 16px ${currentTheme.accent}30, inset 0 1px 0 rgba(255, 255, 255, 0.2)`
                          : "none",
                        transition: "all 0.3s cubic-bezier(0.4, 0, 0.2, 1)",
                        transform: isSubActive
                          ? "translateX(4px)"
                          : "translateX(0)",
                        animation: `slideInFromRight 0.3s ease-out ${
                          subIndex * 100
                        }ms both`,
                      }}
                      onMouseEnter={(e) => {
                        if (!isSubActive) {
                          e.currentTarget.style.background = `${currentTheme.accent}25`;
                          e.currentTarget.style.transform = "translateX(2px)";
                          e.currentTarget.style.border = `1px solid ${currentTheme.accent}50`;
                        }
                      }}
                      onMouseLeave={(e) => {
                        if (!isSubActive) {
                          e.currentTarget.style.background = "transparent";
                          e.currentTarget.style.transform = "translateX(0)";
                          e.currentTarget.style.border =
                            "1px solid transparent";
                        }
                      }}
                    >
                      <div
                        style={{
                          padding: "6px",
                          borderRadius: "8px",
                          background: isSubActive
                            ? "rgba(255, 255, 255, 0.2)"
                            : `${currentTheme.accent}20`,
                          transition: "all 0.3s ease",
                        }}
                      >
                        <span style={{ fontSize: "16px" }}>{subItem.icon}</span>
                      </div>
                      <span style={{ flex: 1 }}>{subItem.label}</span>
                      {isSubActive && (
                        <div
                          style={{
                            width: "6px",
                            height: "6px",
                            borderRadius: "50%",
                            background: "#ffffff",
                            animation: "pulse 2s infinite",
                          }}
                        />
                      )}
                    </Link>
                  </li>
                );
              })}
            </ul>
          </div>
        )}

        {/* Actions Section */}
        {item.actions && item.actions.length > 0 && (
          <div>
            <div
              style={{
                display: "flex",
                alignItems: "center",
                gap: "8px",
                marginBottom: "12px",
                paddingLeft: "4px",
              }}
            >
              <div
                style={{
                  width: "3px",
                  height: "16px",
                  background: "linear-gradient(135deg, #f59e0b, #ef4444)",
                  borderRadius: "2px",
                }}
              />
              <h4
                style={{
                  fontSize: "13px",
                  fontWeight: "700",
                  color: "#e2e8f0",
                  margin: 0,
                  textTransform: "uppercase",
                  letterSpacing: "1px",
                }}
              >
                Actions
              </h4>
            </div>

            <div
              style={{ display: "flex", flexDirection: "column", gap: "8px" }}
            >
              {item.actions.map((action, actionIndex) => (
                <button
                  key={action.label}
                  onClick={() => handleActionClick(action)}
                  style={{
                    display: "flex",
                    alignItems: "center",
                    gap: "12px",
                    padding: "12px 16px",
                    borderRadius: "12px",
                    background: `linear-gradient(135deg, ${currentTheme.accent}25 0%, ${currentTheme.accentSecondary}20 100%)`,
                    color: "#ffffff",
                    border: `1px solid ${currentTheme.accent}50`,
                    fontWeight: "500",
                    cursor: "pointer",
                    fontSize: "13px",
                    transition: "all 0.3s cubic-bezier(0.4, 0, 0.2, 1)",
                    animation: `slideInFromRight 0.3s ease-out ${
                      (actionIndex + item.subItems?.length || 0) * 100
                    }ms both`,
                    position: "relative",
                    overflow: "hidden",
                  }}
                  onMouseEnter={(e) => {
                    e.currentTarget.style.background = `linear-gradient(135deg, ${currentTheme.accent}35 0%, ${currentTheme.accentSecondary}30 100%)`;
                    e.currentTarget.style.transform = "translateY(-2px)";
                    e.currentTarget.style.boxShadow = `0 8px 16px ${currentTheme.accent}40`;
                    e.currentTarget.style.border = `1px solid ${currentTheme.accent}70`;
                  }}
                  onMouseLeave={(e) => {
                    e.currentTarget.style.background = `linear-gradient(135deg, ${currentTheme.accent}25 0%, ${currentTheme.accentSecondary}20 100%)`;
                    e.currentTarget.style.transform = "translateY(0)";
                    e.currentTarget.style.boxShadow = "none";
                    e.currentTarget.style.border = `1px solid ${currentTheme.accent}50`;
                  }}
                >
                  <div
                    style={{
                      padding: "6px",
                      borderRadius: "8px",
                      background: `${currentTheme.accent}30`,
                      transition: "all 0.3s ease",
                    }}
                  >
                    <span style={{ fontSize: "14px" }}>{action.icon}</span>
                  </div>
                  <span style={{ flex: 1 }}>{action.label}</span>
                  <div
                    style={{
                      width: "4px",
                      height: "4px",
                      borderRadius: "50%",
                      background: "rgba(255, 255, 255, 0.6)",
                    }}
                  />
                </button>
              ))}
            </div>
          </div>
        )}
      </nav>

      {/* Enhanced Footer */}
      <div
        style={{
          padding: "16px 20px",
          borderTop: "1px solid rgba(71, 85, 105, 0.6)",
          background:
            "linear-gradient(135deg, rgba(30, 41, 59, 0.8) 0%, rgba(51, 65, 85, 0.6) 100%)",
          backdropFilter: "blur(8px)",
        }}
      >
        <div
          style={{
            fontSize: "11px",
            color: "#94a3b8",
            textAlign: "center",
            fontWeight: "500",
            letterSpacing: "0.5px",
          }}
        >
          Quick Access Panel
        </div>
      </div>

      {/* Enhanced CSS Animations */}
      <style jsx>{`
        @keyframes slideInFromRight {
          from {
            opacity: 0;
            transform: translateX(20px);
          }
          to {
            opacity: 1;
            transform: translateX(0);
          }
        }

        @keyframes float {
          0%,
          100% {
            transform: translateY(0px) rotate(0deg);
          }
          33% {
            transform: translateY(-10px) rotate(1deg);
          }
          66% {
            transform: translateY(5px) rotate(-1deg);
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

        /* Enhanced scrollbar for secondary sidebar */
        .secondary-sidebar nav::-webkit-scrollbar {
          width: 6px;
        }

        .secondary-sidebar nav::-webkit-scrollbar-track {
          background: rgba(30, 41, 59, 0.3);
          border-radius: 3px;
          margin: 8px 0;
        }

        .secondary-sidebar nav::-webkit-scrollbar-thumb {
          background: linear-gradient(
            135deg,
            ${currentTheme.accent}60,
            ${currentTheme.accentSecondary}40
          );
          border-radius: 3px;
          border: 1px solid rgba(255, 255, 255, 0.1);
        }

        .secondary-sidebar nav::-webkit-scrollbar-thumb:hover {
          background: linear-gradient(
            135deg,
            ${currentTheme.accent}80,
            ${currentTheme.accentSecondary}60
          );
        }

        /* Glass morphism effect */
        .secondary-sidebar {
          backdrop-filter: blur(16px) saturate(180%);
          -webkit-backdrop-filter: blur(16px) saturate(180%);
        }
      `}</style>
    </div>
  );
};

export default SecondarySidebar;
