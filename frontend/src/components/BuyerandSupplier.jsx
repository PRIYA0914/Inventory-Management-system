import React, { useState, useEffect } from "react";
import axios from "axios";
import { API_BASE_URL } from "../utils/api";
import {
  FiPlus,
  FiEdit2,
  FiTrash2,
  FiSearch,
  FiSave,
  FiX,
  FiTruck,
  FiLoader,
  FiMail,
  FiPhone,
  FiMapPin,
  FiUser,
} from "react-icons/fi";

const SIDEBAR_WIDTH = 300; // Match your sidebar width

const Suppliers = () => {
  const [addEditModal, setAddEditModal] = useState(false);
  const [form, setForm] = useState({
    name: "",
    email: "",
    phone: "",
    address: "",
    gstin: "", // <-- Added
    shippingAddress: "", // <-- Added
    type:""

  });
  const [message, setMessage] = useState(null);
  const [suppliers, setSuppliers] = useState([]);
  const [search, setSearch] = useState("");
  const [editId, setEditId] = useState(null);
  const [loading, setLoading] = useState(false);
  const [filterType, setFilterType] = useState("all"); // <-- Added

  // Fetch suppliers from backend
  const fetchSuppliers = async () => {
    setLoading(true);
    try {
      const res = await axios.get(`${API_BASE_URL}/api/supplier`, {
        headers: {
          Authorization: `Bearer ${localStorage.getItem("token")}`,
        },
      });
      setSuppliers(res.data);
    } catch (err) {
      setMessage({ type: "error", text: "Failed to fetch suppliers" });
    }
    setLoading(false);
  };

  useEffect(() => {
    fetchSuppliers();
  }, []);

  const handleChange = (e) => {
    setForm({ ...form, [e.target.name]: e.target.value });
  };

  const handleAddSupplier = async (e) => {
    e.preventDefault();
    setMessage(null);
    try {
      let response;
      if (editId) {
        response = await axios.put(
          `${API_BASE_URL}/api/supplier/${editId}`,
          form,
          {
            headers: {
              Authorization: `Bearer ${localStorage.getItem("token")}`,
            },
          }
        );
      } else {
        response = await axios.post(`${API_BASE_URL}/api/supplier/add`, form, {
          headers: {
            Authorization: `Bearer ${localStorage.getItem("token")}`,
          },
        });
      }
      if (
        response.data &&
        (response.data.supplier || response.data.updatedSupplier)
      ) {
        setMessage({
          type: "success",
          text: editId
            ? "Supplier updated successfully!"
            : "Supplier added successfully!",
        });
        window.alert(
          editId
            ? "Supplier updated successfully!"
            : "Supplier added successfully!"
        );
        setAddEditModal(false);
        resetForm();
        fetchSuppliers();
      } else {
        setMessage({
          type: "error",
          text: response.data.message || "Error saving supplier.",
        });
        window.alert(response.data.message || "Error saving supplier.");
      }
    } catch (error) {
      setMessage({
        type: "error",
        text: error.response?.data?.message || error.message,
      });
      window.alert(error.response?.data?.message || error.message);
    }
  };

  // Handle Edit
  const handleEdit = (supplier) => {
    setForm({
      name: supplier.name,
      email: supplier.email,
      phone: supplier.phone,
      address: supplier.address,
      gstin: supplier.gstin || "", // <-- Added
      shippingAddress: supplier.shippingAddress || "", // <-- Added
      type: supplier.type || "", // <-- Added
    });
    setEditId(supplier._id);
    setAddEditModal(true);
    setMessage(null);
  };

  // Handle Delete
  const handleDelete = async (id) => {
    if (!window.confirm("Are you sure you want to delete this supplier?")) {
      return;
    }

    try {
      const token =
        localStorage.getItem("token") ||
        localStorage.getItem("pos-token") ||
        localStorage.getItem("authToken");

      if (!token) {
        alert("No authentication token found. Please login again.");
        return;
      }

      await axios.delete(`${API_BASE_URL}/api/supplier/${id}`, {
        headers: {
          Authorization: `Bearer ${token}`,
          "Content-Type": "application/json",
        },
      });

      setMessage({ type: "success", text: "Supplier deleted successfully." });
      fetchSuppliers();
    } catch (error) {
      console.error("Delete error:", error.response?.data);
      setMessage({
        type: "error",
        text: error.response?.data?.message || "Failed to delete supplier.",
      });
      alert(error.response?.data?.message || "Failed to delete supplier.");
    }
  };

  const resetForm = () => {
    setForm({ name: "", email: "", phone: "", address: "" });
    setEditId(null);
    setMessage(null);
  };

  // Filter suppliers by search
  const filteredSuppliers = suppliers.filter(
    (sup) =>
      (filterType === "all" || sup.type === filterType) &&
      (sup.name.toLowerCase().includes(search.toLowerCase()) ||
        sup.phone.toLowerCase().includes(search.toLowerCase()) ||
        sup.address.toLowerCase().includes(search.toLowerCase()))
  );

  return (
    <div
      style={{
        padding: "32px",
        background: "linear-gradient(135deg, #f8fafc 0%, #e0f2fe 100%)",
        minHeight: "100vh",
        fontFamily: "'Inter', -apple-system, BlinkMacSystemFont, sans-serif",
        marginLeft: SIDEBAR_WIDTH,
        transition: "margin-left 0.3s ease",
      }}
      className="suppliers-main"
    >
      {/* Header */}
      <div style={{ marginBottom: "32px" }}>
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
              padding: "12px",
              borderRadius: "12px",
              background: "linear-gradient(135deg, #f59e0b, #d97706)",
              color: "white",
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
            }}
          >
            <FiTruck size={24} />
          </div>
          <h1
            style={{
              fontSize: "28px",
              fontWeight: "700",
              margin: 0,
              background: "linear-gradient(135deg, #1e293b, #f59e0b)",
              WebkitBackgroundClip: "text",
              backgroundClip: "text",
              color: "transparent",
            }}
          >
            <FiTruck size={24} />
          </h1>
          <h1
            style={{
              fontSize: "28px",
              fontWeight: "700",
              margin: 0,
              background: "linear-gradient(135deg, #1e293b, #f59e0b)",
              WebkitBackgroundClip: "text",
              backgroundClip: "text",
              color: "transparent",
              marginLeft: "-20px",
            }}
          >
            Buyer & Supplier Management{" "}
          </h1>
        </div>
        <p style={{ color: "#64748b", margin: 0, fontSize: "16px" }}>
          Manage your merchant relationships and contacts
        </p>
      </div>

      {/* Search and Add Section */}
      <div
        style={{
          display: "flex",
          justifyContent: "space-between",
          alignItems: "center",
          marginBottom: "32px",
          gap: "16px",
          flexWrap: "wrap",
        }}
      >
        {/* Search Bar */}
        <div style={{ position: "relative", flex: 1, maxWidth: "400px" }}>
          <FiSearch
            size={20}
            style={{
              position: "absolute",
              left: "16px",
              top: "50%",
              transform: "translateY(-50%)",
              color: "#9ca3af",
            }}
          />
          <input
            type="text"
            placeholder="Search "
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            style={{
              width: "100%",
              padding: "12px 16px 12px 48px",
              border: "2px solid #e2e8f0",
              borderRadius: "12px",
              fontSize: "14px",
              transition: "all 0.2s ease",
              outline: "none",
              background: "white",
              boxSizing: "border-box",
            }}
            onFocus={(e) => {
              e.target.style.borderColor = "#f59e0b";
              e.target.style.boxShadow = "0 0 0 3px rgba(245, 158, 11, 0.1)";
            }}
            onBlur={(e) => {
              e.target.style.borderColor = "#e2e8f0";
              e.target.style.boxShadow = "none";
            }}
          />
        </div>

        {/* Add Supplier Button */}
        <button
          onClick={() => {
            setMessage(null);
            setAddEditModal(true);
          }}
          style={{
            display: "flex",
            alignItems: "center",
            gap: "8px",
            padding: "12px 24px",
            background: "linear-gradient(135deg, #f59e0b, #d97706)",
            color: "white",
            border: "none",
            borderRadius: "12px",
            fontSize: "14px",
            fontWeight: "600",
            cursor: "pointer",
            transition: "all 0.2s ease",
            boxShadow: "0 4px 6px -1px rgba(245, 158, 11, 0.2)",
          }}
          onMouseEnter={(e) => {
            e.target.style.transform = "translateY(-2px)";
            e.target.style.boxShadow =
              "0 10px 15px -3px rgba(245, 158, 11, 0.3)";
          }}
          onMouseLeave={(e) => {
            e.target.style.transform = "translateY(0)";
            e.target.style.boxShadow = "0 4px 6px -1px rgba(245, 158, 11, 0.2)";
          }}
        >
          <FiPlus size={16} />
          Add Merchant
        </button>
      </div>

      {/* Filter Section */}
      <div style={{ marginBottom: "16px" }}>
        <select
          value={filterType}
          onChange={(e) => setFilterType(e.target.value)}
          style={{
            padding: "8px 16px",
            border: "1px solid #e2e8f0",
            borderRadius: "8px",
            fontSize: "14px",
            marginRight: "12px",
          }}
        >
          <option value="all">All</option>
          <option value="supplier">Supplier</option>
          <option value="buyer">Buyer</option>
        </select>
      </div>

      {/* Suppliers Table */}
      <div
        style={{
          background: "white",
          borderRadius: "16px",
          boxShadow:
            "0 20px 25px -5px rgba(0, 0, 0, 0.1), 0 10px 10px -5px rgba(0, 0, 0, 0.04)",
          border: "1px solid rgba(226, 232, 240, 0.8)",
          overflow: "hidden",
        }}
      >
        <div style={{ overflowX: "auto" }}>
          <table style={{ width: "100%", borderCollapse: "collapse" }}>
            <thead>
              <tr
                style={{
                  background: "linear-gradient(135deg, #f8fafc, #e2e8f0)",
                }}
              >
                <th
                  style={{
                    padding: "16px 20px",
                    textAlign: "left",
                    fontSize: "14px",
                    fontWeight: "600",
                    color: "#374151",
                    borderBottom: "1px solid #e2e8f0",
                    width: "60px",
                  }}
                >
                  S.No
                </th>
                <th
                  style={{
                    padding: "16px 20px",
                    textAlign: "left",
                    fontSize: "14px",
                    fontWeight: "600",
                    color: "#374151",
                    borderBottom: "1px solid #e2e8f0",
                  }}
                >
                  Name
                </th>
                <th
                  style={{
                    padding: "16px 20px",
                    textAlign: "left",
                    fontSize: "14px",
                    fontWeight: "600",
                    color: "#374151",
                    borderBottom: "1px solid #e2e8f0",
                  }}
                >
                  Type
                </th>
                <th
                  style={{
                    padding: "16px 20px",
                    textAlign: "left",
                    fontSize: "14px",
                    fontWeight: "600",
                    color: "#374151",
                    borderBottom: "1px solid #e2e8f0",
                  }}
                >
                  Phone Number
                </th>
                <th
                  style={{
                    padding: "16px 20px",
                    textAlign: "left",
                    fontSize: "14px",
                    fontWeight: "600",
                    color: "#374151",
                    borderBottom: "1px solid #e2e8f0",
                  }}
                >
                  Address
                </th>
                <th
                  style={{
                    padding: "16px 20px",
                    textAlign: "center",
                    fontSize: "14px",
                    fontWeight: "600",
                    color: "#374151",
                    borderBottom: "1px solid #e2e8f0",
                    width: "200px",
                  }}
                >
                  Actions
                </th>
              </tr>
            </thead>
            <tbody>
              {loading ? (
                <tr>
                  <td
                    colSpan={6}
                    style={{
                      padding: "60px 20px",
                      textAlign: "center",
                      color: "#6b7280",
                    }}
                  >
                    <div
                      style={{
                        display: "flex",
                        alignItems: "center",
                        justifyContent: "center",
                        gap: "12px",
                      }}
                    >
                      <FiLoader size={20} className="spinner" />
                      Loading suppliers...
                    </div>
                  </td>
                </tr>
              ) : filteredSuppliers.length === 0 ? (
                <tr>
                  <td
                    colSpan={6}
                    style={{
                      padding: "60px 20px",
                      textAlign: "center",
                      color: "#6b7280",
                    }}
                  >
                    <div
                      style={{
                        display: "flex",
                        flexDirection: "column",
                        alignItems: "center",
                        gap: "12px",
                      }}
                    >
                      <FiTruck size={48} style={{ opacity: 0.3 }} />
                      <span>No suppliers found</span>
                      {search && (
                        <button
                          onClick={() => setSearch("")}
                          style={{
                            padding: "8px 16px",
                            background: "#f59e0b",
                            color: "white",
                            border: "none",
                            borderRadius: "8px",
                            fontSize: "12px",
                            cursor: "pointer",
                          }}
                        >
                          Clear Search
                        </button>
                      )}
                    </div>
                  </td>
                </tr>
              ) : (
                filteredSuppliers.map((sup, idx) => (
                  <tr
                    key={sup._id || idx}
                    style={{
                      background: idx % 2 === 0 ? "white" : "#f8fafc",
                      transition: "background-color 0.2s ease",
                    }}
                    onMouseEnter={(e) => {
                      e.currentTarget.style.background = "#f1f5f9";
                    }}
                    onMouseLeave={(e) => {
                      e.currentTarget.style.background =
                        idx % 2 === 0 ? "white" : "#f8fafc";
                    }}
                  >
                    <td
                      style={{
                        padding: "16px 20px",
                        fontSize: "14px",
                        color: "#6b7280",
                        borderBottom: "1px solid #f1f5f9",
                      }}
                    >
                      {idx + 1}
                    </td>
                    <td
                      style={{
                        padding: "16px 20px",
                        fontSize: "14px",
                        color: "#1e293b",
                        fontWeight: "500",
                        borderBottom: "1px solid #f1f5f9",
                      }}
                    >
                      <div
                        style={{
                          display: "flex",
                          alignItems: "center",
                          gap: "8px",
                        }}
                      >
                        <FiUser size={16} style={{ color: "#f59e0b" }} />
                        {sup.name}
                      </div>
                    </td>
                    <td
                      style={{
                        padding: "16px 20px",
                        fontSize: "14px",
                        color: sup.type === "supplier" ? "#f59e0b" : "#10b981",
                        fontWeight: "600",
                        borderBottom: "1px solid #f1f5f9",
                        textTransform: "capitalize",
                      }}
                    >
                      {sup.type}
                    </td>
                    <td
                      style={{
                        padding: "16px 20px",
                        fontSize: "14px",
                        color: "#1e293b",
                        borderBottom: "1px solid #f1f5f9",
                      }}
                    >
                      <div
                        style={{
                          display: "flex",
                          alignItems: "center",
                          gap: "8px",
                        }}
                      >
                        <FiPhone size={16} style={{ color: "#10b981" }} />
                        {sup.phone}
                      </div>
                    </td>
                    <td
                      style={{
                        padding: "16px 20px",
                        fontSize: "14px",
                        color: "#1e293b",
                        borderBottom: "1px solid #f1f5f9",
                      }}
                    >
                      <div
                        style={{
                          display: "flex",
                          alignItems: "center",
                          gap: "8px",
                        }}
                      >
                        <FiMapPin size={16} style={{ color: "#ef4444" }} />
                        {sup.address}
                      </div>
                    </td>
                    <td
                      style={{
                        padding: "16px 20px",
                        textAlign: "center",
                        borderBottom: "1px solid #f1f5f9",
                      }}
                    >
                      <div
                        style={{
                          display: "flex",
                          gap: "8px",
                          justifyContent: "center",
                        }}
                      >
                        <button
                          onClick={() => handleEdit(sup)}
                          style={{
                            padding: "8px 12px",
                            background:
                              "linear-gradient(135deg, #3b82f6, #1d4ed8)",
                            color: "white",
                            border: "none",
                            borderRadius: "8px",
                            fontSize: "12px",
                            fontWeight: "500",
                            cursor: "pointer",
                            transition: "all 0.2s ease",
                            display: "flex",
                            alignItems: "center",
                            gap: "6px",
                          }}
                          onMouseEnter={(e) => {
                            e.target.style.transform = "translateY(-1px)";
                            e.target.style.boxShadow =
                              "0 4px 8px rgba(59, 130, 246, 0.3)";
                          }}
                          onMouseLeave={(e) => {
                            e.target.style.transform = "translateY(0)";
                            e.target.style.boxShadow = "none";
                          }}
                        >
                          <FiEdit2 size={14} />
                          Edit
                        </button>
                        <button
                          onClick={() => handleDelete(sup._id)}
                          style={{
                            padding: "8px 12px",
                            background:
                              "linear-gradient(135deg, #ef4444, #dc2626)",
                            color: "white",
                            border: "none",
                            borderRadius: "8px",
                            fontSize: "12px",
                            fontWeight: "500",
                            cursor: "pointer",
                            transition: "all 0.2s ease",
                            display: "flex",
                            alignItems: "center",
                            gap: "6px",
                          }}
                          onMouseEnter={(e) => {
                            e.target.style.transform = "translateY(-1px)";
                            e.target.style.boxShadow =
                              "0 4px 8px rgba(239, 68, 68, 0.3)";
                          }}
                          onMouseLeave={(e) => {
                            e.target.style.transform = "translateY(0)";
                            e.target.style.boxShadow = "none";
                          }}
                        >
                          <FiTrash2 size={14} />
                          Delete
                        </button>
                      </div>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>

        {/* Stats */}
        {!loading && filteredSuppliers.length > 0 && (
          <div
            style={{
              padding: "16px 20px",
              background: "linear-gradient(135deg, #f0f9ff, #e0f2fe)",
              borderTop: "1px solid #e2e8f0",
              display: "flex",
              justifyContent: "space-between",
              alignItems: "center",
              fontSize: "14px",
              color: "#0369a1",
            }}
          >
            <span>
              Showing {filteredSuppliers.length} of {suppliers.length} merchants
            </span>
            {search && (
              <span style={{ fontWeight: "500" }}>Filtered by: "{search}"</span>
            )}
          </div>
        )}
      </div>

      {/* Supplier Modal */}
      {addEditModal && (
        <div
          style={{
            position: "fixed",
            inset: 0,
            backgroundColor: "rgba(0, 0, 0, 0.5)",
            backdropFilter: "blur(4px)",
            zIndex: 1000,
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
            padding: "20px",
          }}
        >
          <div
            style={{
              background: "white",
              borderRadius: "20px",
              padding: "32px",
              maxWidth: "500px",
              width: "100%",
              maxHeight: "90vh",
              overflowY: "auto",
              boxShadow: "0 25px 50px -12px rgba(0, 0, 0, 0.25)",
              position: "relative",
            }}
          >
            {/* Close Button */}
            <button
              onClick={() => {
                setAddEditModal(false);
                resetForm();
              }}
              style={{
                position: "absolute",
                top: "20px",
                right: "20px",
                width: "40px",
                height: "40px",
                borderRadius: "50%",
                border: "none",
                background: "#f1f5f9",
                color: "#64748b",
                cursor: "pointer",
                display: "flex",
                alignItems: "center",
                justifyContent: "center",
                fontSize: "18px",
                transition: "all 0.2s ease",
              }}
              onMouseEnter={(e) => {
                e.target.style.background = "#e2e8f0";
                e.target.style.color = "#374151";
              }}
              onMouseLeave={(e) => {
                e.target.style.background = "#f1f5f9";
                e.target.style.color = "#64748b";
              }}
            >
              <FiX size={20} />
            </button>

            {/* Modal Header */}
            <div style={{ marginBottom: "24px" }}>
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
                    borderRadius: "10px",
                    background: editId
                      ? "linear-gradient(135deg, #10b981, #059669)"
                      : "linear-gradient(135deg, #f59e0b, #d97706)",
                    color: "white",
                  }}
                >
                  {editId ? <FiEdit2 size={20} /> : <FiPlus size={20} />}
                </div>
                <h2
                  style={{
                    fontSize: "24px",
                    fontWeight: "600",
                    margin: 0,
                    color: "#1e293b",
                  }}
                >
                  {editId ? "Edit Merchant" : "Add New Merchant"}
                </h2>
              </div>
            </div>

            {/* Message */}
            {message && (
              <div
                style={{
                  padding: "12px 16px",
                  background:
                    message.type === "success" ? "#dcfce7" : "#fee2e2",
                  border: `1px solid ${
                    message.type === "success" ? "#bbf7d0" : "#fecaca"
                  }`,
                  borderRadius: "10px",
                  color: message.type === "success" ? "#166534" : "#dc2626",
                  fontSize: "14px",
                  marginBottom: "20px",
                  display: "flex",
                  alignItems: "center",
                  gap: "8px",
                }}
              >
                {message.type === "error" && <FiX size={16} />}
                {message.text}
              </div>
            )}

            {/* Form */}
            <form onSubmit={handleAddSupplier}>
              <div
                style={{
                  display: "flex",
                  flexDirection: "column",
                  gap: "20px",
                }}
              >
                {/* Supplier Name */}
                <div>
                  <label
                    style={{
                      display: "block",
                      fontSize: "14px",
                      fontWeight: "500",
                      color: "#374151",
                      marginBottom: "8px",
                    }}
                  >
                    Merchant Name *
                  </label>
                  <input
                    type="text"
                    name="name"
                    placeholder="Enter merchant name"
                    value={form.name}
                    onChange={handleChange}
                    required
                    style={{
                      width: "100%",
                      padding: "12px 16px",
                      border: "2px solid #e2e8f0",
                      borderRadius: "12px",
                      fontSize: "14px",
                      transition: "all 0.2s ease",
                      outline: "none",
                      background: "#f8fafc",
                      boxSizing: "border-box",
                    }}
                    onFocus={(e) => {
                      e.target.style.borderColor = "#f59e0b";
                      e.target.style.background = "white";
                      e.target.style.boxShadow =
                        "0 0 0 3px rgba(245, 158, 11, 0.1)";
                    }}
                    onBlur={(e) => {
                      e.target.style.borderColor = "#e2e8f0";
                      e.target.style.background = "#f8fafc";
                      e.target.style.boxShadow = "none";
                    }}
                  />
                </div>

                {/* Email */}
                <div>
                  <label
                    style={{
                      display: "block",
                      fontSize: "14px",
                      fontWeight: "500",
                      color: "#374151",
                      marginBottom: "8px",
                    }}
                  >
                    Email *
                  </label>
                  <input
                    type="email"
                    name="email"
                    placeholder="Enter merchant email"
                    value={form.email}
                    onChange={handleChange}
                    required
                    style={{
                      width: "100%",
                      padding: "12px 16px",
                      border: "2px solid #e2e8f0",
                      borderRadius: "12px",
                      fontSize: "14px",
                      transition: "all 0.2s ease",
                      outline: "none",
                      background: "#f8fafc",
                      boxSizing: "border-box",
                    }}
                    onFocus={(e) => {
                      e.target.style.borderColor = "#f59e0b";
                      e.target.style.background = "white";
                      e.target.style.boxShadow =
                        "0 0 0 3px rgba(245, 158, 11, 0.1)";
                    }}
                    onBlur={(e) => {
                      e.target.style.borderColor = "#e2e8f0";
                      e.target.style.background = "#f8fafc";
                      e.target.style.boxShadow = "none";
                    }}
                  />
                </div>

                {/* Phone */}
                <div>
                  <label
                    style={{
                      display: "block",
                      fontSize: "14px",
                      fontWeight: "500",
                      color: "#374151",
                      marginBottom: "8px",
                    }}
                  >
                    Phone Number *
                  </label>
                  <input
                    type="text"
                    name="phone"
                    placeholder="Enter phone number"
                    value={form.phone}
                    onChange={handleChange}
                    required
                    style={{
                      width: "100%",
                      padding: "12px 16px",
                      border: "2px solid #e2e8f0",
                      borderRadius: "12px",
                      fontSize: "14px",
                      transition: "all 0.2s ease",
                      outline: "none",
                      background: "#f8fafc",
                      boxSizing: "border-box",
                    }}
                    onFocus={(e) => {
                      e.target.style.borderColor = "#f59e0b";
                      e.target.style.background = "white";
                      e.target.style.boxShadow =
                        "0 0 0 3px rgba(245, 158, 11, 0.1)";
                    }}
                    onBlur={(e) => {
                      e.target.style.borderColor = "#e2e8f0";
                      e.target.style.background = "#f8fafc";
                      e.target.style.boxShadow = "none";
                    }}
                  />
                </div>

                {/* Address */}
                <div>
                  <label
                    style={{
                      display: "block",
                      fontSize: "14px",
                      fontWeight: "500",
                      color: "#374151",
                      marginBottom: "8px",
                    }}
                  >
                    Address *
                  </label>
                  <textarea
                    name="address"
                    placeholder="Enter merchant address"
                    value={form.address}
                    onChange={handleChange}
                    required
                    rows={3}
                    style={{
                      width: "100%",
                      padding: "12px 16px",
                      border: "2px solid #e2e8f0",
                      borderRadius: "12px",
                      fontSize: "14px",
                      transition: "all 0.2s ease",
                      outline: "none",
                      background: "#f8fafc",
                      resize: "vertical",
                      fontFamily: "inherit",
                      boxSizing: "border-box",
                    }}
                    onFocus={(e) => {
                      e.target.style.borderColor = "#f59e0b";
                      e.target.style.background = "white";
                      e.target.style.boxShadow =
                        "0 0 0 3px rgba(245, 158, 11, 0.1)";
                    }}
                    onBlur={(e) => {
                      e.target.style.borderColor = "#e2e8f0";
                      e.target.style.background = "#f8fafc";
                      e.target.style.boxShadow = "none";
                    }}
                  />
                </div>

                {/* GSTIN */}
                <div>
                  <label
                    style={{
                      display: "block",
                      fontSize: "14px",
                      fontWeight: "500",
                      color: "#374151",
                      marginBottom: "8px",
                    }}
                  >
                    GSTIN
                  </label>
                  <input
                    type="text"
                    name="gstin"
                    placeholder="Enter GSTIN"
                    value={form.gstin}
                    onChange={handleChange}
                    style={{
                      width: "100%",
                      padding: "12px 16px",
                      border: "2px solid #e2e8f0",
                      borderRadius: "12px",
                      fontSize: "14px",
                      background: "#f8fafc",
                    }}
                  />
                </div>

                {/* Shipping Address */}
                <div>
                  <label
                    style={{
                      display: "block",
                      fontSize: "14px",
                      fontWeight: "500",
                      color: "#374151",
                      marginBottom: "8px",
                    }}
                  >
                    Shipping Address
                  </label>
                  <textarea
                    name="shippingAddress"
                    placeholder="Enter shipping address"
                    value={form.shippingAddress}
                    onChange={handleChange}
                    rows={2}
                    style={{
                      width: "100%",
                      padding: "12px 16px",
                      border: "2px solid #e2e8f0",
                      borderRadius: "12px",
                      fontSize: "14px",
                      background: "#f8fafc",
                    }}
                  />
                </div>

                {/* Type */}
                <div>
                  <label
                    style={{
                      display: "block",
                      fontSize: "14px",
                      fontWeight: "500",
                      color: "#374151",
                      marginBottom: "8px",
                    }}
                  >
                    Type *
                  </label>
                  <select
                    name="type"
                    value={form.type || ""}
                    onChange={handleChange}
                    required
                    style={{
                      width: "100%",
                      padding: "12px 16px",
                      border: "2px solid #e2e8f0",
                      borderRadius: "12px",
                      fontSize: "14px",
                      background: "#f8fafc",
                    }}
                  >
                    <option value="">Select Type</option>
                    <option value="supplier">Supplier</option>
                    <option value="buyer">Buyer</option>
                  </select>
                </div>
              </div>

              {/* Form Actions */}
              <div style={{ display: "flex", gap: "12px", marginTop: "24px" }}>
                <button
                  type="submit"
                  style={{
                    flex: 1,
                    padding: "12px 24px",
                    background: editId
                      ? "linear-gradient(135deg, #10b981, #059669)"
                      : "linear-gradient(135deg, #f59e0b, #d97706)",
                    color: "white",
                    border: "none",
                    borderRadius: "12px",
                    fontSize: "14px",
                    fontWeight: "600",
                    cursor: "pointer",
                    transition: "all 0.2s ease",
                    display: "flex",
                    alignItems: "center",
                    justifyContent: "center",
                    gap: "8px",
                  }}
                  onMouseEnter={(e) => {
                    e.target.style.transform = "translateY(-2px)";
                    e.target.style.boxShadow = editId
                      ? "0 10px 15px -3px rgba(16, 185, 129, 0.3)"
                      : "0 10px 15px -3px rgba(245, 158, 11, 0.3)";
                  }}
                  onMouseLeave={(e) => {
                    e.target.style.transform = "translateY(0)";
                    e.target.style.boxShadow = "none";
                  }}
                >
                  {editId ? <FiSave size={16} /> : <FiPlus size={16} />}
                  {editId ? "Save Changes" : "Add Merchant"}
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setAddEditModal(false);
                    resetForm();
                  }}
                  style={{
                    flex: 1,
                    padding: "12px 24px",
                    background: "transparent",
                    color: "#6b7280",
                    border: "2px solid #e2e8f0",
                    borderRadius: "12px",
                    fontSize: "14px",
                    fontWeight: "600",
                    cursor: "pointer",
                    transition: "all 0.2s ease",
                    display: "flex",
                    alignItems: "center",
                    justifyContent: "center",
                    gap: "8px",
                  }}
                  onMouseEnter={(e) => {
                    e.target.style.borderColor = "#d1d5db";
                    e.target.style.background = "#f9fafb";
                  }}
                  onMouseLeave={(e) => {
                    e.target.style.borderColor = "#e2e8f0";
                    e.target.style.background = "transparent";
                  }}
                >
                  <FiX size={16} />
                  Cancel
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Responsive Styles */}
      <style jsx>{`
        .suppliers-main {
          margin-left: ${SIDEBAR_WIDTH}px;
        }

        @media (max-width: 1024px) {
          .suppliers-main {
            margin-left: 0 !important;
            padding: 16px !important;
          }
        }

        @media (max-width: 768px) {
          .suppliers-main {
            padding: 12px !important;
          }
        }

        .spinner {
          animation: spin 1s linear infinite;
        }

        @keyframes spin {
          from {
            transform: rotate(0deg);
          }
          to {
            transform: rotate(360deg);
          }
        }
      `}</style>
    </div>
  );
};

export default Suppliers;
