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
  FiPackage,
  FiLoader,
  FiDollarSign,
  FiBox,
  FiTag,
  FiTruck,
} from "react-icons/fi";

const SIDEBAR_WIDTH = 300; // Match your sidebar width

const Productsitem = () => {
  const [search, setSearch] = useState("");
  const [addModal, setAddModal] = useState(false);
  const [form, setForm] = useState({
    name: "",
    description: "",
    purchasePrice: "",
    sellingPrice: "",
    stock: "",
    categoryId: "",
    supplierId: "",
    sku: "",
    unit: "",
    hsncode: "",
    cgst: "",
    sgst: "",
    igst: "",
    cess: "",
    totalTax: "",
    lowStock: "",
    normalStock: "",
    excessStock: "",
    itemId: "",
  });
  const [message, setMessage] = useState(null);
  const [categories, setCategories] = useState([]);
  const [suppliers, setSuppliers] = useState([]);
  const [products, setProducts] = useState([]);
  const [editId, setEditId] = useState(null);
  const [loading, setLoading] = useState(false);
useEffect(() => {
  function openAddProduct() {
    setAddModal(true);
  }
  window.addEventListener("open-add-product", openAddProduct);
  return () => window.removeEventListener("open-add-product", openAddProduct);
}, []);
  // Fetch products, categories, suppliers
  const fetchData = async () => {
    setLoading(true);
    try {
      // Fetch products
      const prodRes = await axios.get(`${API_BASE_URL}/api/products`, {
        headers: {
          Authorization: `Bearer ${localStorage.getItem("token")}`,
        },
      });
      setProducts(prodRes.data.products || []);

      // Fetch categories from category API
      const catRes = await axios.get(`${API_BASE_URL}/api/category/list`, {
        headers: {
          Authorization: `Bearer ${localStorage.getItem("token")}`,
        },
      });

      if (Array.isArray(catRes.data) && catRes.data.length > 0) {
        const fixedCategories = catRes.data.map((cat) => {
          if (cat.id && !cat._id) {
            return { ...cat, _id: cat.id };
          }
          return cat;
        });
        setCategories(fixedCategories);
      } else {
        setCategories([]);
      }

      // Fetch suppliers from supplier API
      const supRes = await axios.get(`${API_BASE_URL}/api/supplier`, {
        headers: {
          Authorization: `Bearer ${localStorage.getItem("token")}`,
        },
      });
      setSuppliers(supRes.data || []);
    } catch (err) {
      setMessage({
        type: "error",
        text: "Failed to fetch products, categories, or suppliers.",
      });
    }
    setLoading(false);
  };

  useEffect(() => {
    fetchData();
  }, []);

  const handleSearch = (e) => {
    setSearch(e.target.value);
  };

  const handleChange = (e) => {
    setForm({ ...form, [e.target.name]: e.target.value });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setMessage(null);

    const formData = {
      ...form,
      purchasePrice: Number(form.purchasePrice),
      sellingPrice: Number(form.sellingPrice),
      stock: Number(form.stock),
      cgst: Number(form.cgst),
      sgst: Number(form.sgst),
      igst: Number(form.igst),
      cess: Number(form.cess),
      totalTax: Number(form.totalTax),
      hsncode: form.hsncode, // <-- ensure this is present
    };

    try {
      if (editId) {
        await axios.put(`${API_BASE_URL}/api/products/${editId}`, formData, {
          headers: {
            Authorization: `Bearer ${localStorage.getItem("token")}`,
          },
        });
        setMessage({ type: "success", text: "Product updated successfully!" });
        window.alert("Product updated successfully!");
      } else {
        await axios.post(`${API_BASE_URL}/api/products/add`, formData, {
          headers: {
            Authorization: `Bearer ${localStorage.getItem("token")}`,
          },
        });
        setMessage({ type: "success", text: "Product added successfully!" });
        window.alert("Product added successfully!");
      }

      setForm({
        name: "",
        description: "",
        purchasePrice: "",
        sellingPrice: "",
        stock: "",
        categoryId: "",
        supplierId: "",
        sku: "",
      });
      setAddModal(false);
      setEditId(null);
      fetchData();
    } catch (error) {
      setMessage({
        type: "error",
        text:
          error.response?.data?.message ||
          (editId ? "Failed to update product." : "Failed to add product."),
      });
      window.alert(
        error.response?.data?.message ||
          (editId ? "Failed to update product." : "Failed to add product.")
      );
    }
  };

  const handleEdit = (prod) => {
    setForm({
      ...prod,
      categoryId: prod.categoryId?._id || prod.categoryId,
      supplierId: prod.supplierId?._id || prod.supplierId,
      hsncode: prod.hsncode || "", // <-- ensure this is present
      // ...other fields
    });
    setEditId(prod._id);
    setAddModal(true);
    setMessage(null);
  };

  const handleDelete = async (id) => {
    if (!window.confirm("Are you sure you want to delete this product?"))
      return;
    try {
      await axios.delete(`${API_BASE_URL}/api/products/${id}`, {
        headers: {
          Authorization: `Bearer ${localStorage.getItem("token")}`,
        },
      });
      setMessage({ type: "success", text: "Product deleted successfully." });
      fetchData();
    } catch (error) {
      setMessage({
        type: "error",
        text: error.response?.data?.message || "Failed to delete product.",
      });
      window.alert(
        error.response?.data?.message || "Failed to delete product."
      );
    }
  };

  const filteredProducts = products.filter(
    (prod) =>
      prod.name.toLowerCase().includes(search.toLowerCase()) ||
      (prod.categoryId?.name || "")
        .toLowerCase()
        .includes(search.toLowerCase()) ||
      (prod.supplierId?.name || "").toLowerCase().includes(search.toLowerCase())
  );

  const resetForm = () => {
    setForm({
      name: "",
      description: "",
      purchasePrice: "",
      sellingPrice: "",
      stock: "",
      categoryId: "",
      supplierId: "",
      sku: "",
      unit: "",
      hsncode: "", // <-- add this
      cgst: "",
      sgst: "",
      igst: "",
      cess: "",
      totalTax: "",
      lowStock: "",
      normalStock: "",
      excessStock: "",
      itemId: "",
    });
    setEditId(null);
    setMessage(null);
  };

  const inputStyle = {
    width: "100%",
    padding: "12px 16px",
    border: "2px solid #e5e7eb",
    borderRadius: "8px",
    fontSize: "16px",
    background: "#f8fafc",
    marginBottom: "12px",
  };

  return (
    <div
      style={{
        padding: "32px",
        background: "linear-gradient(135deg, #f8fafc 0%, #e0f2fe 100%)",
        minHeight: "100vh",
        fontFamily: "'Inter', -apple-system, BlinkMacSystemFont, sans-serif",
        marginLeft: 0,
        transition: "margin-left 0.3s ease",
      }}
      className="products-main"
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
              background: "linear-gradient(135deg, #6366f1, #4f46e5)",
              color: "white",
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
            }}
          >
            <FiPackage size={24} />
          </div>
          <h1
            style={{
              fontSize: "28px",
              fontWeight: "700",
              margin: 0,
              background: "linear-gradient(135deg, #1e293b, #6366f1)",
              WebkitBackgroundClip: "text",
              backgroundClip: "text",
              color: "transparent",
            }}
          >
            Items Management
          </h1>
        </div>
        <p style={{ color: "#64748b", margin: 0, fontSize: "16px" }}>
          Manage your Items inventory and pricing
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
            placeholder="Search products, categories, suppliers..."
            value={search}
            onChange={handleSearch}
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
              e.target.style.borderColor = "#6366f1";
              e.target.style.boxShadow = "0 0 0 3px rgba(99, 102, 241, 0.1)";
            }}
            onBlur={(e) => {
              e.target.style.borderColor = "#e2e8f0";
              e.target.style.boxShadow = "none";
            }}
          />
        </div>

        {/* Add Product Button */}
        <button
          onClick={() => setAddModal(true)}
          style={{
            display: "flex",
            alignItems: "center",
            gap: "8px",
            padding: "12px 24px",
            background: "linear-gradient(135deg, #6366f1, #4f46e5)",
            color: "white",
            border: "none",
            borderRadius: "12px",
            fontSize: "14px",
            fontWeight: "600",
            cursor: "pointer",
            transition: "all 0.2s ease",
            boxShadow: "0 4px 6px -1px rgba(99, 102, 241, 0.2)",
          }}
          onMouseEnter={(e) => {
            e.target.style.transform = "translateY(-2px)";
            e.target.style.boxShadow =
              "0 10px 15px -3px rgba(99, 102, 241, 0.3)";
          }}
          onMouseLeave={(e) => {
            e.target.style.transform = "translateY(0)";
            e.target.style.boxShadow = "0 4px 6px -1px rgba(99, 102, 241, 0.2)";
          }}
        >
          <FiPlus size={16} />
          Add Product
        </button>
      </div>

      {/* Products Table */}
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
                  S No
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
                  Product Name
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
                  Category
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
                    textAlign: "right",
                    fontSize: "14px",
                    fontWeight: "600",
                    color: "#374151",
                    borderBottom: "1px solid #e2e8f0",
                  }}
                >
                  Purchase Price
                </th>
                <th
                  style={{
                    padding: "16px 20px",
                    textAlign: "right",
                    fontSize: "14px",
                    fontWeight: "600",
                    color: "#374151",
                    borderBottom: "1px solid #e2e8f0",
                  }}
                >
                  Selling Price
                </th>
                <th
                  style={{
                    padding: "16px 20px",
                    textAlign: "center",
                    fontSize: "14px",
                    fontWeight: "600",
                    color: "#374151",
                    borderBottom: "1px solid #e2e8f0",
                  }}
                >
                  Stock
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
                    colSpan={8}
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
                      Loading products...
                    </div>
                  </td>
                </tr>
              ) : filteredProducts.length === 0 ? (
                <tr>
                  <td
                    colSpan={8}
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
                      <FiBox size={48} style={{ opacity: 0.3 }} />
                      <span>No products found</span>
                      {search && (
                        <button
                          onClick={() => setSearch("")}
                          style={{
                            padding: "8px 16px",
                            background: "#6366f1",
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
                filteredProducts.map((prod, idx) => (
                  <tr
                    key={prod._id || idx}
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
                        <FiBox size={16} style={{ color: "#6366f1" }} />
                        {prod.name}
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
                        <FiTag size={16} style={{ color: "#10b981" }} />
                        {prod.categoryId?.name || "N/A"}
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
                        <FiTruck size={16} style={{ color: "#f59e0b" }} />
                        {prod.supplierId?.name || "N/A"}
                      </div>
                    </td>
                    <td
                      style={{
                        padding: "16px 20px",
                        fontSize: "14px",
                        color: "#1e293b",
                        fontWeight: "500",
                        textAlign: "right",
                        borderBottom: "1px solid #f1f5f9",
                      }}
                    >
                      ${prod.purchasePrice}
                    </td>
                    <td
                      style={{
                        padding: "16px 20px",
                        fontSize: "14px",
                        color: "#059669",
                        fontWeight: "600",
                        textAlign: "right",
                        borderBottom: "1px solid #f1f5f9",
                      }}
                    >
                      ${prod.sellingPrice}
                    </td>
                    <td
                      style={{
                        padding: "16px 20px",
                        textAlign: "center",
                        borderBottom: "1px solid #f1f5f9",
                      }}
                    >
                      <span
                        style={{
                          display: "inline-block",
                          padding: "4px 12px",
                          background:
                            prod.stock > 10
                              ? "#dcfce7"
                              : prod.stock > 0
                              ? "#fef3c7"
                              : "#fee2e2",
                          color:
                            prod.stock > 10
                              ? "#166534"
                              : prod.stock > 0
                              ? "#92400e"
                              : "#991b1b",
                          borderRadius: "20px",
                          fontSize: "12px",
                          fontWeight: "600",
                        }}
                      >
                        {prod.stock}
                      </span>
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
                          onClick={() => handleEdit(prod)}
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
                          onClick={() => handleDelete(prod._id)}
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
        {!loading && filteredProducts.length > 0 && (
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
              Showing {filteredProducts.length} of {products.length} products
            </span>
            {search && (
              <span style={{ fontWeight: "500" }}>Filtered by: "{search}"</span>
            )}
          </div>
        )}
      </div>

      {/* Product Modal */}
      {addModal && (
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
              maxWidth: "600px",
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
                setAddModal(false);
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
                      : "linear-gradient(135deg, #6366f1, #4f46e5)",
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
                  {editId ? "Edit Product" : "Add New Product"}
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
            <form onSubmit={handleSubmit}>
              <div
                style={{
                  display: "grid",
                  gridTemplateColumns: "1fr 1fr",
                  gap: "20px",
                  marginBottom: "20px",
                }}
              >
                {/* Product Name */}
                <div style={{ gridColumn: "1 / -1" }}>
                  <label
                    style={{
                      display: "block",
                      fontSize: "14px",
                      fontWeight: "500",
                      color: "#374151",
                      marginBottom: "8px",
                    }}
                  >
                    Product Name *
                  </label>
                  <input
                    type="text"
                    name="name"
                    placeholder="Enter product name"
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
                      e.target.style.borderColor = "#6366f1";
                      e.target.style.background = "white";
                      e.target.style.boxShadow =
                        "0 0 0 3px rgba(99, 102, 241, 0.1)";
                    }}
                    onBlur={(e) => {
                      e.target.style.borderColor = "#e2e8f0";
                      e.target.style.background = "#f8fafc";
                      e.target.style.boxShadow = "none";
                    }}
                  />
                </div>

                {/* Description */}
                <div style={{ gridColumn: "1 / -1" }}>
                  <label
                    style={{
                      display: "block",
                      fontSize: "14px",
                      fontWeight: "500",
                      color: "#374151",
                      marginBottom: "8px",
                    }}
                  >
                    Description *
                  </label>
                  <textarea
                    name="description"
                    placeholder="Enter product description"
                    value={form.description}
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
                      e.target.style.borderColor = "#6366f1";
                      e.target.style.background = "white";
                      e.target.style.boxShadow =
                        "0 0 0 3px rgba(99, 102, 241, 0.1)";
                    }}
                    onBlur={(e) => {
                      e.target.style.borderColor = "#e2e8f0";
                      e.target.style.background = "#f8fafc";
                      e.target.style.boxShadow = "none";
                    }}
                  />
                </div>

                {/* Purchase Price */}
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
                    Purchase Price *
                  </label>
                  <input
                    type="number"
                    name="purchasePrice"
                    placeholder="0.00"
                    value={form.purchasePrice}
                    onChange={handleChange}
                    required
                    min="0"
                    step="0.01"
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
                      e.target.style.borderColor = "#6366f1";
                      e.target.style.background = "white";
                      e.target.style.boxShadow =
                        "0 0 0 3px rgba(99, 102, 241, 0.1)";
                    }}
                    onBlur={(e) => {
                      e.target.style.borderColor = "#e2e8f0";
                      e.target.style.background = "#f8fafc";
                      e.target.style.boxShadow = "none";
                    }}
                  />
                </div>

                {/* Selling Price */}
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
                    Selling Price *
                  </label>
                  <input
                    type="number"
                    name="sellingPrice"
                    placeholder="0.00"
                    value={form.sellingPrice}
                    onChange={handleChange}
                    required
                    min="0"
                    step="0.01"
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
                      e.target.style.borderColor = "#6366f1";
                      e.target.style.background = "white";
                      e.target.style.boxShadow =
                        "0 0 0 3px rgba(99, 102, 241, 0.1)";
                    }}
                    onBlur={(e) => {
                      e.target.style.borderColor = "#e2e8f0";
                      e.target.style.background = "#f8fafc";
                      e.target.style.boxShadow = "none";
                    }}
                  />
                </div>

                {/* Stock */}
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
                    Stock Quantity *
                  </label>
                  <input
                    type="number"
                    name="stock"
                    placeholder="0"
                    value={form.stock}
                    onChange={handleChange}
                    required
                    min="0"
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
                      e.target.style.borderColor = "#6366f1";
                      e.target.style.background = "white";
                      e.target.style.boxShadow =
                        "0 0 0 3px rgba(99, 102, 241, 0.1)";
                    }}
                    onBlur={(e) => {
                      e.target.style.borderColor = "#e2e8f0";
                      e.target.style.background = "#f8fafc";
                      e.target.style.boxShadow = "none";
                    }}
                  />
                </div>

                {/* SKU */}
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
                    SKU
                  </label>
                  <input
                    type="text"
                    name="sku"
                    placeholder="Auto-generated if empty"
                    value={form.sku}
                    onChange={handleChange}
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
                      e.target.style.borderColor = "#6366f1";
                      e.target.style.background = "white";
                      e.target.style.boxShadow =
                        "0 0 0 3px rgba(99, 102, 241, 0.1)";
                    }}
                    onBlur={(e) => {
                      e.target.style.borderColor = "#e2e8f0";
                      e.target.style.background = "#f8fafc";
                      e.target.style.boxShadow = "none";
                    }}
                  />
                </div>

                {/* Category */}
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
                    Category *
                  </label>
                  <select
                    name="categoryId"
                    value={form.categoryId}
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
                      e.target.style.borderColor = "#6366f1";
                      e.target.style.background = "white";
                      e.target.style.boxShadow =
                        "0 0 0 3px rgba(99, 102, 241, 0.1)";
                    }}
                    onBlur={(e) => {
                      e.target.style.borderColor = "#e2e8f0";
                      e.target.style.background = "#f8fafc";
                      e.target.style.boxShadow = "none";
                    }}
                  >
                    <option value="">Select Category</option>
                    {categories.map((cat) => (
                      <option key={cat.id} value={cat.id}>
                        {cat.name}
                      </option>
                    ))}
                  </select>
                </div>

                {/* Supplier */}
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
                    Supplier *
                  </label>
                  <select
                    name="supplierId"
                    value={form.supplierId}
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
                      e.target.style.borderColor = "#6366f1";
                      e.target.style.background = "white";
                      e.target.style.boxShadow =
                        "0 0 0 3px rgba(99, 102, 241, 0.1)";
                    }}
                    onBlur={(e) => {
                      e.target.style.borderColor = "#e2e8f0";
                      e.target.style.background = "#f8fafc";
                      e.target.style.boxShadow = "none";
                    }}
                  >
                    <option value="">Select Supplier</option>
                    {suppliers.map((sup) => (
                      <option key={sup.id || sup._id} value={sup.id || sup._id}>
                        {sup.name}
                      </option>
                    ))}
                  </select>
                </div>

                {/* Additional Fields */}
                {/* Unit */}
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
                    Unit
                  </label>
                  <input
                    type="text"
                    name="unit"
                    placeholder="e.g. Kg"
                    value={form.unit}
                    onChange={handleChange}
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
                      e.target.style.borderColor = "#6366f1";
                      e.target.style.background = "white";
                      e.target.style.boxShadow =
                        "0 0 0 3px rgba(99, 102, 241, 0.1)";
                    }}
                    onBlur={(e) => {
                      e.target.style.borderColor = "#e2e8f0";
                      e.target.style.background = "#f8fafc";
                      e.target.style.boxShadow = "none";
                    }}
                  />
                </div>

                {/* HSN Code */}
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
                    HSN Code
                  </label>
                  <input
                    type="text"
                    name="hsncode"
                    placeholder="e.g. 5445"
                    value={form.hsncode}
                    onChange={handleChange}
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
                      e.target.style.borderColor = "#6366f1";
                      e.target.style.background = "white";
                      e.target.style.boxShadow =
                        "0 0 0 3px rgba(99, 102, 241, 0.1)";
                    }}
                    onBlur={(e) => {
                      e.target.style.borderColor = "#e2e8f0";
                      e.target.style.background = "#f8fafc";
                      e.target.style.boxShadow = "none";
                    }}
                  />
                </div>

                {/* CGST (%) */}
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
                    CGST (%)
                  </label>
                  <input
                    type="number"
                    name="cgst"
                    placeholder="e.g. 1"
                    value={form.cgst}
                    onChange={handleChange}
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
                      e.target.style.borderColor = "#6366f1";
                      e.target.style.background = "white";
                      e.target.style.boxShadow =
                        "0 0 0 3px rgba(99, 102, 241, 0.1)";
                    }}
                    onBlur={(e) => {
                      e.target.style.borderColor = "#e2e8f0";
                      e.target.style.background = "#f8fafc";
                      e.target.style.boxShadow = "none";
                    }}
                  />
                </div>

                {/* SGST (%) */}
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
                    SGST (%)
                  </label>
                  <input
                    type="number"
                    name="sgst"
                    placeholder="e.g. 4"
                    value={form.sgst}
                    onChange={handleChange}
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
                      e.target.style.borderColor = "#6366f1";
                      e.target.style.background = "white";
                      e.target.style.boxShadow =
                        "0 0 0 3px rgba(99, 102, 241, 0.1)";
                    }}
                    onBlur={(e) => {
                      e.target.style.borderColor = "#e2e8f0";
                      e.target.style.background = "#f8fafc";
                      e.target.style.boxShadow = "none";
                    }}
                  />
                </div>

                {/* IGST (%) */}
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
                    IGST (%)
                  </label>
                  <input
                    type="number"
                    name="igst"
                    placeholder="e.g. 1"
                    value={form.igst}
                    onChange={handleChange}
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
                      e.target.style.borderColor = "#6366f1";
                      e.target.style.background = "white";
                      e.target.style.boxShadow =
                        "0 0 0 3px rgba(99, 102, 241, 0.1)";
                    }}
                    onBlur={(e) => {
                      e.target.style.borderColor = "#e2e8f0";
                      e.target.style.background = "#f8fafc";
                      e.target.style.boxShadow = "none";
                    }}
                  />
                </div>

                {/* Cess (%) */}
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
                    Cess (%)
                  </label>
                  <input
                    type="number"
                    name="cess"
                    placeholder="e.g. 4"
                    value={form.cess}
                    onChange={handleChange}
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
                      e.target.style.borderColor = "#6366f1";
                      e.target.style.background = "white";
                      e.target.style.boxShadow =
                        "0 0 0 3px rgba(99, 102, 241, 0.1)";
                    }}
                    onBlur={(e) => {
                      e.target.style.borderColor = "#e2e8f0";
                      e.target.style.background = "#f8fafc";
                      e.target.style.boxShadow = "none";
                    }}
                  />
                </div>

                {/* Total Tax */}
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
                    Total Tax
                  </label>
                  <input
                    type="number"
                    name="totalTax"
                    placeholder="e.g. 9"
                    value={form.totalTax}
                    onChange={handleChange}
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
                      e.target.style.borderColor = "#6366f1";
                      e.target.style.background = "white";
                      e.target.style.boxShadow =
                        "0 0 0 3px rgba(99, 102, 241, 0.1)";
                    }}
                    onBlur={(e) => {
                      e.target.style.borderColor = "#e2e8f0";
                      e.target.style.background = "#f8fafc";
                      e.target.style.boxShadow = "none";
                    }}
                  />
                </div>

                {/* Low Stock */}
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
                    Low Stock
                  </label>
                  <input
                    type="number"
                    name="lowStock"
                    placeholder="e.g. 10"
                    value={form.lowStock}
                    onChange={handleChange}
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
                      e.target.style.borderColor = "#6366f1";
                      e.target.style.background = "white";
                      e.target.style.boxShadow =
                        "0 0 0 3px rgba(99, 102, 241, 0.1)";
                    }}
                    onBlur={(e) => {
                      e.target.style.borderColor = "#e2e8f0";
                      e.target.style.background = "#f8fafc";
                      e.target.style.boxShadow = "none";
                    }}
                  />
                </div>

                {/* Normal Stock */}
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
                    Normal Stock
                  </label>
                  <input
                    type="number"
                    name="normalStock"
                    placeholder="e.g. 50"
                    value={form.normalStock}
                    onChange={handleChange}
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
                      e.target.style.borderColor = "#6366f1";
                      e.target.style.background = "white";
                      e.target.style.boxShadow =
                        "0 0 0 3px rgba(99, 102, 241, 0.1)";
                    }}
                    onBlur={(e) => {
                      e.target.style.borderColor = "#e2e8f0";
                      e.target.style.background = "#f8fafc";
                      e.target.style.boxShadow = "none";
                    }}
                  />
                </div>

                {/* Excess Stock */}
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
                    Excess Stock
                  </label>
                  <input
                    type="number"
                    name="excessStock"
                    placeholder="e.g. 51"
                    value={form.excessStock}
                    onChange={handleChange}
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
                      e.target.style.borderColor = "#6366f1";
                      e.target.style.background = "white";
                      e.target.style.boxShadow =
                        "0 0 0 3px rgba(99, 102, 241, 0.1)";
                    }}
                    onBlur={(e) => {
                      e.target.style.borderColor = "#e2e8f0";
                      e.target.style.background = "#f8fafc";
                      e.target.style.boxShadow = "none";
                    }}
                  />
                </div>

                {/* Item ID */}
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
                    Item ID
                  </label>
                  <input
                    type="text"
                    name="itemId"
                    placeholder="Enter Item ID"
                    value={form.itemId}
                    onChange={handleChange}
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
                      e.target.style.borderColor = "#6366f1";
                      e.target.style.background = "white";
                      e.target.style.boxShadow =
                        "0 0 0 3px rgba(99, 102, 241, 0.1)";
                    }}
                    onBlur={(e) => {
                      e.target.style.borderColor = "#e2e8f0";
                      e.target.style.background = "#f8fafc";
                      e.target.style.boxShadow = "none";
                    }}
                  />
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
                      : "linear-gradient(135deg, #6366f1, #4f46e5)",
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
                      : "0 10px 15px -3px rgba(99, 102, 241, 0.3)";
                  }}
                  onMouseLeave={(e) => {
                    e.target.style.transform = "translateY(0)";
                    e.target.style.boxShadow = "none";
                  }}
                >
                  {editId ? <FiSave size={16} /> : <FiPlus size={16} />}
                  {editId ? "Save Changes" : "Add Product"}
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setAddModal(false);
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
        .products-main {
          margin-left: ${SIDEBAR_WIDTH}px;
        }

        @media (max-width: 1024px) {
          .products-main {
            margin-left: 0 !important;
            padding: 16px !important;
          }
        }

        @media (max-width: 768px) {
          .products-main {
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

export default Productsitem;
