/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useEffect, useMemo } from 'react';
import { useAuth } from '../contexts/AuthContext';
import { useToast } from '../contexts/ToastContext';
import { dbService } from '../lib/dbService';
import { motion } from 'motion/react';
import EmptyState from './EmptyState';
import { TableSkeleton } from './Skeleton';
import {
  Package,
  Plus,
  AlertTriangle,
  Calendar,
  Layers,
  ShoppingBag,
  TrendingDown,
  Trash2,
  CheckCircle2,
  Search,
  Filter,
  Users,
  Barcode,
  RefreshCw,
  PlusCircle,
  FileSpreadsheet,
  Download,
  Percent,
  Check,
  AlertCircle
} from 'lucide-react';

interface InventoryItem {
  id: string;
  name: string;
  category: 'Medicines' | 'Consumables' | 'Dental Materials' | 'Physiotherapy Equipment' | 'Lab Consumables' | 'Medical Equipment';
  supplierId: string;
  supplierName: string;
  quantity: number;
  batchNumber: string;
  expiryDate: string; // YYYY-MM-DD
  lowStockThreshold: number;
  unitPrice: number;
  skuBarcode: string; // SKU barcode text
  createdAt: string;
}

interface Supplier {
  id: string;
  name: string;
  contactName: string;
  phone: string;
  email: string;
  address: string;
  gstin?: string;
}

interface PurchaseOrder {
  id: string;
  supplierName: string;
  itemDescription: string;
  quantity: number;
  unitPrice: number;
  totalCost: number;
  status: 'Draft' | 'Sent' | 'Delivered' | 'Cancelled';
  date: string;
}

const INITIAL_SUPPLIERS: Supplier[] = [
  { id: 'sup-1', name: 'Apex Pharmacy Distributors', contactName: 'Rajesh Sharma', phone: '+91 98765 12345', email: 'sales@apexpharm.in', address: '12, Industrial Area, Yeshwanthpur, Bengaluru', gstin: '29AAACA1029A1Z8' },
  { id: 'sup-2', name: 'Metro Dental & Ortho Supplies', contactName: 'Anil Deshmukh', phone: '+91 99887 11223', email: 'metro.dental@gmail.com', address: 'Sec 4, HSR Layout, Bengaluru', gstin: '29AAACM2233M1ZK' },
  { id: 'sup-3', name: 'LifeCare Diagnostics Equipment', contactName: 'Vikram Singh', phone: '+91 91234 98765', email: 'procurement@lifecarediag.com', address: 'Electronics City, Phase 1, Bengaluru', gstin: '29AAACL4499L1ZX' },
];

const INITIAL_INVENTORY: InventoryItem[] = [
  { id: 'inv-1', name: 'Metformin Hydrochloride 500mg (Tabs)', category: 'Medicines', supplierId: 'sup-1', supplierName: 'Apex Pharmacy Distributors', quantity: 24, batchNumber: 'MET-2026-09A', expiryDate: '2026-08-15', lowStockThreshold: 50, unitPrice: 120, skuBarcode: '8901123456781', createdAt: '2026-07-01T10:00:00Z' },
  { id: 'inv-2', name: 'Budecort Inhaler 200mcg', category: 'Medicines', supplierId: 'sup-1', supplierName: 'Apex Pharmacy Distributors', quantity: 120, batchNumber: 'BUD-2026-11B', expiryDate: '2027-04-10', lowStockThreshold: 15, unitPrice: 480, skuBarcode: '8901123456792', createdAt: '2026-07-01T10:15:00Z' },
  { id: 'inv-3', name: 'Suture Thread Nylon 3-0 (Box of 12)', category: 'Consumables', supplierId: 'sup-1', supplierName: 'Apex Pharmacy Distributors', quantity: 8, batchNumber: 'SUT-2026-01C', expiryDate: '2026-07-28', lowStockThreshold: 10, unitPrice: 650, skuBarcode: '8901123456801', createdAt: '2026-07-02T09:00:00Z' },
  { id: 'inv-4', name: 'Composite Resin A2 Universal Restorative', category: 'Dental Materials', supplierId: 'sup-2', supplierName: 'Metro Dental & Ortho Supplies', quantity: 18, batchNumber: 'RES-A2-4029', expiryDate: '2027-01-20', lowStockThreshold: 5, unitPrice: 1250, skuBarcode: '8901123456812', createdAt: '2026-07-03T11:00:00Z' },
  { id: 'inv-5', name: 'Physiotherapy Resistance Bands (Heavy Red)', category: 'Physiotherapy Equipment', supplierId: 'sup-2', supplierName: 'Metro Dental & Ortho Supplies', quantity: 40, batchNumber: 'BND-RED-992', expiryDate: '2029-12-31', lowStockThreshold: 10, unitPrice: 320, skuBarcode: '8901123456823', createdAt: '2026-07-04T12:00:00Z' },
  { id: 'inv-6', name: 'EDTA Purple K3 Blood Collection Tubes (100 pack)', category: 'Lab Consumables', supplierId: 'sup-3', supplierName: 'LifeCare Diagnostics Equipment', quantity: 3, batchNumber: 'LAB-EDTA-882', expiryDate: '2026-07-15', lowStockThreshold: 10, unitPrice: 750, skuBarcode: '8901123456834', createdAt: '2026-07-05T14:00:00Z' },
  { id: 'inv-7', name: 'Standard Fingertip Pulse Oximeter (OLED)', category: 'Medical Equipment', supplierId: 'sup-3', supplierName: 'LifeCare Diagnostics Equipment', quantity: 15, batchNumber: 'OXI-OLED-505', expiryDate: '2030-01-01', lowStockThreshold: 5, unitPrice: 950, skuBarcode: '8901123456845', createdAt: '2026-07-05T14:30:00Z' },
];

const INITIAL_POS: PurchaseOrder[] = [
  { id: 'PO-2026-001', supplierName: 'Apex Pharmacy Distributors', itemDescription: 'Paracetamol 650mg strip (50 boxes)', quantity: 50, unitPrice: 85, totalCost: 4250, status: 'Sent', date: '2026-07-06' },
  { id: 'PO-2026-002', supplierName: 'LifeCare Diagnostics Equipment', itemDescription: 'Syringes 5ml with needle (10 boxes)', quantity: 10, unitPrice: 420, totalCost: 4200, status: 'Delivered', date: '2026-07-05' },
];

