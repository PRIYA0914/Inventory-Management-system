import React, { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { useAuth } from "../context/AuthContext";
import { API_BASE_URL } from "../utils/api";
import {
  FiCreditCard,
  FiCheck,
  FiStar,
  FiShield,
  FiZap,
  FiClock,
  FiArrowRight,
  FiLoader,
} from "react-icons/fi";

const SubscriptionPlans = ({ onSubscriptionSuccess }) => {
  const [plans, setPlans] = useState([]);
  const [loading, setLoading] = useState(true);
  const [processingPayment, setProcessingPayment] = useState(false);
  const [selectedPlan, setSelectedPlan] = useState(null);
  const [error, setError] = useState("");
  const { user, updateUserSubscription } = useAuth();
  const navigate = useNavigate();

  useEffect(() => {
    fetchPlans();
    loadRazorpayScript();
  }, []);

  const fetchPlans = async () => {
    try {
      const response = await fetch(`${API_BASE_URL}/api/subscription/plans`);
      const data = await response.json();

      if (data.success) {
        // Set default plans if none exist in database
        const defaultPlans =
          data.plans.length > 0
            ? data.plans
            : [
                {
                  _id: "1",
                  name: "1 Month Plan",
                  duration: 1,
                  price: 2000,
                  features: ["Full Access", "Email Support", "Basic Reports"],
                },
                {
                  _id: "2",
                  name: "6 Months Plan",
                  duration: 6,
                  price: 10000,
                  features: [
                    "Full Access",
                    "Priority Support",
                    "Advanced Reports",
                    "Export Data",
                  ],
                },
                {
                  _id: "3",
                  name: "12 Months Plan",
                  duration: 12,
                  price: 20000,
                  features: [
                    "Full Access",
                    "24/7 Support",
                    "Premium Reports",
                    "API Access",
                    "Custom Integrations",
                  ],
                },
              ];
        setPlans(defaultPlans);
      } else {
        setError("Failed to fetch subscription plans");
      }
    } catch (error) {
      console.error("Error fetching plans:", error);
      setError("Failed to fetch subscription plans");
      // Set default plans on error
      setPlans([
        {
          _id: "1",
          name: "1 Month Plan",
          duration: 1,
          price: 2000,
          features: ["Full Access", "Email Support", "Basic Reports"],
        },
        {
          _id: "2",
          name: "6 Months Plan",
          duration: 6,
          price: 10000,
          features: [
            "Full Access",
            "Priority Support",
            "Advanced Reports",
            "Export Data",
          ],
        },
        {
          _id: "3",
          name: "12 Months Plan",
          duration: 12,
          price: 20000,
          features: [
            "Full Access",
            "24/7 Support",
            "Premium Reports",
            "API Access",
            "Custom Integrations",
          ],
        },
      ]);
    } finally {
      setLoading(false);
    }
  };

  const loadRazorpayScript = () => {
    return new Promise((resolve) => {
      const script = document.createElement("script");
      script.src = "https://checkout.razorpay.com/v1/checkout.js";
      script.onload = () => resolve(true);
      script.onerror = () => resolve(false);
      document.body.appendChild(script);
    });
  };

  const handlePlanSelect = async (plan) => {
    if (!user) {
      setError("Please login to continue");
      return;
    }

    setSelectedPlan(plan);
    setProcessingPayment(true);
    setError("");

    try {
      // Create order in backend
      const token = localStorage.getItem("token");
      const orderResponse = await fetch(
        `${API_BASE_URL}/api/subscription/create-order`,
        {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
            Authorization: `Bearer ${token}`,
          },
          body: JSON.stringify({
            planId: plan._id,
            userId: user.id,
          }),
        }
      );

      const orderData = await orderResponse.json();

      if (!orderData.success) {
        throw new Error(orderData.message || "Failed to create order");
      }

      // Configure Razorpay options
      const options = {
        key: orderData.razorpayKeyId, // This comes from backend
        amount: orderData.order.amount,
        currency: orderData.order.currency,
        name: "Hyper Inventory Subscription",
        description: `Subscription: ${plan.name}`,
        order_id: orderData.order.id,
        handler: async function (response) {
          await verifyPayment(response, plan);
        },
        prefill: {
          name: orderData.user.name,
          email: orderData.user.email,
        },
        theme: {
          color: "#667eea",
        },
        modal: {
          ondismiss: function () {
            setProcessingPayment(false);
            setSelectedPlan(null);
          },
        },
      };

      // Open Razorpay checkout
      const razorpay = new window.Razorpay(options);
      razorpay.open();
    } catch (error) {
      console.error("Payment initiation error:", error);
      setError(error.message || "Failed to initiate payment");
      setProcessingPayment(false);
      setSelectedPlan(null);
    }
  };

  const verifyPayment = async (paymentResponse, plan) => {
    try {
      const token = localStorage.getItem("token");
      const verificationResponse = await fetch(
        `${API_BASE_URL}/api/subscription/verify-payment`,
        {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
            Authorization: `Bearer ${token}`,
          },
          body: JSON.stringify({
            razorpay_order_id: paymentResponse.razorpay_order_id,
            razorpay_payment_id: paymentResponse.razorpay_payment_id,
            razorpay_signature: paymentResponse.razorpay_signature,
            userId: user.id,
            planId: plan._id,
          }),
        }
      );

      const verificationData = await verificationResponse.json();

      if (verificationData.success) {
        // Update user subscription in context
        updateUserSubscription(verificationData.subscription);

        // Show success message
        alert("Payment successful! Your subscription has been activated.");

        // Redirect to dashboard or call success callback
        if (onSubscriptionSuccess) {
          onSubscriptionSuccess();
        } else {
          navigate("/admin/dashboard");
        }
      } else {
        throw new Error(
          verificationData.message || "Payment verification failed"
        );
      }
    } catch (error) {
      console.error("Payment verification error:", error);
      setError(error.message || "Payment verification failed");
    } finally {
      setProcessingPayment(false);
      setSelectedPlan(null);
    }
  };

  const calculateSavings = (plan) => {
    const monthlyRate = 2000;
    const totalIfMonthly = monthlyRate * plan.duration;
    const savings = totalIfMonthly - plan.price;
    const savingsPercentage = Math.round((savings / totalIfMonthly) * 100);
    return { savings, savingsPercentage };
  };

  const getPlanIcon = (duration) => {
    if (duration === 1) return <FiZap className="text-blue-500" size={24} />;
    if (duration === 6)
      return <FiShield className="text-green-500" size={24} />;
    return <FiStar className="text-purple-500" size={24} />;
  };

  const isPopularPlan = (duration) => duration === 6;

  if (loading) {
    return (
      <div
        style={{
          minHeight: "100vh",
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
          background: "linear-gradient(135deg, #667eea 0%, #764ba2 100%)",
        }}
      >
        <div
          style={{
            display: "flex",
            alignItems: "center",
            gap: "12px",
            background: "white",
            padding: "20px 30px",
            borderRadius: "12px",
            boxShadow: "0 10px 30px rgba(0,0,0,0.2)",
          }}
        >
          <FiLoader className="animate-spin text-blue-500" size={24} />
          <span style={{ fontSize: "16px", fontWeight: "500" }}>
            Loading subscription plans...
          </span>
        </div>
      </div>
    );
  }

  return (
    <div
      style={{
        minHeight: "100vh",
        background: "linear-gradient(135deg, #667eea 0%, #764ba2 100%)",
        padding: "20px",
        fontFamily: "'Inter', -apple-system, BlinkMacSystemFont, sans-serif",
      }}
    >
      <div style={{ maxWidth: "1200px", margin: "0 auto" }}>
        {/* Header */}
        <div
          style={{
            textAlign: "center",
            marginBottom: "50px",
            paddingTop: "40px",
          }}
        >
          <h1
            style={{
              fontSize: "48px",
              fontWeight: "700",
              color: "white",
              marginBottom: "16px",
              textShadow: "0 4px 8px rgba(0,0,0,0.2)",
            }}
          >
            Choose Your Plan
          </h1>
          <p
            style={{
              fontSize: "20px",
              color: "rgba(255,255,255,0.9)",
              maxWidth: "600px",
              margin: "0 auto",
              lineHeight: "1.6",
            }}
          >
            Select a subscription plan that fits your business needs and unlock
            the full potential of Inventory Universal
          </p>
        </div>

        {/* Error Message */}
        {error && (
          <div
            style={{
              background: "rgba(220, 38, 38, 0.1)",
              border: "1px solid rgba(220, 38, 38, 0.3)",
              color: "#dc2626",
              padding: "16px",
              borderRadius: "12px",
              marginBottom: "30px",
              textAlign: "center",
              fontSize: "16px",
              fontWeight: "500",
            }}
          >
            {error}
          </div>
        )}

        {/* Plans Grid */}
        <div
          style={{
            display: "grid",
            gridTemplateColumns: "repeat(auto-fit, minmax(350px, 1fr))",
            gap: "30px",
            marginBottom: "50px",
          }}
        >
          {plans.map((plan) => {
            const { savings, savingsPercentage } = calculateSavings(plan);
            const isPopular = isPopularPlan(plan.duration);
            const isSelected = selectedPlan?._id === plan._id;

            return (
              <div
                key={plan._id}
                style={{
                  background: "white",
                  borderRadius: "20px",
                  padding: "30px",
                  position: "relative",
                  boxShadow: isSelected
                    ? "0 20px 50px rgba(0,0,0,0.3)"
                    : "0 10px 30px rgba(0,0,0,0.2)",
                  border: isSelected
                    ? "3px solid #667eea"
                    : isPopular
                    ? "3px solid #10b981"
                    : "1px solid rgba(0,0,0,0.1)",
                  transform: isSelected ? "scale(1.02)" : "scale(1)",
                  transition: "all 0.3s ease",
                  cursor: processingPayment ? "not-allowed" : "pointer",
                  opacity: processingPayment && !isSelected ? 0.6 : 1,
                }}
                onClick={() => !processingPayment && handlePlanSelect(plan)}
                onMouseEnter={(e) => {
                  if (!processingPayment) {
                    e.currentTarget.style.transform = "scale(1.02)";
                    e.currentTarget.style.boxShadow =
                      "0 15px 40px rgba(0,0,0,0.25)";
                  }
                }}
                onMouseLeave={(e) => {
                  if (!isSelected && !processingPayment) {
                    e.currentTarget.style.transform = "scale(1)";
                    e.currentTarget.style.boxShadow =
                      "0 10px 30px rgba(0,0,0,0.2)";
                  }
                }}
              >
                {/* Popular Badge */}
                {isPopular && (
                  <div
                    style={{
                      position: "absolute",
                      top: "-15px",
                      left: "50%",
                      transform: "translateX(-50%)",
                      background: "linear-gradient(135deg, #10b981, #059669)",
                      color: "white",
                      padding: "8px 24px",
                      borderRadius: "20px",
                      fontSize: "14px",
                      fontWeight: "600",
                      boxShadow: "0 4px 12px rgba(16, 185, 129, 0.4)",
                    }}
                  >
                    MOST POPULAR
                  </div>
                )}

                {/* Plan Header */}
                <div style={{ textAlign: "center", marginBottom: "25px" }}>
                  <div style={{ marginBottom: "16px" }}>
                    {getPlanIcon(plan.duration)}
                  </div>
                  <h3
                    style={{
                      fontSize: "24px",
                      fontWeight: "700",
                      color: "#1f2937",
                      marginBottom: "8px",
                    }}
                  >
                    {plan.name}
                  </h3>
                  <div
                    style={{
                      display: "flex",
                      alignItems: "center",
                      justifyContent: "center",
                      gap: "8px",
                    }}
                  >
                    <FiClock size={16} style={{ color: "#6b7280" }} />
                    <span style={{ color: "#6b7280", fontSize: "14px" }}>
                      {plan.duration} month{plan.duration > 1 ? "s" : ""}{" "}
                      validity
                    </span>
                  </div>
                </div>

                {/* Pricing */}
                <div style={{ textAlign: "center", marginBottom: "25px" }}>
                  <div
                    style={{
                      fontSize: "48px",
                      fontWeight: "700",
                      color: "#1f2937",
                      lineHeight: "1",
                      marginBottom: "8px",
                    }}
                  >
                    ₹{plan.price.toLocaleString()}
                  </div>
                  <div style={{ color: "#6b7280", fontSize: "14px" }}>
                    ₹{Math.round(plan.price / plan.duration).toLocaleString()}{" "}
                    per month
                  </div>
                  {savings > 0 && (
                    <div
                      style={{
                        marginTop: "8px",
                        background: "linear-gradient(135deg, #ecfdf5, #d1fae5)",
                        color: "#059669",
                        padding: "6px 12px",
                        borderRadius: "8px",
                        fontSize: "12px",
                        fontWeight: "600",
                        display: "inline-block",
                      }}
                    >
                      Save ₹{savings.toLocaleString()} ({savingsPercentage}%)
                    </div>
                  )}
                </div>

                {/* Features */}
                <div style={{ marginBottom: "30px" }}>
                  {(plan.features || ["Full Access", "Support", "Reports"]).map(
                    (feature, index) => (
                      <div
                        key={index}
                        style={{
                          display: "flex",
                          alignItems: "center",
                          gap: "12px",
                          marginBottom: "12px",
                        }}
                      >
                        <div
                          style={{
                            background:
                              "linear-gradient(135deg, #ecfdf5, #d1fae5)",
                            borderRadius: "50%",
                            padding: "4px",
                            display: "flex",
                            alignItems: "center",
                            justifyContent: "center",
                          }}
                        >
                          <FiCheck size={14} style={{ color: "#059669" }} />
                        </div>
                        <span style={{ color: "#4b5563", fontSize: "14px" }}>
                          {feature}
                        </span>
                      </div>
                    )
                  )}
                </div>

                {/* CTA Button */}
                <button
                  style={{
                    width: "100%",
                    padding: "16px",
                    background:
                      isSelected && processingPayment
                        ? "linear-gradient(135deg, #9ca3af, #6b7280)"
                        : isPopular
                        ? "linear-gradient(135deg, #10b981, #059669)"
                        : "linear-gradient(135deg, #667eea, #764ba2)",
                    color: "white",
                    border: "none",
                    borderRadius: "12px",
                    fontSize: "16px",
                    fontWeight: "600",
                    cursor: processingPayment ? "not-allowed" : "pointer",
                    display: "flex",
                    alignItems: "center",
                    justifyContent: "center",
                    gap: "8px",
                    transition: "all 0.3s ease",
                    opacity: processingPayment && !isSelected ? 0.6 : 1,
                  }}
                  disabled={processingPayment}
                >
                  {isSelected && processingPayment ? (
                    <>
                      <FiLoader className="animate-spin" size={20} />
                      Processing...
                    </>
                  ) : (
                    <>
                      <FiCreditCard size={20} />
                      Choose This Plan
                      <FiArrowRight size={16} />
                    </>
                  )}
                </button>
              </div>
            );
          })}
        </div>

        {/* Features Section */}
        <div
          style={{
            background: "rgba(255,255,255,0.1)",
            backdropFilter: "blur(10px)",
            borderRadius: "20px",
            padding: "40px",
            textAlign: "center",
          }}
        >
          <h2
            style={{
              fontSize: "32px",
              fontWeight: "700",
              color: "white",
              marginBottom: "20px",
            }}
          >
            Why Choose Inventory Universal?
          </h2>
          <div
            style={{
              display: "grid",
              gridTemplateColumns: "repeat(auto-fit, minmax(250px, 1fr))",
              gap: "30px",
              marginTop: "30px",
            }}
          >
            {[
              {
                icon: <FiShield size={24} />,
                title: "Secure & Reliable",
                desc: "Bank-level security with 99.9% uptime",
              },
              {
                icon: <FiZap size={24} />,
                title: "Lightning Fast",
                desc: "Optimized performance for quick operations",
              },
              {
                icon: <FiClock size={24} />,
                title: "24/7 Support",
                desc: "Round-the-clock assistance when you need it",
              },
            ].map((feature, index) => (
              <div key={index} style={{ textAlign: "center" }}>
                <div
                  style={{
                    color: "white",
                    marginBottom: "16px",
                    display: "flex",
                    justifyContent: "center",
                  }}
                >
                  {feature.icon}
                </div>
                <h3
                  style={{
                    fontSize: "18px",
                    fontWeight: "600",
                    color: "white",
                    marginBottom: "8px",
                  }}
                >
                  {feature.title}
                </h3>
                <p
                  style={{
                    fontSize: "14px",
                    color: "rgba(255,255,255,0.8)",
                    lineHeight: "1.5",
                  }}
                >
                  {feature.desc}
                </p>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* CSS for animations */}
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
        @media (max-width: 768px) {
          div[style*="gridTemplateColumns: repeat(auto-fit, minmax(350px, 1fr))"] {
            grid-template-columns: 1fr !important;
            gap: 20px !important;
          }
          h1[style*="fontSize: '48px'"] {
            font-size: 32px !important;
          }
          p[style*="fontSize: '20px'"] {
            font-size: 16px !important;
          }
        }
      `}</style>
    </div>
  );
};

export default SubscriptionPlans;
