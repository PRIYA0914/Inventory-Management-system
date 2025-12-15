import React, { useEffect, useState } from "react";
import axios from "axios";
import { API_BASE_URL } from "../utils/api";
 
const ManageProductIn = () => {
  useEffect(() => {
    fetchData();
  }, []);
useEffect(() => {
  function openStockIn() {
    setShowModal(true);
  }
  window.addEventListener("open-stock-in", openStockIn);
  return () => window.removeEventListener("open-stock-in", openStockIn);
}, []);
  

  const handleChange = (e) => {
    setForm({ ...form, [e.target.name]: e.target.value });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError("");

    try {
      const formData = {
        product: form.product,
        ...(form.supplier ? { supplier: form.supplier } : {}),
        quantity: Number(form.quantity),
        reason: form.reason,
        date: form.date,
      };

      if (editId) {
        // Update existing record
        await axios.put(
          `${API_BASE_URL}/api/product-in/${editId}`,
          formData,
          getAuthHeaders()
        );
        alert("Product In record updated successfully!");
      } else {
        // Add new record
        await axios.post(
          `${API_BASE_URL}/api/product-in`,
          formData,
          getAuthHeaders()
        );
        alert("Stock added successfully!");
      }

      // Reset form
      setForm({
        product: "",
        supplier: "",
        quantity: "",
        reason: "",
        date: new Date().toISOString().split("T")[0],
      });
      setEditId(null);
      setShowModal(false);

      // Refresh data
      fetchData();
    } catch (err) {
      setError(err.response?.data?.message || "Failed to process request.");
      console.error("Submit error:", err);
    }
  };

  const handleEdit = (record) => {
    setForm({
      product: record.product._id || record.product,
      supplier: record.supplier._id || record.supplier,
      quantity: record.quantity,
      reason: record.reason,
      date: new Date(record.date).toISOString().split("T")[0],
    });
    setEditId(record._id);
    setShowModal(true);
  };

  const handleDelete = async (id) => {
    if (
      !window.confirm(
        "Are you sure you want to delete this record? This will also update the product stock."
      )
    ) {
      return;
    }

    try {
      await axios.delete(
        `${API_BASE_URL}/api/product-in/${id}`,
        getAuthHeaders()
      );
      alert("Record deleted successfully!");
      fetchData(); // Refresh data
    } catch (err) {
      setError(err.response?.data?.message || "Failed to delete record.");
      console.error("Delete error:", err);
    }
  };

  const openAddModal = () => {
    setForm({
      product: "",
      supplier: "",
      quantity: "",
      reason: "",
      date: new Date().toISOString().split("T")[0],
    });
    setEditId(null);
    setShowModal(true);
  };
  const [products, setProducts] = useState([]);
  const [suppliers, setSuppliers] = useState([]);
  const [form, setForm] = useState({
    product: "",
    supplier: "",
    quantity: "",
    reason: "",
    date: new Date().toISOString().split("T")[0],
  });
  const NAV_ITEMS = [
    { key: "manageProduct", label: "Manage Product" },
    { key: "purchaseOrder", label: "Purchase Order" },
    { key: "quotation", label: "Quotation" },
    { key: "inwardDocument", label: "Inward Document" },
    { key: "invoice", label: "Invoice" },
  ];
  const [ins, setIns] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [editId, setEditId] = useState(null);
  const [showModal, setShowModal] = useState(false);

  // Get auth headers
  const getAuthHeaders = () => {
    const token = localStorage.getItem("token");
    return {
      headers: {
        Authorization: `Bearer ${token}`,
        "Content-Type": "application/json",
      },
    };
  };

  useEffect(() => {
    fetchData();
  }, []);

  // Update the fetchData function to remove the failing supplier/list endpoint
  const fetchData = async () => {
    try {
      setLoading(true);

      // Fetch products
      const prodRes = await axios.get(
        `${API_BASE_URL}/api/products`,
        getAuthHeaders()
      );
      setProducts(
        Array.isArray(prodRes.data.products) ? prodRes.data.products : []
      );

      // Fetch suppliers
      const suppRes = await axios.get(
        `${API_BASE_URL}/api/supplier`,
        getAuthHeaders()
      );
      let supplierList = [];
      if (Array.isArray(suppRes.data)) {
        supplierList = suppRes.data;
      } else if (Array.isArray(suppRes.data.suppliers)) {
        supplierList = suppRes.data.suppliers;
      }
      setSuppliers(supplierList);

      // Fetch Product In records
      const inRes = await axios.get(
        `${API_BASE_URL}/api/product-in`,
        getAuthHeaders()
      );
      // Try all possible keys
      let records = [];
      if (Array.isArray(inRes.data)) {
        records = inRes.data;
      } else if (Array.isArray(inRes.data.productIns)) {
        records = inRes.data.productIns;
      } else if (Array.isArray(inRes.data.data)) {
        records = inRes.data.data;
      }
      setIns(records);
    } catch (err) {
      setError(err.response?.data?.message || "Failed to fetch data.");
      console.error("Fetch data error:", err);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div
      style={{
        padding: "32px",
        background: "linear-gradient(135deg, #f8fafc 0%, #e0f2fe 100%)",
        minHeight: "100vh",
        fontFamily: "'Inter', -apple-system, BlinkMacSystemFont, sans-serif",
        
        transition: "margin-left 0.3s ease",
      }}
      className="product-in-main"
    >
      <div
        style={{
          display: "flex",
          justifyContent: "space-between",
          alignItems: "center",
          marginBottom: "20px",
        }}
      >
        <h1
          style={{
            fontSize: "28px",
            fontWeight: "700",
            margin: 0,
            background: "linear-gradient(135deg, #1e293b, #388e3c)",
            WebkitBackgroundClip: "text",
            backgroundClip: "text",
            color: "transparent",
          }}
        >
          Stock In
        </h1>
        <button
          onClick={openAddModal}
          style={{
            padding: "12px 24px",
            background: "linear-gradient(135deg, #388e3c, #2e7d32)",
            color: "#fff",
            border: "none",
            borderRadius: "12px",
            cursor: "pointer",
            fontSize: "14px",
            fontWeight: "600",
            boxShadow: "0 4px 6px -1px rgba(56, 142, 60, 0.2)",
            transition: "all 0.2s ease",
          }}
          onMouseEnter={(e) => {
            e.target.style.transform = "translateY(-2px)";
            e.target.style.boxShadow =
              "0 10px 15px -3px rgba(56, 142, 60, 0.3)";
          }}
          onMouseLeave={(e) => {
            e.target.style.transform = "translateY(0)";
            e.target.style.boxShadow = "0 4px 6px -1px rgba(56, 142, 60, 0.2)";
          }}
        >
          Add Stock
        </button>
      </div>

      {loading ? (
        <div
          style={{
            textAlign: "center",
            padding: "50px",
            background: "white",
            borderRadius: "16px",
            boxShadow:
              "0 20px 25px -5px rgba(0, 0, 0, 0.1), 0 10px 10px -5px rgba(0, 0, 0, 0.04)",
          }}
        >
          <div style={{ fontSize: "18px", color: "#64748b" }}>Loading...</div>
        </div>
      ) : (
        <>
          {error && (
            <div
              style={{
                color: "#dc2626",
                background: "#fee2e2",
                padding: "16px",
                borderRadius: "12px",
                marginBottom: "20px",
                border: "1px solid #fecaca",
                fontSize: "14px",
                fontWeight: "500",
              }}
            >
              {error}
            </div>
          )}

          {/* Records Table */}
          <div
            style={{
              background: "#fff",
              borderRadius: "16px",
              overflow: "hidden",
              boxShadow:
                "0 20px 25px -5px rgba(0, 0, 0, 0.1), 0 10px 10px -5px rgba(0, 0, 0, 0.04)",
              border: "1px solid rgba(226, 232, 240, 0.8)",
            }}
          >
            <div
              style={{
                padding: "20px",
                background: "linear-gradient(135deg, #f8fafc, #e2e8f0)",
                borderBottom: "1px solid #e2e8f0",
                display: "flex",
                alignItems: "center",
                justifyContent: "space-between",
              }}
            >
              <h3
                style={{
                  margin: "0",
                  fontSize: "18px",
                  fontWeight: "600",
                  color: "#1e293b",
                }}
              >
                Manual stock in adjustments
              </h3>
              <span
                style={{
                  padding: "4px 12px",
                  background: "#388e3c",
                  color: "white",
                  borderRadius: "20px",
                  fontSize: "14px",
                  fontWeight: "600",
                }}
              >
                {ins.length}
              </span>
            </div>

            {ins.length === 0 ? (
              <div
                style={{
                  padding: "60px",
                  textAlign: "center",
                  color: "#64748b",
                }}
              >
                <div
                  style={{
                    fontSize: "48px",
                    marginBottom: "16px",
                    opacity: 0.3,
                  }}
                >
                  📦
                </div>
                <div style={{ fontSize: "16px" }}>
                  No product in records found.
                </div>
              </div>
            ) : (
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
                        Product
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
                        Supplier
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
                        Quantity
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
                        Reason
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
                        Date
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
                    {ins.map((record, index) => (
                      <tr
                        key={record._id}
                        style={{
                          background: index % 2 === 0 ? "white" : "#f8fafc",
                          transition: "background-color 0.2s ease",
                        }}
                        onMouseEnter={(e) => {
                          e.currentTarget.style.background = "#f1f5f9";
                        }}
                        onMouseLeave={(e) => {
                          e.currentTarget.style.background =
                            index % 2 === 0 ? "white" : "#f8fafc";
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
                          {index + 1}
                        </td>
                        <td
                          style={{
                            padding: "16px 20px",
                            fontSize: "14px",
                            borderBottom: "1px solid #f1f5f9",
                          }}
                        >
                          <div
                            style={{
                              color: "#1e293b",
                              fontWeight: "500",
                              marginBottom: "4px",
                            }}
                          >
                            {record.product?.name || "N/A"}
                          </div>
                          <div style={{ color: "#64748b", fontSize: "12px" }}>
                            Current Stock: {record.product?.stock || 0}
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
                          {record.supplier?.name || "N/A"}
                        </td>
                        <td
                          style={{
                            padding: "16px 20px",
                            borderBottom: "1px solid #f1f5f9",
                          }}
                        >
                          <span
                            style={{
                              padding: "4px 12px",
                              background: "#dcfce7",
                              color: "#166534",
                              borderRadius: "20px",
                              fontSize: "12px",
                              fontWeight: "600",
                            }}
                          >
                            +{record.quantity}
                          </span>
                        </td>
                        <td
                          style={{
                            padding: "16px 20px",
                            fontSize: "14px",
                            color: "#1e293b",
                            borderBottom: "1px solid #f1f5f9",
                          }}
                        >
                          {record.reason}
                        </td>
                        <td
                          style={{
                            padding: "16px 20px",
                            fontSize: "14px",
                            color: "#1e293b",
                            borderBottom: "1px solid #f1f5f9",
                          }}
                        >
                          {new Date(record.date).toLocaleDateString()}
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
                              onClick={() => handleEdit(record)}
                              style={{
                                padding: "8px 12px",
                                background:
                                  "linear-gradient(135deg, #3b82f6, #1d4ed8)",
                                color: "#fff",
                                border: "none",
                                borderRadius: "8px",
                                cursor: "pointer",
                                fontSize: "12px",
                                fontWeight: "500",
                                transition: "all 0.2s ease",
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
                              Edit
                            </button>
                            <button
                              onClick={() => handleDelete(record._id)}
                              style={{
                                padding: "8px 12px",
                                background:
                                  "linear-gradient(135deg, #ef4444, #dc2626)",
                                color: "#fff",
                                border: "none",
                                borderRadius: "8px",
                                cursor: "pointer",
                                fontSize: "12px",
                                fontWeight: "500",
                                transition: "all 0.2s ease",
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
                              Delete
                            </button>
                          </div>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </div>

          {/* Modal */}
          {showModal && (
            <div
              style={{
                position: "fixed",
                top: "0",
                left: "0",
                right: "0",
                bottom: "0",
                background: "rgba(0, 0, 0, 0.5)",
                backdropFilter: "blur(4px)",
                display: "flex",
                justifyContent: "center",
                alignItems: "center",
                zIndex: 1000,
                padding: "20px",
              }}
            >
              <div
                style={{
                  background: "#fff",
                  padding: "32px",
                  borderRadius: "20px",
                  width: "500px",
                  maxWidth: "90vw",
                  maxHeight: "90vh",
                  overflowY: "auto",
                  boxShadow: "0 25px 50px -12px rgba(0, 0, 0, 0.25)",
                }}
              >
                <h3
                  style={{
                    marginTop: "0",
                    marginBottom: "24px",
                    fontSize: "24px",
                    fontWeight: "600",
                    color: "#1e293b",
                  }}
                >
                  {editId ? "Edit Product In" : "Add Product In"}
                </h3>

                <form onSubmit={handleSubmit}>
                  <div style={{ marginBottom: "20px" }}>
                    <label
                      style={{
                        display: "block",
                        marginBottom: "8px",
                        fontSize: "14px",
                        fontWeight: "500",
                        color: "#374151",
                      }}
                    >
                      Product:
                    </label>
                    <select
                      name="product"
                      value={form.product}
                      onChange={handleChange}
                      required
                      style={{
                        width: "100%",
                        padding: "12px 16px",
                        borderRadius: "12px",
                        border: "2px solid #e2e8f0",
                        fontSize: "14px",
                        transition: "all 0.2s ease",
                        outline: "none",
                        background: "#f8fafc",
                        boxSizing: "border-box",
                      }}
                      onFocus={(e) => {
                        e.target.style.borderColor = "#388e3c";
                        e.target.style.background = "white";
                        e.target.style.boxShadow =
                          "0 0 0 3px rgba(56, 142, 60, 0.1)";
                      }}
                      onBlur={(e) => {
                        e.target.style.borderColor = "#e2e8f0";
                        e.target.style.background = "#f8fafc";
                        e.target.style.boxShadow = "none";
                      }}
                    >
                      <option value="">Select Product</option>
                      {products.map((p) => (
                        <option key={p._id} value={p._id}>
                          {p.name} (Current Stock: {p.stock})
                        </option>
                      ))}
                    </select>
                  </div>

                  <div style={{ marginBottom: "20px" }}>
                    <label
                      style={{
                        display: "block",
                        marginBottom: "8px",
                        fontSize: "14px",
                        fontWeight: "500",
                        color: "#374151",
                      }}
                    >
                      Supplier:
                    </label>
                    <select
                      name="supplier"
                      value={form.supplier}
                      onChange={handleChange}
                      style={{
                        width: "100%",
                        padding: "12px 16px",
                        borderRadius: "12px",
                        border: "2px solid #e2e8f0",
                        fontSize: "14px",
                        transition: "all 0.2s ease",
                        outline: "none",
                        background: "#f8fafc",
                        boxSizing: "border-box",
                      }}
                      onFocus={(e) => {
                        e.target.style.borderColor = "#388e3c";
                        e.target.style.background = "white";
                        e.target.style.boxShadow =
                          "0 0 0 3px rgba(56, 142, 60, 0.1)";
                      }}
                      onBlur={(e) => {
                        e.target.style.borderColor = "#e2e8f0";
                        e.target.style.background = "#f8fafc";
                        e.target.style.boxShadow = "none";
                      }}
                    >
                      <option value="">Select Supplier (optional)</option>
                      {suppliers.map((s) => (
                        <option key={s._id || s.id} value={s._id || s.id}>
                          {s.name}
                        </option>
                      ))}
                    </select>
                  </div>

                  <div style={{ marginBottom: "20px" }}>
                    <label
                      style={{
                        display: "block",
                        marginBottom: "8px",
                        fontSize: "14px",
                        fontWeight: "500",
                        color: "#374151",
                      }}
                    >
                      Quantity:
                    </label>
                    <input
                      type="number"
                      name="quantity"
                      value={form.quantity}
                      onChange={handleChange}
                      placeholder="Enter quantity to add"
                      required
                      min={1}
                      style={{
                        width: "100%",
                        padding: "12px 16px",
                        borderRadius: "12px",
                        border: "2px solid #e2e8f0",
                        fontSize: "14px",
                        transition: "all 0.2s ease",
                        outline: "none",
                        background: "#f8fafc",
                        boxSizing: "border-box",
                      }}
                      onFocus={(e) => {
                        e.target.style.borderColor = "#388e3c";
                        e.target.style.background = "white";
                        e.target.style.boxShadow =
                          "0 0 0 3px rgba(56, 142, 60, 0.1)";
                      }}
                      onBlur={(e) => {
                        e.target.style.borderColor = "#e2e8f0";
                        e.target.style.background = "#f8fafc";
                        e.target.style.boxShadow = "none";
                      }}
                    />
                  </div>

                  <div style={{ marginBottom: "20px" }}>
                    <label
                      style={{
                        display: "block",
                        marginBottom: "8px",
                        fontSize: "14px",
                        fontWeight: "500",
                        color: "#374151",
                      }}
                    >
                      Reason:
                    </label>
                    <input
                      type="text"
                      name="reason"
                      value={form.reason}
                      onChange={handleChange}
                      placeholder="Reason for stock addition (e.g., Purchase, Return, Adjustment)"
                      required
                      style={{
                        width: "100%",
                        padding: "12px 16px",
                        borderRadius: "12px",
                        border: "2px solid #e2e8f0",
                        fontSize: "14px",
                        transition: "all 0.2s ease",
                        outline: "none",
                        background: "#f8fafc",
                        boxSizing: "border-box",
                      }}
                      onFocus={(e) => {
                        e.target.style.borderColor = "#388e3c";
                        e.target.style.background = "white";
                        e.target.style.boxShadow =
                          "0 0 0 3px rgba(56, 142, 60, 0.1)";
                      }}
                      onBlur={(e) => {
                        e.target.style.borderColor = "#e2e8f0";
                        e.target.style.background = "#f8fafc";
                        e.target.style.boxShadow = "none";
                      }}
                    />
                  </div>

                  <div style={{ marginBottom: "24px" }}>
                    <label
                      style={{
                        display: "block",
                        marginBottom: "8px",
                        fontSize: "14px",
                        fontWeight: "500",
                        color: "#374151",
                      }}
                    >
                      Date:
                    </label>
                    <input
                      type="date"
                      name="date"
                      value={form.date}
                      onChange={handleChange}
                      required
                      style={{
                        width: "100%",
                        padding: "12px 16px",
                        borderRadius: "12px",
                        border: "2px solid #e2e8f0",
                        fontSize: "14px",
                        transition: "all 0.2s ease",
                        outline: "none",
                        background: "#f8fafc",
                        boxSizing: "border-box",
                      }}
                      onFocus={(e) => {
                        e.target.style.borderColor = "#388e3c";
                        e.target.style.background = "white";
                        e.target.style.boxShadow =
                          "0 0 0 3px rgba(56, 142, 60, 0.1)";
                      }}
                      onBlur={(e) => {
                        e.target.style.borderColor = "#e2e8f0";
                        e.target.style.background = "#f8fafc";
                        e.target.style.boxShadow = "none";
                      }}
                    />
                  </div>

                  <div
                    style={{
                      display: "flex",
                      gap: "12px",
                      justifyContent: "flex-end",
                    }}
                  >
                    <button
                      type="button"
                      onClick={() => {
                        setShowModal(false);
                        setEditId(null);
                        setError("");
                      }}
                      style={{
                        padding: "12px 24px",
                        background: "transparent",
                        color: "#6b7280",
                        border: "2px solid #e2e8f0",
                        borderRadius: "12px",
                        cursor: "pointer",
                        fontSize: "14px",
                        fontWeight: "600",
                        transition: "all 0.2s ease",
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
                      Cancel
                    </button>
                    <button
                      type="submit"
                      style={{
                        padding: "12px 24px",
                        background: "linear-gradient(135deg, #388e3c, #2e7d32)",
                        color: "#fff",
                        border: "none",
                        borderRadius: "12px",
                        cursor: "pointer",
                        fontSize: "14px",
                        fontWeight: "600",
                        transition: "all 0.2s ease",
                      }}
                      onMouseEnter={(e) => {
                        e.target.style.transform = "translateY(-2px)";
                        e.target.style.boxShadow =
                          "0 10px 15px -3px rgba(56, 142, 60, 0.3)";
                      }}
                      onMouseLeave={(e) => {
                        e.target.style.transform = "translateY(0)";
                        e.target.style.boxShadow = "none";
                      }}
                    >
                      {editId ? "Update" : "Add Stock"}
                    </button>
                  </div>
                </form>
              </div>
            </div>
          )}
        </>
      )}
      {/* Responsive Styles */}
      <style jsx>{`
        .product-in-main {
          
        }

        @media (max-width: 1024px) {
          .product-in-main {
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

export default ManageProductIn;
