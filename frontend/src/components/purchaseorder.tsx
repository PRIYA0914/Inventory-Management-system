import React, { useState, useEffect } from "react";
import axios from "axios";
import { API_BASE_URL } from "../utils/api";
 
import numberToWords from "../utils/numberToWords";

 

const PurchaseOrder = () => {
  const [user, setUser] = useState<any>(null);
  const [orderType, setOrderType] = useState<'purchase' | 'sales'>('purchase');
  const [showCreateDropdown, setShowCreateDropdown] = useState(false);
  const [searchTerm, setSearchTerm] = useState('');
  const [statusFilter, setStatusFilter] = useState('all');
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
  const [editPOId, setEditPOId] = useState<string | null>(null);
  const [editSOId, setEditSOId] = useState<string | null>(null);
  const [mainSupplier, setMainSupplier] = useState<any>(null);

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
 useEffect(() => {
  function openCreateSalesOrder() {
    setOrderType('sales');
    if (user) resetForm(user, 'sales');
    setShowModal(true);
  }
  function openCreatePurchaseOrder() {
    setOrderType('purchase');
    if (user) resetForm(user, 'purchase');
    setShowModal(true);
  }
  window.addEventListener("open-create-sales-order", openCreateSalesOrder);
  window.addEventListener("open-create-purchase-order", openCreatePurchaseOrder);
  return () => {
    window.removeEventListener("open-create-sales-order", openCreateSalesOrder);
    window.removeEventListener("open-create-purchase-order", openCreatePurchaseOrder);
  };
}, [user]);
  // When supplier is selected (for purchase orders)
  useEffect(() => {
    if (selectedSupplier && orderType === 'purchase') {
      setForm((prev: any) => ({
        ...prev,
        supplier: {
          name: selectedSupplier.name || "",
          address: selectedSupplier.address || "",
          gstin: selectedSupplier.gstin || "",
          state: selectedSupplier.state || "",
          country: selectedSupplier.country || "",
          postalCode: selectedSupplier.postalCode || "",
        },
        merchants: {
          name: selectedSupplier.name || "",
          address: selectedSupplier.address || "",
          gstin: selectedSupplier.gstin || "",
          state: selectedSupplier.state || "",
          country: selectedSupplier.country || "",
          postalCode: selectedSupplier.postalCode || "",
        },
        shippingDetails: {
          address: selectedSupplier.shippingAddress || selectedSupplier.address || "",
          state: selectedSupplier.state || "",
          country: selectedSupplier.country || "",
          postalCode: selectedSupplier.postalCode || "",
        }
      }));
    }
  }, [selectedSupplier, orderType]);

  // When buyer is selected (for sales orders)
  useEffect(() => {
    if (selectedBuyer && orderType === 'sales') {
      setForm((prev: any) => ({
        ...prev,
        buyer: {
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
  }, [selectedBuyer, orderType]);

  // Handle form changes
  const handleChange = (e: any) => {
    setForm({ ...form, [e.target.name]: e.target.value });
  };

  // Handle supplier selection
  const handleSupplierSelect = (e: any) => {
    const supplierId = e.target.value;
    const supplier = suppliers.find((s) => s._id === supplierId);
    setSelectedSupplier(supplier);
  };

  // Handle buyer selection
  const handleBuyerSelect = (e: any) => {
    const buyerId = e.target.value;
    const buyer = buyers.find((b) => b._id === buyerId);
    setSelectedBuyer(buyer);
  };

  // Handle item changes (for simplicity, just one item for now)
  const handleItemChange = (idx: number, field: string, value: any) => {
    const items = [...form.items];
    items[idx][field] = value;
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
          taxableAmount: 0,
          total: 0,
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

    form.items.forEach(item => {
      const prod = products.find(p => p.itemId === item.itemId);
      if (!prod) return;
      const qty = Number(item.quantity) || 0;
      const rate = Number(item.rate) || Number(prod.purchasePrice) || 0;
      const itemTotal = qty * rate;
      item.taxableAmount = itemTotal;

      // Calculate taxes for this item
      const itemCGST = (itemTotal * (Number(prod.cgst) || 0)) / 100;
      const itemSGST = (itemTotal * (Number(prod.sgst) || 0)) / 100;
      const itemIGST = (itemTotal * (Number(prod.igst) || 0)) / 100;
      const itemCess = (itemTotal * (Number(prod.cess) || 0)) / 100;
      const itemTax = itemCGST + itemSGST + itemIGST + itemCess;

      item.total = itemTotal + itemTax; // <-- FIX: set item total

      totalBeforeTax += itemTotal;
      cgst += itemCGST;
      sgst += itemSGST;
      igst += itemIGST;
      cess += itemCess;
    });

    totalTax = cgst + sgst + igst + cess;
    const totalAfterTax = totalBeforeTax + totalTax;
    const grandTotal = totalAfterTax;

    return { totalBeforeTax, cgst, sgst, igst, cess, totalTax, totalAfterTax, grandTotal };
  };

  // Handle create order
  const handleCreate = async () => {
    setError("");
    const token = localStorage.getItem("token");
    try {
      // Set the stock field for each item based on the current product stock
      const itemsWithStock = form.items.map(item => {
        const prod = products.find(p => p.itemId === item.itemId);
        return {
          ...item,
          stock: prod ? prod.stock : 0
        };
      });

      const totals = calculateTotals();
      const finalForm = { 
        ...form, 
        ...totals, 
        noOfItems: form.items.length,
        items: itemsWithStock // <-- use items with stock
      };
      
      if (orderType === 'purchase') {
      if (editPOId) {
        await axios.put(
          `${API_BASE_URL}/api/purchase-order/${editPOId}`,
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
          `${API_BASE_URL}/api/purchase-order`,
          finalForm,
          {
            headers: {
              Authorization: `Bearer ${token}`,
              "Content-Type": "application/json",
            },
          }
        );
      }
      // Refresh purchase orders
      const res = await axios.get(`${API_BASE_URL}/api/purchase-order`, {
        headers: { Authorization: `Bearer ${token}` },
      });
      setPurchaseOrders(res.data.purchaseOrders || res.data || []);
      } else {
        if (editSOId) {
          await axios.put(
            `${API_BASE_URL}/api/sales-order/${editSOId}`,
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
            `${API_BASE_URL}/api/sales-order`,
            finalForm,
            {
              headers: {
                Authorization: `Bearer ${token}`,
                "Content-Type": "application/json",
              },
            }
          );
        }
        // Refresh sales orders
        const res = await axios.get(`${API_BASE_URL}/api/sales-order`, {
          headers: { Authorization: `Bearer ${token}` },
        });
        setSalesOrders(res.data.salesOrders || res.data || []);
      }
      
      setShowModal(false);
      setEditPOId(null);
      setEditSOId(null);
    } catch (err: any) {
      setError(err.response?.data?.message || `Failed to save ${orderType} order.`);
    }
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
      poAmount: orderType === 'purchase' ? totals.grandTotal : prev.poAmount,
      soAmount: orderType === 'sales' ? totals.grandTotal : prev.soAmount,
      poAmountWords: orderType === 'purchase' ? numberToWords(totals.grandTotal) : prev.poAmountWords,
      soAmountWords: orderType === 'sales' ? numberToWords(totals.grandTotal) : prev.soAmountWords,
    }));
    // eslint-disable-next-line
  }, [form.items, products, orderType]);

  // Handle edit purchase order
  const handleEditPO = (po: any) => {
    setOrderType('purchase');
    // Find supplier object from suppliers list
    const supplierObj = suppliers.find(s => s._id === (po.supplier?._id || po.supplier?._id || po.supplier));
    setSelectedSupplier(supplierObj || null);

    setForm({
      ...po,
      poDate: po.poDate ? new Date(po.poDate).toISOString().split("T")[0] : "",
      deliveryDate: po.deliveryDate ? new Date(po.deliveryDate).toISOString().split("T")[0] : "",
      supplier: supplierObj
        ? {
            name: supplierObj.name || "",
            address: supplierObj.address || "",
            gstin: supplierObj.gstin || "",
            state: supplierObj.state || "",
            country: supplierObj.country || "",
            postalCode: supplierObj.postalCode || "",
          }
        : {
            name: "",
            address: "",
            gstin: "",
            state: "",
            country: "",
            postalCode: "",
          },
      merchants: po.merchants || {},
      shippingDetails: po.shippingDetails || {},
      items: po.items || [],
      poAmount: po.poAmount || 0,
      poAmountWords: po.poAmountWords || "",
      totalBeforeTax: po.totalBeforeTax || 0,
      cgst: po.cgst || 0,
      sgst: po.sgst || 0,
      igst: po.igst || 0,
      cess: po.cess || 0,
      totalTax: po.totalTax || 0,
      totalAfterTax: po.totalAfterTax || 0,
      grandTotal: po.grandTotal || 0,
      terms: po.terms || "",
      authorisedSignatory: po.authorisedSignatory || "",
      logo: po.logo || "",
    });
    setEditPOId(po._id);
    setEditSOId(null);
    setShowModal(true);
  };

  // Handle edit sales order
  const handleEditSO = (so: any) => {
    setOrderType('sales');
    
    // For sales orders, the buyer object is stored directly in the order
    // Try to find a matching buyer in the buyers list, or use the stored buyer data
    const buyerObj = buyers.find(b => 
      b.name === so.buyer?.name || 
      b.gstin === so.buyer?.gstin ||
      b._id === so.buyer?._id
    ) || null;
    
    setSelectedBuyer(buyerObj);

    setForm({
      ...so,
      soDate: so.soDate ? new Date(so.soDate).toISOString().split("T")[0] : "",
      deliveryDate: so.deliveryDate ? new Date(so.deliveryDate).toISOString().split("T")[0] : "",
      buyer: {
        name: so.buyer?.name || "",
        address: so.buyer?.address || "",
        gstin: so.buyer?.gstin || "",
        state: so.buyer?.state || "",
        country: so.buyer?.country || "",
        postalCode: so.buyer?.postalCode || "",
      },
      supplier: so.supplier || {},
      shippingDetails: so.shippingDetails || {},
      items: so.items || [],
      soAmount: so.soAmount || 0,
      soAmountWords: so.soAmountWords || "",
      totalBeforeTax: so.totalBeforeTax || 0,
      cgst: so.cgst || 0,
      sgst: so.sgst || 0,
      igst: so.igst || 0,
      cess: so.cess || 0,
      totalTax: so.totalTax || 0,
      totalAfterTax: so.totalAfterTax || 0,
      grandTotal: so.grandTotal || 0,
      terms: so.terms || "",
      authorisedSignatory: so.authorisedSignatory || "",
      logo: so.logo || "",
    });
    setEditSOId(so._id);
    setEditPOId(null);
    setShowModal(true);
  };

  const getNextPONumber = async () => {
    try {
      const token = localStorage.getItem("token");
      const res = await axios.get(`${API_BASE_URL}/api/purchase-order/last-po-number`, {
        headers: { Authorization: `Bearer ${token}` }
    });
      const lastNum = res.data.lastPONumber;
      if (!lastNum) return "PO00001";
      const match = lastNum.match(/PO(\d+)/);
      const nextNum = match ? parseInt(match[1], 10) + 1 : 1;
      return `PO${nextNum.toString().padStart(5, "0")}`;
    } catch {
      return "PO00001";
    }
  };

  const getNextSONumber = async () => {
    try {
      const token = localStorage.getItem("token");
      const res = await axios.get(`${API_BASE_URL}/api/sales-order/last-so-number`, {
        headers: { Authorization: `Bearer ${token}` }
    });
      const lastNum = res.data.lastSONumber;
      if (!lastNum) return "SO00001";
      const match = lastNum.match(/SO(\d+)/);
      const nextNum = match ? parseInt(match[1], 10) + 1 : 1;
      return `SO${nextNum.toString().padStart(5, "0")}`;
    } catch {
      return "SO00001";
    }
  };

  const resetForm = async (userArg = user, orderTypeArg = orderType) => {
    const nextPONumber = await getNextPONumber();
    const nextSONumber = await getNextSONumber();

    if (orderTypeArg === 'purchase') {
      setForm({
        poNumber: nextPONumber,
        soNumber: "",
        poDate: "",
        soDate: "",
        deliveryDate: "",
        merchants: {
          name: userArg?.name || "",
          address: userArg?.address || "",
          gstin: userArg?.gstin || "",
          state: userArg?.placeOfSupply || "",
          country: "",
          postalCode: userArg?.postalCode || "",
        },
        supplier: {
          name: "",
          address: "",
          gstin: "",
          state: "",
          country: "",
          postalCode: "",
        },
        buyer: {},
        shippingDetails: {
          address: userArg?.address || "",
          state: userArg?.placeOfSupply || "",
          country: "",
          postalCode: userArg?.postalCode || "",
        },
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
        terms: userArg?.saleOrderTerms || "",
        authorisedSignatory: `For ${userArg?.name || ""}`,
        logo: "",
      });
      setSelectedSupplier(null);
      setSelectedBuyer(null);
    } else {
      setForm({
        poNumber: "",
        soNumber: nextSONumber,
        poDate: "",
        soDate: "",
        deliveryDate: "",
        merchants: {},
        supplier: {
          name: userArg?.name || "",
          address: userArg?.address || "",
          gstin: userArg?.gstin || "",
          state: userArg?.placeOfSupply || "",
          country: "",
          postalCode: userArg?.postalCode || "",
        },
        buyer: {
          name: "",
          address: "",
          gstin: "",
          state: "",
          country: "",
          postalCode: "",
        },
        shippingDetails: {
          address: userArg?.address || "",
          state: userArg?.placeOfSupply || "",
          country: "",
          postalCode: userArg?.postalCode || "",
        },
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
        terms: userArg?.saleOrderTerms || "",
        authorisedSignatory: `For ${userArg?.name || ""}`,
        logo: "",
      });
      setSelectedSupplier(null);
      setSelectedBuyer(null);
    }
    setEditPOId(null);
    setEditSOId(null);
  };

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

  // Listen for custom events to open create sales or purchase order
 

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
            }}>Sales & Purchase Orders</h2>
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
            onClick={() => setShowCreateDropdown(prev => !prev)}
          >
            + Create Document
          </button>
          {showCreateDropdown && (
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
                  setOrderType('purchase');
                  setShowCreateDropdown(false);
                  if (user) await resetForm(user, 'purchase'); // <-- always await this
                  setShowModal(true);
                }}
              >
                Purchase Order
              </button>
              <div style={{ height: 1, background: '#f1f5f9' }} />
              <button
                style={{ display: 'block', width: '100%', textAlign: 'left', padding: '12px 16px', background: '#fff', border: 'none', cursor: 'pointer' }}
                onClick={async () => {
                  setOrderType('sales');
                  setShowCreateDropdown(false);
                  if (user) await resetForm(user, 'sales'); // <-- always await this
                  setShowModal(true);
                }}
              >
                Sales Order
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

      {/* Modal for creating order */}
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
              {orderType === 'purchase' ? 'Create Purchase Order' : 'Create Sales Order'}
            </h3>
            {/* Address sections based on order type */}
            <div style={{ display: "flex", gap: 24, marginBottom: 24 }}>
              {orderType === 'purchase' ? (
                <>
                  {/* Buyer (for purchase orders) */}
                  <div style={{ flex: 1, borderRight: "1px solid #e2e8f0", paddingRight: 16 }}>
                    <strong>Buyer</strong>
                    <div>
                      <label>Name</label>
                      <input type="text" name="buyer.name" value={user?.name || ""} disabled style={{ width: "100%", marginBottom: 8 }} />
                    </div>
                    <div>
                      <label>Address</label>
                      <textarea name="buyer.address" value={user?.address || ""} disabled style={{ width: "100%", marginBottom: 8 }} />
                    </div>
                    <div>
                      <label>GSTIN</label>
                      <input type="text" name="buyer.gstin" value={user?.gstin || ""} disabled style={{ width: "100%", marginBottom: 8 }} />
                    </div>
                    <div>
                      <label>Place of Supply</label>
                      <input type="text" name="buyer.state" value={user?.placeOfSupply || ""} disabled style={{ width: "100%", marginBottom: 8 }} />
                    </div>
                  </div>
                  {/* Supplier (for purchase orders) */}
                  <div style={{ flex: 1, borderRight: "1px solid #e2e8f0", paddingRight: 16, paddingLeft: 16 }}>
                    <strong>Supplier</strong>
                    <div>
                      <label>Select Supplier</label>
                      <select
                        value={selectedSupplier?._id || ""}
                        onChange={handleSupplierSelect}
                        style={{ width: "100%", marginBottom: 8 }}
                      >
                        <option value="">Select</option>
                        {suppliers.map((s) => (
                          <option key={s._id} value={s._id}>{s.name}</option>
                        ))}
                      </select>
                    </div>
                    <div>
                      <label>Name</label>
                      <input type="text" name="merchants.name" value={form.merchants?.name || ""} disabled style={{ width: "100%", marginBottom: 8 }} />
                    </div>
                    <div>
                      <label>Address</label>
                      <textarea name="merchants.address" value={form.merchants?.address || ""} disabled style={{ width: "100%", marginBottom: 8 }} />
                    </div>
                    <div>
                      <label>GSTIN</label>
                      <input type="text" name="merchants.gstin" value={form.merchants?.gstin || ""} disabled style={{ width: "100%", marginBottom: 8 }} />
                    </div>
                  </div>
                </>
              ) : (
                <>
                  {/* Supplier (for sales orders) */}
                  <div style={{ flex: 1, borderRight: "1px solid #e2e8f0", paddingRight: 16 }}>
                    <strong>Supplier</strong>
                    <div>
                      <label>Name</label>
                      <input type="text" name="supplier.name" value={form.supplier?.name || ""} disabled style={{ width: "100%", marginBottom: 8 }} />
                    </div>
                    <div>
                      <label>Address</label>
                      <textarea name="supplier.address" value={form.supplier?.address || ""} disabled style={{ width: "100%", marginBottom: 8 }} />
                    </div>
                    <div>
                      <label>GSTIN</label>
                      <input type="text" name="supplier.gstin" value={form.supplier?.gstin || ""} disabled style={{ width: "100%", marginBottom: 8 }} />
                    </div>
                    <div>
                      <label>Place of Supply</label>
                      <input type="text" name="supplier.state" value={form.supplier?.state || ""} disabled style={{ width: "100%", marginBottom: 8 }} />
                    </div>
                  </div>
                  {/* Buyer (for sales orders) */}
                  <div style={{ flex: 1, borderRight: "1px solid #e2e8f0", paddingRight: 16, paddingLeft: 16 }}>
                    <strong>Buyer</strong>
                    <div>
                      <label>Select Buyer</label>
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
                      <input type="text" name="buyer.name" value={form.buyer?.name || ""} disabled style={{ width: "100%", marginBottom: 8 }} />
                    </div>
                    <div>
                      <label>Address</label>
                      <textarea name="buyer.address" value={form.buyer?.address || ""} disabled style={{ width: "100%", marginBottom: 8 }} />
                    </div>
                    <div>
                      <label>GSTIN</label>
                      <input type="text" name="buyer.gstin" value={form.buyer?.gstin || ""} disabled style={{ width: "100%", marginBottom: 8 }} />
                    </div>
                  </div>
                </>
              )}
              {/* Shipping */}
              <div style={{ flex: 1, paddingLeft: 16 }}>
                <strong>Shipping Details</strong>
                <div>
                  <label>Address</label>
                  <textarea name="shippingDetails.address" value={form.shippingDetails?.address || ""} disabled style={{ width: "100%", marginBottom: 8 }} />
                </div>
              </div>
            </div>

            {/* Order Details */}
            <div style={{ display: "flex", gap: 24, marginBottom: 24 }}>
              <div style={{ flex: 1 }}>
                <label>{orderType === 'purchase' ? 'PO Number' : 'SO Number'}</label>
                <input 
                  type="text" 
                  name={orderType === 'purchase' ? 'poNumber' : 'soNumber'} 
                  value={orderType === 'purchase' ? form.poNumber : form.soNumber} 
                  disabled 
                  style={{ width: "100%", marginBottom: 8 }} 
                />
                <label>Delivery Date</label>
                <input type="date" name="deliveryDate" value={form.deliveryDate} onChange={handleChange} style={{ width: "100%", marginBottom: 8 }} />
                <label>No of Items</label>
                <input type="number" name="noOfItems" value={form.items.length} disabled style={{ width: "100%", marginBottom: 8 }} />
              </div>
              <div style={{ flex: 1 }}>
                <label>{orderType === 'purchase' ? 'PO Date' : 'SO Date'}</label>
                <input 
                  type="date" 
                  name={orderType === 'purchase' ? 'poDate' : 'soDate'} 
                  value={orderType === 'purchase' ? form.poDate : form.soDate} 
                  onChange={handleChange} 
                  style={{ width: "100%", marginBottom: 8 }} 
                />
                <label>{orderType === 'purchase' ? 'PO Amount' : 'SO Amount'}</label>
                <input 
                  type="number" 
                  name={orderType === 'purchase' ? 'poAmount' : 'soAmount'} 
                  value={orderType === 'purchase' ? form.poAmount : form.soAmount} 
                  disabled 
                  style={{ width: "100%", marginBottom: 8 }} 
                />
                <label>{orderType === 'purchase' ? 'PO Amount in Words' : 'SO Amount in Words'}</label>
                <input 
                  type="text" 
                  name={orderType === 'purchase' ? 'poAmountWords' : 'soAmountWords'} 
                  value={orderType === 'purchase' ? form.poAmountWords : form.soAmountWords} 
                  disabled 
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
                    <th style={{ border: "1px solid #e2e8f0", padding: 8 }}>Taxable Amount</th>
                    <th style={{ border: "1px solid #e2e8f0", padding: 8 }}>Total</th>
                    <th style={{ border: "1px solid #e2e8f0", padding: 8 }}>Actions</th>
                  </tr>
                </thead>
                <tbody>
                  {form.items.map((item: any, idx: number) => (
                    <tr key={idx}>
                      <td style={{ border: "1px solid #e2e8f0", padding: 8 }}>
                        <select
                          value={item.itemId}
                          onChange={e => {
                            const prod = products.find(p => p.itemId === e.target.value);
                            handleItemChange(idx, "itemId", e.target.value);
                            if (prod) {
                              handleItemChange(idx, "itemname", prod.name);
                              handleItemChange(idx, "hsncode", prod.hsncode || "");
                              handleItemChange(idx, "unit", prod.unit || "");
                              handleItemChange(idx, "rate", prod.purchasePrice || 0);
                            }
                          }}
                          style={{ width: "100%" }}
                        >
                          <option value="">Select Product</option>
                          {products.map(p => (
                            <option key={p.itemId} value={p.itemId }>
                           {p.name} - {p.stock }
                            </option>
                          ))}
                        </select>
                      </td>
                      <td style={{ border: "1px solid #e2e8f0", padding: 8 }}>
                        <input type="text" value={item.hsncode} onChange={e => handleItemChange(idx, "hsncode", e.target.value)} style={{ width: "100%" }} />
                      </td>
                      <td style={{ border: "1px solid #e2e8f0", padding: 8 }}>
                        <input type="number" value={item.quantity} onChange={e => handleItemChange(idx, "quantity", e.target.value)} style={{ width: "100%" }} />
                      </td>
                      <td style={{ border: "1px solid #e2e8f0", padding: 8 }}>
                        <input type="text" value={item.unit} onChange={e => handleItemChange(idx, "unit", e.target.value)} style={{ width: "100%" }} />
                      </td>
                      <td style={{ border: "1px solid #e2e8f0", padding: 8 }}>
                        <input type="number" value={item.rate} onChange={e => handleItemChange(idx, "rate", e.target.value)} style={{ width: "100%" }} />
                      </td>
                      <td style={{ border: "1px solid #e2e8f0", padding: 8 }}>
                        <input type="number" value={item.taxableAmount} disabled style={{ width: "100%" }} />
                      </td>
                      <td style={{ border: "1px solid #e2e8f0", padding: 8 }}>
                        <input type="number" value={item.total} disabled style={{ width: "100%" }} />
                      </td>
                      <td style={{ border: "1px solid #e2e8f0", padding: 8 }}>
                        <button onClick={() => removeItem(idx)} style={{ color: "#dc2626", border: "none", background: "none", cursor: "pointer" }}>Remove</button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
              <button onClick={addItem} style={{ marginTop: 8, padding: "6px 16px", background: "#388e3c", color: "#fff", border: "none", borderRadius: "8px", cursor: "pointer" }}>Add Item</button>
            </div>

            {/* GST & Totals Table */}
            <div style={{ marginBottom: 24 }}>
              <strong>GST & Totals</strong>
              <table style={{ width: "100%", borderCollapse: "collapse", marginTop: 8 }}>
                <tbody>
                  <tr>
                    <td style={{ padding: 8 }}>Total Before Tax:</td>
                    <td style={{ padding: 8, fontWeight: "bold" }}>{form.totalBeforeTax.toFixed(2)}</td>
                  </tr>
                  <tr>
                    <td style={{ padding: 8 }}>CGST:</td>
                    <td style={{ padding: 8 }}>{form.cgst.toFixed(2)}</td>
                  </tr>
                  <tr>
                    <td style={{ padding: 8 }}>SGST:</td>
                    <td style={{ padding: 8 }}>{form.sgst.toFixed(2)}</td>
                  </tr>
                  <tr>
                    <td style={{ padding: 8 }}>IGST:</td>
                    <td style={{ padding: 8 }}>{form.igst.toFixed(2)}</td>
                  </tr>
                  <tr>
                    <td style={{ padding: 8 }}>Cess:</td>
                    <td style={{ padding: 8 }}>{form.cess.toFixed(2)}</td>
                  </tr>
                  <tr>
                    <td style={{ padding: 8 }}>Total Tax:</td>
                    <td style={{ padding: 8, fontWeight: "bold" }}>{form.totalTax.toFixed(2)}</td>
                  </tr>
                  <tr>
                    <td style={{ padding: 8 }}>Total After Tax:</td>
                    <td style={{ padding: 8, fontWeight: "bold" }}>{form.totalAfterTax.toFixed(2)}</td>
                  </tr>
                  <tr>
                    <td style={{ padding: 8 }}>Grand Total:</td>
                    <td style={{ padding: 8, fontWeight: "bold", color: "#059669" }}>{form.grandTotal.toFixed(2)}</td>
                  </tr>
                </tbody>
              </table>
            </div>

            {/* Terms and signature */}
            <div style={{ marginBottom: 24 }}>
              <label>Terms and Conditions</label>
              <textarea 
                name="terms" 
                value={form.terms} 
                onChange={handleChange} 
                style={{ width: "100%", height: 80, marginBottom: 8 }} 
                placeholder="Enter terms and conditions..."
              />
            </div>

            <div style={{ marginBottom: 24 }}>
              <label>Authorised Signatory</label>
              <input 
                type="text" 
                name="authorisedSignatory" 
                value={form.authorisedSignatory} 
                onChange={handleChange} 
                style={{ width: "100%", marginBottom: 8 }} 
              />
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
                  background: orderType === 'purchase' ? "#388e3c" : "#1976d2",
                  color: "#fff",
                  border: "none",
                  borderRadius: "8px",
                  cursor: "pointer",
                }}
              >
                {editPOId || editSOId ? 'Update' : 'Create'}
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Unified Orders Table */}
      <div style={{
        background: "#fff",
        borderRadius: "16px",
        boxShadow: "0 8px 32px rgba(0,0,0,0.08)",
        marginTop: 32,
        padding: 24,
        overflowX: "auto" // <-- Add this for horizontal scroll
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
                <th style={{ border: "1px solid #e2e8f0", padding: 12, textAlign: "left", whiteSpace: "nowrap" }}>Order Number</th>
                <th style={{ border: "1px solid #e2e8f0", padding: 12, textAlign: "left", whiteSpace: "nowrap" }}>Merchant</th>
                <th style={{ border: "1px solid #e2e8f0", padding: 12, textAlign: "left", whiteSpace: "nowrap" }}>Order Date</th>
                <th style={{ border: "1px solid #e2e8f0", padding: 12, textAlign: "left", whiteSpace: "nowrap" }}>Amount</th>
                <th style={{ border: "1px solid #e2e8f0", padding: 12, textAlign: "left", whiteSpace: "nowrap" }}>Status</th>
                <th style={{ border: "1px solid #e2e8f0", padding: 12, textAlign: "left", whiteSpace: "nowrap" }}>Approver</th>
                <th style={{ border: "1px solid #e2e8f0", padding: 12, textAlign: "left", whiteSpace: "nowrap" }}>Approval Date</th>
                <th style={{ border: "1px solid #e2e8f0", padding: 12, textAlign: "left", whiteSpace: "nowrap" }}>Actions</th>
              </tr>
            </thead>
            <tbody>
              {unifiedRows.map((row, idx) => {
                const latestApproval = (row.raw.approvals && row.raw.approvals.length > 0)
                  ? row.raw.approvals[row.raw.approvals.length - 1]
                  : null;
                return (
                  <tr key={row._id || idx} style={{ background: idx % 2 === 0 ? "#fff" : "#f8fafc" }}>
                    <td style={{ border: "1px solid #e2e8f0", padding: 12 }}>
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
                    <td style={{ border: "1px solid #e2e8f0", padding: 12 }}>{row.merchant || 'N/A'}</td>
                    <td style={{ border: "1px solid #e2e8f0", padding: 12 }}>{row.orderDate ? new Date(row.orderDate).toLocaleDateString() : ''}</td>
                    <td style={{ border: "1px solid #e2e8f0", padding: 12 }}>₹{Number(row.amount || 0).toFixed(2)}</td>
                    <td style={{ border: "1px solid #e2e8f0", padding: 12 }}>{row.status}</td>
                    <td style={{ border: "1px solid #e2e8f0", padding: 12 }}>
                      {latestApproval ? latestApproval.name : "-"}
                    </td>
                    <td style={{ border: "1px solid #e2e8f0", padding: 12 }}>
                      {latestApproval ? new Date(latestApproval.date).toLocaleString() : "-"}
                    </td>
                    <td style={{ border: "1px solid #e2e8f0", padding: 12 }}>
                      <button
                        style={{
                          padding: "6px 12px",
                          background: "#6366f1",
                          color: "#fff",
                          border: "none",
                          borderRadius: "8px",
                          cursor: "pointer",
                          marginRight: "8px"
                        }}
                        onClick={() => row.type === 'purchase' ? handleEditPO(row.raw) : handleEditSO(row.raw)}
                      >
                        Edit
                      </button>
                      <button
                        style={{
                          padding: "6px 12px",
                          background: "#059669",
                          color: "#fff",
                          border: "none",
                          borderRadius: "8px",
                          cursor: "pointer",
                        }}
                        onClick={() => handlePrint(row.raw, row.type)}
                      >
                        Print
                      </button>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        )}
      </div>
    </div>
  );
};

export default PurchaseOrder;