export default function InventoryManagement() {
  const { user, logAction } = useAuth();
  const { showToast } = useToast();

  const [activeSubTab, setActiveSubTab] = useState<'stock' | 'entry' | 'suppliers' | 'orders'>('stock');

  const [isLoading, setIsLoading] = useState(true);
  useEffect(() => {
    setIsLoading(true);
    const timer = setTimeout(() => {
      setIsLoading(false);
    }, 400);
    return () => clearTimeout(timer);
  }, [activeSubTab]);

  // Local state managers
  const [items, setItems] = useState<InventoryItem[]>([]);
  const [suppliers, setSuppliers] = useState<Supplier[]>([]);
  const [orders, setOrders] = useState<PurchaseOrder[]>([]);

  // Barcode scanning utility states
  const [scannedCode, setScannedCode] = useState('');
  const [scannedResult, setScannedResult] = useState<InventoryItem | null>(null);

  // Sync data from localStorage
  useEffect(() => {
    const syncInventory = () => {
      const storedItems = localStorage.getItem('careos-cache-inventory');
      if (!storedItems) {
        localStorage.setItem('careos-cache-inventory', JSON.stringify(INITIAL_INVENTORY));
        setItems(INITIAL_INVENTORY);
      } else {
        setItems(JSON.parse(storedItems));
      }

      const storedSups = localStorage.getItem('careos-cache-suppliers');
      if (!storedSups) {
        localStorage.setItem('careos-cache-suppliers', JSON.stringify(INITIAL_SUPPLIERS));
        setSuppliers(INITIAL_SUPPLIERS);
      } else {
        setSuppliers(JSON.parse(storedSups));
      }

      const storedOrders = localStorage.getItem('careos-cache-purchase-orders');
      if (!storedOrders) {
        localStorage.setItem('careos-cache-purchase-orders', JSON.stringify(INITIAL_POS));
        setOrders(INITIAL_POS);
      } else {
        setOrders(JSON.parse(storedOrders));
      }
    };

    syncInventory();
    window.addEventListener('db-update', syncInventory);
    return () => window.removeEventListener('db-update', syncInventory);
  }, []);

  // RBAC checks: Only Admin, Clinic Owner, Accountant, and Receptionist can write inventory
  const canModify = ['Admin', 'Clinic Owner', 'Accountant', 'Receptionist'].includes(user?.role || '');

  // Search & Filter
  const [searchQuery, setSearchQuery] = useState('');
  const [filterCategory, setFilterCategory] = useState<string>('all');

  // Form: Create Stock Entry
  const [newStockName, setNewStockName] = useState('');
  const [newStockCategory, setNewStockCategory] = useState<'Medicines' | 'Consumables' | 'Dental Materials' | 'Physiotherapy Equipment' | 'Lab Consumables' | 'Medical Equipment'>('Medicines');
  const [newStockSupId, setNewStockSupId] = useState('');
  const [newStockQty, setNewStockQty] = useState<number>(0);
  const [newStockBatch, setNewStockBatch] = useState('');
  const [newStockExpiry, setNewStockExpiry] = useState('');
  const [newStockThreshold, setNewStockThreshold] = useState<number>(10);
  const [newStockPrice, setNewStockPrice] = useState<number>(0);
  const [newStockBarcode, setNewStockBarcode] = useState('');

  // Form: Stock Adjustments
  const [adjustItemId, setAdjustItemId] = useState('');
  const [adjustQty, setAdjustQty] = useState<number>(0);
  const [adjustReason, setAdjustReason] = useState('Discrepancy audit');

  // Form: Create Supplier
  const [newSupName, setNewSupName] = useState('');
  const [newSupContact, setNewSupContact] = useState('');
  const [newSupPhone, setNewSupPhone] = useState('');
  const [newSupEmail, setNewSupEmail] = useState('');
  const [newSupAddress, setNewSupAddress] = useState('');
  const [newSupGstin, setNewSupGstin] = useState('');

  // Form: Purchase Orders
  const [newPoSupName, setNewPoSupName] = useState('');
  const [newPoDesc, setNewPoDesc] = useState('');
  const [newPoQty, setNewPoQty] = useState<number>(0);
  const [newPoPrice, setNewPoPrice] = useState<number>(0);

  // Computations for stock alerts
  const stockAlerts = useMemo(() => {
    const todayStr = new Date().toISOString().split('T')[0];
    const thirtyDaysFromNow = new Date(Date.now() + 30 * 24 * 60 * 60 * 1000).toISOString().split('T')[0];

    let lowStocksCount = 0;
    let expiredCount = 0;

    items.forEach((item) => {
      if (item.quantity <= item.lowStockThreshold) {
        lowStocksCount++;
      }
      if (item.expiryDate <= todayStr || item.expiryDate <= thirtyDaysFromNow) {
        expiredCount++;
      }
    });

    return {
      lowStocksCount,
      expiredCount,
    };
  }, [items]);

  // Handle barcode scanning search simulator
  const handleBarcodeSearch = (e: React.FormEvent) => {
    e.preventDefault();
    if (!String(scannedCode || '').trim()) return;
    const matched = items.find(
      (item) => item.skuBarcode === String(scannedCode || '').trim() || String(item.batchNumber || '').toLowerCase() === String(scannedCode || '').trim().toLowerCase()
    );
    if (matched) {
      setScannedResult(matched);
      showToast('Barcode Registered', 'success', `Matched inventory SKU: "${matched.name}".`);
    } else {
      setScannedResult(null);
      showToast('No Item Found', 'error', 'No barcode SKU or Batch matches inside clinical stores.');
    }
  };

  // Create Stock Entry Action
  const handleCreateStockEntry = (e: React.FormEvent) => {
    e.preventDefault();
    if (!String(newStockName || '').trim() || !newStockSupId || newStockQty <= 0 || !newStockExpiry) {
      showToast('Validation Error', 'error', 'Fill all standard entry parameters with positive quantity.');
      return;
    }

    const supplier = suppliers.find(s => s.id === newStockSupId);
    if (!supplier) return;

    const newItem: InventoryItem = {
      id: `inv-${Date.now()}`,
      name: String(newStockName || '').trim(),
      category: newStockCategory,
      supplierId: newStockSupId,
      supplierName: supplier.name,
      quantity: newStockQty,
      batchNumber: String(newStockBatch || '').trim() || `BAT-${Date.now().toString().slice(-4)}`,
      expiryDate: newStockExpiry,
      lowStockThreshold: newStockThreshold,
      unitPrice: newStockPrice,
      skuBarcode: String(newStockBarcode || '').trim() || `890${Math.floor(1000000000 + Math.random() * 9000000000)}`,
      createdAt: new Date().toISOString(),
    };

    const updated = [newItem, ...items];
    setItems(updated);
    localStorage.setItem('careos-cache-inventory', JSON.stringify(updated));

    // Audit action
    logAction('INVENTORY_STOCK_ADD', 'Stock Entry', `Added ${newStockQty} units of ${newItem.name} (Batch: ${newItem.batchNumber}).`);

    // Reset Entry forms
    setNewStockName('');
    setNewStockQty(0);
    setNewStockBatch('');
    setNewStockExpiry('');
    setNewStockBarcode('');

    showStockAlertNotifications(newItem);

    showToast('Stock Logged', 'success', `Successfully added "${newItem.name}" to inventory.`);
    setActiveSubTab('stock');
    dbService.triggerUpdate();
  };

  // Adjust stock values manually
  const handleAdjustStock = (e: React.FormEvent) => {
    e.preventDefault();
    if (!adjustItemId || adjustQty === 0) {
      showToast('Validation Error', 'error', 'Select an item and define positive or negative deviation.');
      return;
    }

    const matchedIndex = items.findIndex(item => item.id === adjustItemId);
    if (matchedIndex === -1) return;

    const updatedItems = [...items];
    const item = updatedItems[matchedIndex];
    const prevQty = item.quantity;
    const finalQty = Math.max(0, prevQty + adjustQty);
    item.quantity = finalQty;
    updatedItems[matchedIndex] = item;

    setItems(updatedItems);
    localStorage.setItem('careos-cache-inventory', JSON.stringify(updatedItems));

    // Create custom activity & log audit trails
    dbService.addActivity('inventory_changes' as any, 'Stock Adjusted', `Stock for ${item.name} altered by ${adjustQty} units due to: ${adjustReason}.`);
    logAction('INVENTORY_STOCK_ADJUST', 'Inventory Adjustment', `Adjusted quantity of ${item.name} from ${prevQty} to ${finalQty}.`);

    showStockAlertNotifications(item);

    // Reset Adjustment states
    setAdjustItemId('');
    setAdjustQty(0);

    showToast('Stock Adjusted', 'success', `Quantity updated to ${finalQty} units.`);
    dbService.triggerUpdate();
  };

  // Supplier Creation Action
  const handleCreateSupplier = (e: React.FormEvent) => {
    e.preventDefault();
    if (!String(newSupName || '').trim() || !String(newSupPhone || '').trim()) {
      showToast('Validation Error', 'error', 'Supplier name and active phone lines are mandatory.');
      return;
    }

    const newSup: Supplier = {
      id: `sup-${Date.now()}`,
      name: String(newSupName || '').trim(),
      contactName: String(newSupContact || '').trim(),
      phone: String(newSupPhone || '').trim(),
      email: String(newSupEmail || '').trim(),
      address: String(newSupAddress || '').trim(),
      gstin: String(newSupGstin || '').trim(),
    };

    const updated = [...suppliers, newSup];
    setSuppliers(updated);
    localStorage.setItem('careos-cache-suppliers', JSON.stringify(updated));

    logAction('INVENTORY_SUPPLIER_ADD', 'Supplier Entry', `Added new procurement vendor "${newSup.name}".`);

    // Reset Supplier state
    setNewSupName('');
    setNewSupContact('');
    setNewSupPhone('');
    setNewSupEmail('');
    setNewSupAddress('');
    setNewSupGstin('');

    showToast('Supplier Registered', 'success', `Vendor "${newSup.name}" logged successfully.`);
    dbService.triggerUpdate();
  };

  // Dispatch Purchase Order
  const handleCreatePurchaseOrder = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newPoSupName || !String(newPoDesc || '').trim() || newPoQty <= 0) {
      showToast('Validation Error', 'error', 'Select a supplier and specify quantity ordered.');
      return;
    }

    const id = `PO-2026-0${orders.length + 1}`;
    const totalCost = newPoQty * newPoPrice;
    const newPo: PurchaseOrder = {
      id,
      supplierName: newPoSupName,
      itemDescription: String(newPoDesc || '').trim(),
      quantity: newPoQty,
      unitPrice: newPoPrice,
      totalCost,
      status: 'Sent',
      date: new Date().toISOString().split('T')[0],
    };

    const updated = [newPo, ...orders];
    setOrders(updated);
    localStorage.setItem('careos-cache-purchase-orders', JSON.stringify(updated));

    // Notification and Log Activity
    dbService.addActivity('claim_submitted' as any, 'Purchase Order Dispatched', `PO ${id} of ₹${totalCost} routed to ${newPoSupName}.`);
    dbService.addNotification('Purchase Order Dispatched', `PO ${id} of ₹${totalCost} sent to ${newPoSupName}.`, 'success', 'system');
    logAction('INVENTORY_PO_CREATE', 'Purchase Order', `Issued purchase order ${id} to ${newPoSupName} of value ₹${totalCost}.`);

    // Reset Purchase order forms
    setNewPoDesc('');
    setNewPoQty(0);
    setNewPoPrice(0);

    showToast('Purchase Order Sent', 'success', `Purchase order ${id} routed to supplier.`);
    dbService.triggerUpdate();
  };

  // Receive stock item helper and transition PO status
  const handleTransitionPoStatus = (poId: string, status: 'Delivered' | 'Cancelled') => {
    const matchedIdx = orders.findIndex(o => o.id === poId);
    if (matchedIdx === -1) return;

    const updated = [...orders];
    updated[matchedIdx].status = status;
    setOrders(updated);
    localStorage.setItem('careos-cache-purchase-orders', JSON.stringify(updated));

    dbService.addActivity('inventory_changes' as any, 'Procurement PO Update', `PO ${poId} transitioned to: ${status}.`);
    logAction('INVENTORY_PO_STATUS_UPDATE', 'PO Status', `Updated purchase order ${poId} status to ${status}.`);

    showToast('Procurement Updated', 'success', `Purchase order ${poId} marked as ${status}.`);
    dbService.triggerUpdate();
  };

  // Trigger low stock notifications if thresholds met
  const showStockAlertNotifications = (item: InventoryItem) => {
    const todayStr = new Date().toISOString().split('T')[0];
    const thirtyDaysFromNow = new Date(Date.now() + 30 * 24 * 60 * 60 * 1000).toISOString().split('T')[0];

    if (item.quantity <= item.lowStockThreshold) {
      dbService.addNotification('Low Stock Warning', `Item "${item.name}" is below safe stock levels (${item.quantity} units left).`, 'warning', 'system');
    }
    if (item.expiryDate <= todayStr) {
      dbService.addNotification('Inventory Expiry Alert', `Item "${item.name}" (Batch: ${item.batchNumber}) has EXPIRED.`, 'error', 'system');
    } else if (item.expiryDate <= thirtyDaysFromNow) {
      dbService.addNotification('Inventory Expiry Warning', `Item "${item.name}" expires soon on ${item.expiryDate}.`, 'warning', 'system');
    }
  };

  // Filtered stocks search list
  const filteredItems = useMemo(() => {
    return items.filter((it) => {
      const matchName = String(it.name || '').toLowerCase().includes(String(searchQuery || '').toLowerCase());
      const matchBatch = String(it.batchNumber || '').toLowerCase().includes(String(searchQuery || '').toLowerCase());
      const matchBarcode = it.skuBarcode.includes(searchQuery);
      const matchCategory = filterCategory === 'all' || it.category === filterCategory;
      return (matchName || matchBatch || matchBarcode) && matchCategory;
    });
  }, [items, searchQuery, filterCategory]);

  return (
    <motion.div
      initial={{ opacity: 0, y: 8 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.25, ease: 'easeOut' }}
      className="space-y-6 font-sans"
    >
      
      {/* HEADER RIBBONS */}
      <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4 border-b border-slate-100 dark:border-slate-800 pb-5">
        <div>
          <h1 className="text-2xl font-display font-bold tracking-tight text-slate-900 dark:text-white tracking-tight">
            Inventory & Procurement Core
          </h1>
          <p className="text-sm text-slate-500 dark:text-slate-400 mt-1">
            Track medicines, consumables, batch numbers, low-stock warnings, and purchase orders.
          </p>
        </div>

        {/* SUB-TAB NAV BUTTONS */}
        <div className="flex flex-wrap gap-1.5 bg-slate-100 dark:bg-slate-900 p-1 rounded-xl border border-slate-200/50 dark:border-slate-800">
          {[
            { id: 'stock', label: 'Clinical Stores', icon: Package },
            { id: 'entry', label: 'Log Stock Entry', icon: PlusCircle },
            { id: 'suppliers', label: 'Suppliers Directory', icon: Users },
            { id: 'orders', label: 'Procurement (POs)', icon: ShoppingBag },
          ].map((tab) => {
            const Icon = tab.icon;
            const isActive = activeSubTab === tab.id;
            return (
              <button
                key={tab.id}
                onClick={() => setActiveSubTab(tab.id as any)}
                className={`flex items-center gap-2 px-5 py-2.5.5 rounded-lg text-xs font-semibold transition-all ${
                  isActive
                    ? 'bg-brand-600 text-white shadow-sm font-bold'
                    : 'text-slate-600 dark:text-slate-400 hover:bg-slate-200/60 dark:hover:bg-slate-800/60'
                }`}
              >
                <Icon className="h-4 w-4" />
                {tab.label}
              </button>
            );
          })}
        </div>
      </div>

      {/* METRIC ALERTS RIBBONS */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        <div className="premium-card flex items-center justify-between">
          <div>
            <span className="block text-[10px] font-bold text-slate-400 uppercase tracking-widest leading-none">Total Stock Lines</span>
            <div className="text-xl font-display font-semibold tracking-tight mt-1.5 text-slate-900 dark:text-white">{items.length} SKUs</div>
          </div>
          <Package className="h-8 w-8 text-slate-200 dark:text-slate-800" />
        </div>

        {/* LOW STOCK ALERTS VIEW */}
        <div className={`border p-4 rounded-xl flex items-center justify-between ${
          stockAlerts.lowStocksCount > 0
            ? 'bg-warning-50/50 dark:bg-warning-950/20 border-warning-200 text-warning-900 dark:text-warning-200'
            : 'bg-white dark:bg-slate-900 border-slate-100 dark:border-slate-800 text-slate-400'
        }`}>
          <div>
            <span className="block text-[10px] font-bold uppercase tracking-widest leading-none">Low Stock Alerts</span>
            <div className="text-xl font-display font-semibold tracking-tight mt-1.5">{stockAlerts.lowStocksCount} items</div>
          </div>
          <AlertTriangle className={`h-8 w-8 ${stockAlerts.lowStocksCount > 0 ? 'text-warning-500 animate-pulse' : 'text-slate-200 dark:text-slate-800'}`} />
        </div>

        {/* EXPIRY ALERTS VIEW */}
        <div className={`border p-4 rounded-xl flex items-center justify-between ${
          stockAlerts.expiredCount > 0
            ? 'bg-danger-50/50 dark:bg-danger-950/20 border-danger-200 text-danger-900 dark:text-danger-200'
            : 'bg-white dark:bg-slate-900 border-slate-100 dark:border-slate-800 text-slate-400'
        }`}>
          <div>
            <span className="block text-[10px] font-bold uppercase tracking-widest leading-none">Near Expiry Alerts</span>
            <div className="text-xl font-display font-semibold tracking-tight mt-1.5">{stockAlerts.expiredCount} items</div>
          </div>
          <Calendar className={`h-8 w-8 ${stockAlerts.expiredCount > 0 ? 'text-danger-500 animate-pulse' : 'text-slate-200'}`} />
        </div>
      </div>

      {/* RENDER INVENTORY TAB CONTROLS */}
      {isLoading ? (
        <div className="premium-card p-6">
          <TableSkeleton />
        </div>
      ) : (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
          
          {/* ==================== STORES STOCKS VIEW ==================== */}
        {activeSubTab === 'stock' && (
          <>
            {/* CORE STOCK SHEETS */}
            <div className="lg:col-span-8 premium-card p-6 space-y-6">
              <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
                <div className="relative flex-grow max-w-md">
                  <Search className="absolute left-3 top-3 h-4 w-4 text-slate-400" />
                  <input
                    type="text"
                    placeholder="Search by name, batch number or SKU barcode..."
                    value={searchQuery}
                    onChange={(e) => setSearchQuery(e.target.value)}
                    className="pl-9 pr-4 py-2 w-full text-xs rounded-lg border border-slate-250 dark:border-slate-800 bg-slate-50 dark:bg-slate-950"
                  />
                </div>

                <div className="flex items-center gap-2">
                  <Filter className="h-4 w-4 text-slate-400" />
                  <select
                    value={filterCategory}
                    onChange={(e) => setFilterCategory(e.target.value)}
                    className="text-xs rounded-lg border border-slate-250 bg-slate-50 dark:bg-slate-950 p-2"
                  >
                    <option value="all">All Categories</option>
                    <option value="Medicines">Medicines</option>
                    <option value="Consumables">Consumables</option>
                    <option value="Dental Materials">Dental Materials</option>
                    <option value="Physiotherapy Equipment">Physiotherapy Equipment</option>
                    <option value="Lab Consumables">Lab Consumables</option>
                    <option value="Medical Equipment">Medical Equipment</option>
                  </select>
                </div>
              </div>

              {/* CORE STORES LIST TABLE */}
              <div className="border border-slate-100 dark:border-slate-800 rounded-xl overflow-x-auto text-xs">
                <table className="modern-table">
                  <thead>
                    <tr>
                      <th>Stock Item Name</th>
                      <th>Category</th>
                      <th>Batch & Expiry</th>
                      <th>In Stock</th>
                      <th>Base Unit Price</th>
                    </tr>
                  </thead>
                  <tbody>
                    {filteredItems.map((it) => {
                      const isLowStock = it.quantity <= it.lowStockThreshold;
                      const isExpired = it.expiryDate <= new Date().toISOString().split('T')[0];
                      return (
                        <tr key={it.id} className="hover:bg-slate-50/45 dark:hover:bg-slate-900/45">
                          <td className="px-4 py-3">
                            <div className="font-semibold text-slate-800 dark:text-slate-100">{it.name}</div>
                            <div className="text-[10px] text-slate-400 font-mono mt-0.5 flex items-center gap-1">
                              <Barcode className="h-3 w-3 shrink-0" /> {it.skuBarcode}
                            </div>
                          </td>
                          <td className="px-4 py-3">
                            <span className="bg-slate-100 dark:bg-slate-800 text-[10px] font-semibold px-2 py-0.5 rounded-full text-slate-600 dark:text-slate-300">
                              {it.category}
                            </span>
                          </td>
                          <td className="px-4 py-3">
                            <div className="font-mono text-slate-600 dark:text-slate-400">{it.batchNumber}</div>
                            <div className={`text-[10px] mt-0.5 flex items-center gap-1 ${isExpired ? 'text-danger-500 font-bold' : 'text-slate-400'}`}>
                              <Calendar className="h-3 w-3 shrink-0" /> {it.expiryDate}
                            </div>
                          </td>
                          <td className="px-4 py-3 text-right font-mono">
                            <div className={`font-bold ${isLowStock ? 'text-warning-500' : 'text-slate-800 dark:text-white'}`}>
                              {it.quantity}
                            </div>
                            <span className="text-[9px] text-slate-400">Limit: {it.lowStockThreshold}</span>
                          </td>
                          <td className="px-4 py-3 text-right font-mono font-semibold text-slate-900 tracking-tight dark:text-white">
                            ₹{it.unitPrice.toFixed(2)}
                          </td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              </div>
            </div>

            {/* ADJUSTMENT & BARCODE SIMULATOR ASIDE */}
            <div className="lg:col-span-4 space-y-6">
              
              {/* BARCODE SCANNER SIMULATION */}
              <div className="premium-card space-y-4">
                <div className="flex items-center gap-2 border-b border-slate-100 dark:border-slate-800 pb-3">
                  <Barcode className="h-4.5 w-4.5 text-brand-500" />
                  <span className="font-bold text-slate-900 dark:text-white text-sm">SKU Barcode Scanner Simulator</span>
                </div>
                <div className="text-xs text-slate-400">Enter a SKU Barcode or Batch string to match the stock item instant check.</div>

                <form onSubmit={handleBarcodeSearch} className="flex gap-2">
                  <input
                    type="text"
                    placeholder="e.g. 8901123456781 or MET-2026-09A"
                    value={scannedCode}
                    onChange={(e) => setScannedCode(e.target.value)}
                    className="flex-grow text-xs font-mono rounded-lg border border-slate-250 p-2"
                  />
                  <button type="submit" className="bg-brand-600 text-white rounded-lg px-3.5 flex items-center justify-center shrink-0 cursor-pointer">
                    Scan
                  </button>
                </form>

                {scannedResult && (
                  <div className="bg-slate-55 dark:bg-slate-950 p-3.5 rounded-xl border border-slate-100 space-y-2 text-xs">
                    <div className="font-bold text-slate-800 dark:text-white">{scannedResult.name}</div>
                    <div className="grid grid-cols-2 gap-1.5 text-[10px] text-slate-500 font-mono">
                      <div>Quantity: <span className="font-bold text-slate-800 dark:text-white">{scannedResult.quantity}</span></div>
                      <div>Batch: {scannedResult.batchNumber}</div>
                      <div>Expiry: {scannedResult.expiryDate}</div>
                      <div>Cost: ₹{scannedResult.unitPrice}</div>
                    </div>
                  </div>
                )}
              </div>

              {/* MANUALLY STOCK ADJUSTMENT SHEET */}
              {canModify && (
                <form onSubmit={handleAdjustStock} className="premium-card space-y-4">
                  <div className="flex items-center gap-2 border-b border-slate-100 dark:border-slate-800 pb-3">
                    <RefreshCw className="h-4.5 w-4.5 text-warning-500" />
                    <span className="font-bold text-slate-900 dark:text-white text-sm">Log Stock Adjustment</span>
                  </div>

                  <div>
                    <label className="block text-[10px] font-bold uppercase tracking-wider text-slate-400 mb-1.5">
                      Select Item
                    </label>
                    <select
                      value={adjustItemId}
                      onChange={(e) => setAdjustItemId(e.target.value)}
                      className="w-full text-xs font-sans rounded-lg border border-slate-250 p-2"
                    >
                      <option value="">-- Choose Stock Line --</option>
                      {items.map((it) => (
                        <option key={it.id} value={it.id}>
                          {it.name} (In stock: {it.quantity})
                        </option>
                      ))}
                    </select>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                    <div>
                      <label className="block text-[10px] font-bold uppercase tracking-wider text-slate-400 mb-1.5">
                        Quantity Delta
                      </label>
                      <input
                        type="number"
                        placeholder="e.g. +10 or -5"
                        value={adjustQty || ''}
                        onChange={(e) => setAdjustQty(parseInt(e.target.value) || 0)}
                        className="w-full text-xs font-mono rounded-lg border border-slate-250 p-2"
                      />
                    </div>
                    <div>
                      <label className="block text-[10px] font-bold uppercase tracking-wider text-slate-400 mb-1.5">
                        Adjustment Reason
                      </label>
                      <select
                        value={adjustReason}
                        onChange={(e) => setAdjustReason(e.target.value)}
                        className="w-full text-xs font-sans rounded-lg border border-slate-250 p-2"
                      >
                        <option value="Audit reconciliation">Audit reconciliation</option>
                        <option value="Procurement Entry">Procurement Entry</option>
                        <option value="Damaged Stock Disposal">Damaged Stock Disposal</option>
                        <option value="Patient Ward Consumed">Patient Ward Consumed</option>
                      </select>
                    </div>
                  </div>

                  <button type="submit" className="w-full bg-warning-500 hover:bg-warning-600 text-white font-bold py-2 rounded-lg text-xs cursor-pointer">
                    Execute Stock Correction
                  </button>
                </form>
              )}

            </div>
          </>
        )}

        {/* ==================== NEW STOCK ENTRY LOG VIEW ==================== */}
        {activeSubTab === 'entry' && (
          <form onSubmit={handleCreateStockEntry} className="lg:col-span-8 lg:col-start-3 premium-card space-y-6">
            <div className="flex items-center gap-2 border-b border-slate-100 dark:border-slate-800 pb-3">
              <PlusCircle className="h-5 w-5 text-brand-500" />
              <span className="font-bold text-slate-900 dark:text-white text-base">Register Clinical Stock Line</span>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <label className="block text-[10px] font-bold uppercase tracking-wider text-slate-400 mb-1.5">
                  Item Description / Name <span className="text-danger-500">*</span>
                </label>
                <input
                  type="text"
                  required
                  placeholder="e.g. Paracetamol 650mg, Suture Needle pack"
                  value={newStockName}
                  onChange={(e) => setNewStockName(e.target.value)}
                  className="w-full text-xs font-sans rounded-lg border border-slate-200 p-2.5"
                />
              </div>

              <div>
                <label className="block text-[10px] font-bold uppercase tracking-wider text-slate-400 mb-1.5">
                  Category Type
                </label>
                <select
                  value={newStockCategory}
                  onChange={(e) => setNewStockCategory(e.target.value as any)}
                  className="w-full text-xs font-sans rounded-lg border border-slate-200 p-2.5"
                >
                  <option value="Medicines">Medicines</option>
                  <option value="Consumables">Consumables</option>
                  <option value="Dental Materials">Dental Materials</option>
                  <option value="Physiotherapy Equipment">Physiotherapy Equipment</option>
                  <option value="Lab Consumables">Lab Consumables</option>
                  <option value="Medical Equipment">Medical Equipment</option>
                </select>
              </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              <div>
                <label className="block text-[10px] font-bold uppercase tracking-wider text-slate-400 mb-1.5">
                  Supplier Vendor <span className="text-danger-500">*</span>
                </label>
                <select
                  required
                  value={newStockSupId}
                  onChange={(e) => setNewStockSupId(e.target.value)}
                  className="w-full text-xs font-sans rounded-lg border border-slate-200 p-2.5"
                >
                  <option value="">-- Choose Vendor --</option>
                  {suppliers.map((s) => (
                    <option key={s.id} value={s.id}>{s.name}</option>
                  ))}
                </select>
              </div>

              <div>
                <label className="block text-[10px] font-bold uppercase tracking-wider text-slate-400 mb-1.5">
                  Initial Quantity <span className="text-danger-500">*</span>
                </label>
                <input
                  type="number"
                  required
                  value={newStockQty || ''}
                  onChange={(e) => setNewStockQty(parseInt(e.target.value) || 0)}
                  className="w-full text-xs font-sans rounded-lg border border-slate-200 p-2.5"
                />
              </div>

              <div>
                <label className="block text-[10px] font-bold uppercase tracking-wider text-slate-400 mb-1.5">
                  Batch Number
                </label>
                <input
                  type="text"
                  placeholder="e.g. BAT-2026-X"
                  value={newStockBatch}
                  onChange={(e) => setNewStockBatch(e.target.value)}
                  className="w-full text-xs font-mono rounded-lg border border-slate-200 p-2.5"
                />
              </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
              <div>
                <label className="block text-[10px] font-bold uppercase tracking-wider text-slate-400 mb-1.5">
                  Expiry Date <span className="text-danger-500">*</span>
                </label>
                <input
                  type="date"
                  required
                  value={newStockExpiry}
                  onChange={(e) => setNewStockExpiry(e.target.value)}
                  className="w-full text-xs font-mono rounded-lg border border-slate-200 p-2"
                />
              </div>

              <div>
                <label className="block text-[10px] font-bold uppercase tracking-wider text-slate-400 mb-1.5">
                  Low Stock Limit Threshold
                </label>
                <input
                  type="number"
                  value={newStockThreshold || ''}
                  onChange={(e) => setNewStockThreshold(parseInt(e.target.value) || 0)}
                  className="w-full text-xs font-sans rounded-lg border border-slate-200 p-2.5"
                />
              </div>

              <div>
                <label className="block text-[10px] font-bold uppercase tracking-wider text-slate-400 mb-1.5">
                  Unit Purchase Price (₹)
                </label>
                <input
                  type="number"
                  value={newStockPrice || ''}
                  onChange={(e) => setNewStockPrice(parseFloat(e.target.value) || 0)}
                  className="w-full text-xs font-sans rounded-lg border border-slate-200 p-2.5"
                />
              </div>

              <div>
                <label className="block text-[10px] font-bold uppercase tracking-wider text-slate-400 mb-1.5">
                  SKU Barcode String
                </label>
                <input
                  type="text"
                  placeholder="e.g. 8901123456"
                  value={newStockBarcode}
                  onChange={(e) => setNewStockBarcode(e.target.value)}
                  className="w-full text-xs font-mono rounded-lg border border-slate-200 p-2.5"
                />
              </div>
            </div>

            <button type="submit" disabled={!canModify} className="w-full bg-brand-600 hover:bg-brand-700 disabled:bg-slate-450 text-white font-bold py-3 rounded-lg text-xs cursor-pointer">
              Confirm Inventory Registry
            </button>
          </form>
        )}

        {/* ==================== SUPPLIERS DIRECTORY VIEW ==================== */}
        {activeSubTab === 'suppliers' && (
          <>
            {/* REGISTER SUPPLIER FORM */}
            <form onSubmit={handleCreateSupplier} className="lg:col-span-4 premium-card space-y-4">
              <div className="flex items-center gap-2 border-b border-slate-100 dark:border-slate-800 pb-3">
                <Users className="h-5 w-5 text-brand-500" />
                <span className="font-bold text-slate-900 dark:text-white text-base">Register Vendor Vendor</span>
              </div>

              <div>
                <label className="block text-[10px] font-bold uppercase tracking-wider text-slate-400 mb-1.5">
                  Company Name <span className="text-danger-500">*</span>
                </label>
                <input
                  type="text"
                  required
                  placeholder="e.g. Apex Pharmacy Dist"
                  value={newSupName}
                  onChange={(e) => setNewSupName(e.target.value)}
                  className="w-full text-xs font-sans rounded-lg border border-slate-250 p-2"
                />
              </div>

              <div>
                <label className="block text-[10px] font-bold uppercase tracking-wider text-slate-400 mb-1.5">
                  Contact Person
                </label>
                <input
                  type="text"
                  placeholder="e.g. Rajesh Sharma"
                  value={newSupContact}
                  onChange={(e) => setNewSupContact(e.target.value)}
                  className="w-full text-xs font-sans rounded-lg border border-slate-250 p-2"
                />
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                <div>
                  <label className="block text-[10px] font-bold uppercase tracking-wider text-slate-400 mb-1.5">
                    Phone line <span className="text-danger-500">*</span>
                  </label>
                  <input
                    type="text"
                    required
                    placeholder="+91 99..."
                    value={newSupPhone}
                    onChange={(e) => setNewSupPhone(e.target.value)}
                    className="w-full text-xs font-sans rounded-lg border border-slate-250 p-2"
                  />
                </div>
                <div>
                  <label className="block text-[10px] font-bold uppercase tracking-wider text-slate-400 mb-1.5">
                    Email ID
                  </label>
                  <input
                    type="email"
                    placeholder="sales@..."
                    value={newSupEmail}
                    onChange={(e) => setNewSupEmail(e.target.value)}
                    className="w-full text-xs font-sans rounded-lg border border-slate-250 p-2"
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 gap-2">
                <div>
                  <label className="block text-[10px] font-bold uppercase tracking-wider text-slate-400 mb-1.5">
                    GSTIN Number
                  </label>
                  <input
                    type="text"
                    placeholder="e.g. 29AAAAA111"
                    value={newSupGstin}
                    onChange={(e) => setNewSupGstin(e.target.value)}
                    className="w-full text-xs font-mono rounded-lg border border-slate-250 p-2"
                  />
                </div>
                <div>
                  <label className="block text-[10px] font-bold uppercase tracking-wider text-slate-400 mb-1.5">
                    Office Address
                  </label>
                  <input
                    type="text"
                    placeholder="Physical logistics depot location..."
                    value={newSupAddress}
                    onChange={(e) => setNewSupAddress(e.target.value)}
                    className="w-full text-xs font-sans rounded-lg border border-slate-250 p-2"
                  />
                </div>
              </div>

              <button type="submit" disabled={!canModify} className="w-full bg-brand-600 hover:bg-brand-700 disabled:bg-slate-450 text-white font-bold py-2 rounded-lg text-xs cursor-pointer">
                Log Vendor Profile
              </button>
            </form>

            {/* VENDORS DATABASE DIRECTORY */}
            <div className="lg:col-span-8 premium-card space-y-4">
              <span className="font-bold text-slate-900 dark:text-white text-base">Registered Procurement Partners</span>
              
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {suppliers.map((sup) => (
                  <div key={sup.id} className="p-4 border border-slate-100 dark:border-slate-850 rounded-xl space-y-2 text-xs">
                    <div className="flex justify-between items-start">
                      <div className="font-bold text-slate-800 dark:text-white">{sup.name}</div>
                      <span className="text-[9px] font-mono font-bold bg-slate-100 px-2 py-0.5 rounded-sm">ID: {sup.id}</span>
                    </div>
                    <div className="text-slate-550 flex flex-col gap-0.5">
                      <div>Contact: <span className="font-medium text-slate-700 dark:text-slate-300">{sup.contactName || 'N/A'}</span></div>
                      <div>Phone: {sup.phone}</div>
                      <div>Email: {sup.email || 'N/A'}</div>
                      {sup.gstin && <div className="font-mono text-[10px]">GSTIN: {sup.gstin}</div>}
                      {sup.address && <div className="text-slate-400 italic mt-1">{sup.address}</div>}
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </>
        )}

        {/* ==================== PROCUREMENT (POs) VIEW ==================== */}
        {activeSubTab === 'orders' && (
          <>
            {/* DISPATCH PURCHASE ORDER FORM */}
            <form onSubmit={handleCreatePurchaseOrder} className="lg:col-span-4 premium-card space-y-4">
              <div className="flex items-center gap-2 border-b border-slate-100 dark:border-slate-800 pb-3">
                <ShoppingBag className="h-5 w-5 text-brand-500" />
                <span className="font-bold text-slate-900 dark:text-white text-base">Issue Purchase Order</span>
              </div>

              <div>
                <label className="block text-[10px] font-bold uppercase tracking-wider text-slate-400 mb-1.5">
                  Select Supplier Vendor <span className="text-danger-500">*</span>
                </label>
                <select
                  required
                  value={newPoSupName}
                  onChange={(e) => setNewPoSupName(e.target.value)}
                  className="w-full text-xs font-sans rounded-lg border border-slate-250 p-2.5 bg-slate-50"
                >
                  <option value="">-- Choose Partner --</option>
                  {suppliers.map((s) => (
                    <option key={s.id} value={s.name}>{s.name}</option>
                  ))}
                </select>
              </div>

              <div>
                <label className="block text-[10px] font-bold uppercase tracking-wider text-slate-400 mb-1.5">
                  Procurement Item Details <span className="text-danger-500">*</span>
                </label>
                <input
                  type="text"
                  required
                  placeholder="e.g. Paracetamol 650mg strip (50 boxes)"
                  value={newPoDesc}
                  onChange={(e) => setNewPoDesc(e.target.value)}
                  className="w-full text-xs font-sans rounded-lg border border-slate-250 p-2"
                />
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                <div>
                  <label className="block text-[10px] font-bold uppercase tracking-wider text-slate-400 mb-1.5">
                    Order Qty <span className="text-danger-500">*</span>
                  </label>
                  <input
                    type="number"
                    required
                    value={newPoQty || ''}
                    onChange={(e) => setNewPoQty(parseInt(e.target.value) || 0)}
                    className="w-full text-xs font-sans rounded-lg border border-slate-250 p-2"
                  />
                </div>
                <div>
                  <label className="block text-[10px] font-bold uppercase tracking-wider text-slate-400 mb-1.5">
                    Unit Cost (₹)
                  </label>
                  <input
                    type="number"
                    value={newPoPrice || ''}
                    onChange={(e) => setNewPoPrice(parseFloat(e.target.value) || 0)}
                    className="w-full text-xs font-sans rounded-lg border border-slate-250 p-2"
                  />
                </div>
              </div>

              {newPoQty > 0 && (
                <div className="bg-slate-50 p-3.5 rounded-xl border border-slate-100 font-mono text-xs flex justify-between items-center text-slate-800">
                  <span>Grand Total Estimate:</span>
                  <span className="font-bold text-brand-600">₹{(newPoQty * newPoPrice).toLocaleString('en-IN')}.00</span>
                </div>
              )}

              <button type="submit" disabled={!canModify} className="w-full bg-brand-600 hover:bg-brand-700 disabled:bg-slate-450 text-white font-bold py-2 rounded-lg text-xs cursor-pointer">
                Route Purchase Order (PO)
              </button>
            </form>

            {/* PURCHASE ORDERS TRACK SHEETS */}
            <div className="lg:col-span-8 premium-card space-y-4">
              <span className="font-bold text-slate-900 dark:text-white text-base">Active Purchase Orders Tracker</span>
              
              <div className="border border-slate-100 dark:border-slate-800 rounded-xl overflow-x-auto text-xs">
                <table className="modern-table">
                  <thead>
                    <tr>
                      <th>PO Number</th>
                      <th>Date</th>
                      <th>Supplier & Item</th>
                      <th>Est. Cost</th>
                      <th>Routing Status</th>
                      <th>Clearance</th>
                    </tr>
                  </thead>
                  <tbody>
                    {orders.map((po) => (
                      <tr key={po.id} className="hover:bg-slate-50/40">
                        <td className="px-5 py-2.5.5 font-mono font-bold text-brand-600">{po.id}</td>
                        <td className="px-5 py-2.5.5 text-slate-400">{po.date}</td>
                        <td className="px-5 py-2.5.5">
                          <div className="font-semibold text-slate-800 dark:text-white">{po.supplierName}</div>
                          <div className="text-[10px] text-slate-400 mt-0.5">{po.itemDescription} (Qty: {po.quantity})</div>
                        </td>
                        <td className="px-5 py-2.5.5 text-right font-mono font-semibold">₹{po.totalCost.toLocaleString('en-IN')}</td>
                        <td className="px-5 py-2.5.5 text-center">
                          <span className={`inline-flex px-1.5 py-0.5 rounded-full text-[8px] font-bold uppercase tracking-wide ${
                            po.status === 'Delivered'
                              ? 'bg-success-100 text-success-800'
                              : po.status === 'Cancelled'
                              ? 'bg-danger-100 text-danger-800'
                              : 'bg-brand-100 text-brand-800 animate-pulse'
                          }`}>
                            {po.status}
                          </span>
                        </td>
                        <td className="px-5 py-2.5.5 text-center">
                          {po.status === 'Sent' && (
                            <div className="flex gap-1 justify-center">
                              <button
                                onClick={() => handleTransitionPoStatus(po.id, 'Delivered')}
                                className="bg-success-50 hover:bg-success-100 text-success-600 px-1.5 py-1 rounded-md text-[9px] font-bold"
                              >
                                Receive
                              </button>
                              <button
                                onClick={() => handleTransitionPoStatus(po.id, 'Cancelled')}
                                className="bg-danger-50 hover:bg-danger-100 text-danger-600 px-1.5 py-1 rounded-md text-[9px] font-bold"
                              >
                                Cancel
                              </button>
                            </div>
                          )}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          </>
        )}

      </div>
      )}

    </motion.div>
  );
}
