import React, { useState, useEffect } from "react";
import {
  FiSave,
  FiEye,
  FiEyeOff,
  FiSettings,
  FiKey,
  FiMail,
  FiDollarSign,
  FiRefreshCw,
  FiEdit3,
  FiCheck,
  FiX,
} from "react-icons/fi";
import { API_BASE_URL } from "../utils/api";

const SuperAdminSettings = () => {
  const [settings, setSettings] = useState({
    email: "",
    razorpayKeyId: "",
    razorpayKeySecret: "",
    subscriptionPlans: [],
  });
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [editing, setEditing] = useState(false);
  const [showSecrets, setShowSecrets] = useState({
    password: false,
    razorpayKeySecret: false,
  });
  const [formData, setFormData] = useState({
    email: "",
    password: "",
    razorpayKeyId: "",
    razorpayKeySecret: "",
    subscriptionPlans: [],
  });

  useEffect(() => {
    fetchSettings();
  }, []);

  const fetchSettings = async () => {
    try {
      const token = localStorage.getItem("token");
      const response = await fetch(`${API_BASE_URL}/api/superadmin/settings`, {
        headers: {
          Authorization: `Bearer ${token}`,
        },
      });
      const data = await response.json();

      if (data.success) {
        setSettings(data.settings);
        setFormData({
          email: data.settings.email,
          password: "",
          razorpayKeyId: data.settings.razorpayKeyId,
          razorpayKeySecret: data.settings.razorpayKeySecret,
          subscriptionPlans: data.settings.subscriptionPlans,
        });
      }
    } catch (error) {
      console.error("Error fetching settings:", error);
    } finally {
      setLoading(false);
    }
  };

  const handleSave = async () => {
    setSaving(true);
    try {
      const token = localStorage.getItem("token");
      const response = await fetch(`${API_BASE_URL}/api/superadmin/settings`, {
        method: "PUT",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify(formData),
      });

      if (response.ok) {
        await fetchSettings();
        setEditing(false);
        alert("Settings updated successfully!");
      } else {
        alert("Failed to update settings");
      }
    } catch (error) {
      console.error("Error updating settings:", error);
      alert("Error updating settings");
    } finally {
      setSaving(false);
    }
  };

  const handleInputChange = (field, value) => {
    setFormData((prev) => ({
      ...prev,
      [field]: value,
    }));
  };

  const handlePlanChange = (index, field, value) => {
    const updatedPlans = [...formData.subscriptionPlans];
    updatedPlans[index] = {
      ...updatedPlans[index],
      [field]: value,
    };
    setFormData((prev) => ({
      ...prev,
      subscriptionPlans: updatedPlans,
    }));
  };

  const addPlan = () => {
    setFormData((prev) => ({
      ...prev,
      subscriptionPlans: [
        ...prev.subscriptionPlans,
        {
          name: "",
          price: 0,
          duration: 30,
          features: [],
        },
      ],
    }));
  };

  const removePlan = (index) => {
    setFormData((prev) => ({
      ...prev,
      subscriptionPlans: prev.subscriptionPlans.filter((_, i) => i !== index),
    }));
  };

  const handleFeatureChange = (planIndex, featureIndex, value) => {
    const updatedPlans = [...formData.subscriptionPlans];
    updatedPlans[planIndex].features[featureIndex] = value;
    setFormData((prev) => ({
      ...prev,
      subscriptionPlans: updatedPlans,
    }));
  };

  const addFeature = (planIndex) => {
    const updatedPlans = [...formData.subscriptionPlans];
    updatedPlans[planIndex].features.push("");
    setFormData((prev) => ({
      ...prev,
      subscriptionPlans: updatedPlans,
    }));
  };

  const removeFeature = (planIndex, featureIndex) => {
    const updatedPlans = [...formData.subscriptionPlans];
    updatedPlans[planIndex].features.splice(featureIndex, 1);
    setFormData((prev) => ({
      ...prev,
      subscriptionPlans: updatedPlans,
    }));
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
    <div style={{ maxWidth: "1000px", margin: "0 auto" }}>
      {/* Page Header */}
      <div
        style={{
          display: "flex",
          justifyContent: "space-between",
          alignItems: "center",
          marginBottom: "32px",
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
            System Settings
          </h1>
          <p style={{ color: "#6b7280", fontSize: "16px" }}>
            Manage admin credentials, payment gateway, and subscription plans
          </p>
        </div>

        <div style={{ display: "flex", gap: "12px" }}>
          {!editing ? (
            <button
              onClick={() => setEditing(true)}
              style={{
                display: "flex",
                alignItems: "center",
                gap: "8px",
                padding: "12px 24px",
                backgroundColor: "#3b82f6",
                color: "white",
                border: "none",
                borderRadius: "8px",
                fontSize: "14px",
                fontWeight: "500",
                cursor: "pointer",
              }}
            >
              <FiEdit3 size={16} />
              Edit Settings
            </button>
          ) : (
            <>
              <button
                onClick={() => {
                  setEditing(false);
                  setFormData({
                    email: settings.email,
                    password: "",
                    razorpayKeyId: settings.razorpayKeyId,
                    razorpayKeySecret: settings.razorpayKeySecret,
                    subscriptionPlans: settings.subscriptionPlans,
                  });
                }}
                style={{
                  display: "flex",
                  alignItems: "center",
                  gap: "8px",
                  padding: "12px 24px",
                  backgroundColor: "#6b7280",
                  color: "white",
                  border: "none",
                  borderRadius: "8px",
                  fontSize: "14px",
                  fontWeight: "500",
                  cursor: "pointer",
                }}
              >
                <FiX size={16} />
                Cancel
              </button>
              <button
                onClick={handleSave}
                disabled={saving}
                style={{
                  display: "flex",
                  alignItems: "center",
                  gap: "8px",
                  padding: "12px 24px",
                  backgroundColor: "#059669",
                  color: "white",
                  border: "none",
                  borderRadius: "8px",
                  fontSize: "14px",
                  fontWeight: "500",
                  cursor: saving ? "not-allowed" : "pointer",
                  opacity: saving ? 0.6 : 1,
                }}
              >
                {saving ? (
                  <FiRefreshCw className="animate-spin" size={16} />
                ) : (
                  <FiCheck size={16} />
                )}
                {saving ? "Saving..." : "Save Changes"}
              </button>
            </>
          )}
        </div>
      </div>

      {/* Admin Credentials Section */}
      <div
        style={{
          backgroundColor: "white",
          borderRadius: "12px",
          boxShadow: "0 1px 3px rgba(0, 0, 0, 0.1)",
          border: "1px solid #e5e7eb",
          marginBottom: "24px",
        }}
      >
        <div
          style={{
            padding: "24px",
            borderBottom: "1px solid #e5e7eb",
            display: "flex",
            alignItems: "center",
            gap: "12px",
          }}
        >
          <div
            style={{
              width: "40px",
              height: "40px",
              backgroundColor: "#dbeafe",
              borderRadius: "10px",
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
            }}
          >
            <FiMail size={20} style={{ color: "#3b82f6" }} />
          </div>
          <h2
            style={{
              fontSize: "18px",
              fontWeight: "600",
              color: "#1f2937",
              margin: 0,
            }}
          >
            Admin Credentials
          </h2>
        </div>

        <div style={{ padding: "24px" }}>
          <div
            style={{
              display: "grid",
              gridTemplateColumns: "1fr 1fr",
              gap: "24px",
              minWidth: 0,
            }}
            className="settings-fields-grid"
          >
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
                Email Address
              </label>
              {editing ? (
                <input
                  type="email"
                  value={formData.email}
                  onChange={(e) => handleInputChange("email", e.target.value)}
                  style={{
                    width: "100%",
                    padding: "12px",
                    border: "1px solid #d1d5db",
                    borderRadius: "8px",
                    fontSize: "14px",
                  }}
                />
              ) : (
                <div
                  style={{
                    padding: "12px",
                    backgroundColor: "#f9fafb",
                    borderRadius: "8px",
                    fontSize: "14px",
                    color: "#374151",
                  }}
                >
                  {settings.email || "Not set"}
                </div>
              )}
            </div>

            <div style={{ minWidth: 0 }}>
              <label
                style={{
                  display: "block",
                  fontSize: "14px",
                  fontWeight: "500",
                  color: "#374151",
                  marginBottom: "8px",
                }}
              >
                Password
              </label>
              {editing ? (
                <div style={{ position: "relative", minWidth: 0 }}>
                  <input
                    type={showSecrets.password ? "text" : "password"}
                    value={formData.password}
                    onChange={(e) =>
                      handleInputChange("password", e.target.value)
                    }
                    placeholder="Enter new password (leave blank to keep current)"
                    style={{
                      width: "100%",
                      minWidth: 0,
                      padding: "12px",
                      paddingRight: "40px",
                      border: "1px solid #d1d5db",
                      borderRadius: "8px",
                      fontSize: "14px",
                      boxSizing: "border-box",
                    }}
                  />
                  <button
                    type="button"
                    onClick={() =>
                      setShowSecrets((prev) => ({
                        ...prev,
                        password: !prev.password,
                      }))
                    }
                    style={{
                      position: "absolute",
                      right: "12px",
                      top: "50%",
                      transform: "translateY(-50%)",
                      backgroundColor: "transparent",
                      border: "none",
                      cursor: "pointer",
                      color: "#6b7280",
                    }}
                  >
                    {showSecrets.password ? (
                      <FiEyeOff size={16} />
                    ) : (
                      <FiEye size={16} />
                    )}
                  </button>
                </div>
              ) : (
                <div
                  style={{
                    padding: "12px",
                    backgroundColor: "#f9fafb",
                    borderRadius: "8px",
                    fontSize: "14px",
                    color: "#374151",
                  }}
                >
                  ••••••••••••
                </div>
              )}
            </div>
          </div>
        </div>
      </div>

      {/* Razorpay Settings Section */}
      <div
        style={{
          backgroundColor: "white",
          borderRadius: "12px",
          boxShadow: "0 1px 3px rgba(0, 0, 0, 0.1)",
          border: "1px solid #e5e7eb",
          marginBottom: "24px",
        }}
      >
        <div
          style={{
            padding: "24px",
            borderBottom: "1px solid #e5e7eb",
            display: "flex",
            alignItems: "center",
            gap: "12px",
          }}
        >
          <div
            style={{
              width: "40px",
              height: "40px",
              backgroundColor: "#fbbf24",
              borderRadius: "10px",
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
            }}
          >
            <FiKey size={20} style={{ color: "white" }} />
          </div>
          <h2
            style={{
              fontSize: "18px",
              fontWeight: "600",
              color: "#1f2937",
              margin: 0,
            }}
          >
            Razorpay Configuration
          </h2>
        </div>

        <div style={{ padding: "24px" }}>
          <div
            style={{
              display: "grid",
              gridTemplateColumns: "1fr 1fr",
              gap: "24px",
              minWidth: 0,
            }}
            className="settings-fields-grid"
          >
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
                Razorpay Key ID
              </label>
              {editing ? (
                <input
                  type="text"
                  value={formData.razorpayKeyId}
                  onChange={(e) =>
                    handleInputChange("razorpayKeyId", e.target.value)
                  }
                  style={{
                    width: "100%",
                    minWidth: 0,
                    padding: "12px",
                    border: "1px solid #d1d5db",
                    borderRadius: "8px",
                    fontSize: "14px",
                    boxSizing: "border-box",
                  }}
                />
              ) : (
                <div
                  style={{
                    padding: "12px",
                    backgroundColor: "#f9fafb",
                    borderRadius: "8px",
                    fontSize: "14px",
                    color: "#374151",
                    fontFamily: "monospace",
                  }}
                >
                  {settings.razorpayKeyId || "Not set"}
                </div>
              )}
            </div>

            <div style={{ minWidth: 0 }}>
              <label
                style={{
                  display: "block",
                  fontSize: "14px",
                  fontWeight: "500",
                  color: "#374151",
                  marginBottom: "8px",
                }}
              >
                Razorpay Key Secret
              </label>
              {editing ? (
                <div style={{ position: "relative", minWidth: 0 }}>
                  <input
                    type={showSecrets.razorpayKeySecret ? "text" : "password"}
                    value={formData.razorpayKeySecret}
                    onChange={(e) =>
                      handleInputChange("razorpayKeySecret", e.target.value)
                    }
                    style={{
                      width: "100%",
                      minWidth: 0,
                      padding: "12px",
                      paddingRight: "40px",
                      border: "1px solid #d1d5db",
                      borderRadius: "8px",
                      fontSize: "14px",
                      boxSizing: "border-box",
                    }}
                  />
                  <button
                    type="button"
                    onClick={() =>
                      setShowSecrets((prev) => ({
                        ...prev,
                        razorpayKeySecret: !prev.razorpayKeySecret,
                      }))
                    }
                    style={{
                      position: "absolute",
                      right: "12px",
                      top: "50%",
                      transform: "translateY(-50%)",
                      backgroundColor: "transparent",
                      border: "none",
                      cursor: "pointer",
                      color: "#6b7280",
                    }}
                  >
                    {showSecrets.razorpayKeySecret ? (
                      <FiEyeOff size={16} />
                    ) : (
                      <FiEye size={16} />
                    )}
                  </button>
                </div>
              ) : (
                <div
                  style={{
                    padding: "12px",
                    backgroundColor: "#f9fafb",
                    borderRadius: "8px",
                    fontSize: "14px",
                    color: "#374151",
                    fontFamily: "monospace",
                  }}
                >
                  {settings.razorpayKeySecret
                    ? "••••••••••••••••••••••••••••••••"
                    : "Not set"}
                </div>
              )}
            </div>
          </div>
        </div>
      </div>

      {/* Subscription Plans Section */}
      <div
        style={{
          backgroundColor: "white",
          borderRadius: "12px",
          boxShadow: "0 1px 3px rgba(0, 0, 0, 0.1)",
          border: "1px solid #e5e7eb",
        }}
      >
        <div
          style={{
            padding: "24px",
            borderBottom: "1px solid #e5e7eb",
            display: "flex",
            alignItems: "center",
            justifyContent: "space-between",
          }}
        >
          <div style={{ display: "flex", alignItems: "center", gap: "12px" }}>
            <div
              style={{
                width: "40px",
                height: "40px",
                backgroundColor: "#dcfce7",
                borderRadius: "10px",
                display: "flex",
                alignItems: "center",
                justifyContent: "center",
              }}
            >
              <FiDollarSign size={20} style={{ color: "#059669" }} />
            </div>
            <h2
              style={{
                fontSize: "18px",
                fontWeight: "600",
                color: "#1f2937",
                margin: 0,
              }}
            >
              Subscription Plans
            </h2>
          </div>

          {editing && (
            <button
              onClick={addPlan}
              style={{
                padding: "8px 16px",
                backgroundColor: "#059669",
                color: "white",
                border: "none",
                borderRadius: "6px",
                fontSize: "14px",
                cursor: "pointer",
              }}
            >
              Add Plan
            </button>
          )}
        </div>

        <div style={{ padding: "24px" }}>
          {formData.subscriptionPlans.length === 0 ? (
            <div
              style={{ textAlign: "center", color: "#6b7280", padding: "40px" }}
            >
              No subscription plans configured
            </div>
          ) : (
            <div style={{ display: "grid", gap: "24px" }}>
              {formData.subscriptionPlans.map((plan, planIndex) => (
                <div
                  key={planIndex}
                  style={{
                    border: "1px solid #e5e7eb",
                    borderRadius: "8px",
                    padding: "20px",
                    minWidth: 0,
                    background: "#f9fafb",
                  }}
                >
                  <div
                    style={{
                      display: "flex",
                      justifyContent: "space-between",
                      alignItems: "center",
                      marginBottom: "16px",
                      flexWrap: "wrap",
                    }}
                  >
                    <h3
                      style={{
                        fontSize: "16px",
                        fontWeight: "600",
                        color: "#1f2937",
                        margin: 0,
                      }}
                    >
                      {plan.name || `Plan ${planIndex + 1}`}
                    </h3>
                    {editing && (
                      <button
                        onClick={() => removePlan(planIndex)}
                        style={{
                          padding: "4px 8px",
                          backgroundColor: "#dc2626",
                          color: "white",
                          border: "none",
                          borderRadius: "4px",
                          fontSize: "12px",
                          cursor: "pointer",
                        }}
                      >
                        Remove
                      </button>
                    )}
                  </div>

                  <div
                    style={{
                      display: "grid",
                      gridTemplateColumns: "1fr 1fr 1fr",
                      gap: "16px",
                      marginBottom: "16px",
                    }}
                    className="plan-fields-grid"
                  >
                    <div style={{ minWidth: 0 }}>
                      <label
                        style={{
                          display: "block",
                          fontSize: "12px",
                          fontWeight: "500",
                          color: "#374151",
                          marginBottom: "4px",
                        }}
                      >
                        Plan Name
                      </label>
                      {editing ? (
                        <input
                          type="text"
                          value={plan.name}
                          onChange={(e) =>
                            handlePlanChange(planIndex, "name", e.target.value)
                          }
                          style={{
                            width: "100%",
                            minWidth: 0,
                            padding: "8px",
                            border: "1px solid #d1d5db",
                            borderRadius: "6px",
                            fontSize: "14px",
                          }}
                        />
                      ) : (
                        <div style={{ fontSize: "14px", color: "#374151" }}>
                          {plan.name}
                        </div>
                      )}
                    </div>

                    <div style={{ minWidth: 0 }}>
                      <label
                        style={{
                          display: "block",
                          fontSize: "12px",
                          fontWeight: "500",
                          color: "#374151",
                          marginBottom: "4px",
                        }}
                      >
                        Price (₹)
                      </label>
                      {editing ? (
                        <input
                          type="number"
                          value={plan.price}
                          onChange={(e) =>
                            handlePlanChange(
                              planIndex,
                              "price",
                              parseInt(e.target.value) || 0
                            )
                          }
                          style={{
                            width: "100%",
                            minWidth: 0,
                            padding: "8px",
                            border: "1px solid #d1d5db",
                            borderRadius: "6px",
                            fontSize: "14px",
                          }}
                        />
                      ) : (
                        <div style={{ fontSize: "14px", color: "#374151" }}>
                          ₹{plan.price}
                        </div>
                      )}
                    </div>

                    <div style={{ minWidth: 0 }}>
                      <label
                        style={{
                          display: "block",
                          fontSize: "12px",
                          fontWeight: "500",
                          color: "#374151",
                          marginBottom: "4px",
                        }}
                      >
                        Duration (days)
                      </label>
                      {editing ? (
                        <input
                          type="number"
                          value={plan.duration}
                          onChange={(e) =>
                            handlePlanChange(
                              planIndex,
                              "duration",
                              parseInt(e.target.value) || 30
                            )
                          }
                          style={{
                            width: "100%",
                            minWidth: 0,
                            padding: "8px",
                            border: "1px solid #d1d5db",
                            borderRadius: "6px",
                            fontSize: "14px",
                          }}
                        />
                      ) : (
                        <div style={{ fontSize: "14px", color: "#374151" }}>
                          {plan.duration} days
                        </div>
                      )}
                    </div>
                  </div>

                  <div>
                    <div
                      style={{
                        display: "flex",
                        justifyContent: "space-between",
                        alignItems: "center",
                        marginBottom: "8px",
                      }}
                    >
                      <label
                        style={{
                          fontSize: "12px",
                          fontWeight: "500",
                          color: "#374151",
                        }}
                      >
                        Features
                      </label>
                      {editing && (
                        <button
                          onClick={() => addFeature(planIndex)}
                          style={{
                            padding: "4px 8px",
                            backgroundColor: "#3b82f6",
                            color: "white",
                            border: "none",
                            borderRadius: "4px",
                            fontSize: "12px",
                            cursor: "pointer",
                          }}
                        >
                          Add Feature
                        </button>
                      )}
                    </div>

                    {plan.features.length === 0 ? (
                      <div
                        style={{
                          color: "#6b7280",
                          fontSize: "14px",
                          fontStyle: "italic",
                        }}
                      >
                        No features added
                      </div>
                    ) : (
                      <div style={{ display: "grid", gap: "8px" }}>
                        {plan.features.map((feature, featureIndex) => (
                          <div
                            key={featureIndex}
                            style={{
                              display: "flex",
                              alignItems: "center",
                              gap: "8px",
                            }}
                          >
                            {editing ? (
                              <>
                                <input
                                  type="text"
                                  value={feature}
                                  onChange={(e) =>
                                    handleFeatureChange(
                                      planIndex,
                                      featureIndex,
                                      e.target.value
                                    )
                                  }
                                  style={{
                                    flex: 1,
                                    padding: "6px",
                                    border: "1px solid #d1d5db",
                                    borderRadius: "4px",
                                    fontSize: "14px",
                                  }}
                                />
                                <button
                                  onClick={() =>
                                    removeFeature(planIndex, featureIndex)
                                  }
                                  style={{
                                    padding: "4px",
                                    backgroundColor: "#dc2626",
                                    color: "white",
                                    border: "none",
                                    borderRadius: "4px",
                                    cursor: "pointer",
                                  }}
                                >
                                  <FiX size={12} />
                                </button>
                              </>
                            ) : (
                              <div
                                style={{ fontSize: "14px", color: "#374151" }}
                              >
                                • {feature}
                              </div>
                            )}
                          </div>
                        ))}
                      </div>
                    )}
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>

      {/* Responsive CSS */}
      <style jsx>{`
        @media (max-width: 900px) {
          .plan-fields-grid {
            grid-template-columns: 1fr !important;
            gap: 12px !important;
          }
          .settings-fields-grid {
            grid-template-columns: 1fr !important;
            gap: 16px !important;
          }
        }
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

export default SuperAdminSettings;
