import React, { useEffect, useState } from "react";
import axios from "axios";
import numberToWords from "../utils/numberToWords";
import { API_BASE_URL } from "../utils/api";

const Quotation = () => {
  const [quotations, setQuotations] = useState<any[]>([]);
  const [user, setUser] = useState<any>(null);
  const [showModal, setShowModal] = useState(false);
  const [error, setError] = useState("");
  const [products, setProducts] = useState<any[]>([]);
  const [suppliers, setSuppliers] = useState<any[]>([]);
  const [buyers, setBuyers] = useState<any[]>([]);
  const [selectedBuyer, setSelectedBuyer] = useState(null);
  const [searchTerm, setSearchTerm] = useState('');
 
  const [dateFilter, setDateFilter] = useState('all');
  const [editQuotationId, setEditQuotationId] = useState<string | null>(null);
  const [showTypeSelection, setShowTypeSelection] = useState(false);
  const [quotationType, setQuotationType] = useState<'sales' | 'purchase' | null>(null);
  const [form, setForm] = useState<any>({
    quotationNumber: "",
    quotationDate: "",
    deliveryDate: "",
    quotationType: "",
    merchants: {},
    shippingDetails: {},
    items: [],
    noOfItems: 0,
    quotationAmount: 0,
    quotationAmountWords: "",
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
  });
useEffect(() => {
  function openSalesQuotation() {
    setQuotationType('sales');
    setShowModal(true);
  }
  function openPurchaseQuotation() {
    setQuotationType('purchase');
    setShowModal(true);
  }
  window.addEventListener("open-create-sales-quotation", openSalesQuotation);
  window.addEventListener("open-create-purchase-quotation", openPurchaseQuotation);
  return () => {
    window.removeEventListener("open-create-sales-quotation", openSalesQuotation);
    window.removeEventListener("open-create-purchase-quotation", openPurchaseQuotation);
  };
}, []);
  // Fetch user, suppliers, buyers, and products on mount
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

  // Fetch all quotations
  useEffect(() => {
    const fetchQuotations = async () => {
      const token = localStorage.getItem("token");
      if (!token) return;
      try {
        const res = await axios.get(`${API_BASE_URL}/api/quotations`, {
          headers: { Authorization: `Bearer ${token}` },
        });
        setQuotations(res.data);
      } catch (err) {
        setQuotations([]);
      }
    };
    fetchQuotations();
  }, []);

  // When buyer is selected
  useEffect(() => {
    if (selectedBuyer) {
      setForm((prev: any) => ({
        ...prev,
        merchants: {
          name: (selectedBuyer as any).name || "",
          address: (selectedBuyer as any).address || "",
          gstin: (selectedBuyer as any).gstin || "",
          state: (selectedBuyer as any).state || "",
          country: (selectedBuyer as any).country || "",
          postalCode: (selectedBuyer as any).postalCode || "",
        },
        shippingDetails: {
          address: (selectedBuyer as any).shippingAddress || (selectedBuyer as any).address || "",
          state: (selectedBuyer as any).state || "",
          country: (selectedBuyer as any).country || "",
          postalCode: (selectedBuyer as any).postalCode || "",
        }
      }));
    }
  }, [selectedBuyer]);

  // Handle purchase quotation prefill
  useEffect(() => {
    if (quotationType === 'purchase' && user) {
      setForm((prev: any) => ({
        ...prev,
        merchants: {
          name: user.name || "",
          address: user.address || "",
          gstin: user.gstin || "",
          state: user.state || "",
          country: user.country || "",
          postalCode: user.postalCode || "",
        },
        shippingDetails: {
          address: user.address || "",
          state: user.state || "",
          country: user.country || "",
          postalCode: user.postalCode || "",
        }
      }));
    }
  }, [quotationType, user]);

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
      quotationAmount: totals.grandTotal,
      quotationAmountWords: numberToWords(totals.grandTotal),
    }));
  }, [form.items, products, form.discount, form.additionalCharges]);

  // Get next quotation number
  const getNextQuotationNumber = async (type: 'sales' | 'purchase') => {
    try {
      const token = localStorage.getItem("token");
      const prefix = type === 'sales' ? 'SQT' : 'PQT';
      const res = await axios.get(`${API_BASE_URL}/api/quotations?type=${type}`, {
        headers: { Authorization: `Bearer ${token}` },
      });
      // Find the last quotation of this type
      const last = (res.data || []).find((q: any) => q.quotationType === type);
      let lastNum = null;
      if (last) lastNum = last.quotationNumber;
      if (!lastNum) return `${prefix}-00001`;
      const match = lastNum.match(/(SQT|PQT)-(\d+)/);
      const nextNum = match ? parseInt(match[2], 10) + 1 : 1;
      return `${prefix}-${nextNum.toString().padStart(5, "0")}`;
    } catch {
      return type === 'sales' ? "SQT-00001" : "PQT-00001";
    }
  };

  // Reset form
  const resetForm = async (userArg = user, type: 'sales' | 'purchase' | null = null) => {
    const nextQuotationNumber = await getNextQuotationNumber(type || 'sales');
    setForm({
      ...form,
      quotationNumber: nextQuotationNumber,
      quotationDate: "",
      deliveryDate: "",
      quotationType: type || "",
      merchants: {},
      shippingDetails: {},
      items: [],
      noOfItems: 0,
      quotationAmount: 0,
      quotationAmountWords: "",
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
    });
    setSelectedBuyer(null);
    setEditQuotationId(null);
  };

  // Handle create/update quotation
  const handleCreate = async () => {
    setError("");
    const token = localStorage.getItem("token");
    try {
      const totals = calculateTotals();
      const finalForm = { 
        ...form, 
        ...totals, 
        noOfItems: form.items.length,
        quotationType: quotationType || form.quotationType || 'sales' // Ensure quotationType is set
      };
      
      if (editQuotationId) {
        await axios.put(
          `${API_BASE_URL}/api/quotations/${editQuotationId}`,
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
          `${API_BASE_URL}/api/quotations`,
          finalForm,
          {
            headers: {
              Authorization: `Bearer ${token}`,
              "Content-Type": "application/json",
            },
          }
        );
      }
      
      // Refresh quotations
      const res = await axios.get(`${API_BASE_URL}/api/quotations`, {
        headers: { Authorization: `Bearer ${token}` },
      });
      setQuotations(res.data);
      setShowModal(false);
      setEditQuotationId(null);
    } catch (err: any) {
      setError(err.response?.data?.message || "Failed to save quotation.");
    }
  };

  // Handle edit quotation
  const handleEdit = (quotation: any) => {
    const buyerObj = buyers.find(b => 
      b.name === quotation.merchants?.name || 
      b.gstin === quotation.merchants?.gstin ||
      b._id === quotation.merchants?._id
    ) || null;
    
    setSelectedBuyer(buyerObj);
    setQuotationType(quotation.quotationType || 'sales'); // Set the quotation type for editing
    setForm({
      ...quotation,
      quotationDate: quotation.quotationDate ? new Date(quotation.quotationDate).toISOString().split("T")[0] : "",
      deliveryDate: quotation.deliveryDate ? new Date(quotation.deliveryDate).toISOString().split("T")[0] : "",
    });
    setEditQuotationId(quotation._id);
    setShowModal(true);
  };

  // Handle delete quotation
  const handleDelete = async (id: string) => {
    if (!confirm("Are you sure you want to delete this quotation?")) return;
    const token = localStorage.getItem("token");
    try {
      await axios.delete(`${API_BASE_URL}/api/quotations/${id}`, {
        headers: { Authorization: `Bearer ${token}` },
      });
      setQuotations(quotations.filter(q => q._id !== id));
    } catch (err) {
      alert("Failed to delete quotation");
    }
  };

  // Print quotation
