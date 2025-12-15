import React, { useState, useEffect } from "react";
import axios from "axios";
import { API_BASE_URL } from "../utils/api";
 
 
 

const Salespurchaseorderapproval = ({ filters }) => {
  const [user, setUser] = useState<any>(null);
  const [orderType, setOrderType] = useState<'purchase' | 'sales'>('purchase');
  
  const [searchTerm, setSearchTerm] = useState('');
  const [statusFilter, setStatusFilter] = useState('pending');
  const [typeFilter, setTypeFilter] = useState<'all' | 'sales' | 'purchase'>('all');
  const [dateFilter, setDateFilter] = useState('all');
 
  const [suppliers, setSuppliers] = useState<any[]>([]);
  const [selectedSupplier, setSelectedSupplier] = useState(null);
  const [buyers, setBuyers] = useState<any[]>([]);
  const [selectedBuyer, setSelectedBuyer] = useState(null);
  const [form, setForm] = useState({
    poNumber: "",
    soNumber: "",
    poDate: "",
    soDate: "",
    deliveryDate: "",
    merchants: {},
    supplier: {},
    buyer: {},
    shippingDetails: {},
    items: [],
    noOfItems: 0,
    poAmount: 0,
    soAmount: 0,
    poAmountWords: "",
    soAmountWords: "",
    totalBeforeTax: 0,
    cgst: 0,
    sgst: 0,
    igst: 0,
    cess: 0,
    totalTax: 0,
    totalAfterTax: 0,
    grandTotal: 0,
    terms: "",
    authorisedSignatory: "",
    logo: "",
  });
  const [showModal, setShowModal] = useState(false);
  const [error, setError] = useState("");
  const [products, setProducts] = useState<any[]>([]);
  const [purchaseOrders, setPurchaseOrders] = useState<any[]>([]);
  const [salesOrders, setSalesOrders] = useState<any[]>([]);
  const [loadingOrders, setLoadingOrders] = useState(false);
  const [mainSupplier, setMainSupplier] = useState<any>(null);
  const [showApproverModal, setShowApproverModal] = useState(false);
  const [approverInfo, setApproverInfo] = useState({ name: "", role: "" });
  const [pendingAction, setPendingAction] = useState(null); // "approve" or "reject"

  // Fetch user, suppliers, buyers, and products on mount
  useEffect(() => {
    const fetchUserAndSuppliersAndProducts = async () => {
      const token = localStorage.getItem("token");
      const userRes = await axios.get(`${API_BASE_URL}/api/users/profile`, {
        headers: { Authorization: `Bearer ${token}` },
      });
      setUser(userRes.data);

      // Fetch suppliers
      const supplierRes = await axios.get(`${API_BASE_URL}/api/supplier`, {
        headers: { Authorization: `Bearer ${token}` },
      });
      setSuppliers(supplierRes.data);

      // Fetch buyers (using suppliers for now, but you can create a separate buyers endpoint)
      setBuyers(supplierRes.data);

      const productRes = await axios.get(`${API_BASE_URL}/api/products`, {
        headers: { Authorization: `Bearer ${token}` },
      });
      setProducts(productRes.data.products || []);
    };
    fetchUserAndSuppliersAndProducts();
  }, []);

  // Fetch purchase and sales orders
  useEffect(() => {
    const fetchOrders = async () => {
      setLoadingOrders(true);
      try {
        const token = localStorage.getItem("token");
        
        // Fetch purchase orders
        const poRes = await axios.get(`${API_BASE_URL}/api/purchase-order`, {
          headers: { Authorization: `Bearer ${token}` },
        });
        setPurchaseOrders(poRes.data.purchaseOrders || poRes.data || []);
        
        // Fetch sales orders
        const soRes = await axios.get(`${API_BASE_URL}/api/sales-order`, {
          headers: { Authorization: `Bearer ${token}` },
        });
        setSalesOrders(soRes.data.salesOrders || soRes.data || []);
      } catch (err) {
        setPurchaseOrders([]);
        setSalesOrders([]);
      }
      setLoadingOrders(false);
    };
    fetchOrders();
  }, []);
 
  // When supplier is selected (for purchase orders)

  // Print function
  const handlePrint = (order: any, type: 'purchase' | 'sales') => {
    const isPurchase = type === 'purchase';
    
    // For purchase orders: use logged-in user as buyer, mainSupplier as supplier
    // For sales orders: use order data as is
    const buyer = isPurchase 
      ? {
          name: user?.name || '',
          address: user?.address || '',
          gstin: user?.gstin || '',
          state: user?.placeOfSupply || '',
          email: user?.email || ''
        }
      : order.buyer;
      
    const supplier = isPurchase && mainSupplier
      ? {
          name: mainSupplier.name || '',
          address: mainSupplier.address || '',
          gstin: mainSupplier.gstin || '',
          state: mainSupplier.placeOfSupply || '',
          email: mainSupplier.email || ''
        }
      : (order.supplier || order.merchants);
    
    // For purchase orders, shipping should be same as buyer address
    // For sales orders, use order shipping details
    const shipping = isPurchase 
      ? {
          address: user?.address || '',
          state: user?.placeOfSupply || '',
          postalCode: user?.postalCode || ''
        }
      : (order.shippingDetails || {});

    const printWindow = window.open('', '_blank');
    if (!printWindow) return;

    const printContent = `
      <!DOCTYPE html>
      <html>
      <head>
        <title>${isPurchase ? 'Purchase Order' : 'Sales Order'} - ${order.poNumber || order.soNumber}</title>
        <style>
          body { font-family: Arial, sans-serif; margin: 24px; color: #222; }
          h2 { margin-bottom: 8px; }
          .flex { display: flex; gap: 16px; }
          .section { margin-bottom: 18px; }
          .box { border: 1px solid #e5e7eb; border-radius: 8px; padding: 12px 16px; background: #fafbfc; }
          .header-row { display: flex; gap: 16px; margin-bottom: 18px; }
          .header-col { flex: 1; }
          .header-col h4 { margin: 0 0 6px 0; font-size: 15px; color: #444; }
          .header-col p { margin: 0; font-size: 13px; }
          .order-details-table { width: 100%; margin-bottom: 16px; }
          .order-details-table td { padding: 4px 8px; font-size: 13px; }
          .items-table { width: 100%; border-collapse: collapse; margin-bottom: 16px; }
          .items-table th, .items-table td { border: 1px solid #e5e7eb; padding: 8px; font-size: 13px; }
          .items-table th { background: #f5f5f5; }
          .totals-table { width: 100%; border-collapse: collapse; margin-top: 8px; }
          .totals-table td { padding: 6px 8px; font-size: 13px; }
          .totals-table .label { text-align: right; }
          .totals-table .value { text-align: right; font-weight: bold; }
          .amount-words { margin: 12px 0; font-size: 13px; }
          .terms { margin-top: 24px; font-size: 13px; }
          .signature { margin-top: 36px; text-align: right; }
          .signature-box { display: inline-block; background: #f5f5f5; padding: 12px 24px; border-radius: 8px; }
          .footer { margin-top: 32px; font-size: 12px; color: #888; }
        </style>
      </head>
      <body>
        <h2>${isPurchase ? 'Purchase Order' : 'Sales Order'}</h2>
        <div class="header-row">
          <div class="header-col box">
            <h4>Name and Address of Buyer</h4>
            <p><b>${buyer?.name || ''}</b></p>
            <p>${buyer?.address || ''}</p>
            <p>${buyer?.email ? `Email: ${buyer.email}` : ''}</p>
            <p>${buyer?.state ? `Place of supply: ${buyer.state}` : ''}</p>
            <p>${buyer?.gstin ? `GSTIN: ${buyer.gstin}` : ''}</p>
          </div>
          <div class="header-col box">
            <h4>Name and Address of Supplier</h4>
            <p><b>${supplier?.name || ''}</b></p>
            <p>${supplier?.address || ''}</p>
            <p>${supplier?.email ? `Email: ${supplier.email}` : ''}</p>
            <p>${supplier?.state ? `Place of supply: ${supplier.state}` : ''}</p>
            <p>${supplier?.gstin ? `GSTIN: ${supplier.gstin}` : ''}</p>
          </div>
          <div class="header-col box">
            <h4>Shipping Details</h4>
            <p>${shipping.address || ''}</p>
            <p>${shipping.state || ''}</p>
            <p>${shipping.postalCode || ''}</p>
          </div>
        </div>

        <table class="order-details-table">
          <tr>
            <td><b>${isPurchase ? 'PO Number' : 'SO Number'}:</b> ${order.poNumber || order.soNumber || ''}</td>
            <td><b>${isPurchase ? 'PO Date' : 'SO Date'}:</b> ${order.poDate || order.soDate || ''}</td>
            <td><b>Delivery Date:</b> ${order.deliveryDate || ''}</td>
          </tr>
          <tr>
            <td><b>No of Items:</b> ${order.noOfItems || order.items?.length || 0}</td>
            <td><b>${isPurchase ? 'PO Amount' : 'SO Amount'}:</b> ₹${(isPurchase ? order.poAmount : order.soAmount)?.toLocaleString('en-IN', {minimumFractionDigits:2}) || '0.00'}</td>
          </tr>
        </table>

        <table class="items-table">
          <thead>
            <tr>
              <th>#</th>
              <th>Description</th>
              <th>HSN/SAC Code</th>
              <th>Quantity</th>
              <th>Stock</th>
              <th>Rate</th>
              <th>Taxable Amount</th>
              <th>Total</th>
            </tr>
          </thead>
          <tbody>
            ${(order.items || []).map((item: any, idx: number) => `
              <tr>
                <td>${idx + 1}</td>
                <td>
                  ${item.itemname || ''}<br/>
                  <span style="font-size:11px;color:#888;">Item ID: ${item.itemId || ''}</span>
                </td>
                <td>${item.hsncode || ''}</td>
                <td>${item.quantity || ''} ${item.unit || ''}</td>
                <td>${item.stock || ''}</td>
                <td>₹${Number(item.rate || 0).toLocaleString('en-IN', {minimumFractionDigits:2})}</td>
                <td>₹${Number(item.taxableAmount || 0).toLocaleString('en-IN', {minimumFractionDigits:2})}</td>
                <td>₹${Number(item.total || 0).toLocaleString('en-IN', {minimumFractionDigits:2})}</td>
              </tr>
            `).join('')}
          </tbody>
        </table>

        <div class="amount-words">
          <b>${isPurchase ? 'PO Amount' : 'SO Amount'}:</b> ${isPurchase ? order.poAmountWords : order.soAmountWords}
        </div>

        <table class="totals-table">
          <tr>
            <td class="label">Total (Before Tax):</td>
            <td class="value">₹${Number(order.totalBeforeTax || 0).toLocaleString('en-IN', {minimumFractionDigits:2})}</td>
          </tr>
          <tr>
            <td class="label">CGST:</td>
            <td class="value">₹${Number(order.cgst || 0).toLocaleString('en-IN', {minimumFractionDigits:2})}</td>
          </tr>
          <tr>
            <td class="label">SGST:</td>
            <td class="value">₹${Number(order.sgst || 0).toLocaleString('en-IN', {minimumFractionDigits:2})}</td>
          </tr>
          <tr>
            <td class="label">IGST:</td>
            <td class="value">₹${Number(order.igst || 0).toLocaleString('en-IN', {minimumFractionDigits:2})}</td>
          </tr>
          <tr>
            <td class="label">CESS:</td>
            <td class="value">₹${Number(order.cess || 0).toLocaleString('en-IN', {minimumFractionDigits:2})}</td>
          </tr>
          <tr>
            <td class="label">Total Tax:</td>
            <td class="value">₹${Number(order.totalTax || 0).toLocaleString('en-IN', {minimumFractionDigits:2})}</td>
          </tr>
          <tr>
            <td class="label"><b>Total (after tax):</b></td>
            <td class="value"><b>₹${Number(order.totalAfterTax || 0).toLocaleString('en-IN', {minimumFractionDigits:2})}</b></td>
          </tr>
          <tr>
            <td class="label"><b>Grand Total:</b></td>
            <td class="value" style="font-size:16px;color:#059669;"><b>₹${Number(order.grandTotal || 0).toLocaleString('en-IN', {minimumFractionDigits:2})}</b></td>
          </tr>
        </table>

        <div class="terms">
          <b>Terms And Conditions:</b><br/>
          ${order.terms || ''}
        </div>

        <div class="signature">
          <div class="signature-box">
            ${order.authorisedSignatory || ''}<br/>
            <span style="font-size:12px;">Authorised Signatory</span>
          </div>
        </div>

        <div class="footer">
          This is a computer generated document.
        </div>
      </body>
      </html>
    `;

    printWindow.document.write(printContent);
    printWindow.document.close();
    printWindow.focus();
    setTimeout(() => printWindow.print(), 300);
  };

  // Filter and search functions
  const filteredPurchaseOrders = purchaseOrders.filter(po => {
    const matchesSearch = po.poNumber?.toLowerCase().includes(searchTerm.toLowerCase()) ||
                         po.merchants?.name?.toLowerCase().includes(searchTerm.toLowerCase());
    const matchesStatus = statusFilter === 'all' || po.status === statusFilter;
    const matchesDate = dateFilter === 'all' || 
                       (dateFilter === 'today' && new Date(po.poDate).toDateString() === new Date().toDateString()) ||
                       (dateFilter === 'week' && new Date(po.poDate) >= new Date(Date.now() - 7 * 24 * 60 * 60 * 1000)) ||
                       (dateFilter === 'month' && new Date(po.poDate) >= new Date(Date.now() - 30 * 24 * 60 * 60 * 1000));
    const matchesType = typeFilter === 'all' || typeFilter === 'purchase';
    return matchesSearch && matchesStatus && matchesDate && matchesType;
  });

  const filteredSalesOrders = salesOrders.filter(so => {
    const matchesSearch = so.soNumber?.toLowerCase().includes(searchTerm.toLowerCase()) ||
                         so.buyer?.name?.toLowerCase().includes(searchTerm.toLowerCase());
    const matchesStatus = statusFilter === 'all' || so.status === statusFilter;
    const matchesDate = dateFilter === 'all' || 
                       (dateFilter === 'today' && new Date(so.soDate).toDateString() === new Date().toDateString()) ||
                       (dateFilter === 'week' && new Date(so.soDate) >= new Date(Date.now() - 7 * 24 * 60 * 60 * 1000)) ||
                       (dateFilter === 'month' && new Date(so.soDate) >= new Date(Date.now() - 30 * 24 * 60 * 60 * 1000));
    const matchesType = typeFilter === 'all' || typeFilter === 'sales';
    return matchesSearch && matchesStatus && matchesDate && matchesType;
  });

  // Unified rows for single table view
  const unifiedRows = [
    ...filteredPurchaseOrders.map(po => ({
      _id: po._id,
      type: 'purchase',
      orderNumber: po.poNumber,
      merchant: po.merchants && po.merchants.name,
      orderDate: po.poDate,
      amount: po.poAmount,
      status: po.status,
      raw: po
    })),
    ...filteredSalesOrders.map(so => ({
      _id: so._id,
      type: 'sales',
      orderNumber: so.soNumber,
      merchant: so.buyer && so.buyer.name,
      orderDate: so.soDate,
      amount: so.soAmount,
      status: so.status,
      raw: so
    }))
  ].sort((a, b) => new Date(b.orderDate || 0).getTime() - new Date(a.orderDate || 0).getTime());

  // Add these handlers inside your component
  const handleApprove = (row: any) => {
    setPendingAction({ ...row, status: "approved" });
    setShowApproverModal(true);
  };

  const handleReject = (row: any) => {
    setPendingAction({ ...row, status: "rejected" });
    setShowApproverModal(true);
  };

  // Use filters.type and filters.status in your filtering logic
  // e.g. setTypeFilter(filters.type) and setStatusFilter(filters.status) in useEffect
  useEffect(() => {
    if (filters) {
      setTypeFilter(filters.type || "all");
      setStatusFilter(filters.status || "all");
    }
  }, [filters]);

  const submitApproval = async () => {
    if (!approverInfo.name || !approverInfo.role) {
      alert("Please fill in all fields.");
      return;
    }
    try {
      const token = localStorage.getItem("token");
      const orderId = pendingAction?._id;
      // Use correct endpoint based on type
      const endpoint =
        pendingAction.type === "purchase"
          ? `${API_BASE_URL}/api/purchase-order/orders/${orderId}/approval`
          : `${API_BASE_URL}/api/sales-order/orders/${orderId}/approval`;

      await axios.post(
        endpoint,
        {
          name: approverInfo.name,
          role: approverInfo.role,
          status: pendingAction?.status,
        },
        {
          headers: { Authorization: `Bearer ${token}` },
        }
      );

      // Update local state for immediate UI feedback
      if (pendingAction.type === "purchase") {
        setPurchaseOrders((prev) =>
          prev.map((po) =>
            po._id === orderId ? { ...po, status: pendingAction.status } : po
          )
        );
      } else {
        setSalesOrders((prev) =>
          prev.map((so) =>
            so._id === orderId ? { ...so, status: pendingAction.status } : so
          )
        );
      }

      setShowApproverModal(false);
      setPendingAction(null);
      setApproverInfo({ name: "", role: "" });
    } catch (err) {
      alert("Failed to submit approval.");
    }
  };

  return (
    <div style={{ padding: 32 }}>
       

      {/* Search and Filter Controls */}
      <div style={{ 
        background: "#fff", 
        borderRadius: "16px", 
        padding: 24, 
        marginBottom: 24,
        boxShadow: "0 8px 32px rgba(0,0,0,0.08)"
      }}>
        <div style={{ display: "flex", gap: 16, alignItems: "center", flexWrap: "wrap" }}>
          <div style={{ flex: 1, minWidth: 200 }}>
            <input
              type="text"
              placeholder="Search orders..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              style={{
                width: "100%",
                padding: "12px 16px",
                border: "1px solid #e2e8f0",
                borderRadius: "8px",
                fontSize: "14px",
              }}
            />
          </div>
          <select
            value={typeFilter}
            onChange={(e) => setTypeFilter(e.target.value as any)}
            style={{
              padding: "12px 16px",
              border: "1px solid #e2e8f0",
              borderRadius: "8px",
              fontSize: "14px",
            }}
          >
            <option value="all">All</option>
            <option value="sales">Sales</option>
            <option value="purchase">Purchase</option>
          </select>
          <select
            value={statusFilter}
            onChange={(e) => setStatusFilter(e.target.value)}
            style={{
              padding: "12px 16px",
              border: "1px solid #e2e8f0",
              borderRadius: "8px",
              fontSize: "14px",
            }}
          >
            <option value="all">All Status</option>
            <option value="pending">Pending</option>
            <option value="approved">Approved</option>
            <option value="rejected">Rejected</option>
          </select>
          <select
            value={dateFilter}
            onChange={(e) => setDateFilter(e.target.value)}
            style={{
              padding: "12px 16px",
              border: "1px solid #e2e8f0",
              borderRadius: "8px",
              fontSize: "14px",
            }}
          >
            <option value="all">All Dates</option>
            <option value="today">Today</option>
            <option value="week">This Week</option>
            <option value="month">This Month</option>
          </select>
        </div>
      </div>

    
      {/* Unified Orders Table */}
      <div style={{
        background: "#fff",
        borderRadius: "16px",
        boxShadow: "0 8px 32px rgba(0,0,0,0.08)",
        marginTop: 32,
        padding: 24,
        overflowX: "auto" // Enable horizontal scroll if needed
      }}>
        <h3 style={{ marginBottom: 16 }}>All Orders</h3>
        {loadingOrders ? (
          <div>Loading...</div>
        ) : unifiedRows.length === 0 ? (
          <div>No orders found.</div>
        ) : (
          <table style={{ width: "100%", minWidth: 1300, borderCollapse: "collapse" }}>
            <thead>
              <tr style={{ background: "#f1f5f9" }}>
                <th style={{ padding: 12, whiteSpace: "nowrap" }}>Order Number</th>
                <th style={{ padding: 12, whiteSpace: "nowrap" }}>Merchant</th>
                <th style={{ padding: 12, whiteSpace: "nowrap" }}>Order Date</th>
                <th style={{ padding: 12, whiteSpace: "nowrap" }}>Amount</th>
                <th style={{ padding: 12, whiteSpace: "nowrap" }}>Status</th>
                <th style={{ padding: 12, whiteSpace: "nowrap" }}>Approver</th>
                <th style={{ padding: 12, whiteSpace: "nowrap" }}>Approval Date</th>
                <th style={{ padding: 12, whiteSpace: "nowrap" }}>Actions</th>
              </tr>
            </thead>
            <tbody>
              {unifiedRows.map((row, idx) => {
                const latestApproval = row.raw.approvals && row.raw.approvals.length > 0
                  ? row.raw.approvals[row.raw.approvals.length - 1]
                  : null;
                return (
                  <tr key={row._id || idx} style={{ background: idx % 2 === 0 ? "#fff" : "#f8fafc" }}>
                    <td style={{ padding: 8 }}>
                      {row.orderNumber}
                      <span style={{
                        marginLeft: 8,
                        fontSize: 12,
                        color: row.type === 'sales' ? '#0d6efd' : '#059669',
                        background: '#f1f5f9',
                        padding: '2px 6px',
                        borderRadius: 6
                      }}>{row.type === 'sales' ? 'Sales' : 'Purchase'}</span>
                    </td>
                    <td style={{ padding: 8 }}>{row.merchant || 'N/A'}</td>
                    <td style={{ padding: 8 }}>{row.orderDate ? new Date(row.orderDate).toLocaleDateString() : ''}</td>
                    <td style={{ padding: 8 }}>₹{Number(row.amount || 0).toFixed(2)}</td>
                    <td style={{ padding: 8 }}>{row.status}</td>
                    <td style={{ padding: 8 }}>
                      {latestApproval ? latestApproval.name : "-"}
                    </td>
                    <td style={{ padding: 8 }}>
                      {latestApproval ? new Date(latestApproval.date).toLocaleString() : "-"}
                    </td>
                    <td style={{ padding: 8 }}>
                     
                    <button
                      style={{
                        padding: "6px 12px",
                        background: "#059669",
                        color: "#fff",
                        border: "none",
                        borderRadius: "8px",
                        cursor: "pointer",
                         marginRight: "10px"
                      }}
                      onClick={() => handlePrint(row.raw, row.type)}
                    >
                      Print
                    </button>
                    <button
                      style={{
                        padding: "6px 12px",
                        background: "#388e3c",
                        color: "#fff",
                        border: "none",
                        borderRadius: "8px",
                        cursor: "pointer",
                        marginRight: "8px",
                        opacity: row.status === "approved" ? 0.5 : 1,
                      }}
                      disabled={row.status === "approved"}
                      onClick={() => handleApprove(row)}
                    >
                      Approve
                    </button>
                    <button
                      style={{
                        padding: "6px 12px",
                        background: "#dc2626",
                        color: "#fff",
                        border: "none",
                        borderRadius: "8px",
                        cursor: "pointer",
                        opacity: row.status === "rejected" ? 0.5 : 1,
                      }}
                      disabled={row.status === "rejected"}
                      onClick={() => handleReject(row)}
                    >
                      Reject
                    </button>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        )}
      </div>

      {/* Approver Modal */}
      {showApproverModal && (
        <div className="modal-overlay">
          <div className="modal-box">
            <h3>Enter Approver Details</h3>
            <input
              placeholder="Approver Name"
              value={approverInfo.name}
              onChange={e => setApproverInfo({ ...approverInfo, name: e.target.value })}
            />
            <input
              placeholder="Approver Role"
              value={approverInfo.role}
              onChange={e => setApproverInfo({ ...approverInfo, role: e.target.value })}
            />
            <div>
              <button onClick={submitApproval}>Submit</button>
              <button onClick={() => setShowApproverModal(false)}>Cancel</button>
            </div>
          </div>
        </div>
      )}
      <style>
{`
.modal-overlay {
  position: fixed;
  top: 0; left: 0; right: 0; bottom: 0;
  background: rgba(0,0,0,0.25);
  z-index: 1000;
  display: flex;
  align-items: center;
  justify-content: center;
}
.modal-box {
  background: #fff;
  border-radius: 12px;
  padding: 32px 24px;
  box-shadow: 0 8px 32px rgba(0,0,0,0.18);
  min-width: 320px;
  max-width: 90vw;
  display: flex;
  flex-direction: column;
  gap: 16px;
}
.modal-box input {
  padding: 10px 14px;
  border: 1px solid #e2e8f0;
  border-radius: 8px;
  font-size: 15px;
}
.modal-box button {
  padding: 10px 18px;
  border-radius: 8px;
  border: none;
  font-weight: 600;
  font-size: 15px;
  cursor: pointer;
  margin-right: 8px;
}
`}
</style>
    </div>
  );
};

export default Salespurchaseorderapproval;