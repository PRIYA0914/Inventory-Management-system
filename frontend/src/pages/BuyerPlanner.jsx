import React, { useState, useEffect } from "react";
import axios from "axios";
import Calendar from "react-calendar";
import {
  FiPlus,
  FiEdit3,
  FiTrash2,
  FiCalendar,
  FiClock,
  FiUser,
  FiFilter,
  FiCheck,
  FiAlertCircle,
} from "react-icons/fi";
import "react-calendar/dist/Calendar.css";

import { API_BASE_URL } from "../utils/api";
const SIDEBAR_WIDTH = 300;

const priorityColors = {
  high: "#ef4444",
  medium: "#f59e0b",
  low: "#10b981",
};

const statusColors = {
  pending: "#6b7280",
  done: "#10b981",
  alert: "#ef4444",
};

const BuyerPlanner = () => {
  const [selectedDate, setSelectedDate] = useState(new Date());
  const [tasks, setTasks] = useState([]);
  const [suppliers, setSuppliers] = useState([]);
  const [buyers, setBuyers] = useState([]);

  const [showModal, setShowModal] = useState(false);
  const [editingTask, setEditingTask] = useState(null);
  const [loading, setLoading] = useState(false);

  const [statusFilter, setStatusFilter] = useState("all");
  const [priorityFilter, setPriorityFilter] = useState("all");
  const [typeFilter, setTypeFilter] = useState("all");
  const [view, setView] = useState("week");

  const [form, setForm] = useState({
    title: "",
    description: "",
    dueDate: "",
    status: "pending",
    priority: "medium",
    supplierOrBuyerType: "",
    supplierOrBuyer: "",
  });
  const handleDoubleClickDayCell = (date) => {
    setSelectedDate(date);
    setView("day");
  };
  const getAuthHeaders = () => ({
    headers: {
      Authorization: `Bearer ${localStorage.getItem("token")}`,
      "Content-Type": "application/json",
    },
  });
  useEffect(() => {
    function syncViewWithHash() {
      const hash = window.location.hash.replace("#", "");
      if (["day", "week", "month", "year"].includes(hash)) {
        setView(hash);
      }
    }
    syncViewWithHash();
    window.addEventListener("hashchange", syncViewWithHash);
    return () => window.removeEventListener("hashchange", syncViewWithHash);
  }, []);
  // Fetch data
  useEffect(() => {
    fetchTasks();
    // eslint-disable-next-line
  }, [
    selectedDate.getFullYear(),
    selectedDate.getMonth(),
    view,
    statusFilter,
    priorityFilter,
  ]);

  useEffect(() => {
    fetchSuppliers();
  }, []);

  // Update fetchTasks to handle different views
  const fetchTasks = async () => {
    setLoading(true);
    try {
      let params = {};

      if (view === "day") {
        params = {
          date: selectedDate.toISOString().split("T")[0],
          view: "day",
          ...(statusFilter !== "all" && { status: statusFilter }),
          ...(priorityFilter !== "all" && { priority: priorityFilter }),
        };
      } else if (view === "month") {
        const monthStart = new Date(
          selectedDate.getFullYear(),
          selectedDate.getMonth(),
          1
        );
        params = {
          date: monthStart.toISOString().split("T")[0],
          view: "month",
          ...(statusFilter !== "all" && { status: statusFilter }),
          ...(priorityFilter !== "all" && { priority: priorityFilter }),
        };
      } else if (view === "year") {
        const yearStart = new Date(selectedDate.getFullYear(), 0, 1);
        params = {
          date: yearStart.toISOString().split("T")[0],
          view: "year",
          ...(statusFilter !== "all" && { status: statusFilter }),
          ...(priorityFilter !== "all" && { priority: priorityFilter }),
        };
      }

      const search = new URLSearchParams(params).toString();
      const res = await axios.get(
        `${API_BASE_URL}/api/buyerplanner`,
        getAuthHeaders()
      );
      const data = res.data;
      setTasks(Array.isArray(data) ? data : data.tasks || []);
    } catch (err) {
      console.error("Failed to fetch tasks:", err);
    }
    setLoading(false);
  };

  const fetchSuppliers = async () => {
    try {
      const res = await axios.get(
        `${API_BASE_URL}/api/supplier`,
        getAuthHeaders()
      );
      const data = res.data;
      const supplierList = Array.isArray(data) ? data : data.suppliers || [];
      setSuppliers(supplierList.filter((s) => s.type === "supplier"));
      setBuyers(supplierList.filter((s) => s.type === "buyer"));
    } catch (err) {
      console.error("Failed to fetch suppliers:", err);
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      // Prepare payload
      const payload = { ...form };
      if (!payload.supplierOrBuyerType) delete payload.supplierOrBuyerType;
      if (!payload.supplierOrBuyer) delete payload.supplierOrBuyer;

      if (editingTask) {
        await axios.put(
          `${API_BASE_URL}/api/buyerplanner/${editingTask._id}`,
          payload,
          getAuthHeaders()
        );
      } else {
        await axios.post(
          `${API_BASE_URL}/api/buyerplanner`,
          payload,
          getAuthHeaders()
        );
      }
      fetchTasks();
      resetForm();
    } catch (err) {
      alert("Failed to save task");
    }
  };

  const handleDelete = async (id) => {
    if (!confirm("Delete this task?")) return;
    try {
      await axios.delete(
        `${API_BASE_URL}/api/buyerplanner/${id}`,
        getAuthHeaders()
      );
      fetchTasks();
    } catch (err) {
      alert("Failed to delete task");
    }
  };

  const handleEditTask = (task) => {
    setEditingTask(task);
    setForm({
      title: task.title,
      description: task.description || "",
      dueDate: task.dueDate
        ? new Date(task.dueDate).toISOString().split("T")[0]
        : "",
      status: task.status,
      priority: task.priority,
      supplierOrBuyerType: task.supplierOrBuyerType || "",
      supplierOrBuyer: task.supplierOrBuyer?._id || "",
    });
    setShowModal(true);
  };

  const resetForm = () => {
    setForm({
      title: "",
      description: "",
      dueDate: selectedDate.toISOString().split("T")[0],
      status: "pending",
      priority: "medium",
      supplierOrBuyerType: "",
      supplierOrBuyer: "",
    });
    setEditingTask(null);
    setShowModal(false);
  };

  const toggleTaskStatus = async (task) => {
    const newStatus = task.status === "done" ? "pending" : "done";
    try {
      await axios.put(
        `${API_BASE_URL}/api/buyerplanner/${task._id}`,
        { ...task, status: newStatus },
        getAuthHeaders()
      );
      // Update local state without refetching
      setTasks((prevTasks) =>
        prevTasks.map((t) =>
          t._id === task._id ? { ...t, status: newStatus } : t
        )
      );
    } catch (err) {
      alert("Failed to update task");
    }
  };

  // Get tasks for a specific date (for calendar dots)
  const getTasksForDate = (date) => {
    return tasks.filter((task) => {
      const taskDate = new Date(task.dueDate);
      // Compare only year, month, day
      return (
        taskDate.getFullYear() === date.getFullYear() &&
        taskDate.getMonth() === date.getMonth() &&
        taskDate.getDate() === date.getDate() &&
        (typeFilter === "all" ||
          (typeFilter === "supplier" &&
            task.supplierOrBuyerType === "supplier") ||
          (typeFilter === "buyer" && task.supplierOrBuyerType === "buyer"))
      );
    });
  };

  // Helper to get week start (Monday)
  const getWeekStart = (date) => {
    const d = new Date(date);
    const day = d.getDay();
    const diff = d.getDate() - ((day + 6) % 7);
    return new Date(d.setDate(diff));
  };

  // Helper to get all days in week
  const getWeekDays = (date) => {
    const start = getWeekStart(date);
    return Array.from({ length: 7 }, (_, i) => {
      const d = new Date(start);
      d.setDate(start.getDate() + i);
      return d;
    });
  };

  // Helper to get all days in month grid (start on Monday)
  const getMonthGrid = (date) => {
    const year = date.getFullYear();
    const month = date.getMonth();
    const first = new Date(year, month, 1);
    const last = new Date(year, month + 1, 0);
    const startDay = (first.getDay() + 6) % 7;
    const totalDays = last.getDate();
    const days = [];
    // Fill empty days before 1st
    for (let i = 0; i < startDay; i++) days.push(null);
    // Fill days of month
    for (let d = 1; d <= totalDays; d++) days.push(new Date(year, month, d));
    // Fill trailing empty cells to complete weeks
    while (days.length % 7 !== 0) days.push(null);
    return days;
  };

  // Helper to get all months in year
  const getYearMonths = (date) => {
    const year = date.getFullYear();
    return Array.from({ length: 12 }, (_, i) => new Date(year, i, 1));
  };

  useEffect(() => {
    function handlePlannerSetView(e) {
      if (
        e.detail?.view &&
        ["day", "week", "month", "year"].includes(e.detail.view)
      ) {
        setView(e.detail.view);
        window.location.hash = `#${e.detail.view}`;
      }
    }
    window.addEventListener("buyerplanner-set-view", handlePlannerSetView);
    return () =>
      window.removeEventListener("buyerplanner-set-view", handlePlannerSetView);
  }, []);

  // Listen for "open-create-plan" event and open the Add Task modal
  useEffect(() => {
    function handleOpenCreatePlan() {
      resetForm();
      setShowModal(true);
    }
    window.addEventListener("open-create-plan", handleOpenCreatePlan);
    return () =>
      window.removeEventListener("open-create-plan", handleOpenCreatePlan);
  }, []);

  return (
    <div
      style={{
        marginLeft: SIDEBAR_WIDTH,
        padding: "32px",
        background: "#f8fafc",
        minHeight: "100vh",
      }}
    >
      {/* Header */}
      <div
        style={{
          display: "flex",
          justifyContent: "space-between",
          alignItems: "center",
          marginBottom: "32px",
        }}
      >
        <div
          style={{
            display: "flex",
            alignItems: "center",
            gap: "16px",
            marginBottom: "8px",
          }}
        >
          <span
            style={{
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
              background: "linear-gradient(135deg, #667eea 0%, #764ba2 100%)",
              borderRadius: "50%",
              width: 48,
              height: 48,
              boxShadow: "0 4px 16px rgba(102, 126, 234, 0.15)",
            }}
          >
            <FiCalendar size={28} color="#fff" />
          </span>
          <span
            style={{
              fontSize: "2.5rem",
              fontWeight: 800,
              color: "#1e293b",
              letterSpacing: "-1px",
              fontFamily: "Inter, sans-serif",
            }}
          >
            BuyerPlanner
          </span>
        </div>

        {/* Filters & Add Button */}
        <div style={{ display: "flex", gap: "16px", alignItems: "center" }}>
          <select
            value={view}
            onChange={(e) => setView(e.target.value)}
            style={{
              padding: "8px 12px",
              border: "1px solid #e2e8f0",
              borderRadius: "8px",
              background: "#fff",
            }}
          >
            <option value="day">Day</option>
            <option value="week">Week</option>
            <option value="month">Month</option>
            <option value="year">Year</option>
          </select>

          <select
            value={statusFilter}
            onChange={(e) => setStatusFilter(e.target.value)}
            style={{
              padding: "8px 12px",
              border: "1px solid #e2e8f0",
              borderRadius: "8px",
              background: "#fff",
            }}
          >
            <option value="all">All Status</option>
            <option value="pending">Pending</option>
            <option value="done">Done</option>
            <option value="alert">Alert</option>
          </select>

          <select
            value={priorityFilter}
            onChange={(e) => setPriorityFilter(e.target.value)}
            style={{
              padding: "8px 12px",
              border: "1px solid #e2e8f0",
              borderRadius: "8px",
              background: "#fff",
            }}
          >
            <option value="all">All Priority</option>
            <option value="high">High</option>
            <option value="medium">Medium</option>
            <option value="low">Low</option>
          </select>

          <select
            value={typeFilter}
            onChange={(e) => setTypeFilter(e.target.value)}
            style={{
              padding: "8px 12px",
              border: "1px solid #e2e8f0",
              borderRadius: "8px",
              background: "#fff",
            }}
          >
            <option value="all">All Types</option>
            <option value="supplier">Supplier</option>
            <option value="buyer">Buyer</option>
          </select>

          <button
            onClick={() => {
              resetForm();
              setShowModal(true);
            }}
            style={{
              background: "linear-gradient(135deg, #667eea 0%, #764ba2 100%)",
              color: "#fff",
              border: "none",
              padding: "12px 20px",
              borderRadius: "12px",
              display: "flex",
              alignItems: "center",
              gap: "8px",
              fontWeight: "600",
              cursor: "pointer",
              boxShadow: "0 4px 16px rgba(102, 126, 234, 0.3)",
            }}
          >
            <FiPlus size={18} />
            Add Task
          </button>
        </div>
      </div>

      {/* Main Content */}
      {view === "day" && (
        <div
          style={{
            background: "#fff",
            borderRadius: "20px",
            padding: "24px",
            boxShadow: "0 8px 32px rgba(0,0,0,0.1)",
            border: "1px solid rgba(226,232,240,0.8)",
            maxWidth: 900,
            margin: "32px auto",
          }}
        >
          <h2 style={{ marginBottom: "20px", fontWeight: 700 }}>
            {selectedDate.toLocaleDateString(undefined, {
              weekday: "long",
              year: "numeric",
              month: "long",
              day: "numeric",
            })}
          </h2>
          <div
            style={{ display: "grid", gridTemplateColumns: "1fr", gap: "8px" }}
          >
            <TaskDayCell
              date={selectedDate}
              tasks={getTasksForDate(selectedDate)}
              toggleTaskStatus={toggleTaskStatus}
              onEditTask={handleEditTask}
            />
          </div>
        </div>
      )}

      {view === "week" && (
        <div
          style={{
            background: "#fff",
            borderRadius: "20px",
            padding: "24px",
            boxShadow: "0 8px 32px rgba(0,0,0,0.1)",
            border: "1px solid rgba(226,232,240,0.8)",
            maxWidth: 1200,
            margin: "32px auto",
          }}
        >
          <h2 style={{ marginBottom: "20px", fontWeight: 700 }}>
            Week of{" "}
            {getWeekStart(selectedDate).toLocaleDateString(undefined, {
              month: "long",
              day: "numeric",
              year: "numeric",
            })}
          </h2>
          <div
            style={{
              display: "grid",
              gridTemplateColumns: "repeat(7, 1fr)",
              gap: "8px",
            }}
          >
            {getWeekDays(selectedDate).map((date, idx) => (
              <TaskDayCell
                key={idx}
                date={date}
                tasks={getTasksForDate(date)}
                toggleTaskStatus={toggleTaskStatus}
                onEditTask={handleEditTask}
                onDoubleClickDay={handleDoubleClickDayCell} // <-- pass handler
              />
            ))}
          </div>
        </div>
      )}

      {view === "month" && (
        <div
          style={{
            background: "#fff",
            borderRadius: "20px",
            padding: "24px",
            boxShadow: "0 8px 32px rgba(0,0,0,0.1)",
            border: "1px solid rgba(226,232,240,0.8)",
            maxWidth: 1200,
            margin: "32px auto",
          }}
        >
          <h2 style={{ marginBottom: "20px", fontWeight: 700 }}>
            {selectedDate.toLocaleDateString(undefined, {
              month: "long",
              year: "numeric",
            })}
          </h2>
          <div
            style={{
              display: "grid",
              gridTemplateColumns: "repeat(7, 1fr)",
              gap: "8px",
            }}
          >
            {["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"].map((d) => (
              <div
                key={d}
                style={{
                  textAlign: "center",
                  fontWeight: "bold",
                  color: "#64748b",
                }}
              >
                {d}
              </div>
            ))}
            {getMonthGrid(selectedDate).map((date, idx) =>
              date ? (
                <TaskDayCell
                  key={idx}
                  date={date}
                  tasks={getTasksForDate(date)}
                  toggleTaskStatus={toggleTaskStatus}
                  onEditTask={handleEditTask}
                  onDoubleClickDay={handleDoubleClickDayCell} // <-- pass handler
                />
              ) : (
                <div key={idx} />
              )
            )}
          </div>
        </div>
      )}

      {view === "year" && (
        <div
          style={{
            background: "#fff",
            borderRadius: "20px",
            padding: "24px",
            boxShadow: "0 8px 32px rgba(0,0,0,0.1)",
            border: "1px solid rgba(226,232,240,0.8)",
            maxWidth: 950,
            margin: "32px auto",
            overflowX: "auto",
          }}
        >
          <h2 style={{ marginBottom: "20px", fontWeight: 700 }}>
            {selectedDate.getFullYear()}
          </h2>
          <div
            style={{
              display: "flex",
              flexDirection: "column",
              gap: "32px",
              alignItems: "center",
            }}
          >
            {getYearMonths(selectedDate).map((monthDate, idx) => (
              <div
                key={idx}
                style={{
                  background: "#f9fafb",
                  borderRadius: "12px",
                  padding: "16px",
                  border: "1px solid #e2e8f0",
                  boxShadow: "0 2px 8px rgba(0,0,0,0.04)",
                  width: "100%",
                  maxWidth: 900,
                  margin: "0 auto",
                  display: "flex",
                  flexDirection: "column",
                }}
              >
                <div
                  style={{
                    fontWeight: 700,
                    fontSize: "18px",
                    color: "#1e293b",
                    marginBottom: "8px",
                    textAlign: "center",
                    minWidth: 0,
                    whiteSpace: "nowrap",
                    overflow: "hidden",
                    textOverflow: "ellipsis",
                  }}
                >
                  {monthDate.toLocaleString("default", { month: "long" })}
                </div>
                {/* Mini month grid */}
                <div
                  style={{
                    display: "grid",
                    gridTemplateColumns: "repeat(7, 1fr)",
                    gap: "4px",
                    minWidth: 0,
                  }}
                >
                  {/* Weekday headers */}
                  {["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"].map(
                    (d) => (
                      <div
                        key={d}
                        style={{
                          textAlign: "center",
                          fontWeight: "bold",
                          fontSize: "12px",
                          color: "#64748b",
                          background: "#f1f5f9",
                          borderRadius: "4px 4px 0 0",
                          padding: "4px 0",
                          minWidth: 0,
                        }}
                      >
                        {d}
                      </div>
                    )
                  )}
                  {/* Days of the month */}
                  {getMonthGrid(monthDate).map((date, i) =>
                    date ? (
                      <TaskDayCell
                        key={i}
                        date={date}
                        tasks={getTasksForDate(date)}
                        toggleTaskStatus={toggleTaskStatus}
                        onEditTask={handleEditTask}
                        small
                        large
                        onDoubleClickDay={handleDoubleClickDayCell} // <-- pass handler
                      />
                    ) : (
                      <div key={i} />
                    )
                  )}
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Task Modal */}
      {showModal && (
        <div
          style={{
            position: "fixed",
            top: 0,
            left: 0,
            right: 0,
            bottom: 0,
            background: "rgba(0,0,0,0.5)",
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
            zIndex: 1000,
          }}
        >
          <div
            style={{
              background: "#fff",
              borderRadius: "20px",
              padding: "32px",
              width: "500px",
              maxHeight: "80vh",
              overflowY: "auto",
              boxShadow: "0 20px 60px rgba(0,0,0,0.3)",
            }}
          >
            <h2
              style={{
                marginBottom: "24px",
                fontSize: "24px",
                fontWeight: "700",
                color: "#1e293b",
              }}
            >
              {editingTask ? "Edit Task" : "Add New Task"}
            </h2>

            <form onSubmit={handleSubmit}>
              <div style={{ marginBottom: "20px" }}>
                <label
                  style={{
                    display: "block",
                    marginBottom: "8px",
                    fontWeight: "600",
                    color: "#374151",
                  }}
                >
                  Title *
                </label>
                <input
                  type="text"
                  value={form.title}
                  onChange={(e) => setForm({ ...form, title: e.target.value })}
                  required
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

              <div style={{ marginBottom: "20px" }}>
                <label
                  style={{
                    display: "block",
                    marginBottom: "8px",
                    fontWeight: "600",
                    color: "#374151",
                  }}
                >
                  Description
                </label>
                <textarea
                  value={form.description}
                  onChange={(e) =>
                    setForm({ ...form, description: e.target.value })
                  }
                  rows={3}
                  style={{
                    width: "100%",
                    padding: "12px 16px",
                    border: "2px solid #e2e8f0",
                    borderRadius: "12px",
                    fontSize: "14px",
                    background: "#f8fafc",
                    resize: "vertical",
                  }}
                />
              </div>

              <div
                style={{
                  display: "grid",
                  gridTemplateColumns: "1fr 1fr",
                  gap: "16px",
                  marginBottom: "20px",
                }}
              >
                <div>
                  <label
                    style={{
                      display: "block",
                      marginBottom: "8px",
                      fontWeight: "600",
                      color: "#374151",
                    }}
                  >
                    Due Date *
                  </label>
                  <input
                    type="date"
                    value={form.dueDate}
                    onChange={(e) =>
                      setForm({ ...form, dueDate: e.target.value })
                    }
                    required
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

                <div>
                  <label
                    style={{
                      display: "block",
                      marginBottom: "8px",
                      fontWeight: "600",
                      color: "#374151",
                    }}
                  >
                    Priority
                  </label>
                  <select
                    value={form.priority}
                    onChange={(e) =>
                      setForm({ ...form, priority: e.target.value })
                    }
                    style={{
                      width: "100%",
                      padding: "12px 16px",
                      border: "2px solid #e2e8f0",
                      borderRadius: "12px",
                      fontSize: "14px",
                      background: "#f8fafc",
                    }}
                  >
                    <option value="low">Low</option>
                    <option value="medium">Medium</option>
                    <option value="high">High</option>
                  </select>
                </div>
              </div>

              <div
                style={{
                  display: "grid",
                  gridTemplateColumns: "1fr 1fr",
                  gap: "16px",
                  marginBottom: "20px",
                }}
              >
                <div>
                  <label
                    style={{
                      display: "block",
                      marginBottom: "8px",
                      fontWeight: "600",
                      color: "#374151",
                    }}
                  >
                    Status
                  </label>
                  <select
                    value={form.status}
                    onChange={(e) =>
                      setForm({ ...form, status: e.target.value })
                    }
                    style={{
                      width: "100%",
                      padding: "12px 16px",
                      border: "2px solid #e2e8f0",
                      borderRadius: "12px",
                      fontSize: "14px",
                      background: "#f8fafc",
                    }}
                  >
                    <option value="pending">Pending</option>
                    <option value="done">Done</option>
                    <option value="alert">Alert</option>
                  </select>
                </div>

                <div>
                  <label
                    style={{
                      display: "block",
                      marginBottom: "8px",
                      fontWeight: "600",
                      color: "#374151",
                    }}
                  >
                    Type
                  </label>
                  <select
                    value={form.supplierOrBuyerType}
                    onChange={(e) =>
                      setForm({
                        ...form,
                        supplierOrBuyerType: e.target.value,
                        supplierOrBuyer: "",
                      })
                    }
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

              {form.supplierOrBuyerType && (
                <div style={{ marginBottom: "20px" }}>
                  <label
                    style={{
                      display: "block",
                      marginBottom: "8px",
                      fontWeight: "600",
                      color: "#374151",
                    }}
                  >
                    {form.supplierOrBuyerType === "supplier"
                      ? "Supplier"
                      : "Buyer"}
                  </label>
                  <select
                    value={form.supplierOrBuyer}
                    onChange={(e) =>
                      setForm({ ...form, supplierOrBuyer: e.target.value })
                    }
                    style={{
                      width: "100%",
                      padding: "12px 16px",
                      border: "2px solid #e2e8f0",
                      borderRadius: "12px",
                      fontSize: "14px",
                      background: "#f8fafc",
                    }}
                  >
                    <option value="">Select {form.supplierOrBuyerType}</option>
                    {currentSuppliersBuyers.map((item) => (
                      <option key={item._id} value={item._id}>
                        {item.name}
                      </option>
                    ))}
                  </select>
                </div>
              )}

              <div
                style={{
                  display: "flex",
                  gap: "12px",
                  justifyContent: "flex-end",
                }}
              >
                <button
                  type="button"
                  onClick={resetForm}
                  style={{
                    padding: "12px 24px",
                    border: "2px solid #e2e8f0",
                    borderRadius: "12px",
                    background: "#fff",
                    color: "#64748b",
                    fontWeight: "600",
                    cursor: "pointer",
                  }}
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  style={{
                    padding: "12px 24px",
                    border: "none",
                    borderRadius: "12px",
                    background:
                      "linear-gradient(135deg, #667eea 0%, #764ba2 100%)",
                    color: "#fff",
                    fontWeight: "600",
                    cursor: "pointer",
                  }}
                >
                  {editingTask ? "Update" : "Create"} Task
                </button>
              </div>
            </form>

            {editingTask && (
              <button
                type="button"
                onClick={() => {
                  if (window.confirm("Delete this task?")) {
                    handleDelete(editingTask._id);
                    setShowModal(false);
                  }
                }}
                style={{
                  padding: "12px 24px",
                  border: "none",
                  borderRadius: "12px",
                  background: "#ef4444",
                  color: "#fff",
                  fontWeight: "600",
                  cursor: "pointer",
                  marginRight: "auto",
                }}
              >
                Delete
              </button>
            )}
          </div>
        </div>
      )}

      {/* Custom Calendar Styles */}
      <style jsx>{`
        .custom-calendar {
          width: 100%;
          border: none;
          background: transparent;
        }
        .custom-calendar .react-calendar__tile {
          border: 1px solid #f1f5f9;
          background: #fff;
          border-radius: 8px;
          margin: 2px;
          height: 60px;
          display: flex;
          flex-direction: column;
          align-items: center;
          justify-content: center;
          position: relative;
          color: #1e293b !important;
          cursor: pointer;
        }
        .custom-calendar .react-calendar__tile--active {
          background: linear-gradient(
            135deg,
            #667eea 0%,
            #764ba2 100%
          ) !important;
          color: #fff !important;
        }
        .custom-calendar .react-calendar__tile:hover {
          background: #f1f5f9 !important;
        }
        .custom-calendar .react-calendar__tile--active:hover {
          background: linear-gradient(
            135deg,
            #667eea 0%,
            #764ba2 100%
          ) !important;
        }
        .custom-calendar .react-calendar__month-view__weekdays {
          text-align: center;
          font-weight: 600;
          color: #64748b;
        }
        .custom-calendar .react-calendar__month-view__days {
          display: grid !important;
          grid-template-columns: repeat(7, 1fr) !important;
        }
        .mini-calendar {
          font-size: 12px;
        }
        .mini-calendar .react-calendar__tile {
          height: 35px;
          font-size: 11px;
        }
        .mini-calendar .react-calendar__month-view__weekdays {
          font-size: 10px;
        }
        .custom-calendar abbr[title] {
          text-decoration: none;
          color: inherit !important;
        }
      `}</style>
    </div>
  );
};

function TaskDayCell({
  date,
  tasks,
  toggleTaskStatus,
  small,
  large,
  onEditTask,
  onDoubleClickDay, // <-- add this prop
}) {
  // Use larger sizes only if both small and large are true (year view)
  const isYearLarge = small && large;
  let clickTimeout = null;
  let clickCount = 0;

  const handleTaskClick = (task) => {
    clickCount++;
    if (clickCount === 3) {
      clickCount = 0;
      clearTimeout(clickTimeout);
      onEditTask && onEditTask(task);
    } else {
      clearTimeout(clickTimeout);
      clickTimeout = setTimeout(() => {
        clickCount = 0;
      }, 400);
    }
  };

  // Double click handler for the cell
  const handleDoubleClick = (e) => {
    e.stopPropagation();
    if (onDoubleClickDay) {
      onDoubleClickDay(date);
    }
  };

  return (
    <div
      style={{
        minHeight: isYearLarge ? 70 : small ? 40 : 80,
        border: "1px solid #e2e8f0",
        borderRadius: "8px",
        padding: isYearLarge ? "5px" : small ? "4px" : "4px",
        background: "#f8fafc",
        position: "relative",
        display: "flex",
        flexDirection: "column",
        minWidth: 0,
        width: "auto",
        maxWidth: "100%",
        boxSizing: "border-box",
        cursor: "pointer",
      }}
      onDoubleClick={handleDoubleClick} // <-- add double click event
      title="Double-click to open day view"
    >
      <div
        style={{
          fontWeight: 700,
          fontSize: isYearLarge ? 14 : small ? 11 : 13,
          marginBottom: isYearLarge ? 6 : 2,
        }}
      >
        {date.getDate()}
      </div>
      <div style={{ flex: 1, overflowY: "auto", minWidth: 0 }}>
        {tasks.map((task) => (
          <div
            key={task._id}
            style={{
              background: "#fff",
              borderRadius: "4px",
              marginBottom: isYearLarge ? "6px" : "2px",
              padding: isYearLarge ? "6px 8px" : small ? "2px 4px" : "2px 4px",
              fontSize: isYearLarge ? "13px" : small ? "11px" : "13px",
              borderLeft: `4px solid ${priorityColors[task.priority]}`,
              display: "flex",
              flexDirection: "column",
              alignItems: "flex-start",
              gap: isYearLarge ? "8px" : "4px",
              opacity: task.status === "done" ? 0.6 : 1,
              textDecoration: task.status === "done" ? "line-through" : "none",
              cursor: "pointer",
              minWidth: 0,
              width: "fit-content",
              maxWidth: "100%",
              wordBreak: "break-word",
              boxSizing: "border-box",
            }}
            onClick={() => handleTaskClick(task)}
            title="Triple-click to edit"
          >
            <div
              style={{
                display: "flex",
                alignItems: "center",
                width: "100%",
                minWidth: 0,
                flexWrap: "wrap",
              }}
            >
              <button
                onClick={(e) => {
                  e.stopPropagation();
                  toggleTaskStatus(task);
                }}
                style={{
                  background: statusColors[task.status],
                  color: "#fff",
                  border: "none",
                  borderRadius: "50%",
                  width: isYearLarge ? "18px" : small ? "10px" : "14px",
                  height: isYearLarge ? "18px" : small ? "10px" : "14px",
                  display: "flex",
                  alignItems: "center",
                  justifyContent: "center",
                  fontSize: isYearLarge ? "12px" : small ? "6px" : "8px",
                  cursor: "pointer",
                  marginRight: "6px",
                }}
                title="Toggle status"
              >
                {task.status === "done" ? (
                  <FiCheck size={isYearLarge ? 12 : small ? 6 : 8} />
                ) : null}
                {task.status === "alert" ? (
                  <FiAlertCircle size={isYearLarge ? 12 : small ? 6 : 8} />
                ) : null}
              </button>
              <span style={{ fontWeight: 600, minWidth: 0 }}>{task.title}</span>
              {task.supplierOrBuyer && (
                <span
                  style={{
                    fontWeight: 400,
                    fontSize: isYearLarge ? "12px" : small ? "10px" : "12px",
                    color: "#334155",
                    marginLeft: "8px",
                    background: "#e0e7ef",
                    borderRadius: "6px",
                    padding: "2px 8px",
                    maxWidth: "100%",
                    overflow: "hidden",
                    textOverflow: "ellipsis",
                    whiteSpace: "nowrap",
                  }}
                  title={
                    typeof task.supplierOrBuyer === "object"
                      ? task.supplierOrBuyer.name
                      : task.supplierOrBuyer
                  }
                >
                  {typeof task.supplierOrBuyer === "object"
                    ? task.supplierOrBuyer.name
                    : task.supplierOrBuyer}
                </span>
              )}
            </div>
            {task.description && (
              <span
                style={{
                  fontSize: isYearLarge ? "12px" : small ? "10px" : "12px",
                  color: "#64748b",
                  marginLeft: isYearLarge ? "24px" : "20px",
                  marginTop: "2px",
                  wordBreak: "break-word",
                  minWidth: 0,
                  width: "fit-content",
                  maxWidth: "100%",
                }}
              >
                {task.description}
              </span>
            )}
          </div>
        ))}
      </div>
    </div>
  );
}

export default BuyerPlanner;
