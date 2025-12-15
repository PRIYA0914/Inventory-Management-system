import React, { useEffect, useState } from "react";
import axios from "axios";
import numberToWords from "../utils/numberToWords";
import { API_BASE_URL } from "../utils/api";

const Invoice = () => {
  const [invoices, setInvoices] = useState<any[]>([]);
  const [user, setUser] = useState<any>(null);
  const [showModal, setShowModal] = useState(false);
  const [error, setError] = useState("");
  const [products, setProducts] = useState<any[]>([]);
  const [suppliers, setSuppliers] = useState<any[]>([]);
  const [buyers, setBuyers] = useState<any[]>([]);
  const [selectedBuyer, setSelectedBuyer] = useState(null);
  const [searchTerm, setSearchTerm] = useState('');
  const [statusFilter, setStatusFilter] = useState('all');
  const [dateFilter, setDateFilter] = useState('all');
  const [invoiceType, setInvoiceType] = useState<'sales' | 'purchase' | null>(null);
const [showTypeSelection, setShowTypeSelection] = useState(false);
  const [editInvoiceId, setEditInvoiceId] = useState<string | null>(null);
  const [form, setForm] = useState<any>({
    invoiceNumber: "",
    invoiceDate: "",
    deliveryDate: "",
    merchants: {},
    shippingDetails: {},
    items: [],
    noOfItems: 0,
    invoiceAmount: 0,
    invoiceAmountWords: "",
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
    discount: 0,
      additionalCharges: 0,
    transport: "",
vehicleNo: "",
ewayBillNo: "",
  });

  // Fetch user, suppliers, buyers, and products on mount
useEffect(() => {
  function openCreateSalesInvoice() {
    setInvoiceType('sales');
    if (user) resetForm(user, 'sales');
    setShowModal(true);
  }
  function openCreatePurchaseInvoice() {
    setInvoiceType('purchase');
    if (user) resetForm(user, 'purchase');
    setShowModal(true);
  }
  window.addEventListener("open-create-sales-invoice", openCreateSalesInvoice);
  window.addEventListener("open-create-purchase-invoice", openCreatePurchaseInvoice);
  return () => {
    window.removeEventListener("open-create-sales-invoice", openCreateSalesInvoice);
    window.removeEventListener("open-create-purchase-invoice", openCreatePurchaseInvoice);
  };
}, [user]);
  useEffect(() => {
    const fetchUserAndData = async () => {
      const token = localStorage.getItem("token");
      
      // Fetch user
      const userRes = await axios.get(`${API_BASE_URL}/api/users/profile`, {
        headers: { Authorization: `Bearer ${token}` },
      });
      setUser(userRes.data);

      // Fetch suppliers/buyers
      const supplierRes = await axios.get(`${API_BASE_URL}/api/supplier`, {
        headers: { Authorization: `Bearer ${token}` },
      });
      setSuppliers(supplierRes.data);
      setBuyers(supplierRes.data);

      // Fetch products
      const productRes = await axios.get(`${API_BASE_URL}/api/products`, {
        headers: { Authorization: `Bearer ${token}` },
      });
      setProducts(productRes.data.products || []);
    };
    fetchUserAndData();
  }, []);

  // Fetch all invoices
  useEffect(() => {
    const fetchInvoices = async () => {
      const token = localStorage.getItem("token");
      if (!token) return;
      try {
        const res = await axios.get(`${API_BASE_URL}/api/invoices`, {
          headers: { Authorization: `Bearer ${token}` },
        });
        setInvoices(res.data);
      } catch (err) {
        setInvoices([]);
      }
    };
    fetchInvoices();
  }, []);

  // When buyer is selected
  useEffect(() => {
    if (selectedBuyer) {
      setForm((prev: any) => ({
        ...prev,
        merchants: {
          name: selectedBuyer.name || "",
          address: selectedBuyer.address || "",
          gstin: selectedBuyer.gstin || "",
          state: selectedBuyer.state || "",
          country: selectedBuyer.country || "",
          postalCode: selectedBuyer.postalCode || "",
        },
        shippingDetails: {
          address: selectedBuyer.shippingAddress || selectedBuyer.address || "",
          state: selectedBuyer.state || "",
          country: selectedBuyer.country || "",
          postalCode: selectedBuyer.postalCode || "",
        }
      }));
    }
  }, [selectedBuyer]);

  // Handle form changes
  const handleChange = (e: any) => {
    setForm({ ...form, [e.target.name]: e.target.value });
  };

  // Handle buyer selection
  const handleBuyerSelect = (e: any) => {
    const buyerId = e.target.value;
    const buyer = buyers.find((b) => b._id === buyerId);
    setSelectedBuyer(buyer);
  };

  // Handle item changes
  const handleItemChange = (idx: number, field: string, value: any) => {
    const items = [...form.items];
    items[idx][field] = field === 'rate' || field === 'quantity' ? parseFloat(value) || 0 : value;

    // Recalculate taxableAmount and total for this item
    const qty = Number(items[idx].quantity) || 0;
    const rate = Number(items[idx].rate) || 0;
    const itemTotal = qty * rate;
    const itemCGST = (itemTotal * (Number(items[idx].cgst) || 0)) / 100;
    const itemSGST = (itemTotal * (Number(items[idx].sgst) || 0)) / 100;
    const itemIGST = (itemTotal * (Number(items[idx].igst) || 0)) / 100;
    const itemCess = (itemTotal * (Number(items[idx].cess) || 0)) / 100;
    const itemTax = itemCGST + itemSGST + itemIGST + itemCess;

    items[idx].taxableAmount = itemTotal;
    items[idx].total = itemTotal + itemTax;

    setForm({ ...form, items });
  };

  // Add new item row
const addItem = () => {
  setForm({
    ...form,
    items: [
      ...form.items,
      {
        itemname: "",
        itemId: "",
        hsncode: "",
        quantity: 1,
        unit: "",
        rate: 0,
        cgst: 0,
        sgst: 0,
        igst: 0,
        cess: 0,
        taxableAmount: 0,
        total: 0,
         ownerId: "", 
      },
    ],
  });
};
  // Remove item row
  const removeItem = (idx: number) => {
    const items = [...form.items];
    items.splice(idx, 1);
    setForm({ ...form, items });
  };

  // Calculate totals
const calculateTotals = () => {
  let totalBeforeTax = 0;
  let cgst = 0, sgst = 0, igst = 0, cess = 0, totalTax = 0;

  const updatedItems = form.items.map(item => {
    const qty = Number(item.quantity) || 0;
    const rate = Number(item.rate) || 0;
    const itemTotal = qty * rate;
    
    const itemCGST = (itemTotal * (Number(item.cgst) || 0)) / 100;
    const itemSGST = (itemTotal * (Number(item.sgst) || 0)) / 100;
    const itemIGST = (itemTotal * (Number(item.igst) || 0)) / 100;
    const itemCess = (itemTotal * (Number(item.cess) || 0)) / 100;
    const itemTax = itemCGST + itemSGST + itemIGST + itemCess;

    totalBeforeTax += itemTotal;
    cgst += itemCGST;
    sgst += itemSGST;
    igst += itemIGST;
    cess += itemCess;

    return {
      ...item,
      taxableAmount: itemTotal,
      total: itemTotal + itemTax
    };
  });

  totalTax = cgst + sgst + igst + cess;
  const discount = Number(form.discount) || 0;
  const additionalCharges = Number(form.additionalCharges) || 0;
  const totalAfterDiscount = totalBeforeTax - discount;
  const totalAfterTax = totalAfterDiscount + totalTax;
  const grandTotal = totalAfterTax + additionalCharges;

  return { 
    totalBeforeTax, 
    cgst, sgst, igst, cess, 
    totalTax, 
    totalAfterTax, 
    grandTotal,
    discount,
    additionalCharges,
    updatedItems
  };
};
  // Update totals when items or products change
  useEffect(() => {
    const totals = calculateTotals();
    setForm(prev => ({
      ...prev,
      totalBeforeTax: totals.totalBeforeTax,
      cgst: totals.cgst,
      sgst: totals.sgst,
      igst: totals.igst,
      cess: totals.cess,
      totalTax: totals.totalTax,
      totalAfterTax: totals.totalAfterTax,
      grandTotal: totals.grandTotal,
      invoiceAmount: totals.grandTotal,
      invoiceAmountWords: numberToWords(totals.grandTotal),
    }));
  }, [form.items, products, form.discount, form.additionalCharges]);

  // Get next invoice number
  const getNextInvoiceNumber = async (type: 'sales' | 'purchase') => {
    try {
      const token = localStorage.getItem("token");
      const prefix = type === 'sales' ? 'SINV' : 'PINV';
      const res = await axios.get(`${API_BASE_URL}/api/invoices/last-invoice-number?type=${type}`, {
        headers: { Authorization: `Bearer ${token}` },
      });
      const lastNum = res.data.lastInvoiceNumber;
      if (!lastNum) return `${prefix}-00001`;
      const match = lastNum.match(/(SINV|PINV)-(\d+)/);
      const nextNum = match ? parseInt(match[2], 10) + 1 : 1;
      return `${prefix}-${nextNum.toString().padStart(5, "0")}`;
    } catch {
      return type === 'sales' ? "SINV-00001" : "PINV-00001";
    }
  };

  // Reset form
const resetForm = async (userArg = user, type: 'sales' | 'purchase' | null = invoiceType) => {
  const nextInvoiceNumber = await getNextInvoiceNumber(type || 'sales');
  setForm({
    ...form,
    invoiceNumber: nextInvoiceNumber,
    invoiceDate: "",
    deliveryDate: "",
    merchants: {},
    shippingDetails: {},
    items: [],
    noOfItems: 0,
    invoiceAmount: 0,
    invoiceAmountWords: "",
    totalBeforeTax: 0,
    cgst: 0,
    sgst: 0,
    igst: 0,
    cess: 0,
    totalTax: 0,
    totalAfterTax: 0,
    grandTotal: 0,
    terms: userArg?.saleOrderTerms || "",
    authorisedSignatory: `For ${userArg?.name || ""}`,
    logo: "",
    discount: 0,
    additionalCharges: 0,
    transport: "",
    vehicleNo: "",
    ewayBillNo: "",
  });
  setSelectedBuyer(null);
  setEditInvoiceId(null);
};

  // Handle create/update invoice
  const handleCreate = async () => {
    setError("");
    const token = localStorage.getItem("token");
    try {
      const totals = calculateTotals();
      const finalForm = { 
        ...form, 
        ...totals, 
        noOfItems: form.items.length,
        invoiceType: invoiceType || 'sales',
        status: "completed" // <-- always set status to completed on create/update
      };
      
      if (editInvoiceId) {
        await axios.put(
          `${API_BASE_URL}/api/invoices/${editInvoiceId}`,
          finalForm,
          {
            headers: {
              Authorization: `Bearer ${token}`,
              "Content-Type": "application/json",
            },
          }
        );
      } else {
        await axios.post(
          `${API_BASE_URL}/api/invoices`,
          finalForm,
          {
            headers: {
              Authorization: `Bearer ${token}`,
              "Content-Type": "application/json",
            },
          }
        );
      }
      
      // Refresh invoices
      const res = await axios.get(`${API_BASE_URL}/api/invoices`, {
        headers: { Authorization: `Bearer ${token}` },
      });
      setInvoices(res.data);
      setShowModal(false);
      setEditInvoiceId(null);
    } catch (err: any) {
      setError(err.response?.data?.message || "Failed to save invoice.");
    }
  };

  // Handle edit invoice
  const handleEdit = (invoice: any) => {
    const buyerObj = buyers.find(b => 
      b.name === invoice.merchants?.name || 
      b.gstin === invoice.merchants?.gstin ||
      b._id === invoice.merchants?._id
    ) || null;
    
    setSelectedBuyer(buyerObj);
    setForm({
      ...invoice,
      invoiceDate: invoice.invoiceDate ? new Date(invoice.invoiceDate).toISOString().split("T")[0] : "",
      deliveryDate: invoice.deliveryDate ? new Date(invoice.deliveryDate).toISOString().split("T")[0] : "",
    });
    setEditInvoiceId(invoice._id);
    setShowModal(true);
  };
const handleReturn = async (id: string) => {
  if (!confirm("Are you sure you want to mark this invoice as returned?")) return;
  const token = localStorage.getItem("token");
  try {
    await axios.put(`${API_BASE_URL}/api/invoices/${id}/return`, {}, {
      headers: { Authorization: `Bearer ${token}` },
    });
    setInvoices(invoices.map(q =>
      q._id === id ? { ...q, status: "returned" } : q
    ));
  } catch (err) {
    alert("Failed to return invoice");
  }
};
  // Handle delete invoice
  const handleDelete = async (id: string) => {
    if (!confirm("Are you sure you want to delete this invoice?")) return;
    const token = localStorage.getItem("token");
    try {
      await axios.delete(`${API_BASE_URL}/api/invoices/${id}`, {
        headers: { Authorization: `Bearer ${token}` },
      });
      setInvoices(invoices.filter(q => q._id !== id));
    } catch (err) {
      alert("Failed to delete invoice");
    }
  };

  // Print invoice
const handlePrint = (invoice: any) => {
  const printWindow = window.open('', '_blank');
  if (!printWindow) return;

  const isPurchase = invoice.invoiceType === 'purchase';
  const heading = isPurchase ? 'PURCHASE INVOICE' : 'SALES INVOICE';

  const supplier = isPurchase ? invoice.merchants : user;
  const buyer = isPurchase ? user : invoice.merchants;

  const printContent = `
    <!DOCTYPE html>
    <html>
    <head>
      <title>Invoice - ${invoice.invoiceNumber}</title>
      <style>
        body { 
          font-family: Arial, sans-serif; 
          margin: 0; 
          padding: 20px; 
          color: #000; 
          font-size: 12px;
        }
        .container { 
          border: 2px solid #000; 
          padding: 0;
          max-width: 800px;
          margin: 0 auto;
        }
        .header { 
          background: #4472C4; 
          color: white; 
          padding: 10px; 
          text-align: center;
          margin: 0;
        }
        .header h1 { 
          margin: 0; 
          font-size: 16px; 
          font-weight: bold;
        }
        .company-info { 
          background: #4472C4; 
          color: white; 
          padding: 8px 15px; 
          font-size: 10px;
          text-align: center;
        }
        .invoice-title {
          background: #D9D9D9;
          padding: 8px;
          text-align: center;
          font-weight: bold;
          font-size: 14px;
          border-bottom: 1px solid #000;
        }
        .info-section {
          display: flex;
          border-bottom: 1px solid #000;
        }
        .supplier, .customer, .invoice-details {
          flex: 1;
          padding: 10px;
          border-right: 1px solid #000;
          vertical-align: top;
        }
        .invoice-details {
          border-right: none;
        }
        .section-title {
          font-weight: bold;
          font-size: 11px;
          margin-bottom: 5px;
          text-decoration: underline;
        }
        .items-table {
          width: 100%;
          border-collapse: collapse;
          margin: 0;
        }
        .items-table th {
          background: #4472C4;
          color: white;
          padding: 6px 4px;
          font-size: 10px;
          text-align: center;
          border: 1px solid #000;
          font-weight: bold;
        }
        .items-table td {
          padding: 4px;
          font-size: 10px;
          text-align: center;
          border: 1px solid #000;
        }
        .items-table td:first-child {
          text-align: center;
          width: 30px;
        }
        .items-table td:nth-child(2) {
          text-align: left;
          min-width: 120px;
        }
        .totals-section {
          display: flex;
          margin-top: 0;
          align-items: flex-start;
        }
        .tax-details {
          flex: 1;
          padding: 10px;
          border-right: 1px solid #000;
          border-top: 1px solid #000;
          min-width: 220px;
        }
        .amount-details {
          width: 200px;
          border-top: 1px solid #000;
        }
        .total-row {
          display: flex;
          padding: 4px 10px;
          border-bottom: 1px solid #000;
          font-size: 11px;
        }
        .total-label {
          flex: 1;
          text-align: left;
        }
        .total-value {
          width: 80px;
          text-align: right;
          font-weight: bold;
        }
        .grand-total {
          background: #E7E6E6;
          font-weight: bold;
        }
        .amount-words {
          padding: 8px 10px;
          border-bottom: 1px solid #000;
          font-size: 10px;
          font-style: italic;
        }
        .terms-section {
          padding: 10px;
          border-bottom: 1px solid #000;
        }
        .terms-title {
          font-weight: bold;
          font-size: 11px;
          margin-bottom: 5px;
        }
        .signature-section {
          padding: 10px;
          text-align: right;
          min-height: 60px;
        }
        .company-details {
          font-size: 9px;
          line-height: 1.2;
        }
        .bank-details-section {
          margin: 10px 0 0 0;
          padding: 10px 14px;
          border: 1px solid #374151;
          border-radius: 0;
          background: #fff;
          font-size: 10px;
          max-width: 220px;
          box-shadow: none;
        }
        .bank-details-title {
          font-weight: bold;
          font-size: 11px;
          margin-bottom: 7px;
          color: #1e293b;
        }
        .bank-details-row {
          display: flex;
          flex-direction: column;
          gap: 6px;
        }
        .bank-details-label {
          font-weight: 600;
          color: #374151;
          min-width: 90px;
          display: inline-block;
          font-size: 10px;
        }
        .bank-details-value {
          font-weight: 500;
          color: #111827;
          margin-left: 6px;
          font-size: 10px;
        }
        @media print {
          body { margin: 0; }
          .container { border: 2px solid #000; }
        }
      </style>
    </head>
    <body>
      <div class="container">
        <!-- Header -->
        <div class="header">
          <h1>${user?.name || 'COMPANY NAME'}</h1>
        </div>
        
        <!-- Company Info -->
        <div class="company-info">
          <div class="company-details">
            ${user?.address || 'Company Address'}<br/>
            Email: ${user?.email || 'company@email.com'} | Phone: ${user?.phone || 'Phone Number'}<br/>
            GSTIN: ${user?.gstin || 'GSTIN Number'}
          </div>
        </div>

        <!-- Invoice Title -->
        <div class="invoice-title">
          ${heading}<br/>
          (ORIGINAL FOR RECIPIENT)
        </div>

        <!-- Info Section -->
        <div class="info-section">
          <!-- Supplier -->
          <div class="supplier">
            <div class="section-title">${isPurchase ? 'Supplier' : 'Supplier'}:</div>
            <div><strong>${supplier?.name || ''}</strong></div>
            <div>${supplier?.address || ''}</div>
            <div>GSTIN: ${supplier?.gstin || ''}</div>
            <div>State: ${supplier?.state || ''}</div>
            <div>Email: ${supplier?.email || ''}</div>
          </div>

          <!-- Customer -->
          <div class="customer">
            <div class="section-title">${isPurchase ? 'Buyer' : 'Customer'}:</div>
            <div><strong>${buyer?.name || ''}</strong></div>
            <div>${buyer?.address || ''}</div>
            <div>GSTIN: ${buyer?.gstin || ''}</div>
            <div>State: ${buyer?.state || ''}</div>
            <div>Email: ${buyer?.email || ''}</div>
          </div>

          <!-- Invoice Details -->
          <div class="invoice-details">
            <div style="display: flex; justify-content: space-between; margin-bottom: 4px;">
              <span>Invoice No & Date:</span>
              <span><strong>${invoice.invoiceNumber}</strong></span>
            </div>
            <div style="display: flex; justify-content: space-between; margin-bottom: 4px;">
              <span></span>
              <span>${invoice.invoiceDate ? new Date(invoice.invoiceDate).toLocaleDateString() : ''}</span>
            </div>
            <div style="display: flex; justify-content: space-between; margin-bottom: 4px;">
              <span>Delivery Date:</span>
              <span>${invoice.deliveryDate ? new Date(invoice.deliveryDate).toLocaleDateString() : ''}</span>
            </div>
            <div style="display: flex; justify-content: space-between; margin-bottom: 4px;">
              <span>Transport:</span>
              <span>${invoice.transport || ''}</span>
            </div>
            <div style="display: flex; justify-content: space-between; margin-bottom: 4px;">
              <span>Vehicle No:</span>
              <span>${invoice.vehicleNo || ''}</span>
            </div>
            <div style="display: flex; justify-content: space-between; margin-bottom: 4px;">
              <span>E-Way Bill No:</span>
              <span>${invoice.ewayBillNo || ''}</span>
            </div>
          </div>
        </div>

        <!-- Items Table -->
        <table class="items-table">
          <thead>
            <tr>
              <th>S No</th>
              <th>Particulars</th>
              <th>HSN Code</th>
              <th>Qty</th>
              <th>Unit</th>
              <th>Rate</th>
              <th>CGST %</th>
              <th>CGST Amt</th>
              <th>SGST %</th>
              <th>SGST Amt</th>
              <th>Total Amount</th>
            </tr>
          </thead>
          <tbody>
            ${(invoice.items || []).map((item: any, idx: number) => {
              const cgstAmt = (item.taxableAmount * (item.cgst || 0)) / 100;
              const sgstAmt = (item.taxableAmount * (item.sgst || 0)) / 100;
              return `
                <tr>
                  <td>${idx + 1}</td>
                  <td style="text-align: left;">${item.itemname || ''}</td>
                  <td>${item.hsncode || ''}</td>
                  <td>${item.quantity || ''}</td>
                  <td>${item.unit || 'Pcs'}</td>
                  <td>${Number(item.rate || 0).toFixed(2)}</td>
                  <td>${Number(item.cgst || 0).toFixed(0)}%</td>
                  <td>${cgstAmt.toFixed(2)}</td>
                  <td>${Number(item.sgst || 0).toFixed(0)}%</td>
                  <td>${sgstAmt.toFixed(2)}</td>
                  <td>${Number(item.total || 0).toFixed(2)}</td>
                </tr>
              `;
            }).join('')}
          </tbody>
        </table>

        <!-- Totals Section -->
        <div class="totals-section">
          <!-- Tax Details -->
          <div class="tax-details">
            <div style="display: flex; margin-bottom: 8px;">
              <div style="flex: 1;">
                <div style="font-weight: bold; margin-bottom: 4px;">Taxable Value</div>
                <div>₹${Number(invoice.totalBeforeTax || 0).toFixed(2)}</div>
              </div>
              <div style="flex: 1;">
                <div style="font-weight: bold; margin-bottom: 4px;">Central Tax Rate</div>
                <div>₹${Number(invoice.cgst || 0).toFixed(2)}</div>
              </div>
 
              <div style="flex: 1;">
                <div style="font-weight: bold; margin-bottom: 4px;">State Tax Rate</div>
                <div>₹${Number(invoice.sgst || 0).toFixed(2)}</div>
              </div>
              
              <div style="flex: 1;">
                <div style="font-weight: bold; margin-bottom: 4px;">Total Tax Amount</div>
                <div>₹${Number(invoice.totalTax || 0).toFixed(2)}</div>
              </div>
            </div>
            <div style="font-weight: bold; font-size: 11px; margin-top: 8px;">
              Total: ₹${Number(invoice.grandTotal || 0).toFixed(2)}
            </div>
            <!-- Bank Details Section (smaller, left, white, outlined, not curved) -->
            <div class="bank-details-section">
              <div class="bank-details-title">Bank Details</div>
              <div class="bank-details-row">
                <div>
                  <span class="bank-details-label">Bank Name:</span>
                  <span class="bank-details-value">${user?.bankName || '-'}</span>
                </div>
                <div>
                  <span class="bank-details-label">Account Number:</span>
                  <span class="bank-details-value">${user?.accountNumber || '-'}</span>
                </div>
                <div>
                  <span class="bank-details-label">IFSC Code:</span>
                  <span class="bank-details-value">${user?.ifscCode || '-'}</span>
                </div>
                <div>
                  <span class="bank-details-label">UPI ID:</span>
                  <span class="bank-details-value">${user?.upiId || '-'}</span>
                </div>
              </div>
            </div>
          </div>
          <!-- Amount Details -->
          <div class="amount-details">
            <div class="total-row">
              <div class="total-label">Sub Total</div>
              <div class="total-value">₹${Number(invoice.totalBeforeTax || 0).toFixed(2)}</div>
            </div>
            <div class="total-row">
              <div class="total-label">Discount</div>
              <div class="total-value">₹${Number(invoice.discount || 0).toFixed(2)}</div>
            </div>
            <div class="total-row">
              <div class="total-label">CGST</div>
              <div class="total-value">₹${Number(invoice.cgst || 0).toFixed(2)}</div>
            </div>
            <div class="total-row">
              <div class="total-label">SGST</div>
              <div class="total-value">₹${Number(invoice.sgst || 0).toFixed(2)}</div>
            </div>
            <div class="total-row">
              <div class="total-label">Additional Charges</div>
              <div class="total-value">₹${Number(invoice.additionalCharges || 0).toFixed(2)}</div>
            </div>
            <div class="total-row grand-total">
              <div class="total-label">Total</div>
              <div class="total-value">₹${Number(invoice.grandTotal || 0).toFixed(2)}</div>
            </div>
          </div>
        </div>

        <!-- Amount in Words -->
        <div class="amount-words">
          <strong>Invoice Amount in Words: ${invoice.invoiceAmountWords || 'Zero'} Only</strong>
        </div>

        <!-- Terms & Conditions -->
        <div class="terms-section">
          <div class="terms-title">Terms & Conditions:</div>
          <div style="font-size: 10px;">
            ${invoice.terms || ''}
          </div>
        </div>

        <!-- Signature -->
        <div class="signature-section">
          <div style="font-weight: bold; font-size: 11px; margin-bottom: 20px;">
            ${invoice.authorisedSignatory || `For ${user?.name || 'Company Name'}`}
          </div>
          <div style="font-size: 10px;">
            <strong>Authorised Signatory</strong>
          </div>
        </div>
      </div>
    </body>
    </html>
  `;

  printWindow.document.write(printContent);
  printWindow.document.close();
  printWindow.focus();
  setTimeout(() => printWindow.print(), 300);
};
  // Filter invoices
  const filteredInvoices = invoices.filter(q => {
    const matchesSearch = q.invoiceNumber?.toLowerCase().includes(searchTerm.toLowerCase()) ||
                         q.merchants?.name?.toLowerCase().includes(searchTerm.toLowerCase());
    const matchesStatus = statusFilter === 'all' || q.status === statusFilter;
    const matchesDate = dateFilter === 'all' || 
                       (dateFilter === 'today' && new Date(q.invoiceDate).toDateString() === new Date().toDateString()) ||
                       (dateFilter === 'week' && new Date(q.invoiceDate) >= new Date(Date.now() - 7 * 24 * 60 * 60 * 1000)) ||
                       (dateFilter === 'month' && new Date(q.invoiceDate) >= new Date(Date.now() - 30 * 24 * 60 * 60 * 1000));
    const matchesType = !invoiceType || q.invoiceType === invoiceType;
    return matchesSearch && matchesStatus && matchesDate && matchesType;
  });

  // Open create invoice modal from event
  useEffect(() => {
    function openCreateInvoice() {
      setShowModal(true);
    }
    window.addEventListener("open-create-invoice", openCreateInvoice);
    return () => {
      window.removeEventListener("open-create-invoice", openCreateInvoice);
    };
  }, []);

  return (
    <div style={{ padding: 32 }}>
      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 24 }}>
        <h2 style={{
              fontSize: "28px",
              fontWeight: "700",
              margin: 0,
              background: "linear-gradient(55deg,rgba(0, 0, 0, 1) 4%, rgba(252, 157, 69, 1) 95%)",
              WebkitBackgroundClip: "text",
              backgroundClip: "text",
              color: "transparent",
            }}>Invoices</h2>
        <div style={{ position: 'relative' }}>
          <button
            style={{
              padding: "12px 24px",
              background: "#FC9D45",
              color: "#fff",
              border: "none",
              borderRadius: "8px",
              cursor: "pointer",
              fontSize: "16px",
              fontWeight: "600",
            }}
            onClick={() => setShowTypeSelection(prev => !prev)}
          >
            + Create Invoice
          </button>
          {showTypeSelection && (
            <div style={{
              position: 'absolute',
              right: 0,
              marginTop: 8,
              background: '#fff',
              borderRadius: 8,
              boxShadow: '0 8px 24px rgba(0,0,0,0.12)',
              overflow: 'hidden',
              minWidth: 220,
              zIndex: 10
            }}>
              <button
                style={{ display: 'block', width: '100%', textAlign: 'left', padding: '12px 16px', background: '#fff', border: 'none', cursor: 'pointer' }}
                onClick={async () => {
                  setInvoiceType('sales');
                  setShowTypeSelection(false);
                  if (user) await resetForm(user, 'sales');
                  setShowModal(true);
                }}
              >
                Sales Invoice
              </button>
              <div style={{ height: 1, background: '#f1f5f9' }} />
              <button
                style={{ display: 'block', width: '100%', textAlign: 'left', padding: '12px 16px', background: '#fff', border: 'none', cursor: 'pointer' }}
                onClick={async () => {
                  setInvoiceType('purchase');
                  setShowTypeSelection(false);
                  if (user) await resetForm(user, 'purchase');
                  setShowModal(true);
                }}
              >
                Purchase Invoice
              </button>
            </div>
          )}
        </div>
      </div>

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
              placeholder="Search invoices..."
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
            value={statusFilter}
            onChange={(e) => setStatusFilter(e.target.value)}
            style={{
              padding: "12px 16px",
              border: "1px solid #e2e8f0",
              borderRadius: "8px",
              fontSize: "14px",
            }}
          >
            <option value="all">All</option>
            <option value="completed">Completed</option>
            <option value="returned">Returned</option>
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
          <select
            value={invoiceType || "all"}
            onChange={e => setInvoiceType(e.target.value === "all" ? null : e.target.value as "sales" | "purchase")}
            style={{
              padding: "12px 16px",
              border: "1px solid #e2e8f0",
              borderRadius: "8px",
              fontSize: "14px",
            }}
          >
            <option value="all">All Types</option>
            <option value="sales">Sales</option>
            <option value="purchase">Purchase</option>
          </select>
        </div>
      </div>

      {/* Invoices Table */}
      <div style={{
        background: "#fff",
        borderRadius: "16px",
        boxShadow: "0 8px 32px rgba(0,0,0,0.08)",
        padding: 24,
      }}>
        <h3 style={{ marginBottom: 16 }}>All Invoices</h3>
        {filteredInvoices.length === 0 ? (
          <div>No invoices found.</div>
        ) : (
          <table style={{ width: "100%", borderCollapse: "collapse" }}>
            <thead>
              <tr style={{ background: "#f1f5f9" }}>
                <th style={{ padding: 8, textAlign: "left" }}>Invoice No</th>
                <th style={{ padding: 8, textAlign: "left" }}>Date</th>
                <th style={{ padding: 8, textAlign: "left" }}>Customer</th>
                <th style={{ padding: 8, textAlign: "left" }}>No. of Items</th>
                <th style={{ padding: 8, textAlign: "left" }}>Amount</th>
                <th style={{ padding: 8, textAlign: "left" }}>Status</th>
                <th style={{ padding: 8, textAlign: "left" }}>Actions</th>
              </tr>
            </thead>
            <tbody>
              {filteredInvoices.map((q, idx) => (
                <tr key={q._id} style={{ background: idx % 2 === 0 ? "#fff" : "#f8fafc" }}>
                  <td style={{ padding: 8 }}>
                    {q.invoiceNumber}
                    <span style={{
                      marginLeft: 8,
                      padding: "2px 8px",
                      borderRadius: "6px",
                      background: q.invoiceType === "sales" ? "#e0f2fe" : "#fef9c3",
                      color: q.invoiceType === "sales" ? "#0284c7" : "#b45309",
                      fontSize: "11px",
                      fontWeight: 600,
                      textTransform: "capitalize"
                    }}>
                      {q.invoiceType}
                    </span>
                  </td>
                  <td style={{ padding: 8 }}>{q.invoiceDate ? new Date(q.invoiceDate).toLocaleDateString() : ''}</td>
                  <td style={{ padding: 8 }}>{q.merchants?.name || 'N/A'}</td>
                  <td style={{ padding: 8 }}>{q.noOfItems}</td>
                  <td style={{ padding: 8 }}>₹{Number(q.invoiceAmount || 0).toFixed(2)}</td>
                  <td style={{ padding: 8 }}>
                    <span style={{
                      padding: "4px 8px",
                      borderRadius: "4px",
                      background: q.status === 'completed' ? '#dcfce7' : q.status === 'returned' ? '#fee2e2' : '#f1f5f9',
                      color: q.status === 'completed' ? '#16a34a' : q.status === 'returned' ? '#dc2626' : '#64748b',
                      fontSize: "12px",
                      fontWeight: 600
                    }}>
                      {q.status}
                    </span>
                  </td>
                  <td style={{ padding: 8 }}>
                    <div style={{
    display: "flex",
    flexWrap: "wrap",
    gap: "6px",
    minWidth: 180,
  }}>
    <button
      style={{
        padding: "6px 12px",
        background: "#6366f1",
        color: "#fff",
        border: "none",
        borderRadius: "6px",
        cursor: "pointer",
        fontSize: "12px",
        whiteSpace: "nowrap",
      }}
      onClick={() => handleEdit(q)}
    >
      Edit
    </button>
    <button
      style={{
        padding: "6px 12px",
        background: "#059669",
        color: "#fff",
        border: "none",
        borderRadius: "6px",
        cursor: "pointer",
        fontSize: "12px",
        whiteSpace: "nowrap",
      }}
      onClick={() => handlePrint(q)}
    >
      Print
    </button>
    <button
      style={{
        padding: "6px 12px",
        background: "#f59e0b",
        color: "#fff",
        border: "none",
        borderRadius: "6px",
        cursor: "pointer",
        fontSize: "12px",
        whiteSpace: "nowrap",
      }}
      onClick={() => handleReturn(q._id)}
    >
      Return
    </button>
  </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </div>

      {/* Modal for creating/editing invoice */}
      {showModal && (
        <div
          style={{
            position: "fixed",
            top: 0,
            left: 0,
            right: 0,
            bottom: 0,
            background: "rgba(0,0,0,0.3)",
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
            zIndex: 1000,
          }}
        >
          <div
            style={{
              background: "#fff",
              padding: 32,
              borderRadius: 16,
              width: 900,
              maxWidth: "98vw",
              maxHeight: "90vh",
              overflowY: "auto",
              boxShadow: "0 8px 32px rgba(0,0,0,0.15)",
            }}
          >
            <h3 style={{ marginTop: 0, marginBottom: 24 }}>
              {editInvoiceId ? 'Edit Invoice' : 'Create Invoice'}
            </h3>

            {/* Address sections */}
            <div style={{ display: "flex", gap: 24, marginBottom: 24 }}>
              {/* Supplier */}
              <div style={{ flex: 1, borderRight: "1px solid #e2e8f0", paddingRight: 16 }}>
                <strong>Supplier Details</strong>
                {invoiceType === 'purchase' ? (
                  <>
                    <div>
                      <label>Select Supplier</label>
                      <select
                        value={selectedBuyer?._id || ""}
                        onChange={e => {
                          const supplier = suppliers.find(s => s._id === e.target.value);
                          setSelectedBuyer(supplier);
                          setForm(prev => ({
                            ...prev,
                            supplierName: supplier?.name || "",
                            supplierAddress: supplier?.address || "",
                            supplierGstin: supplier?.gstin || "",
                            supplierPlaceOfSupply: supplier?.placeOfSupply || "",
                          }));
                        }}
                        style={{ width: "100%", marginBottom: 8 }}
                      >
                        <option value="">Select Supplier</option>
                        {suppliers.map((s) => (
                          <option key={s._id} value={s._id}>{s.name}</option>
                        ))}
                      </select>
                    </div>
                    <div>
                      <label>Name</label>
                      <input type="text" value={form.supplierName || ""} disabled style={{ width: "100%", marginBottom: 8 }} />
                    </div>
                    <div>
                      <label>Address</label>
                      <textarea value={form.supplierAddress || ""} disabled style={{ width: "100%", marginBottom: 8 }} />
                    </div>
                    <div>
                      <label>GSTIN</label>
                      <input type="text" value={form.supplierGstin || ""} disabled style={{ width: "100%", marginBottom: 8 }} />
                    </div>
                    <div>
                      <label>Place of Supply</label>
                      <input type="text" value={form.supplierPlaceOfSupply || ""} disabled style={{ width: "100%", marginBottom: 8 }} />
                    </div>
                  </>
                ) : (
                  <>
                    <div>
                      <label>Name</label>
                      <input type="text" value={user?.name || ""} disabled style={{ width: "100%", marginBottom: 8 }} />
                    </div>
                    <div>
                      <label>Address</label>
                      <textarea value={user?.address || ""} disabled style={{ width: "100%", marginBottom: 8 }} />
                    </div>
                    <div>
                      <label>GSTIN</label>
                      <input type="text" value={user?.gstin || ""} disabled style={{ width: "100%", marginBottom: 8 }} />
                    </div>
                    <div>
                      <label>Place of Supply</label>
                      <input type="text" value={user?.placeOfSupply || ""} disabled style={{ width: "100%", marginBottom: 8 }} />
                    </div>
                  </>
                )}
              </div>

              {/* Customer (Buyer) Section */}
              <div style={{ flex: 1, borderRight: "1px solid #e2e8f0", paddingRight: 16, paddingLeft: 16 }}>
                <strong>Customer Details</strong>
                {invoiceType === 'purchase' ? (
                  <>
                    <div>
                      <label>Name</label>
                      <input type="text" value={user?.name || ""} disabled style={{ width: "100%", marginBottom: 8 }} />
                    </div>
                    <div>
                      <label>Address</label>
                      <textarea value={user?.address || ""} disabled style={{ width: "100%", marginBottom: 8 }} />
                    </div>
                    <div>
                      <label>GSTIN</label>
                      <input type="text" value={user?.gstin || ""} disabled style={{ width: "100%", marginBottom: 8 }} />
                    </div>
                  </>
                ) : (
                  <>
                    <div>
                      <label>Select Customer</label>
                      <select
                        value={selectedBuyer?._id || ""}
                        onChange={handleBuyerSelect}
                        style={{ width: "100%", marginBottom: 8 }}
                      >
                        <option value="">Select</option>
                        {buyers.map((b) => (
                          <option key={b._id} value={b._id}>{b.name}</option>
                        ))}
                      </select>
                    </div>
                    <div>
                      <label>Name</label>
                      <input type="text" value={form.merchants?.name || ""} onChange={e => setForm({ ...form, merchants: { ...form.merchants, name: e.target.value } })} style={{ width: "100%", marginBottom: 8 }} />
                    </div>
                    <div>
                      <label>Address</label>
                      <textarea value={form.merchants?.address || ""} onChange={e => setForm({ ...form, merchants: { ...form.merchants, address: e.target.value } })} style={{ width: "100%", marginBottom: 8 }} />
                    </div>
                    <div>
                      <label>GSTIN</label>
                      <input type="text" value={form.merchants?.gstin || ""} onChange={e => setForm({ ...form, merchants: { ...form.merchants, gstin: e.target.value } })} style={{ width: "100%", marginBottom: 8 }} />
                    </div>
                  </>
                )}
              </div>

              {/* Shipping */}
              <div style={{ flex: 1, paddingLeft: 16 }}>
                <strong>Shipping Details</strong>
                <div>
                  <label>Address</label>
                  <textarea value={form.shippingDetails?.address || ""} onChange={e => setForm({ ...form, shippingDetails: { ...form.shippingDetails, address: e.target.value } })} style={{ width: "100%", marginBottom: 8 }} />
                </div>
                <div>
                  <label>State</label>
                  <input type="text" value={form.shippingDetails?.state || ""} onChange={e => setForm({ ...form, shippingDetails: { ...form.shippingDetails, state: e.target.value } })} style={{ width: "100%", marginBottom: 8 }} />
                </div>
                <div>
                  <label>Postal Code</label>
                  <input type="text" value={form.shippingDetails?.postalCode || ""} onChange={e => setForm({ ...form, shippingDetails: { ...form.shippingDetails, postalCode: e.target.value } })} style={{ width: "100%", marginBottom: 8 }} />
                </div>
              </div>
            </div>

            {/* Invoice Details */}
            <div style={{ display: "flex", gap: 24, marginBottom: 24 }}>
              <div style={{ flex: 1 }}>
                <label>Invoice Number</label>
                <input type="text" name="invoiceNumber" value={form.invoiceNumber} disabled style={{ width: "100%", marginBottom: 8 }} />
                <label>Delivery Date</label>
                <input type="date" name="deliveryDate" value={form.deliveryDate} onChange={handleChange} style={{ width: "100%", marginBottom: 8 }} />
                <label>No of Items</label>
                <input type="number" value={form.items.length} disabled style={{ width: "100%", marginBottom: 8 }} />
              </div>
              <div style={{ flex: 1 }}>
                <label>Invoice Date</label>
                <input type="date" name="invoiceDate" value={form.invoiceDate} onChange={handleChange} style={{ width: "100%", marginBottom: 8 }} />
                <label>Invoice Amount</label>
                <input type="number" value={form.invoiceAmount} disabled style={{ width: "100%", marginBottom: 8 }} />
                <label>Amount in Words</label>
                <input type="text" value={form.invoiceAmountWords} disabled style={{ width: "100%", marginBottom: 8 }} />
              </div>
            </div> 
<div style={{ display: "flex", gap: 24, marginBottom: 24 }}>
  <div style={{ flex: 1 }}>
    <label>Transport Details</label>
    <input
      type="text"
      name="transport"
      value={form.transport}
      onChange={handleChange}
      style={{ width: "100%", marginBottom: 8 }}
    />
  </div>
  <div style={{ flex: 1 }}>
    <label>Vehicle No</label>
    <input
      type="text"
      name="vehicleNo"
      value={form.vehicleNo}
      onChange={handleChange}
      style={{ width: "100%", marginBottom: 8 }}
    />
  </div>
  <div style={{ flex: 1 }}>
    <label>E-Way Bill No</label>
    <input
      type="text"
      name="ewayBillNo"
      value={form.ewayBillNo}
      onChange={handleChange}
      style={{ width: "100%", marginBottom: 8 }}
    />
  </div>
</div>

            {/* Items Table */}
            <div style={{ marginBottom: 24 }}>
              <strong>Items</strong>
              <table style={{ width: "100%", borderCollapse: "collapse", marginTop: 8 }}>
                <thead>
                  <tr style={{ background: "#f1f5f9" }}>
                    <th style={{ border: "1px solid #e2e8f0", padding: 8 }}>Description</th>
                    <th style={{ border: "1px solid #e2e8f0", padding: 8 }}>HSN/SAC Code</th>
                    <th style={{ border: "1px solid #e2e8f0", padding: 8 }}>Quantity</th>
                    <th style={{ border: "1px solid #e2e8f0", padding: 8 }}>Unit</th>
                    <th style={{ border: "1px solid #e2e8f0", padding: 8 }}>Rate</th>
                    <th style={{ border: "1px solid #e2e8f0", padding: 8 }}>CGST%</th>
                    <th style={{ border: "1px solid #e2e8f0", padding: 8 }}>SGST%</th>
                    <th style={{ border: "1px solid #e2e8f0", padding: 8 }}>Taxable Amount</th>
                    <th style={{ border: "1px solid #e2e8f0", padding: 8 }}>Total</th>
                    <th style={{ border: "1px solid #e2e8f0", padding: 8 }}>Actions</th>
                  </tr>
                </thead>
                <tbody>
                  {form.items.map((item: any, idx: number) => (
                    <tr key={idx}>
                      <td style={{ border: "1px solid #e2e8f0", padding: 4 }}>
                        <select
                          value={item.itemId}
                          onChange={e => {
                            const prod = products.find(p => p.itemId === e.target.value);
                            handleItemChange(idx, "itemId", e.target.value);
                            if (prod) {
                              handleItemChange(idx, "itemname", prod.name);
                              handleItemChange(idx, "hsncode", prod.hsncode || "");
                              handleItemChange(idx, "unit", prod.unit || "");
                              const rate = prod.salePrice || prod.sellingPrice || prod.purchasePrice || prod.price || 0;
                              handleItemChange(idx, "rate", rate);
                              handleItemChange(idx, "cgst", prod.cgst || 0);
                              handleItemChange(idx, "sgst", prod.sgst || 0);
                              handleItemChange(idx, "igst", prod.igst || 0);
                              handleItemChange(idx, "cess", prod.cess || 0);
                              handleItemChange(idx, "ownerId", prod.ownerId || "");
                            }
                          }}
                          style={{ width: "100%" }}
                        >
                          <option value="">Select Product</option>
                          {products.map(p => (
                            <option key={p.itemId} value={p.itemId}>
                               {p.name} - {p.stock }
                            </option>
                          ))}
                        </select>
                      </td>
                      <td style={{ border: "1px solid #e2e8f0", padding: 4 }}>
                        <input type="text" value={item.hsncode} onChange={e => handleItemChange(idx, "hsncode", e.target.value)} style={{ width: "100%" }} />
                      </td>
                      <td style={{ border: "1px solid #e2e8f0", padding: 4 }}>
                        <input type="number" value={item.quantity} onChange={e => handleItemChange(idx, "quantity", e.target.value)} style={{ width: "100%" }} />
                      </td>
                      <td style={{ border: "1px solid #e2e8f0", padding: 4 }}>
                        <input type="text" value={item.unit} onChange={e => handleItemChange(idx, "unit", e.target.value)} style={{ width: "100%" }} />
                      </td>
                      <td style={{ border: "1px solid #e2e8f0", padding: 4 }}>
                        <input type="number" value={item.rate} onChange={e => handleItemChange(idx, "rate", e.target.value)} style={{ width: "100%" }} />
                      </td>
                      <td style={{ border: "1px solid #e2e8f0", padding: 4 }}>
                        <input type="number" value={item.cgst || 0} onChange={e => handleItemChange(idx, "cgst", e.target.value)} style={{ width: "100%" }} />
                      </td>
                      <td style={{ border: "1px solid #e2e8f0", padding: 4 }}>
                        <input type="number" value={item.sgst || 0} onChange={e => handleItemChange(idx, "sgst", e.target.value)} style={{ width: "100%" }} />
                      </td>
                      <td style={{ border: "1px solid #e2e8f0", padding: 4 }}>
                        <input type="number" value={item.taxableAmount} disabled style={{ width: "100%" }} />
                      </td>
                      <td style={{ border: "1px solid #e2e8f0", padding: 4 }}>
                        <input type="number" value={item.total} disabled style={{ width: "100%" }} />
                      </td>
                      <td style={{ border: "1px solid #e2e8f0", padding: 4 }}>
                        <button onClick={() => removeItem(idx)} style={{ color: "#dc2626", border: "none", background: "none", cursor: "pointer" }}>Remove</button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
              <button onClick={addItem} style={{ marginTop: 8, padding: "6px 16px", background: "#388e3c", color: "#fff", border: "none", borderRadius: "8px", cursor: "pointer" }}>Add Item</button>
            </div>

            {/* Discount and Additional Charges */}
            <div style={{ display: "flex", gap: 24, marginBottom: 24 }}>
              <div style={{ flex: 1 }}>
                <label>Discount</label>
                <input
                  type="number"
                  name="discount"
                  value={form.discount}
                  onChange={e => setForm({ ...form, discount: Number(e.target.value) })}
                  style={{ width: "100%", marginBottom: 8 }}
                  min={0}
                />
              </div>
              <div style={{ flex: 1 }}>
                <label>Additional Charges</label>
                <input
                  type="number"
                  name="additionalCharges"
                  value={form.additionalCharges}
                  onChange={e => setForm({ ...form, additionalCharges: Number(e.target.value) })}
                  style={{ width: "100%", marginBottom: 8 }}
                  min={0}
                />
              </div>
            </div>

            {/* GST & Totals Table */}
            <div style={{ marginBottom: 24 }}>
              <strong>GST & Totals</strong>
              <table style={{ width: "100%", borderCollapse: "collapse", marginTop: 8 }}>
                <tbody>
                  <tr>
                    <td style={{ padding: 8 }}>Total Before Tax:</td>
                    <td style={{ padding: 8, fontWeight: "bold" }}>₹{form.totalBeforeTax.toFixed(2)}</td>
                  </tr>
                  <tr>
                    <td style={{ padding: 8 }}>CGST:</td>
                    <td style={{ padding: 8 }}>₹{form.cgst.toFixed(2)}</td>
                  </tr>
                  <tr>
                    <td style={{ padding: 8 }}>SGST:</td>
                    <td style={{ padding: 8 }}>₹{form.sgst.toFixed(2)}</td>
                  </tr>
                  <tr>
                    <td style={{ padding: 8 }}>IGST:</td>
                    <td style={{ padding: 8 }}>₹{form.igst.toFixed(2)}</td>
                  </tr>
                  <tr>
                    <td style={{ padding: 8 }}>Cess:</td>
                    <td style={{ padding: 8 }}>₹{form.cess.toFixed(2)}</td>
                  </tr>
                  <tr>
                    <td style={{ padding: 8 }}>Total Tax:</td>
                    <td style={{ padding: 8, fontWeight: "bold" }}>₹{form.totalTax.toFixed(2)}</td>
                  </tr>
                  <tr>
                    <td style={{ padding: 8 }}>Discount:</td>
                    <td style={{ padding: 8, color: "red" }}>-₹{form.discount.toFixed(2)}</td>
                  </tr>
                  <tr>
                    <td style={{ padding: 8 }}>Additional Charges:</td>
                    <td style={{ padding: 8, color: "green" }}>+₹{form.additionalCharges.toFixed(2)}</td>
                  </tr>
                  <tr>
                    <td style={{ padding: 8 }}>Grand Total:</td>
                    <td style={{ padding: 8, fontWeight: "bold", color: "#059669" }}>₹{form.grandTotal.toFixed(2)}</td>
                  </tr>
                </tbody>
              </table>
            </div>

            {/* Terms and signature */}
            <div style={{ marginBottom: 24 }}>
              <label>Terms and Conditions</label>
              <textarea name="terms" value={form.terms} onChange={handleChange} style={{ width: "100%", marginBottom: 8, height: 60 }} />
              <label>Authorised Signatory</label>
              <input type="text" name="authorisedSignatory" value={form.authorisedSignatory} onChange={handleChange} style={{ width: "100%", marginBottom: 8 }} />
            </div>

            {error && (
              <div style={{ color: "red", marginBottom: 12, fontSize: 14 }}>
                {error}
              </div>
            )}

            <div style={{ display: "flex", gap: 12, justifyContent: "flex-end" }}>
              <button
                onClick={() => { resetForm(); setShowModal(false); }}
                style={{
                  padding: "8px 16px",
                  background: "#e2e8f0",
                  border: "none",
                  borderRadius: "8px",
                  cursor: "pointer",
                }}
              >
                Cancel
              </button>
              <button
                onClick={handleCreate}
                style={{
                  padding: "8px 16px",
                  background: "#0d6efd",
                  color: "#fff",
                  border: "none",
                  borderRadius: "8px",
                  cursor: "pointer",
                }}
              >
                {editInvoiceId ? 'Update' : 'Create'}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default Invoice;
