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
  FiFolder,
  FiLoader,
} from "react-icons/fi";

const SIDEBAR_WIDTH = 300; // match your sidebar expanded width

const Categories = () => {
  const [category, setCategory] = useState("");
  const [description, setDescription] = useState("");
  const [categories, setCategories] = useState([]);
  const [error, setError] = useState("");
  const [search, setSearch] = useState("");
  const [editId, setEditId] = useState(null);
  const [loading, setLoading] = useState(false);

  // Fetch categories from backend
  const fetchCategories = async () => {
    setLoading(true);
    setError("");
    try {
      const token = localStorage.getItem("token");
      const res = await axios.get(`${API_BASE_URL}/api/category/list`, {
        headers: {
          Authorization: `Bearer ${token}`,
        },
      });
      setCategories(res.data);
    } catch (err) {
      setError("Failed to fetch categories");
    }
    setLoading(false);
  };

  useEffect(() => {
    fetchCategories();
  }, []);

  // Add or update category
  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!category.trim()) {
      setError("Category name is required");
      return;
    }
    setError("");
    try {
      const token = localStorage.getItem("token");
      if (editId) {
        // Update
        await axios.put(
          `${API_BASE_URL}/api/category/${editId}`,
          {
            categoryName: category,
            categoryDescription: description,
          },
          {
            headers: {
              Authorization: `Bearer ${token}`,
            },
          }
        );
        window.alert("Category updated successfully!");
      } else {
        // Add
        await axios.post(
          `${API_BASE_URL}/api/category/add`,
          {
            categoryName: category,
            categoryDescription: description,
          },
          {
            headers: {
              Authorization: `Bearer ${token}`,
            },
          }
        );
        window.alert("Category added successfully!");
      }
      setCategory("");
      setDescription("");
      setEditId(null);
      fetchCategories();
    } catch (err) {
      const msg =
        err.response?.data?.message ||
        err.message ||
        "An error occurred. Please try again.";
      window.alert(msg);
      setError(msg);
    }
  };

  // Delete category from backend and update UI
  const handleDelete = async (id) => {
    if (!window.confirm("Are you sure you want to delete this category?"))
      return;
    try {
      const token = localStorage.getItem("token");
      await axios.delete(`${API_BASE_URL}/api/category/${id}`, {
        headers: {
          Authorization: `Bearer ${token}`,
        },
      });
      setCategories(categories.filter((cat) => cat.id !== id));
    } catch (err) {
      const msg = err.response?.data?.message || "Failed to delete category.";
      window.alert(msg);
    }
  };

  // Start editing
  const handleEdit = (cat) => {
    setEditId(cat.id);
    setCategory(cat.name);
    setDescription(cat.description);
    setError("");
  };

  // Cancel editing
  const handleCancel = () => {
    setEditId(null);
    setCategory("");
    setDescription("");
    setError("");
  };

  const filteredCategories = categories.filter((cat) =>
    cat.name.toLowerCase().includes(search.toLowerCase())
  );

  return (
    <div
      style={{
        padding: "32px",
        marginLeft: SIDEBAR_WIDTH,
        background: "linear-gradient(135deg, #f8fafc 0%, #e0f2fe 100%)",
        minHeight: "100vh",
        fontFamily: "'Inter', -apple-system, BlinkMacSystemFont, sans-serif",
        transition: "padding-left 0.3s",
      }}
      className="categories-main"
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
              background: "linear-gradient(135deg, #3b82f6, #1d4ed8)",
              color: "white",
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
            }}
          >
            <FiFolder size={24} />
          </div>
          <h1
            style={{
              fontSize: "28px",
              fontWeight: "700",
              margin: 0,
              background: "linear-gradient(135deg, #1e293b, #3b82f6)",
              WebkitBackgroundClip: "text",
              backgroundClip: "text",
              color: "transparent",
            }}
          >
            Categories Management
          </h1>
        </div>
        <p style={{ color: "#64748b", margin: 0, fontSize: "16px" }}>
          Organize and manage your product categories
        </p>
      </div>

      {/* Main Content */}
      <div
        style={{
          display: "grid",
          gridTemplateColumns: "400px 1fr",
          gap: "32px",
          "@media (max-width: 1024px)": {
            gridTemplateColumns: "1fr",
          },
        }}
        className="categories-grid"
      >
        {/* Add/Edit Category Form */}
        <div
          style={{
            background: "white",
            borderRadius: "20px",
            padding: "32px",
            boxShadow:
              "0 20px 25px -5px rgba(0, 0, 0, 0.1), 0 10px 10px -5px rgba(0, 0, 0, 0.04)",
            border: "1px solid rgba(226, 232, 240, 0.8)",
            height: "fit-content",
            position: "sticky",
            top: "32px",
          }}
        >
          <div
            style={{
              display: "flex",
              alignItems: "center",
              gap: "12px",
              marginBottom: "24px",
            }}
          >
            <div
              style={{
                padding: "8px",
                borderRadius: "10px",
                background: editId
                  ? "linear-gradient(135deg, #10b981, #059669)"
                  : "linear-gradient(135deg, #3b82f6, #1d4ed8)",
                color: "white",
              }}
            >
              {editId ? <FiEdit2 size={20} /> : <FiPlus size={20} />}
            </div>
            <h2
              style={{
                fontSize: "20px",
                fontWeight: "600",
                margin: 0,
                color: "#1e293b",
              }}
            >
              {editId ? "Edit Category" : "Add New Category"}
            </h2>
          </div>

          <form onSubmit={handleSubmit}>
            <div style={{ marginBottom: "20px" }}>
              <label
                style={{
                  display: "block",
                  fontSize: "14px",
                  fontWeight: "500",
                  color: "#374151",
                  marginBottom: "8px",
                }}
              >
                Category Name *
              </label>
              <input
                type="text"
                placeholder="Enter category name"
                value={category}
                onChange={(e) => setCategory(e.target.value)}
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
                  e.target.style.borderColor = "#3b82f6";
                  e.target.style.background = "white";
                  e.target.style.boxShadow =
                    "0 0 0 3px rgba(59, 130, 246, 0.1)";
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
                  fontSize: "14px",
                  fontWeight: "500",
                  color: "#374151",
                  marginBottom: "8px",
                }}
              >
                Description
              </label>
              <textarea
                placeholder="Enter category description"
                value={description}
                onChange={(e) => setDescription(e.target.value)}
                rows={4}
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
                  e.target.style.borderColor = "#3b82f6";
                  e.target.style.background = "white";
                  e.target.style.boxShadow =
                    "0 0 0 3px rgba(59, 130, 246, 0.1)";
                }}
                onBlur={(e) => {
                  e.target.style.borderColor = "#e2e8f0";
                  e.target.style.background = "#f8fafc";
                  e.target.style.boxShadow = "none";
                }}
              />
            </div>

            {error && (
              <div
                style={{
                  padding: "12px 16px",
                  background: "#fef2f2",
                  border: "1px solid #fecaca",
                  borderRadius: "10px",
                  color: "#dc2626",
                  fontSize: "14px",
                  marginBottom: "20px",
                  display: "flex",
                  alignItems: "center",
                  gap: "8px",
                }}
              >
                <FiX size={16} />
                {error}
              </div>
            )}

            <div style={{ display: "flex", gap: "12px" }}>
              {editId ? (
                <>
                  <button
                    type="submit"
                    style={{
                      flex: 1,
                      padding: "12px 24px",
                      background: "linear-gradient(135deg, #10b981, #059669)",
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
                      e.target.style.boxShadow =
                        "0 10px 15px -3px rgba(16, 185, 129, 0.3)";
                    }}
                    onMouseLeave={(e) => {
                      e.target.style.transform = "translateY(0)";
                      e.target.style.boxShadow = "none";
                    }}
                  >
                    <FiSave size={16} />
                    Save Changes
                  </button>
                  <button
                    type="button"
                    onClick={handleCancel}
                    style={{
                      flex: 1,
                      padding: "12px 24px",
                      background: "linear-gradient(135deg, #ef4444, #dc2626)",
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
                      e.target.style.boxShadow =
                        "0 10px 15px -3px rgba(239, 68, 68, 0.3)";
                    }}
                    onMouseLeave={(e) => {
                      e.target.style.transform = "translateY(0)";
                      e.target.style.boxShadow = "none";
                    }}
                  >
                    <FiX size={16} />
                    Cancel
                  </button>
                </>
              ) : (
                <button
                  type="submit"
                  style={{
                    width: "100%",
                    padding: "12px 24px",
                    background: "linear-gradient(135deg, #3b82f6, #1d4ed8)",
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
                    e.target.style.boxShadow =
                      "0 10px 15px -3px rgba(59, 130, 246, 0.3)";
                  }}
                  onMouseLeave={(e) => {
                    e.target.style.transform = "translateY(0)";
                    e.target.style.boxShadow = "none";
                  }}
                >
                  <FiPlus size={16} />
                  Add Category
                </button>
              )}
            </div>
          </form>
        </div>

        {/* Categories Table */}
        <div
          style={{
            background: "white",
            borderRadius: "20px",
            padding: "32px",
            boxShadow:
              "0 20px 25px -5px rgba(0, 0, 0, 0.1), 0 10px 10px -5px rgba(0, 0, 0, 0.04)",
            border: "1px solid rgba(226, 232, 240, 0.8)",
          }}
        >
          {/* Search Bar */}
          <div style={{ marginBottom: "24px" }}>
            <div style={{ position: "relative" }}>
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
                placeholder="Search categories..."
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
                  background: "#f8fafc",
                  boxSizing: "border-box",
                }}
                onFocus={(e) => {
                  e.target.style.borderColor = "#3b82f6";
                  e.target.style.background = "white";
                  e.target.style.boxShadow =
                    "0 0 0 3px rgba(59, 130, 246, 0.1)";
                }}
                onBlur={(e) => {
                  e.target.style.borderColor = "#e2e8f0";
                  e.target.style.background = "#f8fafc";
                  e.target.style.boxShadow = "none";
                }}
              />
            </div>
          </div>

          {/* Table */}
          <div
            style={{
              borderRadius: "12px",
              overflow: "hidden",
              border: "1px solid #e2e8f0",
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
                        width: "80px",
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
                      Category Name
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
                        colSpan={3}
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
                          Loading categories...
                        </div>
                      </td>
                    </tr>
                  ) : filteredCategories.length === 0 ? (
                    <tr>
                      <td
                        colSpan={3}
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
                          <FiFolder size={48} style={{ opacity: 0.3 }} />
                          <span>No categories found</span>
                          {search && (
                            <button
                              onClick={() => setSearch("")}
                              style={{
                                padding: "8px 16px",
                                background: "#3b82f6",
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
                    filteredCategories.map((cat, idx) => (
                      <tr
                        key={cat.id}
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
                          {cat.name}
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
                              onClick={() => handleEdit(cat)}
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
                              onClick={() => handleDelete(cat.id)}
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
          </div>

          {/* Stats */}
          {!loading && filteredCategories.length > 0 && (
            <div
              style={{
                marginTop: "20px",
                padding: "16px",
                background: "linear-gradient(135deg, #f0f9ff, #e0f2fe)",
                borderRadius: "12px",
                display: "flex",
                justifyContent: "space-between",
                alignItems: "center",
                fontSize: "14px",
                color: "#0369a1",
              }}
            >
              <span>
                Showing {filteredCategories.length} of {categories.length}{" "}
                categories
              </span>
              {search && (
                <span style={{ fontWeight: "500" }}>
                  Filtered by: "{search}"
                </span>
              )}
            </div>
          )}
        </div>
      </div>

      {/* Responsive Styles */}
      <style jsx>{`
        .categories-grid {
          display: grid;
          grid-template-columns: 400px 1fr;
          gap: 32px;
        }

        @media (max-width: 1024px) {
          .categories-grid {
            grid-template-columns: 1fr;
            gap: 24px;
          }
        }

        @media (max-width: 768px) {
          .categories-grid {
            gap: 20px;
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

        .categories-main {
          padding-left: ${SIDEBAR_WIDTH}px;
        }
        @media (max-width: 1024px) {
          .categories-main {
            padding-left: 0 !important;
            padding: 16px 8px !important;
          }
        }
      `}</style>
    </div>
  );
};

export default Categories;
