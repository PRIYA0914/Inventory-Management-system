import React, { useEffect, useState } from "react";
import axios from "axios";
import { API_BASE_URL } from "../utils/api";

const movementTypeColor = {
  in: "#059669",
  out: "#dc2626",
};

const StockMovementLog = () => {
  const [logs, setLogs] = useState([]);
  const [search, setSearch] = useState("");
  const [movementType, setMovementType] = useState("all");
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    const fetchLogs = async () => {
      setLoading(true);
      try {
        const token = localStorage.getItem("token");
        const res = await axios.get(`${API_BASE_URL}/api/stock-movements`, {
          headers: { Authorization: `Bearer ${token}` },
        });
        setLogs(res.data);
      } catch (err) {
        setLogs([]);
      }
      setLoading(false);
    };
    fetchLogs();
  }, []);

  useEffect(() => {
    function handleFilter(e) {
      if (e.detail?.movementType) {
        setMovementType(e.detail.movementType);
      }
    }
    window.addEventListener("stock-movement-filter-forward", handleFilter);
    return () =>
      window.removeEventListener("stock-movement-filter-forward", handleFilter);
  }, []);

  const filteredLogs = logs.filter((log) => {
    const matchesSearch =
      log.itemname?.toLowerCase().includes(search.toLowerCase()) ||
      log.itemId?.toLowerCase().includes(search.toLowerCase());
    const matchesType =
      movementType === "all" || log.movementType === movementType;
    return matchesSearch && matchesType;
  });

  return (
    <div
      style={{
        background: "#fff",
        borderRadius: 16,
        boxShadow: "0 8px 32px rgba(0,0,0,0.08)",
        padding: 24,
        marginTop: 32,
      }}
    >
      <h3 style={{ marginBottom: 16 }}>Stock Movement Log</h3>
      <div style={{ display: "flex", gap: 16, marginBottom: 16 }}>
        <input
          type="text"
          placeholder="Search by item name or code..."
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          style={{
            flex: 1,
            padding: "10px 14px",
            border: "1px solid #e2e8f0",
            borderRadius: "8px",
            fontSize: "14px",
          }}
        />
        <select
          value={movementType}
          onChange={(e) => setMovementType(e.target.value)}
          style={{
            padding: "10px 14px",
            border: "1px solid #e2e8f0",
            borderRadius: "8px",
            fontSize: "14px",
          }}
        >
          <option value="all">All Types</option>
          <option value="in">Stock In</option>
          <option value="out">Stock Out</option>
        </select>
      </div>
      {loading ? (
        <div>Loading...</div>
      ) : filteredLogs.length === 0 ? (
        <div>No stock movement logs found.</div>
      ) : (
        <div style={{ overflowX: "auto" }}>
          <table style={{ width: "100%", borderCollapse: "collapse" }}>
            <thead>
              <tr style={{ background: "#f1f5f9" }}>
                <th style={{ padding: 8 }}>Date</th>
                <th style={{ padding: 8 }}>Item Name</th>
                <th style={{ padding: 8 }}>Item Code</th>
                <th style={{ padding: 8 }}>Type</th>
                <th style={{ padding: 8 }}>Opening Stock</th>
                <th style={{ padding: 8 }}>Quantity</th>
                <th style={{ padding: 8 }}>Closing Stock</th>
                <th style={{ padding: 8 }}>Reference</th>
                <th style={{ padding: 8 }}>Note</th>
              </tr>
            </thead>
            <tbody>
              {filteredLogs.map((log, idx) => (
                <tr
                  key={log._id}
                  style={{ background: idx % 2 === 0 ? "#fff" : "#f8fafc" }}
                >
                  <td style={{ padding: 8 }}>
                    {log.date ? new Date(log.date).toLocaleString() : ""}
                  </td>
                  <td style={{ padding: 8 }}>{log.itemname || "-"}</td>
                  <td style={{ padding: 8 }}>{log.itemId || "-"}</td>
                  <td style={{ padding: 8 }}>
                    <span
                      style={{
                        background:
                          movementTypeColor[log.movementType] || "#e5e7eb",
                        color: "#fff",
                        borderRadius: "6px",
                        padding: "2px 10px",
                        fontWeight: 600,
                        fontSize: 13,
                        textTransform: "capitalize",
                      }}
                    >
                      {log.movementType}
                    </span>
                  </td>
                  <td style={{ padding: 8 }}>{log.openingStock ?? "-"}</td>
                  <td style={{ padding: 8 }}>{log.quantity}</td>
                  <td style={{ padding: 8 }}>{log.closingStock ?? "-"}</td>
                  <td style={{ padding: 8 }}>
                    {log.referenceType}
                    <br />
                    <span style={{ fontSize: 12, color: "#64748b" }}>
                      {log.referenceId}
                    </span>
                  </td>
                  <td style={{ padding: 8 }}>{log.note || "-"}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
};

export default StockMovementLog;