const handlePrint = (quotation: any) => {
  const printWindow = window.open('', '_blank');
  if (!printWindow) return;

  const isPurchase = quotation.quotationType === 'purchase';
  const heading = isPurchase ? 'PURCHASE QUOTATION' : 'SALES QUOTATION';

  const supplier = isPurchase ? quotation.merchants : user;
  const buyer = isPurchase ? user : quotation.merchants;

  const printContent = `
  <!DOCTYPE html>
  <html>
  <head>
    <title>Quotation - ${quotation.quotationNumber}</title>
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
      .quotation-title {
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
      .supplier, .customer, .quotation-details {
        flex: 1;
        padding: 10px 12px;
        border-right: 1px solid #000;
        vertical-align: top;
        min-width: 0;
        box-sizing: border-box;
      }
      .quotation-details {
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
      }
      .tax-details {
        flex: 1;
        padding: 10px;
        border-right: 1px solid #000;
        border-top: 1px solid #000;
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
      <div class="company-info">
        <div class="company-details">
          ${user?.address || 'Company Address'}<br/>
          Email: ${user?.email || 'company@email.com'} | Phone: ${user?.phone || 'Phone Number'}<br/>
          GSTIN: ${user?.gstin || 'GSTIN Number'}
        </div>
      </div>
      <div class="quotation-title">
        ${heading}<br/>
        (ORIGINAL FOR RECIPIENT)
      </div>
      <div class="info-section">
        <!-- Supplier -->
        <div class="supplier">
          <div class="section-title">Supplier:</div>
          <div><strong>${isPurchase ? (quotation.merchants?.name || '') : (user?.name || '')}</strong></div>
          <div>${isPurchase ? (quotation.merchants?.address || '') : (user?.address || '')}</div>
          <div>GSTIN: ${isPurchase ? (quotation.merchants?.gstin || '') : (user?.gstin || '')}</div>
          <div>State: ${isPurchase ? (quotation.merchants?.state || '') : (user?.state || '')}</div>
          <div>Email: ${isPurchase ? (quotation.merchants?.email || '') : (user?.email || '')}</div>
        </div>

        <!-- Customer -->
        <div class="customer">
          <div class="section-title">${isPurchase ? 'Buyer' : 'Customer'}:</div>
          <div><strong>${isPurchase ? (user?.name || '') : (quotation.merchants?.name || '')}</strong></div>
          <div>${isPurchase ? (user?.address || '') : (quotation.merchants?.address || '')}</div>
          <div>GSTIN: ${isPurchase ? (user?.gstin || '') : (quotation.merchants?.gstin || '')}</div>
          <div>State: ${isPurchase ? (user?.state || '') : (quotation.merchants?.state || '')}</div>
          <div>Email: ${isPurchase ? (user?.email || '') : (quotation.merchants?.email || '')}</div>
        </div>

        <!-- Quotation Details -->
        <div class="quotation-details">
          <div style="display: flex; justify-content: space-between; margin-bottom: 4px;">
            <span>Quotation No & Date:</span>
            <span><strong>${quotation.quotationNumber}</strong></span>
          </div>
          <div style="display: flex; justify-content: space-between; margin-bottom: 4px;">
            <span></span>
            <span>${new Date(quotation.quotationDate).toLocaleDateString()}</span>
          </div>
          <div style="display: flex; justify-content: space-between; margin-bottom: 4px;">
            <span>Due: ${quotation.deliveryDate ? new Date(quotation.deliveryDate).toLocaleDateString() : 'N/A'}</span>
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
            <th>Unit Disc%</th>
            <th>CGST %</th>
            <th>CGST Amt</th>
            <th>SGST %</th>
            <th>SGST Amt</th>
            <th>Total Amount</th>
          </tr>
        </thead>
        <tbody>
          ${(quotation.items || []).map((item, idx) => {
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
                <td>0%</td>
                <td>${Number(item.cgst || 0).toFixed(0)}%</td>
                <td>${cgstAmt.toFixed(2)}</td>
                <td>${Number(item.sgst || 0).toFixed(0)}%</td>
                <td>${sgstAmt.toFixed(2)}</td>
                <td>${Number(item.total || 0).toFixed(2)}</td>
              </tr>
            `;
          }).join('')}
          ${Array.from({length: Math.max(0, 5 - (quotation.items?.length || 0))}, (_, i) => `
            <tr>
              <td>${(quotation.items?.length || 0) + i + 1}</td>
              <td></td>
              <td></td>
              <td></td>
              <td></td>
              <td></td>
              <td></td>
              <td></td>
              <td></td>
              <td></td>
              <td></td>
              <td></td>
            </tr>
          `).join('')}
        </tbody>
      </table>

      <!-- Totals Section -->
      <div class="totals-section">
        <!-- Tax Details -->
        <div class="tax-details">
          <div style="display: flex; margin-bottom: 8px;">
            <div style="flex: 1;">
              <div style="font-weight: bold; margin-bottom: 4px;">Taxable Value</div>
              <div>₹${Number(quotation.totalBeforeTax || 0).toFixed(2)}</div>
            </div>
            <div style="flex: 1;">
              <div style="font-weight: bold; margin-bottom: 4px;">Central Tax Rate</div>
              <div>2%</div>
            </div>
            <div style="flex: 1;">
              <div style="font-weight: bold; margin-bottom: 4px;">Central Tax Amount</div>
              <div>₹${Number(quotation.cgst || 0).toFixed(2)}</div>
            </div>
            <div style="flex: 1;">
              <div style="font-weight: bold; margin-bottom: 4px;">State Tax Rate</div>
              <div>2%</div>
            </div>
            <div style="flex: 1;">
              <div style="font-weight: bold; margin-bottom: 4px;">State Tax Amount</div>
              <div>₹${Number(quotation.sgst || 0).toFixed(2)}</div>
            </div>
            <div style="flex: 1;">
              <div style="font-weight: bold; margin-bottom: 4px;">Total Tax Amount</div>
              <div>₹${Number(quotation.totalTax || 0).toFixed(2)}</div>
            </div>
          </div>
          <div style="font-weight: bold; font-size: 11px; margin-top: 8px;">
            Total: ₹${Number(quotation.grandTotal || 0).toFixed(2)}
          </div>
        </div>

        <!-- Amount Details -->
        <div class="amount-details">
          <div class="total-row">
            <div class="total-label">Sub Total</div>
            <div class="total-value">₹${Number(quotation.totalBeforeTax || 0).toFixed(2)}</div>
          </div>
          <div class="total-row">
            <div class="total-label">Discount</div>
            <div class="total-value">₹${Number(quotation.discount || 0).toFixed(2)}</div>
          </div>
          <div class="total-row">
            <div class="total-label">CGST</div>
            <div class="total-value">₹${Number(quotation.cgst || 0).toFixed(2)}</div>
          </div>
          <div class="total-row">
            <div class="total-label">SGST</div>
            <div class="total-value">₹${Number(quotation.sgst || 0).toFixed(2)}</div>
          </div>
          <div class="total-row">
            <div class="total-label">Additional Charges</div>
            <div class="total-value">₹${Number(quotation.additionalCharges || 0).toFixed(2)}</div>
          </div>
          <div class="total-row grand-total">
            <div class="total-label">Total</div>
            <div class="total-value">₹${Number(quotation.grandTotal || 0).toFixed(2)}</div>
          </div>
        </div>
      </div>

      <!-- Amount in Words -->
      <div class="amount-words">
           
          <strong>Quotation Amount in Words: ${quotation.quotationAmountWords || 'Zero'} Only</strong>
        </div>

        <!-- Terms & Conditions -->
        <div class="terms-section">
          <div class="terms-title">Terms & Conditions:</div>
          <div style="font-size: 10px;">
            ${quotation.terms }
          </div>
        </div>

  

        <!-- Signature -->
        <div class="signature-section">
          <div style="font-weight: bold; font-size: 11px; margin-bottom: 20px;">
            ${quotation.authorisedSignatory || `For ${user?.name || 'Company Name'}`}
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

