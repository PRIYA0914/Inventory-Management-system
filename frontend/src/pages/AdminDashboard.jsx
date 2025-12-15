import React, { useState, useEffect } from "react";
import { API_BASE_URL } from "../utils/api";
const SIDEBAR_WIDTH = 300;

const AdminDashboard = () => {
  const [enhancedData, setEnhancedData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const getAuthHeaders = () => {
    const token = localStorage.getItem("token");
    return {
      Authorization: `Bearer ${token}`,
      "Content-Type": "application/json",
    };
  };

  useEffect(() => {
    fetchEnhancedData();
  }, []);

  const fetchEnhancedData = async () => {
    try {
      const response = await fetch(
        `${API_BASE_URL}/api/admin/dashboard/enhanced`,
        {
          headers: getAuthHeaders(),
        }
      );
      if (response.ok) {
        const data = await response.json();
        setEnhancedData(data);
      }
    } catch (err) {
      console.error("Error fetching enhanced data:", err);
      setError("Failed to load enhanced dashboard data");
    } finally {
      setLoading(false);
    }
  };

  // Icon Components
  const ShoppingCartIcon = ({ size = 24, color = "#1e293b" }) => (
    <svg
      width={size}
      height={size}
      viewBox="0 0 24 24"
      fill="none"
      stroke={color}
      strokeWidth="2"
    >
      <circle cx="9" cy="21" r="1" />
      <circle cx="20" cy="21" r="1" />
      <path d="m1 1 4 4 2.68 13.39a2 2 0 0 0 2 1.61h9.72a2 2 0 0 0 2-1.61L23 6H6" />
    </svg>
  );

  const PackageIcon = ({ size = 24, color = "#1e293b" }) => (
    <svg
      width={size}
      height={size}
      viewBox="0 0 24 24"
      fill="none"
      stroke={color}
      strokeWidth="2"
    >
      <path d="M16.5 9.4l-9-5.19c-.75-.43-1.69-.43-2.44 0L.93 6.34c-.75.43-1.21 1.22-1.21 2.08v7.16c0 .86.46 1.65 1.21 2.08l4.13 2.39c.75.43 1.69.43 2.44 0l9-5.19c.75-.43 1.21-1.22 1.21-2.08v-2.32c0-.86-.46-1.65-1.21-2.08z" />
      <polyline points="3.27 6.96 12 12.01 20.73 6.96" />
      <line x1="12" y1="22.08" x2="12" y2="12" />
    </svg>
  );

  const DollarSignIcon = ({ size = 24, color = "#1e293b" }) => (
    <svg
      width={size}
      height={size}
      viewBox="0 0 24 24"
      fill="none"
      stroke={color}
      strokeWidth="2"
    >
      <line x1="12" y1="1" x2="12" y2="23" />
      <path d="M17 5H9.5a3.5 3.5 0 0 0 0 7h5a3.5 3.5 0 0 1 0 7H6" />
    </svg>
  );

  const AlertTriangleIcon = ({ size = 24, color = "#1e293b" }) => (
    <svg
      width={size}
      height={size}
      viewBox="0 0 24 24"
      fill="none"
      stroke={color}
      strokeWidth="2"
    >
      <path d="m21.73 18-8-14a2 2 0 0 0-3.48 0l-8 14A2 2 0 0 0 4 21h16a2 2 0 0 0 1.73-3Z" />
      <path d="M12 9v4" />
      <path d="m12 17 .01 0" />
    </svg>
  );

  const UsersIcon = ({ size = 24, color = "#1e293b" }) => (
    <svg
      width={size}
      height={size}
      viewBox="0 0 24 24"
      fill="none"
      stroke={color}
      strokeWidth="2"
    >
      <path d="M16 21v-2a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v2" />
      <circle cx="9" cy="7" r="4" />
      <path d="m22 21-3-3" />
      <path d="M16 3a3 3 0 0 1 0 6" />
    </svg>
  );

  const ClipboardIcon = ({ size = 24, color = "#1e293b" }) => (
    <svg
      width={size}
      height={size}
      viewBox="0 0 24 24"
      fill="none"
      stroke={color}
      strokeWidth="2"
    >
      <rect width="8" height="4" x="8" y="2" rx="1" ry="1" />
      <path d="M16 4h2a2 2 0 0 1 2 2v14a2 2 0 0 1-2 2H6a2 2 0 0 1-2-2V6a2 2 0 0 1 2-2h2" />
    </svg>
  );

  const TrendingUpIcon = ({ size = 24, color = "#1e293b" }) => (
    <svg
      width={size}
      height={size}
      viewBox="0 0 24 24"
      fill="none"
      stroke={color}
      strokeWidth="2"
    >
      <polyline points="22,7 13.5,15.5 8.5,10.5 2,17" />
      <polyline points="16,7 22,7 22,13" />
    </svg>
  );

  const BarChartIcon = ({ size = 24, color = "#1e293b" }) => (
    <svg
      width={size}
      height={size}
      viewBox="0 0 24 24"
      fill="none"
      stroke={color}
      strokeWidth="2"
    >
      <line x1="12" y1="20" x2="12" y2="10" />
      <line x1="18" y1="20" x2="18" y2="4" />
      <line x1="6" y1="20" x2="6" y2="16" />
    </svg>
  );

  const CalendarIcon = ({ size = 24, color = "#1e293b" }) => (
    <svg
      width={size}
      height={size}
      viewBox="0 0 24 24"
      fill="none"
      stroke={color}
      strokeWidth="2"
    >
      <rect width="18" height="18" x="3" y="4" rx="2" ry="2" />
      <line x1="16" y1="2" x2="16" y2="6" />
      <line x1="8" y1="2" x2="8" y2="6" />
      <line x1="3" y1="10" x2="21" y2="10" />
    </svg>
  );

  const ActivityIcon = ({ size = 24, color = "#1e293b" }) => (
    <svg
      width={size}
      height={size}
      viewBox="0 0 24 24"
      fill="none"
      stroke={color}
      strokeWidth="2"
    >
      <polyline points="22,12 18,12 15,21 9,3 6,12 2,12" />
    </svg>
  );

  const PieChartIcon = ({ size = 24, color = "#1e293b" }) => (
    <svg
      width={size}
      height={size}
      viewBox="0 0 24 24"
      fill="none"
      stroke={color}
      strokeWidth="2"
    >
      <path d="M21.21 15.89A10 10 0 1 1 8 2.83" />
      <path d="M22 12A10 10 0 0 0 12 2v10z" />
    </svg>
  );

  // Section Header Component with Icon
  const SectionHeader = ({ IconComponent, title }) => (
    <div
      style={{
        display: "flex",
        alignItems: "center",
        gap: "12px",
        marginBottom: "24px",
        padding: "16px 0",
        borderBottom: "2px solid #e2e8f0",
      }}
    >
      <div
        style={{
          padding: "8px",
          borderRadius: "8px",
          background: "linear-gradient(135deg, #3b82f6 0%, #1d4ed8 100%)",
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
        }}
      >
        <IconComponent size={24} color="#ffffff" />
      </div>
      <h2
        style={{
          color: "#1e293b",
          fontSize: "28px",
          fontWeight: "700",
          margin: 0,
          letterSpacing: "0.5px",
        }}
      >
        {title}
      </h2>
    </div>
  );

  // Enhanced Stat Card Component
  const StatCard = ({
    title,
    value,
    IconComponent,
    color = "#3b82f6",
    change,
    trend,
    subtitle,
    onClick,
  }) => (
    <div
      style={{
        background: "#ffffff",
        borderRadius: "20px",
        padding: "28px",
        boxShadow: "0 10px 40px rgba(0,0,0,0.1)",
        border: "2px solid #f1f5f9",
        position: "relative",
        overflow: "hidden",
        transition: "all 0.3s ease",
        cursor: onClick ? "pointer" : "default",
        minHeight: "180px",
      }}
      onMouseEnter={(e) => {
        e.currentTarget.style.transform = "translateY(-5px)";
        e.currentTarget.style.boxShadow = "0 20px 60px rgba(0,0,0,0.15)";
        e.currentTarget.style.borderColor = color;
      }}
      onMouseLeave={(e) => {
        e.currentTarget.style.transform = "translateY(0)";
        e.currentTarget.style.boxShadow = "0 10px 40px rgba(0,0,0,0.1)";
        e.currentTarget.style.borderColor = "#f1f5f9";
      }}
      onClick={onClick}
    >
      <div
        style={{
          position: "absolute",
          top: 0,
          right: 0,
          width: "100px",
          height: "100px",
          background: `linear-gradient(135deg, ${color}15, ${color}08)`,
          borderRadius: "50%",
          transform: "translate(30px, -30px)",
        }}
      />
      <div
        style={{
          display: "flex",
          justifyContent: "space-between",
          alignItems: "flex-start",
        }}
      >
        <div style={{ flex: 1 }}>
          <div
            style={{
              marginBottom: "12px",
              padding: "12px",
              borderRadius: "12px",
              background: `linear-gradient(135deg, ${color}20, ${color}10)`,
              width: "fit-content",
            }}
          >
            <IconComponent size={32} color={color} />
          </div>
          <h3
            style={{
              margin: "0 0 8px 0",
              color: "#64748b",
              fontSize: "14px",
              fontWeight: "500",
              textTransform: "uppercase",
              letterSpacing: "0.5px",
            }}
          >
            {title}
          </h3>
          <h2
            style={{
              margin: "0 0 8px 0",
              color: "#1e293b",
              fontSize: "32px",
              fontWeight: "700",
              lineHeight: "1",
            }}
          >
            {typeof value === "number" ? value.toLocaleString() : value}
          </h2>
          {subtitle && (
            <p
              style={{
                margin: "0 0 8px 0",
                color: "#64748b",
                fontSize: "12px",
              }}
            >
              {subtitle}
            </p>
          )}
          {change && (
            <div
              style={{
                display: "flex",
                alignItems: "center",
                gap: "8px",
                padding: "4px 12px",
                background: trend === "up" ? "#dcfce7" : "#fee2e2",
                borderRadius: "20px",
                width: "fit-content",
              }}
            >
              <span style={{ color: trend === "up" ? "#16a34a" : "#dc2626" }}>
                {trend === "up" ? "↗" : "↘"}
              </span>
              <span
                style={{
                  color: trend === "up" ? "#16a34a" : "#dc2626",
                  fontSize: "12px",
                  fontWeight: "600",
                }}
              >
                {change}%
              </span>
            </div>
          )}
        </div>
      </div>
    </div>
  );

  // Chart Components
  const SimpleChart = ({ data, title, type = "bar" }) => (
    <div
      style={{
        background: "#ffffff",
        borderRadius: "16px",
        padding: "24px",
        boxShadow: "0 4px 20px rgba(0,0,0,0.08)",
        border: "2px solid #f1f5f9",
      }}
    >
      <h3
        style={{
          margin: "0 0 20px 0",
          fontSize: "18px",
          fontWeight: "600",
          color: "#1e293b",
        }}
      >
        {title}
      </h3>
      <div
        style={{
          height: "200px",
          display: "flex",
          alignItems: "flex-end",
          gap: "16px",
          justifyContent: "center",
        }}
      >
        {data && data.length > 0 ? (
          data.map((item, index) => (
            <div
              key={index}
              style={{
                display: "flex",
                flexDirection: "column",
                alignItems: "center",
                minWidth: "40px",
              }}
            >
              <div
                style={{
                  height: `${
                    ((item.value || 0) /
                      Math.max(...data.map((d) => d.value || 0))) *
                    140
                  }px`,
                  background:
                    "linear-gradient(180deg, #3b82f6 0%, #1d4ed8 100%)",
                  width: "32px",
                  borderRadius: "8px 8px 0 0",
                  marginBottom: "8px",
                  transition: "height 0.3s",
                  boxShadow: "0 2px 8px rgba(59, 130, 246, 0.3)",
                }}
                title={`${item.label}: ${item.value}`}
              />
              <span
                style={{
                  fontSize: "11px",
                  color: "#1e293b",
                  textAlign: "center",
                  marginTop: "2px",
                  fontWeight: 500,
                  maxWidth: "50px",
                  wordBreak: "break-word",
                  lineHeight: "1.2",
                }}
              >
                {item.label}
              </span>
            </div>
          ))
        ) : (
          <span style={{ color: "#64748b", fontSize: "14px" }}>
            No data available
          </span>
        )}
      </div>
    </div>
  );

  const DataTable = ({ data, columns, title }) => (
    <div
      style={{
        background: "#ffffff",
        borderRadius: "16px",
        padding: "24px",
        boxShadow: "0 4px 20px rgba(0,0,0,0.08)",
        border: "2px solid #f1f5f9",
      }}
    >
      <h3
        style={{
          margin: "0 0 20px 0",
          fontSize: "18px",
          fontWeight: "600",
          color: "#1e293b",
        }}
      >
        {title}
      </h3>
      <div style={{ overflowX: "auto" }}>
        <table style={{ width: "100%", borderCollapse: "collapse" }}>
          <thead>
            <tr>
              {columns.map((col, index) => (
                <th
                  key={index}
                  style={{
                    padding: "12px 8px",
                    textAlign: "left",
                    borderBottom: "2px solid #e2e8f0",
                    fontSize: "14px",
                    fontWeight: "600",
                    color: "#1e293b",
                    background: "#f8fafc",
                  }}
                >
                  {col.header}
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {data && data.length > 0 ? (
              data.slice(0, 5).map((row, index) => (
                <tr
                  key={index}
                  style={{
                    borderBottom: "1px solid #f1f5f9",
                    transition: "background-color 0.2s",
                  }}
                  onMouseEnter={(e) =>
                    (e.target.parentElement.style.backgroundColor = "#f8fafc")
                  }
                  onMouseLeave={(e) =>
                    (e.target.parentElement.style.backgroundColor =
                      "transparent")
                  }
                >
                  {columns.map((col, colIndex) => (
                    <td
                      key={colIndex}
                      style={{
                        padding: "12px 8px",
                        fontSize: "14px",
                        color: "#1e293b",
                      }}
                    >
                      {col.render
                        ? col.render(row[col.key], row)
                        : row[col.key]}
                    </td>
                  ))}
                </tr>
              ))
            ) : (
              <tr>
                <td
                  colSpan={columns.length}
                  style={{
                    padding: "20px",
                    textAlign: "center",
                    color: "#64748b",
                    fontStyle: "italic",
                  }}
                >
                  No data available
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>
    </div>
  );

  if (loading) {
    return (
      <div
        style={{
          marginLeft: `${SIDEBAR_WIDTH}px`,
          padding: "40px",
          minHeight: "100vh",
          background: "#ffffff",
          display: "flex",
          justifyContent: "center",
          alignItems: "center",
        }}
      >
        <div style={{ textAlign: "center" }}>
          <div
            style={{
              width: "50px",
              height: "50px",
              border: "3px solid #e2e8f0",
              borderTop: "3px solid #3b82f6",
              borderRadius: "50%",
              animation: "spin 1s linear infinite",
              margin: "0 auto 20px",
            }}
          />
          <h2 style={{ color: "#1e293b" }}>Loading Dashboard...</h2>
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div
        style={{
          marginLeft: `${SIDEBAR_WIDTH}px`,
          padding: "40px",
          minHeight: "100vh",
          background: "#ffffff",
          display: "flex",
          justifyContent: "center",
          alignItems: "center",
        }}
      >
        <div style={{ textAlign: "center" }}>
          <h2 style={{ color: "#dc2626" }}>Error Loading Dashboard</h2>
          <p style={{ color: "#64748b" }}>{error}</p>
        </div>
      </div>
    );
  }

  const overview = enhancedData?.overview || {};
  const salesPurchases = enhancedData?.salesPurchases || {};
  const inventory = enhancedData?.inventory || {};
  const products = enhancedData?.products || {};
  const buyersSuppliers = enhancedData?.buyersSuppliers || {};
  const planning = enhancedData?.planning || {};
  const widgets = enhancedData?.widgets || {};

  return (
    <div
      style={{
        marginLeft: `${SIDEBAR_WIDTH}px`,
        padding: "40px",
        minHeight: "100vh",
        background: "#ffffff",
      }}
    >
      <style>
        {`
          @keyframes spin {
            0% { transform: rotate(0deg); }
            100% { transform: rotate(360deg); }
          }
        `}
      </style>

      {/* Header */}
      <div
        style={{ marginBottom: "40px", textAlign: "center", padding: "20px 0" }}
      >
        <h1
          style={{
            margin: "0 0 8px 0",
            color: "#1e293b",
            fontSize: "48px",
            fontWeight: "700",
            letterSpacing: "1px",
          }}
        >
          Business Intelligence Dashboard
        </h1>
        <p
          style={{
            margin: 0,
            color: "#64748b",
            fontSize: "18px",
            fontWeight: "400",
          }}
        >
          Complete overview of your business performance and analytics
        </p>
      </div>

      {/* 1. TOP OVERVIEW SECTION */}
      <SectionHeader IconComponent={BarChartIcon} title="Top Overview" />
      <div
        style={{
          display: "grid",
          gridTemplateColumns: "repeat(auto-fit, minmax(280px, 1fr))",
          gap: "24px",
          marginBottom: "40px",
        }}
      >
        <StatCard
          title="Sales Today"
          value={`₹${overview.salesToday?.toLocaleString() || 0}`}
          IconComponent={ShoppingCartIcon}
          color="#10b981"
          subtitle={`Month: ₹${overview.salesMonth?.toLocaleString() || 0}`}
        />
        <StatCard
          title="Purchases Today"
          value={`₹${overview.purchasesToday?.toLocaleString() || 0}`}
          IconComponent={PackageIcon}
          color="#f59e0b"
          subtitle={`Month: ₹${overview.purchasesMonth?.toLocaleString() || 0}`}
        />
        <StatCard
          title="Inventory Value"
          value={`₹${overview.inventoryValue?.toLocaleString() || 0}`}
          IconComponent={DollarSignIcon}
          color="#8b5cf6"
          subtitle="Total stock worth"
        />
        <StatCard
          title="Low Stock Alerts"
          value={overview.lowStockCount || 0}
          IconComponent={AlertTriangleIcon}
          color="#ef4444"
          subtitle="Items need restocking"
        />
        <StatCard
          title="Partners"
          value={`${overview.suppliersCount || 0} | ${
            overview.buyersCount || 0
          }`}
          IconComponent={UsersIcon}
          color="#06b6d4"
          subtitle="Suppliers | Buyers"
        />
        <StatCard
          title="Pending Orders"
          value={overview.pendingOrders || 0}
          IconComponent={ClipboardIcon}
          color="#f97316"
          subtitle={`${overview.pendingInvoices || 0} invoices pending`}
        />
      </div>

      {/* 2. SALES & PURCHASES SECTION */}
      <SectionHeader
        IconComponent={TrendingUpIcon}
        title="Sales & Purchase Analytics"
      />
      <div
        style={{
          display: "grid",
          gridTemplateColumns: "repeat(auto-fit, minmax(400px, 1fr))",
          gap: "24px",
          marginBottom: "40px",
        }}
      >
        <SimpleChart
          data={
            salesPurchases.salesTrend?.map((item) => ({
              label: new Date(item._id).toLocaleDateString(),
              value: item.sales,
            })) || []
          }
          title="Sales Trend (7 Days)"
        />
        <SimpleChart
          data={
            salesPurchases.purchaseTrend?.map((item) => ({
              label: new Date(item._id).toLocaleDateString(),
              value: item.purchases,
            })) || []
          }
          title="Purchase Trend (7 Days)"
        />
        <DataTable
          title="Top Selling Products"
          data={salesPurchases.topSellingProducts || []}
          columns={[
            { key: "name", header: "Product" },
            { key: "totalSold", header: "Qty Sold" },
            {
              key: "value",
              header: "Revenue",
              render: (val) => `₹${val?.toLocaleString()}`,
            },
          ]}
        />
        <DataTable
          title="Top Purchased Products"
          data={salesPurchases.topPurchasedProducts || []}
          columns={[
            { key: "name", header: "Product" },
            { key: "totalPurchased", header: "Qty Purchased" },
            {
              key: "value",
              header: "Cost",
              render: (val) => `₹${val?.toLocaleString()}`,
            },
          ]}
        />
      </div>

      {/* 3. INVENTORY SECTION */}
      <SectionHeader IconComponent={PackageIcon} title="Inventory Management" />
      <div
        style={{
          display: "grid",
          gridTemplateColumns: "repeat(auto-fit, minmax(300px, 1fr))",
          gap: "24px",
          marginBottom: "40px",
        }}
      >
        <div
          style={{
            background: "#ffffff",
            borderRadius: "16px",
            padding: "24px",
            boxShadow: "0 4px 20px rgba(0,0,0,0.08)",
            border: "2px solid #f1f5f9",
          }}
        >
          <h3
            style={{
              margin: "0 0 16px 0",
              fontSize: "18px",
              fontWeight: "600",
              color: "#1e293b",
            }}
          >
            Out of Stock Items ({inventory.outOfStockCount || 0})
          </h3>
          {inventory.outOfStockProducts?.slice(0, 5).map((item, index) => (
            <div
              key={index}
              style={{
                padding: "12px",
                background: "#fee2e2",
                borderRadius: "8px",
                marginBottom: "8px",
                display: "flex",
                justifyContent: "space-between",
                border: "1px solid #fecaca",
              }}
            >
              <span style={{ fontWeight: "500", color: "#1e293b" }}>
                {item.name}
              </span>
              <span
                style={{
                  color: "#dc2626",
                  fontSize: "12px",
                  fontWeight: "600",
                }}
              >
                OUT OF STOCK
              </span>
            </div>
          ))}
        </div>

        <DataTable
          title="Fast Moving Items"
          data={inventory.fastMovingItems || []}
          columns={[
            { key: "name", header: "Product" },
            { key: "totalMoved", header: "Units Moved (30d)" },
          ]}
        />

        <DataTable
          title="Slow Moving Items"
          data={inventory.slowMovingItems || []}
          columns={[
            { key: "name", header: "Product" },
            { key: "stock", header: "Current Stock" },
            { key: "totalMoved", header: "Movement (30d)" },
          ]}
        />
      </div>

      {/* 4. PRODUCTS SECTION */}
      <SectionHeader IconComponent={PieChartIcon} title="Product Performance" />
      <div
        style={{
          display: "grid",
          gridTemplateColumns: "repeat(auto-fit, minmax(400px, 1fr))",
          gap: "24px",
          marginBottom: "40px",
        }}
      >
        <DataTable
          title="Top 5 Performing Products (Revenue)"
          data={products.topPerformingProducts || []}
          columns={[
            { key: "name", header: "Product" },
            { key: "totalQuantitySold", header: "Qty Sold" },
            {
              key: "revenue",
              header: "Revenue",
              render: (val) => `₹${val?.toLocaleString()}`,
            },
            {
              key: "profit",
              header: "Profit",
              render: (val) => `₹${val?.toLocaleString()}`,
            },
          ]}
        />
        <DataTable
          title="Dead Stock (No Movement 60d)"
          data={products.deadStock || []}
          columns={[
            { key: "name", header: "Product" },
            { key: "stock", header: "Stock" },
            {
              key: "value",
              header: "Value",
              render: (val) => `₹${val?.toLocaleString()}`,
            },
          ]}
        />
      </div>

      {/* 5. BUYERS & SUPPLIERS SECTION */}
      <SectionHeader IconComponent={UsersIcon} title="Partners Analytics" />
      <div
        style={{
          display: "grid",
          gridTemplateColumns: "repeat(auto-fit, minmax(400px, 1fr))",
          gap: "24px",
          marginBottom: "40px",
        }}
      >
        <DataTable
          title="Top 5 Buyers (Revenue)"
          data={buyersSuppliers.topBuyers || []}
          columns={[
            { key: "_id", header: "Buyer Name" },
            { key: "orderCount", header: "Orders" },
            {
              key: "totalRevenue",
              header: "Revenue",
              render: (val) => `₹${val?.toLocaleString()}`,
            },
          ]}
        />
        <DataTable
          title="Top 5 Suppliers (Volume)"
          data={buyersSuppliers.topSuppliers || []}
          columns={[
            { key: "_id", header: "Supplier Name" },
            { key: "orderCount", header: "Orders" },
            {
              key: "totalValue",
              header: "Total Value",
              render: (val) => `₹${val?.toLocaleString()}`,
            },
          ]}
        />
      </div>

      {/* 6. PLANNING SECTION */}
      <SectionHeader IconComponent={CalendarIcon} title="Upcoming Planning" />
      <div
        style={{
          background: "#ffffff",
          borderRadius: "16px",
          padding: "24px",
          boxShadow: "0 4px 20px rgba(0,0,0,0.08)",
          border: "2px solid #f1f5f9",
          marginBottom: "40px",
        }}
      >
        <h3
          style={{
            margin: "0 0 20px 0",
            fontSize: "18px",
            fontWeight: "600",
            color: "#1e293b",
          }}
        >
          Tasks Due in Next 7 Days
        </h3>
        {planning.upcomingTasks?.slice(0, 5).map((task, index) => (
          <div
            key={index}
            style={{
              padding: "16px",
              background: "#f8fafc",
              borderRadius: "8px",
              marginBottom: "12px",
              borderLeft: `4px solid ${
                task.priority === "high"
                  ? "#ef4444"
                  : task.priority === "medium"
                  ? "#f59e0b"
                  : "#10b981"
              }`,
              border: "1px solid #e2e8f0",
            }}
          >
            <div
              style={{
                display: "flex",
                justifyContent: "space-between",
                alignItems: "center",
              }}
            >
              <div>
                <h4
                  style={{
                    margin: "0 0 4px 0",
                    fontSize: "16px",
                    fontWeight: "600",
                    color: "#1e293b",
                  }}
                >
                  {task.title}
                </h4>
                <p style={{ margin: "0", color: "#64748b", fontSize: "14px" }}>
                  {task.description}
                </p>
                {task.supplierOrBuyer && (
                  <p
                    style={{
                      margin: "4px 0 0 0",
                      color: "#3b82f6",
                      fontSize: "12px",
                    }}
                  >
                    Partner: {task.supplierOrBuyer.name}
                  </p>
                )}
              </div>
              <div style={{ textAlign: "right" }}>
                <div
                  style={{
                    padding: "4px 8px",
                    background:
                      task.priority === "high"
                        ? "#fee2e2"
                        : task.priority === "medium"
                        ? "#fef3c7"
                        : "#dcfce7",
                    color:
                      task.priority === "high"
                        ? "#dc2626"
                        : task.priority === "medium"
                        ? "#d97706"
                        : "#16a34a",
                    borderRadius: "12px",
                    fontSize: "12px",
                    fontWeight: "600",
                    marginBottom: "4px",
                  }}
                >
                  {task.priority.toUpperCase()}
                </div>
                <div style={{ fontSize: "12px", color: "#64748b" }}>
                  {new Date(task.dueDate).toLocaleDateString()}
                </div>
              </div>
            </div>
          </div>
        ))}
      </div>

      {/* 7. OTHER WIDGETS */}
      <SectionHeader IconComponent={ActivityIcon} title="Additional Insights" />
      <div
        style={{
          display: "grid",
          gridTemplateColumns: "repeat(auto-fit, minmax(400px, 1fr))",
          gap: "24px",
          marginBottom: "40px",
        }}
      >
        {/* P&L Snapshot */}
        <div
          style={{
            background: "#ffffff",
            borderRadius: "16px",
            padding: "24px",
            boxShadow: "0 4px 20px rgba(0,0,0,0.08)",
            border: "2px solid #f1f5f9",
          }}
        >
          <h3
            style={{
              margin: "0 0 20px 0",
              fontSize: "18px",
              fontWeight: "600",
              color: "#1e293b",
            }}
          >
            Profit & Loss (This Month)
          </h3>
          <div
            style={{ display: "flex", flexDirection: "column", gap: "12px" }}
          >
            <div
              style={{
                display: "flex",
                justifyContent: "space-between",
                padding: "12px",
                background: "#dcfce7",
                borderRadius: "8px",
                border: "1px solid #bbf7d0",
              }}
            >
              <span style={{ color: "#1e293b", fontWeight: "500" }}>
                Revenue
              </span>
              <span style={{ fontWeight: "600", color: "#16a34a" }}>
                ₹{widgets.profitLoss?.revenue?.toLocaleString()}
              </span>
            </div>
            <div
              style={{
                display: "flex",
                justifyContent: "space-between",
                padding: "12px",
                background: "#fee2e2",
                borderRadius: "8px",
                border: "1px solid #fecaca",
              }}
            >
              <span style={{ color: "#1e293b", fontWeight: "500" }}>Costs</span>
              <span style={{ fontWeight: "600", color: "#dc2626" }}>
                ₹{widgets.profitLoss?.costs?.toLocaleString()}
              </span>
            </div>
            <div
              style={{
                display: "flex",
                justifyContent: "space-between",
                padding: "12px",
                background: "#dbeafe",
                borderRadius: "8px",
                border: "1px solid #bfdbfe",
              }}
            >
              <span style={{ color: "#1e293b", fontWeight: "500" }}>
                Net Profit
              </span>
              <span style={{ fontWeight: "600", color: "#2563eb" }}>
                ₹{widgets.profitLoss?.profit?.toLocaleString()}
              </span>
            </div>
            <div
              style={{
                display: "flex",
                justifyContent: "space-between",
                padding: "12px",
                background: "#f3f4f6",
                borderRadius: "8px",
                border: "1px solid #e5e7eb",
              }}
            >
              <span style={{ color: "#1e293b", fontWeight: "500" }}>
                Profit Margin
              </span>
              <span style={{ fontWeight: "600", color: "#1e293b" }}>
                {widgets.profitLoss?.margin}%
              </span>
            </div>
          </div>
        </div>

        {/* Recent Activities */}
        <div
          style={{
            background: "#ffffff",
            borderRadius: "16px",
            padding: "24px",
            boxShadow: "0 4px 20px rgba(0,0,0,0.08)",
            border: "2px solid #f1f5f9",
          }}
        >
          <h3
            style={{
              margin: "0 0 20px 0",
              fontSize: "18px",
              fontWeight: "600",
              color: "#1e293b",
            }}
          >
            Recent Stock Activities
          </h3>
          <div style={{ maxHeight: "300px", overflowY: "auto" }}>
            {widgets.recentActivities?.slice(0, 8).map((activity, index) => (
              <div
                key={index}
                style={{
                  padding: "12px",
                  borderBottom: "1px solid #f1f5f9",
                  display: "flex",
                  justifyContent: "space-between",
                  alignItems: "center",
                }}
              >
                <div>
                  <div style={{ fontWeight: "500", fontSize: "14px" }}>
                    {activity.itemname}
                  </div>
                  <div style={{ fontSize: "12px", color: "#64748b" }}>
                    {activity.movementType === "in" ? "Stock In" : "Stock Out"}:{" "}
                    {activity.quantity} units
                  </div>
                </div>
                <div
                  style={{
                    padding: "4px 8px",
                    background:
                      activity.movementType === "in" ? "#dcfce7" : "#fee2e2",
                    color:
                      activity.movementType === "in" ? "#16a34a" : "#dc2626",
                    borderRadius: "12px",
                    fontSize: "12px",
                    fontWeight: "600",
                  }}
                >
                  {activity.movementType === "in" ? "IN" : "OUT"}
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Quick Actions */}
        <div
          style={{
            background: "#ffffff",
            borderRadius: "16px",
            padding: "24px",
            boxShadow: "0 4px 20px rgba(0,0,0,0.08)",
            border: "2px solid #f1f5f9",
          }}
        >
          <h3
            style={{
              margin: "0 0 20px 0",
              fontSize: "18px",
              fontWeight: "600",
              color: "#1e293b",
            }}
          >
            Quick Actions
          </h3>
          <div
            style={{
              display: "grid",
              gridTemplateColumns: "1fr 1fr",
              gap: "12px",
            }}
          >
            {[
              {
                label: "Create Order",
                color: "#3b82f6",
                path: "/salesandpurchase",
              },
              { label: "Add Product", color: "#10b981", path: "/products" },
              {
                label: "New Supplier",
                color: "#f59e0b",
                path: "/buyerandsupplier",
              },
              { label: "View Reports", color: "#8b5cf6", path: "/inventory" },
            ].map((action, index) => (
              <button
                key={index}
                style={{
                  padding: "12px 16px",
                  background: action.color,
                  color: "white",
                  border: "none",
                  borderRadius: "8px",
                  fontSize: "14px",
                  fontWeight: "600",
                  cursor: "pointer",
                  transition: "all 0.2s ease",
                }}
                onMouseEnter={(e) => {
                  e.target.style.transform = "translateY(-2px)";
                  e.target.style.boxShadow = "0 8px 25px rgba(0,0,0,0.15)";
                }}
                onMouseLeave={(e) => {
                  e.target.style.transform = "translateY(0)";
                  e.target.style.boxShadow = "none";
                }}
                onClick={() => (window.location.href = action.path)}
              >
                {action.label}
              </button>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
};

export default AdminDashboard;
