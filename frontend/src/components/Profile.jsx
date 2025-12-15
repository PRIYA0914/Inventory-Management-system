import React, { useState, useEffect } from "react";
import axios from "axios";
import { API_BASE_URL } from "../utils/api";

const SIDEBAR_WIDTH = 300;

const labelStyle = {
  display: "block",
  fontSize: "14px",
  fontWeight: "600",
  color: "#374151",
  marginBottom: "8px",
};

const inputStyle = {
  width: "100%",
  padding: "12px 16px",
  border: "2px solid #e5e7eb",
  borderRadius: "8px",
  fontSize: "16px",
  outline: "none",
};

const Profile = () => {
  const [user, setUser] = useState(null);
  const [editMode, setEditMode] = useState(false);
  const [form, setForm] = useState({
    name: "",
    email: "",
    address: "",
    placeOfSupply: "",
    gstin: "",
    role: "",
    purchaseOrderTerms: "",
    saleOrderTerms: "",
    saleInvoiceTerms: "",
    saleQuotationTerms: "",
    purchaseQuotationTerms: "",
    purchaseInvoiceTerms: "",
    outwardDocumentTerms: "",
    inwardDocumentTerms: "",
    bankName: "",
    accountNumber: "",
    ifscCode: "",
    upiId: "",
  });
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    const fetchUser = async () => {
      setLoading(true);
      try {
        const token = localStorage.getItem("token");
        const res = await axios.get(`${API_BASE_URL}/api/users/profile`, {
          headers: { Authorization: `Bearer ${token}` },
        });
        setUser(res.data);
        setForm({
          name: res.data.name || "",
          email: res.data.email || "",
          address: res.data.address || "",
          placeOfSupply: res.data.placeOfSupply || "",
          gstin: res.data.gstin || "",
          role: res.data.role || "",
          purchaseOrderTerms: res.data.purchaseOrderTerms || "",
          saleOrderTerms: res.data.saleOrderTerms || "",
          saleInvoiceTerms: res.data.saleInvoiceTerms || "",
          saleQuotationTerms: res.data.saleQuotationTerms || "",
          purchaseQuotationTerms: res.data.purchaseQuotationTerms || "",
          purchaseInvoiceTerms: res.data.purchaseInvoiceTerms || "",
          outwardDocumentTerms: res.data.outwardDocumentTerms || "",
          inwardDocumentTerms: res.data.inwardDocumentTerms || "",
          bankName: res.data.bankName || "",
          accountNumber: res.data.accountNumber || "",
          ifscCode: res.data.ifscCode || "",
          upiId: res.data.upiId || "",
        });
      } catch (err) {
        setError("Failed to fetch user details.");
      }
      setLoading(false);
    };
    fetchUser();
  }, []);

  const handleChange = (e) => {
    setForm({ ...form, [e.target.name]: e.target.value });
  };

  const handleSave = async () => {
    setError("");
    try {
      const token = localStorage.getItem("token");
      const res = await axios.put(`${API_BASE_URL}/api/users/profile`, form, {
        headers: { Authorization: `Bearer ${token}` },
      });
      setEditMode(false);
      setUser(res.data);
      setForm({
        name: res.data.name || "",
        email: res.data.email || "",
        address: res.data.address || "",
        placeOfSupply: res.data.placeOfSupply || "",
        gstin: res.data.gstin || "",
        role: res.data.role || "",
        purchaseOrderTerms: res.data.purchaseOrderTerms || "",
        saleOrderTerms: res.data.saleOrderTerms || "",
        saleInvoiceTerms: res.data.saleInvoiceTerms || "",
        saleQuotationTerms: res.data.saleQuotationTerms || "",
        purchaseQuotationTerms: res.data.purchaseQuotationTerms || "",
        purchaseInvoiceTerms: res.data.purchaseInvoiceTerms || "",
        outwardDocumentTerms: res.data.outwardDocumentTerms || "",
        inwardDocumentTerms: res.data.inwardDocumentTerms || "",
        bankName: res.data.bankName || "",
        accountNumber: res.data.accountNumber || "",
        ifscCode: res.data.ifscCode || "",
        upiId: res.data.upiId || "",
      });
    } catch (err) {
      setError("Failed to update profile.");
    }
  };

  if (loading) {
    return (
      <div
        style={{
          marginLeft: SIDEBAR_WIDTH,
          padding: "32px",
          display: "flex",
          justifyContent: "center",
          alignItems: "center",
          minHeight: "400px",
        }}
      >
        <div
          style={{
            width: "40px",
            height: "40px",
            border: "4px solid #f3f3f3",
            borderTop: "4px solid #388e3c",
            borderRadius: "50%",
            animation: "spin 1s linear infinite",
          }}
        ></div>
      </div>
    );
  }

  // Compute subscription status from user data
  const getSubscriptionStatus = (user) => {
    if (!user) return { isActive: false, isExpired: false };
    const now = new Date();
    const start = user.subscriptionStartDate
      ? new Date(user.subscriptionStartDate)
      : null;
    const end = user.subscriptionEndDate
      ? new Date(user.subscriptionEndDate)
      : null;
    const isExpired = end && now > end;
    const isActive =
      user.isActive && start && end && now >= start && now <= end;
    return { isActive, isExpired };
  };

  const subscriptionStatus = getSubscriptionStatus(user);

  const termsFields = [
    { name: "purchaseOrderTerms", label: "Purchase Order Terms & Conditions" },
    { name: "saleOrderTerms", label: "Sale Order Terms & Conditions" },
    { name: "saleInvoiceTerms", label: "Sale Invoice Terms & Conditions" },
    { name: "saleQuotationTerms", label: "Sale Quotation Terms & Conditions" },
    {
      name: "purchaseQuotationTerms",
      label: "Purchase Quotation Terms & Conditions",
    },
    {
      name: "purchaseInvoiceTerms",
      label: "Purchase Invoice Terms & Conditions",
    },
    {
      name: "outwardDocumentTerms",
      label: "Outward Document Terms & Conditions",
    },
    {
      name: "inwardDocumentTerms",
      label: "Inward Document Terms & Conditions",
    },
  ];

  return (
    <div
      style={{
        marginLeft: SIDEBAR_WIDTH,
        padding: "32px",
        backgroundColor: "#f8fafc",
        minHeight: "100vh",
      }}
    >
      <div style={{ maxWidth: "800px", margin: "0 auto" }}>
        {/* Header */}
        <div
          style={{
            background: "linear-gradient(135deg, #388e3c, #2e7d32)",
            borderRadius: "16px 16px 0 0",
            padding: "32px",
            color: "#fff",
          }}
        >
          <h2
            style={{
              fontSize: "28px",
              fontWeight: "700",
              margin: 0,
              marginBottom: "8px",
            }}
          >
            Profile Settings
          </h2>
          <p
            style={{
              fontSize: "16px",
              opacity: 0.9,
              margin: 0,
            }}
          >
            Manage your account information and preferences
          </p>
        </div>

        {/* Content Card */}
        <div
          style={{
            backgroundColor: "#fff",
            borderRadius: "0 0 16px 16px",
            boxShadow: "0 4px 12px rgba(0, 0, 0, 0.1)",
            padding: "32px",
          }}
        >
          {error && (
            <div
              style={{
                backgroundColor: "#fee2e2",
                border: "1px solid #fecaca",
                borderRadius: "8px",
                padding: "12px 16px",
                marginBottom: "24px",
                color: "#dc2626",
              }}
            >
              {error}
            </div>
          )}

          {editMode ? (
            // Edit Form
            <div>
              <div
                style={{
                  display: "grid",
                  gridTemplateColumns: "repeat(auto-fit, minmax(280px, 1fr))",
                  gap: "24px",
                  marginBottom: "32px",
                }}
              >
                <div>
                  <label style={labelStyle}>Full Name</label>
                  <input
                    type="text"
                    name="name"
                    value={form.name}
                    onChange={handleChange}
                    style={{
                      ...inputStyle,
                      transition: "border-color 0.2s ease",
                    }}
                    onFocus={(e) => (e.target.style.borderColor = "#388e3c")}
                    onBlur={(e) => (e.target.style.borderColor = "#e5e7eb")}
                  />
                </div>
                <div>
                  <label style={labelStyle}>Email Address</label>
                  <input
                    type="email"
                    value={form.email}
                    disabled
                    style={{
                      ...inputStyle,
                      backgroundColor: "#f9fafb",
                      color: "#6b7280",
                      cursor: "not-allowed",
                    }}
                  />
                </div>
                <div style={{ gridColumn: "1 / -1" }}>
                  <label style={labelStyle}>Address</label>
                  <textarea
                    name="address"
                    value={form.address}
                    onChange={handleChange}
                    rows={3}
                    style={{
                      ...inputStyle,
                      resize: "vertical",
                    }}
                    onFocus={(e) => (e.target.style.borderColor = "#388e3c")}
                    onBlur={(e) => (e.target.style.borderColor = "#e5e7eb")}
                  />
                </div>
                <div>
                  <label style={labelStyle}>Place of Supply</label>
                  <input
                    type="text"
                    name="placeOfSupply"
                    value={form.placeOfSupply}
                    onChange={handleChange}
                    style={inputStyle}
                    onFocus={(e) => (e.target.style.borderColor = "#388e3c")}
                    onBlur={(e) => (e.target.style.borderColor = "#e5e7eb")}
                  />
                </div>
                <div>
                  <label style={labelStyle}>GSTIN</label>
                  <input
                    type="text"
                    name="gstin"
                    value={form.gstin}
                    onChange={handleChange}
                    style={inputStyle}
                    onFocus={(e) => (e.target.style.borderColor = "#388e3c")}
                    onBlur={(e) => (e.target.style.borderColor = "#e5e7eb")}
                  />
                </div>
              </div>
              {/* Terms & Conditions Section */}
              <div style={{ marginTop: "32px" }}>
                <h3
                  style={{
                    fontSize: "20px",
                    fontWeight: "700",
                    marginBottom: "16px",
                  }}
                >
                  Terms & Conditions
                </h3>
                <div style={{ display: "grid", gap: "16px" }}>
                  {termsFields.map((field) => (
                    <div key={field.name}>
                      <label style={labelStyle}>{field.label}</label>
                      <textarea
                        name={field.name}
                        value={form[field.name]}
                        onChange={handleChange}
                        style={{
                          ...inputStyle,
                          minHeight: 60,
                          marginTop: 4,
                          resize: "vertical",
                        }}
                        onFocus={(e) =>
                          (e.target.style.borderColor = "#388e3c")
                        }
                        onBlur={(e) => (e.target.style.borderColor = "#e5e7eb")}
                      />
                    </div>
                  ))}
                </div>
              </div>
              {/* Bank Details Section */}
              <div style={{ marginTop: "32px" }}>
                <h3
                  style={{
                    fontSize: "18px",
                    fontWeight: "700",
                    marginBottom: "12px",
                  }}
                >
                  Bank Details
                </h3>
                <div
                  style={{
                    display: "grid",
                    gap: "16px",
                    gridTemplateColumns: "repeat(auto-fit, minmax(220px, 1fr))",
                  }}
                >
                  <div>
                    <label style={labelStyle}>Bank Name</label>
                    <input
                      type="text"
                      name="bankName"
                      value={form.bankName}
                      onChange={handleChange}
                      style={inputStyle}
                      onFocus={(e) => (e.target.style.borderColor = "#388e3c")}
                      onBlur={(e) => (e.target.style.borderColor = "#e5e7eb")}
                    />
                  </div>
                  <div>
                    <label style={labelStyle}>Account Number</label>
                    <input
                      type="text"
                      name="accountNumber"
                      value={form.accountNumber}
                      onChange={handleChange}
                      style={inputStyle}
                      onFocus={(e) => (e.target.style.borderColor = "#388e3c")}
                      onBlur={(e) => (e.target.style.borderColor = "#e5e7eb")}
                    />
                  </div>
                  <div>
                    <label style={labelStyle}>IFSC Code</label>
                    <input
                      type="text"
                      name="ifscCode"
                      value={form.ifscCode}
                      onChange={handleChange}
                      style={inputStyle}
                      onFocus={(e) => (e.target.style.borderColor = "#388e3c")}
                      onBlur={(e) => (e.target.style.borderColor = "#e5e7eb")}
                    />
                  </div>
                  <div>
                    <label style={labelStyle}>UPI ID</label>
                    <input
                      type="text"
                      name="upiId"
                      value={form.upiId}
                      onChange={handleChange}
                      style={inputStyle}
                      onFocus={(e) => (e.target.style.borderColor = "#388e3c")}
                      onBlur={(e) => (e.target.style.borderColor = "#e5e7eb")}
                    />
                  </div>
                </div>
              </div>
              <div
                style={{
                  display: "flex",
                  gap: "12px",
                  justifyContent: "flex-end",
                }}
              >
                <button
                  onClick={() => setEditMode(false)}
                  style={{
                    padding: "12px 24px",
                    border: "2px solid #e5e7eb",
                    borderRadius: "8px",
                    backgroundColor: "#fff",
                    color: "#374151",
                    fontSize: "16px",
                    fontWeight: "600",
                    cursor: "pointer",
                    transition: "all 0.2s ease",
                  }}
                  onMouseOver={(e) =>
                    (e.target.style.backgroundColor = "#f9fafb")
                  }
                  onMouseOut={(e) => (e.target.style.backgroundColor = "#fff")}
                >
                  Cancel
                </button>
                <button
                  onClick={handleSave}
                  style={{
                    padding: "12px 24px",
                    border: "none",
                    borderRadius: "8px",
                    background: "linear-gradient(135deg, #388e3c, #2e7d32)",
                    color: "#fff",
                    fontSize: "16px",
                    fontWeight: "600",
                    cursor: "pointer",
                    transition: "transform 0.2s ease",
                  }}
                  onMouseOver={(e) =>
                    (e.target.style.transform = "translateY(-1px)")
                  }
                  onMouseOut={(e) =>
                    (e.target.style.transform = "translateY(0)")
                  }
                >
                  Save Changes
                </button>
              </div>
            </div>
          ) : (
            // View Mode
            <div>
              <div
                style={{
                  display: "grid",
                  gridTemplateColumns: "repeat(auto-fit, minmax(300px, 1fr))",
                  gap: "24px",
                  marginBottom: "32px",
                }}
              >
                <div
                  style={{
                    backgroundColor: "#f8fafc",
                    padding: "20px",
                    borderRadius: "12px",
                    border: "1px solid #e2e8f0",
                  }}
                >
                  <div
                    style={{
                      fontSize: "14px",
                      color: "#6b7280",
                      fontWeight: "600",
                      marginBottom: "8px",
                    }}
                  >
                    Full Name
                  </div>
                  <div
                    style={{
                      fontSize: "18px",
                      color: "#111827",
                      fontWeight: "600",
                    }}
                  >
                    {user?.name || "-"}
                  </div>
                </div>
                <div
                  style={{
                    backgroundColor: "#f8fafc",
                    padding: "20px",
                    borderRadius: "12px",
                    border: "1px solid #e2e8f0",
                  }}
                >
                  <div
                    style={{
                      fontSize: "14px",
                      color: "#6b7280",
                      fontWeight: "600",
                      marginBottom: "8px",
                    }}
                  >
                    Email Address
                  </div>
                  <div
                    style={{
                      fontSize: "18px",
                      color: "#111827",
                      fontWeight: "600",
                    }}
                  >
                    {user?.email || "-"}
                  </div>
                </div>
                <div
                  style={{
                    backgroundColor: "#f8fafc",
                    padding: "20px",
                    borderRadius: "12px",
                    border: "1px solid #e2e8f0",
                    gridColumn: "1 / -1",
                  }}
                >
                  <div
                    style={{
                      fontSize: "14px",
                      color: "#6b7280",
                      fontWeight: "600",
                      marginBottom: "8px",
                    }}
                  >
                    Address
                  </div>
                  <div
                    style={{
                      fontSize: "18px",
                      color: "#111827",
                      fontWeight: "600",
                    }}
                  >
                    {user?.address || "-"}
                  </div>
                </div>
                <div
                  style={{
                    backgroundColor: "#f8fafc",
                    padding: "20px",
                    borderRadius: "12px",
                    border: "1px solid #e2e8f0",
                  }}
                >
                  <div
                    style={{
                      fontSize: "14px",
                      color: "#6b7280",
                      fontWeight: "600",
                      marginBottom: "8px",
                    }}
                  >
                    Place of Supply
                  </div>
                  <div
                    style={{
                      fontSize: "18px",
                      color: "#111827",
                      fontWeight: "600",
                    }}
                  >
                    {user?.placeOfSupply || "-"}
                  </div>
                </div>
                <div
                  style={{
                    backgroundColor: "#f8fafc",
                    padding: "20px",
                    borderRadius: "12px",
                    border: "1px solid #e2e8f0",
                  }}
                >
                  <div
                    style={{
                      fontSize: "14px",
                      color: "#6b7280",
                      fontWeight: "600",
                      marginBottom: "8px",
                    }}
                  >
                    GSTIN
                  </div>
                  <div
                    style={{
                      fontSize: "18px",
                      color: "#111827",
                      fontWeight: "600",
                    }}
                  >
                    {user?.gstin || "-"}
                  </div>
                </div>
                <div
                  style={{
                    backgroundColor: "#f8fafc",
                    padding: "20px",
                    borderRadius: "12px",
                    border: "1px solid #e2e8f0",
                  }}
                >
                  <div
                    style={{
                      fontSize: "14px",
                      color: "#6b7280",
                      fontWeight: "600",
                      marginBottom: "8px",
                    }}
                  >
                    Role
                  </div>
                  <div
                    style={{
                      fontSize: "18px",
                      color: "#111827",
                      fontWeight: "600",
                      textTransform: "capitalize",
                    }}
                  >
                    {user?.role || "-"}
                  </div>
                </div>
              </div>
              {/* Terms & Conditions Section (View Mode) */}
              <div style={{ marginTop: "32px" }}>
                <h3
                  style={{
                    fontSize: "20px",
                    fontWeight: "700",
                    marginBottom: "16px",
                  }}
                >
                  Terms & Conditions
                </h3>
                <div style={{ display: "grid", gap: "16px" }}>
                  {termsFields.map((field) => (
                    <div key={field.name}>
                      <label style={labelStyle}>{field.label}</label>
                      <div
                        style={{
                          ...inputStyle,
                          minHeight: 60,
                          backgroundColor: "#f8fafc",
                          color: "#374151",
                          border: "2px solid #e5e7eb",
                          paddingTop: "12px",
                          paddingBottom: "12px",
                          whiteSpace: "pre-wrap",
                        }}
                      >
                        {user?.[field.name] || "-"}
                      </div>
                    </div>
                  ))}
                </div>
              </div>
              {/* Bank Details Section (View Mode) */}
              <div
                style={{
                  backgroundColor: "#f8fafc",
                  padding: "20px",
                  borderRadius: "12px",
                  border: "1px solid #e2e8f0",
                  gridColumn: "1 / -1",
                  marginTop: "32px",
                }}
              >
                <h3
                  style={{
                    fontSize: "18px",
                    fontWeight: "700",
                    marginBottom: "12px",
                  }}
                >
                  Bank Details
                </h3>
                <div
                  style={{
                    display: "grid",
                    gap: "16px",
                    gridTemplateColumns: "repeat(auto-fit, minmax(220px, 1fr))",
                  }}
                >
                  <div>
                    <div
                      style={{
                        fontSize: "14px",
                        color: "#6b7280",
                        fontWeight: "600",
                        marginBottom: "8px",
                      }}
                    >
                      Bank Name
                    </div>
                    <div
                      style={{
                        fontSize: "16px",
                        color: "#111827",
                        fontWeight: "500",
                      }}
                    >
                      {user?.bankName || "-"}
                    </div>
                  </div>
                  <div>
                    <div
                      style={{
                        fontSize: "14px",
                        color: "#6b7280",
                        fontWeight: "600",
                        marginBottom: "8px",
                      }}
                    >
                      Account Number
                    </div>
                    <div
                      style={{
                        fontSize: "16px",
                        color: "#111827",
                        fontWeight: "500",
                      }}
                    >
                      {user?.accountNumber || "-"}
                    </div>
                  </div>
                  <div>
                    <div
                      style={{
                        fontSize: "14px",
                        color: "#6b7280",
                        fontWeight: "600",
                        marginBottom: "8px",
                      }}
                    >
                      IFSC Code
                    </div>
                    <div
                      style={{
                        fontSize: "16px",
                        color: "#111827",
                        fontWeight: "500",
                      }}
                    >
                      {user?.ifscCode || "-"}
                    </div>
                  </div>
                  <div>
                    <div
                      style={{
                        fontSize: "14px",
                        color: "#6b7280",
                        fontWeight: "600",
                        marginBottom: "8px",
                      }}
                    >
                      UPI ID
                    </div>
                    <div
                      style={{
                        fontSize: "16px",
                        color: "#111827",
                        fontWeight: "500",
                      }}
                    >
                      {user?.upiId || "-"}
                    </div>
                  </div>
                </div>
              </div>
              {/* Subscription Details Section (View Mode) */}
              {user?.subscriptionPlan?.planId && (
                <div
                  style={{
                    backgroundColor: "#f8fafc",
                    padding: "20px",
                    borderRadius: "12px",
                    border: "1px solid #e2e8f0",
                    gridColumn: "1 / -1",
                    marginTop: "32px",
                    marginBottom: "32px",
                  }}
                >
                  <h3
                    style={{
                      fontSize: "18px",
                      fontWeight: "700",
                      marginBottom: "12px",
                    }}
                  >
                    Subscription Details
                  </h3>
                  <div
                    style={{
                      display: "grid",
                      gap: "16px",
                      gridTemplateColumns:
                        "repeat(auto-fit, minmax(220px, 1fr))",
                    }}
                  >
                    <div>
                      <div
                        style={{
                          fontSize: "14px",
                          color: "#6b7280",
                          fontWeight: "600",
                          marginBottom: "8px",
                        }}
                      >
                        Plan Name
                      </div>
                      <div
                        style={{
                          fontSize: "16px",
                          color: "#111827",
                          fontWeight: "500",
                        }}
                      >
                        {user.subscriptionPlan.planName || "-"}
                      </div>
                    </div>
                    <div>
                      <div
                        style={{
                          fontSize: "14px",
                          color: "#6b7280",
                          fontWeight: "600",
                          marginBottom: "8px",
                        }}
                      >
                        Amount
                      </div>
                      <div
                        style={{
                          fontSize: "16px",
                          color: "#111827",
                          fontWeight: "500",
                        }}
                      >
                        ₹{user.subscriptionPlan.price?.toLocaleString() || "-"}
                      </div>
                    </div>
                    <div>
                      <div
                        style={{
                          fontSize: "14px",
                          color: "#6b7280",
                          fontWeight: "600",
                          marginBottom: "8px",
                        }}
                      >
                        Start Date
                      </div>
                      <div
                        style={{
                          fontSize: "16px",
                          color: "#111827",
                          fontWeight: "500",
                        }}
                      >
                        {user.subscriptionStartDate
                          ? new Date(
                              user.subscriptionStartDate
                            ).toLocaleString()
                          : "-"}
                      </div>
                    </div>
                    <div>
                      <div
                        style={{
                          fontSize: "14px",
                          color: "#6b7280",
                          fontWeight: "600",
                          marginBottom: "8px",
                        }}
                      >
                        End Date
                      </div>
                      <div
                        style={{
                          fontSize: "16px",
                          color: "#111827",
                          fontWeight: "500",
                        }}
                      >
                        {user.subscriptionEndDate
                          ? new Date(user.subscriptionEndDate).toLocaleString()
                          : "-"}
                      </div>
                    </div>
                    <div>
                      <div
                        style={{
                          fontSize: "14px",
                          color: "#6b7280",
                          fontWeight: "600",
                          marginBottom: "8px",
                        }}
                      >
                        Status
                      </div>
                      <div
                        style={{
                          fontSize: "16px",
                          fontWeight: "600",
                          color: subscriptionStatus.isActive
                            ? "#388e3c"
                            : "#dc2626",
                        }}
                      >
                        {subscriptionStatus.isActive
                          ? "Active"
                          : subscriptionStatus.isExpired
                          ? "Expired"
                          : "Inactive"}
                      </div>
                    </div>
                  </div>
                </div>
              )}

              {/* Payment History Section */}
              {user?.paymentHistory && user.paymentHistory.length > 0 && (
                <div
                  style={{
                    backgroundColor: "#f8fafc",
                    padding: "20px",
                    borderRadius: "12px",
                    border: "1px solid #e2e8f0",
                    gridColumn: "1 / -1",
                    marginBottom: "32px",
                  }}
                >
                  <h3
                    style={{
                      fontSize: "18px",
                      fontWeight: "700",
                      marginBottom: "12px",
                    }}
                  >
                    Subscription Payment History
                  </h3>
                  <table
                    style={{
                      width: "100%",
                      borderCollapse: "collapse",
                      fontSize: "15px",
                    }}
                  >
                    <thead>
                      <tr style={{ background: "#e5e7eb" }}>
                        <th
                          style={{
                            padding: "8px",
                            borderRadius: "6px 0 0 6px",
                          }}
                        >
                          Plan
                        </th>
                        <th style={{ padding: "8px" }}>Amount</th>
                        <th style={{ padding: "8px" }}>Start Date</th>
                        <th style={{ padding: "8px" }}>End Date</th>
                        <th style={{ padding: "8px" }}>Payment Date</th>
                        <th
                          style={{
                            padding: "8px",
                            borderRadius: "0 6px 6px 0",
                          }}
                        >
                          Status
                        </th>
                      </tr>
                    </thead>
                    <tbody>
                      {user.paymentHistory.map((payment, idx) => (
                        <tr
                          key={idx}
                          style={{
                            background: idx % 2 === 0 ? "#fff" : "#f3f4f6",
                          }}
                        >
                          <td style={{ padding: "8px" }}>
                            {payment.planDuration} Month
                          </td>
                          <td style={{ padding: "8px" }}>
                            ₹{payment.amount?.toLocaleString()}
                          </td>
                          <td style={{ padding: "8px" }}>
                            {payment.paymentDate
                              ? new Date(payment.paymentDate).toLocaleString()
                              : "-"}
                          </td>
                          <td style={{ padding: "8px" }}>
                            {payment.paymentDate
                              ? new Date(
                                  new Date(payment.paymentDate).setMonth(
                                    new Date(payment.paymentDate).getMonth() +
                                      payment.planDuration
                                  )
                                ).toLocaleString()
                              : "-"}
                          </td>
                          <td style={{ padding: "8px" }}>
                            {payment.paymentDate
                              ? new Date(payment.paymentDate).toLocaleString()
                              : "-"}
                          </td>
                          <td
                            style={{
                              padding: "8px",
                              color:
                                payment.status === "completed"
                                  ? "#388e3c"
                                  : "#dc2626",
                              fontWeight: "600",
                            }}
                          >
                            {payment.status === "completed"
                              ? "Completed"
                              : payment.status}
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              )}
              <div style={{ display: "flex", justifyContent: "flex-end" }}>
                <button
                  onClick={() => setEditMode(true)}
                  style={{
                    padding: "12px 24px",
                    border: "none",
                    borderRadius: "8px",
                    background: "linear-gradient(135deg, #388e3c, #2e7d32)",
                    color: "#fff",
                    fontSize: "16px",
                    fontWeight: "600",
                    cursor: "pointer",
                    transition: "transform 0.2s ease",
                  }}
                  onMouseOver={(e) =>
                    (e.target.style.transform = "translateY(-1px)")
                  }
                  onMouseOut={(e) =>
                    (e.target.style.transform = "translateY(0)")
                  }
                >
                  Edit Profile
                </button>
              </div>
            </div>
          )}
        </div>
      </div>

      <style>
        {`
          @keyframes spin {
            0% { transform: rotate(0deg); }
            100% { transform: rotate(360deg); }
          }
        `}
      </style>
    </div>
  );
};

export default Profile;
