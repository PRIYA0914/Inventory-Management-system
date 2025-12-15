import React, { useState, useEffect, useCallback } from "react";
import {
  FiUsers,
  FiUserCheck,
  FiUserX,
  FiSearch,
  FiFilter,
  FiRefreshCw,
  FiToggleLeft,
  FiToggleRight,
  FiTrash2,
  FiEdit3,
  FiMail,
  FiCalendar,
  FiDollarSign,
} from "react-icons/fi";
import { API_BASE_URL } from "../utils/api";

const SuperAdminUsers = () => {
  const [users, setUsers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState("");
  const [statusFilter, setStatusFilter] = useState("all");
  const [currentPage, setCurrentPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);
  const [totalUsers, setTotalUsers] = useState(0);

  const fetchUsers = useCallback(async () => {
    setLoading(true);
    try {
      const token = localStorage.getItem("token");
      const params = new URLSearchParams({
        page: currentPage,
        limit: 15,
        search: searchTerm,
        ...(statusFilter !== "all" && { status: statusFilter }),
      });

      const response = await fetch(
        `${API_BASE_URL}/api/superadmin/users?${params}`,
        {
          headers: {
            Authorization: `Bearer ${token}`,
          },
        }
      );
      const data = await response.json();

      if (data.success) {
        setUsers(data.users);
        setTotalPages(data.pagination.pages);
        setTotalUsers(data.pagination.total);
      }
    } catch (error) {
      console.error("Error fetching users:", error);
    } finally {
      setLoading(false);
    }
  }, [currentPage, searchTerm, statusFilter]);

  useEffect(() => {
    fetchUsers();
  }, [fetchUsers]);

  const handleStatusToggle = async (userId, currentStatus) => {
    try {
      const token = localStorage.getItem("token");
      const response = await fetch(
        `${API_BASE_URL}/api/superadmin/users/${userId}/status`,
        {
          method: "PUT",
          headers: {
            "Content-Type": "application/json",
            Authorization: `Bearer ${token}`,
          },
          body: JSON.stringify({ isActive: !currentStatus }),
        }
      );

      if (response.ok) {
        fetchUsers();
      }
    } catch (error) {
      console.error("Error updating user status:", error);
    }
  };

  const handleDeleteUser = async (userId) => {
    if (
      !window.confirm(
        "Are you sure you want to delete this user? This will delete all associated data and cannot be undone."
      )
    ) {
      return;
    }

    try {
      const token = localStorage.getItem("token");
      const response = await fetch(
        `${API_BASE_URL}/api/superadmin/users/${userId}`,
        {
          method: "DELETE",
          headers: {
            Authorization: `Bearer ${token}`,
          },
        }
      );

      if (response.ok) {
        fetchUsers();
      }
    } catch (error) {
      console.error("Error deleting user:", error);
    }
  };

  const formatCurrency = (amount) => {
    return new Intl.NumberFormat("en-IN", {
      style: "currency",
      currency: "INR",
      minimumFractionDigits: 0,
      maximumFractionDigits: 0,
    }).format(amount);
  };

  const formatDate = (date) => {
    return new Date(date).toLocaleDateString("en-IN", {
      year: "numeric",
      month: "short",
      day: "numeric",
    });
  };

  const getStatusColor = (isActive, subscriptionEndDate) => {
    if (!isActive) return { bg: "#fee2e2", text: "#dc2626" };

    const now = new Date();
    const endDate = new Date(subscriptionEndDate);
    const daysLeft = Math.ceil((endDate - now) / (1000 * 60 * 60 * 24));

    if (daysLeft < 0) return { bg: "#fee2e2", text: "#dc2626" };
    if (daysLeft <= 7) return { bg: "#fef3c7", text: "#d97706" };
    return { bg: "#d1fae5", text: "#059669" };
  };

  if (loading) {
    return (
      <div
        style={{
          display: "flex",
          justifyContent: "center",
          alignItems: "center",
          height: "400px",
        }}
      >
        <FiRefreshCw
          className="animate-spin"
          size={32}
          style={{ color: "#3b82f6" }}
        />
      </div>
    );
  }

  return (
    <div style={{ maxWidth: "1400px", margin: "0 auto" }}>
      {/* Page Header */}
      <div
        style={{
          display: "flex",
          justifyContent: "space-between",
          alignItems: "center",
          marginBottom: "32px",
          flexWrap: "wrap",
          gap: "16px",
        }}
      >
        <div>
          <h1
            style={{
              fontSize: "32px",
              fontWeight: "700",
              color: "#1f2937",
              marginBottom: "8px",
            }}
          >
            Users Management
          </h1>
          <p style={{ color: "#6b7280", fontSize: "16px" }}>
            Manage {totalUsers} users, monitor subscriptions, and control access
          </p>
        </div>

        {/* Search and Filter Controls */}
        <div style={{ display: "flex", gap: "12px", alignItems: "center" }}>
          <div style={{ position: "relative" }}>
            <FiSearch
              size={18}
              style={{
                position: "absolute",
                left: "12px",
                top: "50%",
                transform: "translateY(-50%)",
                color: "#6b7280",
              }}
            />
            <input
              type="text"
              placeholder="Search users..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              style={{
                paddingLeft: "40px",
                paddingRight: "12px",
                paddingTop: "10px",
                paddingBottom: "10px",
                border: "1px solid #d1d5db",
                borderRadius: "8px",
                fontSize: "14px",
                width: "250px",
              }}
            />
          </div>

          <select
            value={statusFilter}
            onChange={(e) => setStatusFilter(e.target.value)}
            style={{
              padding: "10px 12px",
              border: "1px solid #d1d5db",
              borderRadius: "8px",
              fontSize: "14px",
              backgroundColor: "white",
            }}
          >
            <option value="all">All Users</option>
            <option value="active">Active</option>
            <option value="inactive">Inactive</option>
          </select>

          <button
            onClick={fetchUsers}
            style={{
              padding: "10px 12px",
              backgroundColor: "#3b82f6",
              color: "white",
              border: "none",
              borderRadius: "8px",
              cursor: "pointer",
              display: "flex",
              alignItems: "center",
              gap: "6px",
            }}
          >
            <FiRefreshCw size={16} />
            Refresh
          </button>
        </div>
      </div>

      {/* Users Table */}
      <div
        style={{
          backgroundColor: "white",
          borderRadius: "12px",
          boxShadow: "0 1px 3px rgba(0, 0, 0, 0.1)",
          border: "1px solid #e5e7eb",
          overflow: "hidden",
        }}
      >
        <div style={{ overflow: "auto" }}>
          <table
            style={{
              width: "100%",
              borderCollapse: "collapse",
              minWidth: "900px",
            }}
          >
            <thead>
              <tr style={{ backgroundColor: "#f9fafb" }}>
                <th
                  style={{
                    padding: "16px 20px",
                    textAlign: "left",
                    fontSize: "12px",
                    fontWeight: "600",
                    color: "#374151",
                    textTransform: "uppercase",
                    letterSpacing: "0.5px",
                    borderBottom: "1px solid #e5e7eb",
                  }}
                >
                  User Details
                </th>
                <th
                  style={{
                    padding: "16px 20px",
                    textAlign: "left",
                    fontSize: "12px",
                    fontWeight: "600",
                    color: "#374151",
                    textTransform: "uppercase",
                    letterSpacing: "0.5px",
                    borderBottom: "1px solid #e5e7eb",
                  }}
                >
                  Contact & Location
                </th>
                <th
                  style={{
                    padding: "16px 20px",
                    textAlign: "left",
                    fontSize: "12px",
                    fontWeight: "600",
                    color: "#374151",
                    textTransform: "uppercase",
                    letterSpacing: "0.5px",
                    borderBottom: "1px solid #e5e7eb",
                  }}
                >
                  Subscription
                </th>
                <th
                  style={{
                    padding: "16px 20px",
                    textAlign: "left",
                    fontSize: "12px",
                    fontWeight: "600",
                    color: "#374151",
                    textTransform: "uppercase",
                    letterSpacing: "0.5px",
                    borderBottom: "1px solid #e5e7eb",
                  }}
                >
                  Status
                </th>
                <th
                  style={{
                    padding: "16px 20px",
                    textAlign: "center",
                    fontSize: "12px",
                    fontWeight: "600",
                    color: "#374151",
                    textTransform: "uppercase",
                    letterSpacing: "0.5px",
                    borderBottom: "1px solid #e5e7eb",
                  }}
                >
                  Actions
                </th>
              </tr>
            </thead>
            <tbody>
              {users.map((user, index) => {
                const statusColor = getStatusColor(
                  user.subscriptionStatus?.isActive,
                  user.subscriptionEndDate
                );
                return (
                  <tr
                    key={user._id}
                    style={{
                      borderBottom:
                        index === users.length - 1
                          ? "none"
                          : "1px solid #f3f4f6",
                      transition: "background-color 0.2s",
                    }}
                  >
                    <td style={{ padding: "20px" }}>
                      <div>
                        <div
                          style={{
                            fontWeight: "600",
                            color: "#1f2937",
                            fontSize: "15px",
                            marginBottom: "4px",
                          }}
                        >
                          {user.name}
                        </div>
                        <div
                          style={{
                            color: "#6b7280",
                            fontSize: "13px",
                            fontFamily: "monospace",
                            backgroundColor: "#f3f4f6",
                            padding: "2px 6px",
                            borderRadius: "4px",
                            display: "inline-block",
                          }}
                        >
                          {user._id}
                        </div>
                      </div>
                    </td>
                    <td style={{ padding: "20px" }}>
                      <div
                        style={{
                          display: "flex",
                          alignItems: "center",
                          gap: "6px",
                          marginBottom: "4px",
                        }}
                      >
                        <FiMail size={14} style={{ color: "#6b7280" }} />
                        <div style={{ color: "#374151", fontSize: "14px" }}>
                          {user.email}
                        </div>
                      </div>
                      <div style={{ color: "#6b7280", fontSize: "13px" }}>
                        {user.address || "No address provided"}
                      </div>
                    </td>
                    <td style={{ padding: "20px" }}>
                      {user.subscriptionPlan?.planName ? (
                        <div>
                          <div
                            style={{
                              fontSize: "14px",
                              color: "#374151",
                              fontWeight: "500",
                              marginBottom: "4px",
                            }}
                          >
                            {user.subscriptionPlan.planName}
                          </div>
                          <div
                            style={{
                              fontSize: "12px",
                              color: "#6b7280",
                              display: "flex",
                              alignItems: "center",
                              gap: "4px",
                            }}
                          >
                            <FiCalendar size={12} />
                            Expires: {formatDate(user.subscriptionEndDate)}
                          </div>
                          {user.subscriptionPlan.price && (
                            <div
                              style={{
                                fontSize: "12px",
                                color: "#059669",
                                display: "flex",
                                alignItems: "center",
                                gap: "4px",
                                marginTop: "2px",
                              }}
                            >
                              <FiDollarSign size={12} />
                              {formatCurrency(user.subscriptionPlan.price)}
                            </div>
                          )}
                        </div>
                      ) : (
                        <span
                          style={{
                            color: "#6b7280",
                            fontSize: "14px",
                            fontStyle: "italic",
                          }}
                        >
                          No subscription
                        </span>
                      )}
                    </td>
                    <td style={{ padding: "20px" }}>
                      <span
                        style={{
                          padding: "6px 12px",
                          borderRadius: "20px",
                          fontSize: "12px",
                          fontWeight: "600",
                          backgroundColor: statusColor.bg,
                          color: statusColor.text,
                          display: "inline-flex",
                          alignItems: "center",
                          gap: "6px",
                        }}
                      >
                        {user.subscriptionStatus?.isActive ? (
                          <FiUserCheck size={12} />
                        ) : (
                          <FiUserX size={12} />
                        )}
                        {user.subscriptionStatus?.isActive
                          ? "Active"
                          : "Inactive"}
                      </span>
                    </td>
                    <td style={{ padding: "20px" }}>
                      <div
                        style={{
                          display: "flex",
                          gap: "8px",
                          justifyContent: "center",
                          alignItems: "center",
                        }}
                      >
                        <button
                          onClick={() =>
                            handleStatusToggle(
                              user._id,
                              user.subscriptionStatus?.isActive
                            )
                          }
                          style={{
                            padding: "8px",
                            backgroundColor: "transparent",
                            border: "none",
                            borderRadius: "6px",
                            cursor: "pointer",
                            color: "#6b7280",
                            transition: "all 0.2s",
                            display: "flex",
                            alignItems: "center",
                            justifyContent: "center",
                          }}
                          title={
                            user.subscriptionStatus?.isActive
                              ? "Deactivate User"
                              : "Activate User"
                          }
                          onMouseEnter={(e) => {
                            e.target.style.backgroundColor = "#f3f4f6";
                            e.target.style.color = user.subscriptionStatus
                              ?.isActive
                              ? "#dc2626"
                              : "#059669";
                          }}
                          onMouseLeave={(e) => {
                            e.target.style.backgroundColor = "transparent";
                            e.target.style.color = "#6b7280";
                          }}
                        >
                          {user.subscriptionStatus?.isActive ? (
                            <FiToggleRight size={20} />
                          ) : (
                            <FiToggleLeft size={20} />
                          )}
                        </button>
                        <button
                          onClick={() => handleDeleteUser(user._id)}
                          style={{
                            padding: "8px",
                            backgroundColor: "transparent",
                            border: "none",
                            borderRadius: "6px",
                            cursor: "pointer",
                            color: "#6b7280",
                            transition: "all 0.2s",
                            display: "flex",
                            alignItems: "center",
                            justifyContent: "center",
                          }}
                          title="Delete User"
                          onMouseEnter={(e) => {
                            e.target.style.backgroundColor = "#fee2e2";
                            e.target.style.color = "#dc2626";
                          }}
                          onMouseLeave={(e) => {
                            e.target.style.backgroundColor = "transparent";
                            e.target.style.color = "#6b7280";
                          }}
                        >
                          <FiTrash2 size={18} />
                        </button>
                      </div>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>

        {/* Pagination */}
        {totalPages > 1 && (
          <div
            style={{
              padding: "20px 24px",
              borderTop: "1px solid #e5e7eb",
              display: "flex",
              justifyContent: "space-between",
              alignItems: "center",
            }}
          >
            <div style={{ color: "#6b7280", fontSize: "14px" }}>
              Showing {(currentPage - 1) * 15 + 1} to{" "}
              {Math.min(currentPage * 15, totalUsers)} of {totalUsers} users
            </div>
            <div style={{ display: "flex", gap: "8px" }}>
              <button
                onClick={() => setCurrentPage((prev) => Math.max(prev - 1, 1))}
                disabled={currentPage === 1}
                style={{
                  padding: "8px 12px",
                  border: "1px solid #d1d5db",
                  borderRadius: "6px",
                  backgroundColor: "white",
                  color: currentPage === 1 ? "#9ca3af" : "#374151",
                  cursor: currentPage === 1 ? "not-allowed" : "pointer",
                  fontSize: "14px",
                }}
              >
                Previous
              </button>
              {Array.from({ length: Math.min(totalPages, 5) }, (_, i) => {
                const page = i + Math.max(1, currentPage - 2);
                if (page > totalPages) return null;
                return (
                  <button
                    key={page}
                    onClick={() => setCurrentPage(page)}
                    style={{
                      padding: "8px 12px",
                      border: "1px solid #d1d5db",
                      borderRadius: "6px",
                      backgroundColor:
                        currentPage === page ? "#3b82f6" : "white",
                      color: currentPage === page ? "white" : "#374151",
                      cursor: "pointer",
                      fontSize: "14px",
                    }}
                  >
                    {page}
                  </button>
                );
              })}
              <button
                onClick={() =>
                  setCurrentPage((prev) => Math.min(prev + 1, totalPages))
                }
                disabled={currentPage === totalPages}
                style={{
                  padding: "8px 12px",
                  border: "1px solid #d1d5db",
                  borderRadius: "6px",
                  backgroundColor: "white",
                  color: currentPage === totalPages ? "#9ca3af" : "#374151",
                  cursor:
                    currentPage === totalPages ? "not-allowed" : "pointer",
                  fontSize: "14px",
                }}
              >
                Next
              </button>
            </div>
          </div>
        )}
      </div>

      {/* Add styles for animation */}
      <style jsx>{`
        @keyframes spin {
          0% {
            transform: rotate(0deg);
          }
          100% {
            transform: rotate(360deg);
          }
        }
        .animate-spin {
          animation: spin 1s linear infinite;
        }
      `}</style>
    </div>
  );
};

export default SuperAdminUsers;