const filteredQuotations = quotations.filter(q => {
  const matchesSearch = q.quotationNumber?.toLowerCase().includes(searchTerm.toLowerCase()) ||
                       q.merchants?.name?.toLowerCase().includes(searchTerm.toLowerCase());
  
  const matchesDate = dateFilter === 'all' || 
                     (dateFilter === 'today' && new Date(q.quotationDate).toDateString() === new Date().toDateString()) ||
                     (dateFilter === 'week' && new Date(q.quotationDate) >= new Date(Date.now() - 7 * 24 * 60 * 60 * 1000)) ||
                     (dateFilter === 'month' && new Date(q.quotationDate) >= new Date(Date.now() - 30 * 24 * 60 * 60 * 1000));
  const matchesType = !quotationType || q.quotationType === quotationType;
  return matchesSearch && matchesDate && matchesType;
});

  // Listen for open-create-quotation event
  useEffect(() => {
    function openCreateQuotation() {
      setShowModal(true);
    }
    window.addEventListener("open-create-quotation", openCreateQuotation);
    return () => {
      window.removeEventListener("open-create-quotation", openCreateQuotation);
    };
  }, []);

  return (
    <div style={{ padding: 32 }}>
      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 24, position: 'relative' }}>
        <h2 style={{
              fontSize: "28px",
              fontWeight: "700",
              margin: 0,
              background: "linear-gradient(84deg,rgba(8, 15, 69, 1) 0%, rgba(25, 156, 255, 1) 100%)",
              WebkitBackgroundClip: "text",
              backgroundClip: "text",
              color: "transparent",
            }}>Quotations</h2>
        <div style={{ position: 'relative' }}>
          <button
            style={{
              padding: "12px 24px",
              background: "#0d6efd",
              color: "#fff",
              border: "none",
              borderRadius: "8px",
              cursor: "pointer",
              fontSize: "16px",
              fontWeight: "600",
            }}
            onClick={() => setShowTypeSelection(prev => !prev)}
          >
            + Create Quotation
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
                  setQuotationType('sales');
                  setShowTypeSelection(false);
                  if (user) await resetForm(user, 'sales');
                  setShowModal(true);
                }}
              >
                Sales Quotation
              </button>
              <div style={{ height: 1, background: '#f1f5f9' }} />
              <button
                style={{ display: 'block', width: '100%', textAlign: 'left', padding: '12px 16px', background: '#fff', border: 'none', cursor: 'pointer' }}
                onClick={async () => {
                  setQuotationType('purchase');
                  setShowTypeSelection(false);
                  if (user) await resetForm(user, 'purchase');
                  setShowModal(true);
                }}
              >
                Purchase Quotation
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
              placeholder="Search quotations..."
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
            value={quotationType || "all"}
            onChange={e => setQuotationType(e.target.value === "all" ? null : e.target.value as "sales" | "purchase")}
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

      {/* Quotations Table */}
      <div style={{
        background: "#fff",
        borderRadius: "16px",
        boxShadow: "0 8px 32px rgba(0,0,0,0.08)",
        padding: 24,
      }}>
        <h3 style={{ marginBottom: 16 }}>All Quotations</h3>
        {filteredQuotations.length === 0 ? (
          <div>No quotations found.</div>
        ) : (
          <table style={{ width: "100%", borderCollapse: "collapse" }}>
            <thead>
              <tr style={{ background: "#f1f5f9" }}>
                <th style={{ padding: 8, textAlign: "left" }}>Quotation No</th>
                <th style={{ padding: 8, textAlign: "left" }}>Date</th>
                <th style={{ padding: 8, textAlign: "left" }}>Customer</th>
                <th style={{ padding: 8, textAlign: "left" }}>No. of Items</th>
                <th style={{ padding: 8, textAlign: "left" }}>Amount</th>
                
                <th style={{ padding: 8, textAlign: "left" }}>Actions</th>
              </tr>
            </thead>
            <tbody>
              {filteredQuotations.map((q, idx) => (
                <tr key={q._id} style={{ background: idx % 2 === 0 ? "#fff" : "#f8fafc" }}>
                  <td style={{ padding: 8 }}>
                    {q.quotationNumber}
                    <span style={{
                      marginLeft: 8,
                      padding: "2px 8px",
                      borderRadius: "6px",
                      background: q.quotationType === "sales" ? "#e0f2fe" : "#fef9c3",
                      color: q.quotationType === "sales" ? "#0284c7" : "#b45309",
                      fontSize: "11px",
                      fontWeight: 600,
                      textTransform: "capitalize"
                    }}>
                      {q.quotationType}
                    </span>
                  </td>
                  <td style={{ padding: 8 }}>{q.quotationDate ? new Date(q.quotationDate).toLocaleDateString() : ''}</td>
                  <td style={{ padding: 8 }}>{q.merchants?.name || 'N/A'}</td>
                  <td style={{ padding: 8 }}>{q.noOfItems}</td>
                  <td style={{ padding: 8 }}>₹{Number(q.quotationAmount || 0).toFixed(2)}</td>
                  
                  <td style={{ padding: 8 }}>
                    <button
                      style={{
                        padding: "6px 12px",
                        background: "#6366f1",
                        color: "#fff",
                        border: "none",
                        borderRadius: "6px",
                        cursor: "pointer",
                        marginRight: "8px",
                        fontSize: "12px"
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
                        marginRight: "8px",
                        fontSize: "12px"
                      }}
                      onClick={() => handlePrint(q)}
                    >
                      Print
                    </button>
                    <button
                      style={{
                        padding: "6px 12px",
                        background: "#dc2626",
                        color: "#fff",
                        border: "none",
                        borderRadius: "6px",
                        cursor: "pointer",
                        fontSize: "12px"
                      }}
                      onClick={() => handleDelete(q._id)}
                    >
                      Delete
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </div>

      {/* Type Selection Modal */}
    

      {/* Modal for creating/editing quotation */}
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
              {editQuotationId ? 'Edit Quotation' : 'Create Quotation'}
            </h3>

            {/* Address sections */}
            <div style={{ display: "flex", gap: 24, marginBottom: 24 }}>
              {/* Supplier/Buyer field - changes based on quotation type */}
              <div style={{ flex: 1, borderRight: "1px solid #e2e8f0", paddingRight: 16 }}>
                <strong>{quotationType === 'purchase' ? 'Supplier Details' : 'Supplier Details'}</strong>
                {quotationType === 'purchase' ? (
                  // For purchase quotations, allow supplier selection
                  <>
                    <div>
                      <label>Select Supplier</label>
                      <select
                        value={(selectedBuyer as any)?._id || ""}
                        onChange={handleBuyerSelect}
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
                      <input 
                        type="text" 
                        value={form.shippingDetails?.supplierName || (selectedBuyer as any)?.name || ""} 
                        onChange={e => setForm({ ...form, shippingDetails: { ...form.shippingDetails, supplierName: e.target.value } })} 
                        style={{ width: "100%", marginBottom: 8 }} 
                      />
                    </div>
                    <div>
                      <label>Address</label>
                      <textarea 
                        value={form.shippingDetails?.supplierAddress || (selectedBuyer as any)?.address || ""} 
                        onChange={e => setForm({ ...form, shippingDetails: { ...form.shippingDetails, supplierAddress: e.target.value } })} 
                        style={{ width: "100%", marginBottom: 8 }} 
                      />
                    </div>
                    <div>
                      <label>GSTIN</label>
                      <input 
                        type="text" 
                        value={form.shippingDetails?.supplierGstin || (selectedBuyer as any)?.gstin || ""} 
                        onChange={e => setForm({ ...form, shippingDetails: { ...form.shippingDetails, supplierGstin: e.target.value } })} 
                        style={{ width: "100%", marginBottom: 8 }} 
                      />
                    </div>
                  </>
                ) : (
                  // For sales quotations, show current user as supplier (non-editable)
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

              {/* Customer/Buyer field - changes based on quotation type */}
              <div style={{ flex: 1, borderRight: "1px solid #e2e8f0", paddingRight: 16, paddingLeft: 16 }}>
                <strong>{quotationType === 'purchase' ? 'Buyer Details ' : 'Customer Details'}</strong>
                {quotationType === 'purchase' ? (
                  // For purchase quotations, show current user as buyer (non-editable)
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
                  // For sales quotations, allow customer selection
                  <>
                    <div>
                      <label>Select Customer</label>
                      <select
                        value={(selectedBuyer as any)?._id || ""}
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

            {/* Quotation Details */}
            <div style={{ display: "flex", gap: 24, marginBottom: 24 }}>
              <div style={{ flex: 1 }}>
                <label>Quotation Number</label>
                <input type="text" name="quotationNumber" value={form.quotationNumber} disabled style={{ width: "100%", marginBottom: 8 }} />
                <label>Delivery Date</label>
                <input type="date" name="deliveryDate" value={form.deliveryDate} onChange={handleChange} style={{ width: "100%", marginBottom: 8 }} />
                <label>No of Items</label>
                <input type="number" value={form.items.length} disabled style={{ width: "100%", marginBottom: 8 }} />
              </div>
              <div style={{ flex: 1 }}>
                <label>Quotation Date</label>
                <input type="date" name="quotationDate" value={form.quotationDate} onChange={handleChange} style={{ width: "100%", marginBottom: 8 }} />
                <label>Quotation Amount</label>
                <input type="number" value={form.quotationAmount} disabled style={{ width: "100%", marginBottom: 8 }} />
                <label>Amount in Words</label>
                <input type="text" value={form.quotationAmountWords} disabled style={{ width: "100%", marginBottom: 8 }} />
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
                              // Assign ownerId from product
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

            {/* Discount and Additional Charges - move this block ABOVE GST & Totals Table */}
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
                onClick={() => { 
                  resetForm(); 
                  setShowModal(false); 
                  setQuotationType(null); 
                  setSelectedBuyer(null);
                }}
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
                {editQuotationId ? 'Update' : 'Create'}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default Quotation;
