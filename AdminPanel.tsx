import React, { useState } from "react";
import { useApp } from "../context/AppContext";
import { Product, Order, OrderStatus } from "../types";
import { Plus, Edit2, Trash2, ShoppingBag, DollarSign, ListOrdered, Percent, RefreshCw, X, Check, Eye } from "lucide-react";

export const AdminPanel: React.FC = () => {
  const {
    products,
    orders,
    addProduct,
    editProduct,
    deleteProduct,
    updateOrderStatus
  } = useApp();

  const [activeTab, setActiveTab] = useState<"dashboard" | "inventory" | "orders">("dashboard");
  const [showAddForm, setShowAddForm] = useState(false);
  const [editingProduct, setEditingProduct] = useState<Product | null>(null);

  // Form Fields State
  const [name, setName] = useState("");
  const [description, setDescription] = useState("");
  const [price, setPrice] = useState("");
  const [category, setCategory] = useState("Electronics");
  const [imageUrl, setImageUrl] = useState("");
  const [stock, setStock] = useState("");
  const [featured, setFeatured] = useState(false);
  const [formError, setFormError] = useState("");
  const [formSuccess, setFormSuccess] = useState("");

  // Statistics
  const totalProducts = products.length;
  const totalOrders = orders.length;
  const totalRevenue = orders
    .filter((o) => o.status !== "Cancelled")
    .reduce((sum, o) => sum + o.totalAmount, 0);

  const categoriesCount = Array.from(new Set(products.map((p) => p.category))).length;

  // Clear Form
  const resetForm = () => {
    setName("");
    setDescription("");
    setPrice("");
    setCategory("Electronics");
    setImageUrl("");
    setStock("");
    setFeatured(false);
    setFormError("");
    setFormSuccess("");
    setEditingProduct(null);
  };

  const handleEditClick = (product: Product) => {
    setEditingProduct(product);
    setName(product.name);
    setDescription(product.description);
    setPrice(product.price.toString());
    setCategory(product.category);
    setImageUrl(product.imageUrl);
    setStock(product.stock.toString());
    setFeatured(!!product.featured);
    setFormError("");
    setFormSuccess("");
    setShowAddForm(true);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setFormError("");
    setFormSuccess("");

    if (!name || !description || !price || !category || !imageUrl || !stock) {
      setFormError("All fields are strictly required.");
      return;
    }

    const priceNum = Number(price);
    const stockNum = Number(stock);

    if (isNaN(priceNum) || priceNum <= 0) {
      setFormError("Please enter a valid price greater than 0.");
      return;
    }

    if (isNaN(stockNum) || stockNum < 0) {
      setFormError("Stock levels cannot be less than 0.");
      return;
    }

    const payload = {
      name,
      description,
      price: priceNum,
      category,
      imageUrl,
      stock: stockNum,
      featured
    };

    let success = false;
    if (editingProduct) {
      success = await editProduct(editingProduct.id, payload);
      if (success) {
        setFormSuccess("Product updated successfully!");
        setTimeout(() => {
          setShowAddForm(false);
          resetForm();
        }, 1200);
      } else {
        setFormError("Failed to update product. Please try again.");
      }
    } else {
      success = await addProduct(payload);
      if (success) {
        setFormSuccess("New product added successfully to the catalog!");
        setTimeout(() => {
          setShowAddForm(false);
          resetForm();
        }, 1200);
      } else {
        setFormError("Failed to create product. Check database configurations.");
      }
    }
  };

  const handleDeleteClick = async (id: string, name: string) => {
    if (window.confirm(`Are you absolutely sure you want to permanently delete '${name}' from inventory?`)) {
      const ok = await deleteProduct(id);
      if (!ok) alert("Failed to complete catalog deletion.");
    }
  };

  return (
    <div id="admin-panel" className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 font-sans">
      
      {/* Title block */}
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 border-b border-slate-200/60 pb-5 mb-8">
        <div>
          <h1 className="font-display font-bold text-2xl tracking-tight text-slate-900">
            Control Console
          </h1>
          <p className="text-xs text-slate-500 mt-1 font-medium">
            Manage system inventory listings, product attributes, performance metrics, and customer orders.
          </p>
        </div>

        {/* Action Toggle Tab Tabs */}
        <div className="flex bg-slate-150 p-1 rounded-xl">
          <button
            onClick={() => setActiveTab("dashboard")}
            className={`px-4 py-2 text-xs font-semibold rounded-lg cursor-pointer transition-all ${
              activeTab === "dashboard" ? "bg-white text-neutral-900 shadow-xs" : "text-neutral-500 hover:text-neutral-900"
            }`}
          >
            Metrics
          </button>
          <button
            onClick={() => setActiveTab("inventory")}
            className={`px-4 py-2 text-xs font-semibold rounded-lg cursor-pointer transition-all ${
              activeTab === "inventory" ? "bg-white text-neutral-900 shadow-xs" : "text-neutral-500 hover:text-neutral-900"
            }`}
          >
            Inventory ({totalProducts})
          </button>
          <button
            onClick={() => setActiveTab("orders")}
            className={`px-4 py-2 text-xs font-semibold rounded-lg cursor-pointer transition-all ${
              activeTab === "orders" ? "bg-white text-neutral-900 shadow-xs" : "text-neutral-500 hover:text-neutral-900"
            }`}
          >
            Orders ({totalOrders})
          </button>
        </div>
      </div>

      {/* TAB 1: DASHBOARD METRICS */}
      {activeTab === "dashboard" && (
        <div id="admin-tab-metrics" className="space-y-8 animate-fadeIn">
          
          {/* Bento Statistics Grid */}
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
            {/* Stat: Revenue */}
            <div className="bg-white p-6 rounded-2xl border border-slate-100/80 shadow-[0_8px_30px_rgba(15,23,42,0.03)] hover:border-blue-200 transition-all duration-300">
              <div className="flex items-center justify-between">
                <span className="text-[10px] font-bold text-slate-400 uppercase tracking-widest">Gross Revenue</span>
                <div className="h-9 w-9 bg-emerald-50 text-emerald-600 rounded-xl flex items-center justify-center">
                  <DollarSign className="h-4.5 w-4.5" />
                </div>
              </div>
              <p className="text-2xl font-bold tracking-tight text-slate-900 mt-4">${totalRevenue.toFixed(2)}</p>
              <span className="text-[10px] text-emerald-600 font-semibold mt-1.5 block">● Realtime Sync</span>
            </div>

            {/* Stat: Orders */}
            <div className="bg-white p-6 rounded-2xl border border-slate-100/80 shadow-[0_8px_30px_rgba(15,23,42,0.03)] hover:border-blue-200 transition-all duration-300">
              <div className="flex items-center justify-between">
                <span className="text-[10px] font-bold text-slate-400 uppercase tracking-widest">Total Orders</span>
                <div className="h-9 w-9 bg-slate-50 text-slate-600 rounded-xl flex items-center justify-center">
                  <ListOrdered className="h-4.5 w-4.5" />
                </div>
              </div>
              <p className="text-2xl font-bold tracking-tight text-slate-900 mt-4">{totalOrders}</p>
              <div className="flex gap-1.5 items-center mt-2.5">
                <span className="bg-slate-50 text-slate-600 text-[9px] font-bold py-0.5 px-2 rounded-full">
                  {orders.filter(o => o.status === "Pending").length} Pending
                </span>
                <span className="bg-emerald-50 text-emerald-700 text-[9px] font-bold py-0.5 px-2 rounded-full">
                  {orders.filter(o => o.status === "Delivered").length} Delivered
                </span>
              </div>
            </div>

            {/* Stat: Products */}
            <div className="bg-white p-6 rounded-2xl border border-slate-100/80 shadow-[0_8px_30px_rgba(15,23,42,0.03)] hover:border-blue-200 transition-all duration-300">
              <div className="flex items-center justify-between">
                <span className="text-[10px] font-bold text-slate-400 uppercase tracking-widest">Active SKU Items</span>
                <div className="h-9 w-9 bg-blue-50 text-blue-600 rounded-xl flex items-center justify-center">
                  <ShoppingBag className="h-4.5 w-4.5" />
                </div>
              </div>
              <p className="text-2xl font-bold tracking-tight text-slate-900 mt-4">{totalProducts}</p>
              <span className="text-[10px] text-slate-400 mt-2 block font-medium">Spread across {categoriesCount} categories</span>
            </div>

            {/* Stat: Avg Ticket Size */}
            <div className="bg-white p-6 rounded-2xl border border-slate-100/80 shadow-[0_8px_30px_rgba(15,23,42,0.03)] hover:border-blue-200 transition-all duration-300">
              <div className="flex items-center justify-between">
                <span className="text-[10px] font-bold text-slate-400 uppercase tracking-widest">Average Value</span>
                <div className="h-9 w-9 bg-amber-50 text-amber-600 rounded-xl flex items-center justify-center">
                  <Percent className="h-4.5 w-4.5" />
                </div>
              </div>
              <p className="text-2xl font-bold tracking-tight text-slate-900 mt-4">
                ${totalOrders > 0 ? (totalRevenue / totalOrders).toFixed(2) : "0.00"}
              </p>
              <span className="text-[10px] text-slate-400 mt-2 block font-medium">Across all completed checkouts</span>
            </div>
          </div>

          {/* Graphical Summary Cards */}
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            
            {/* Sales Trends Chart Representation */}
            <div className="bg-white p-6 rounded-2xl border border-neutral-105">
              <h3 className="text-sm font-bold text-neutral-900 uppercase tracking-wider mb-4">Sales Performance Analysis</h3>
              {orders.length === 0 ? (
                <div className="h-48 border border-dashed border-neutral-200 rounded-xl flex items-center justify-center text-xs text-neutral-400">
                  No orders logged to evaluate.
                </div>
              ) : (
                <div className="space-y-3.5">
                  <div className="flex justify-between items-center text-xs text-neutral-500 border-b border-neutral-100 pb-2">
                    <span>Order Date</span>
                    <span>Customer</span>
                    <span>Status</span>
                    <span>Total Bill</span>
                  </div>
                  {orders.slice(0, 5).map((o) => (
                    <div key={o.id} className="flex justify-between items-center text-xs text-neutral-700">
                      <span className="text-neutral-400">{new Date(o.createdAt).toLocaleDateString()}</span>
                      <span className="font-semibold max-w-[120px] truncate">{o.userName}</span>
                      <span className={`px-2 py-0.5 rounded-full text-[10px] font-bold ${
                        o.status === "Delivered" ? "bg-green-50 text-green-700" :
                        o.status === "Cancelled" ? "bg-red-50 text-red-700" : "bg-neutral-100 text-neutral-600"
                      }`}>{o.status}</span>
                      <span className="font-bold font-mono">${o.totalAmount.toFixed(2)}</span>
                    </div>
                  ))}
                  <p className="text-[11px] text-neutral-400 text-center pt-2">Displaying the 5 most recent checkout records in system.</p>
                </div>
              )}
            </div>

            {/* Category Performance distribution */}
            <div className="bg-white p-6 rounded-2xl border border-neutral-105">
              <h3 className="text-sm font-bold text-neutral-900 uppercase tracking-wider mb-4">Stock Levels By Category</h3>
              <div className="space-y-4">
                {Array.from(new Set(products.map((p) => p.category))).map((cat) => {
                  const catProducts = products.filter((p) => p.category === cat);
                  const catStockSum = catProducts.reduce((sum, p) => sum + p.stock, 0);
                  const totalStockSum = products.reduce((sum, p) => sum + p.stock, 0) || 1;
                  const percent = Math.round((catStockSum / totalStockSum) * 100);

                  return (
                    <div key={cat} className="space-y-1">
                      <div className="flex justify-between text-xs font-semibold">
                        <span className="text-neutral-700">{cat}</span>
                        <span className="text-neutral-500">{catStockSum} units ({percent}%)</span>
                      </div>
                      <div className="w-full bg-neutral-100 h-2 rounded-full overflow-hidden">
                        <div 
                          className="bg-neutral-900 h-full rounded-full transition-all" 
                          style={{ width: `${percent}%` }}
                        />
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>

          </div>

        </div>
      )}

      {/* TAB 2: INVENTORY LIST & CATALOG CREATION */}
      {activeTab === "inventory" && (
        <div id="admin-tab-inventory" className="space-y-6 animate-fadeIn">
          
          <div className="flex justify-between items-center gap-4">
            <h3 className="text-sm font-bold text-neutral-900 uppercase tracking-wider">Catalog Listings</h3>
            <button
              id="admin-add-product-btn"
              onClick={() => { resetForm(); setShowAddForm(true); }}
              className="flex items-center gap-1 bg-neutral-900 text-white font-semibold text-xs py-2 px-4 rounded-xl hover:bg-neutral-800 transition-all cursor-pointer shadow-sm"
            >
              <Plus className="h-4 w-4" />
              <span>Add New Product</span>
            </button>
          </div>

          {/* Add / Edit Product Dynamic Form Modal */}
          {showAddForm && (
            <div className="fixed inset-0 bg-black/40 z-50 flex items-center justify-center p-4 backdrop-blur-xs">
              <div className="bg-white rounded-2xl border border-neutral-100 shadow-2xl w-full max-w-2xl overflow-hidden animate-slideUp">
                
                {/* Header */}
                <div className="bg-neutral-950 p-5 text-white flex items-center justify-between">
                  <h3 className="font-bold text-sm tracking-tight uppercase">
                    {editingProduct ? "Modify Product Listing" : "Create New Catalog Entry"}
                  </h3>
                  <button
                    onClick={() => { setShowAddForm(false); resetForm(); }}
                    className="p-1.5 text-neutral-400 hover:text-white hover:bg-neutral-850 rounded-full cursor-pointer"
                  >
                    <X className="h-4 w-4" />
                  </button>
                </div>

                {/* Form fields */}
                <form onSubmit={handleSubmit} className="p-6 space-y-4 max-h-[75vh] overflow-y-auto">
                  {formError && <p className="text-xs text-red-600 bg-red-50 p-2 rounded-lg font-medium">{formError}</p>}
                  {formSuccess && <p className="text-xs text-emerald-600 bg-emerald-50 p-2 rounded-lg font-medium">{formSuccess}</p>}

                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    {/* Name */}
                    <div className="space-y-1">
                      <label className="text-xs font-bold text-neutral-500 uppercase">Product Label Name</label>
                      <input
                        type="text"
                        placeholder="e.g., Wireless Gaming Keyboard"
                        value={name}
                        onChange={(e) => setName(e.target.value)}
                        className="w-full border border-neutral-200 rounded-xl px-3 py-2 text-xs focus:ring-1 focus:ring-neutral-400 focus:outline-none"
                      />
                    </div>

                    {/* Category Selection */}
                    <div className="space-y-1">
                      <label className="text-xs font-bold text-neutral-500 uppercase">Category</label>
                      <select
                        value={category}
                        onChange={(e) => setCategory(e.target.value)}
                        className="w-full border border-neutral-200 rounded-xl px-3 py-2 text-xs focus:ring-1 focus:ring-neutral-400 focus:outline-none bg-white"
                      >
                        <option value="Electronics">Electronics</option>
                        <option value="Sports & Fitness">Sports & Fitness</option>
                        <option value="Home & Living">Home & Living</option>
                        <option value="Apparel & Fashion">Apparel & Fashion</option>
                      </select>
                    </div>

                    {/* Price */}
                    <div className="space-y-1">
                      <label className="text-xs font-bold text-neutral-500 uppercase">Product Price (USD)</label>
                      <input
                        type="number"
                        placeholder="e.g. 89.99"
                        step="0.01"
                        value={price}
                        onChange={(e) => setPrice(e.target.value)}
                        className="w-full border border-neutral-200 rounded-xl px-3 py-2 text-xs focus:ring-1 focus:ring-neutral-400 focus:outline-none"
                      />
                    </div>

                    {/* Stock Level */}
                    <div className="space-y-1">
                      <label className="text-xs font-bold text-neutral-500 uppercase">Initial Stock Level</label>
                      <input
                        type="number"
                        placeholder="e.g. 25"
                        value={stock}
                        onChange={(e) => setStock(e.target.value)}
                        className="w-full border border-neutral-200 rounded-xl px-3 py-2 text-xs focus:ring-1 focus:ring-neutral-400 focus:outline-none"
                      />
                    </div>

                    {/* Image URL */}
                    <div className="md:col-span-2 space-y-1">
                      <label className="text-xs font-bold text-neutral-500 uppercase">Feature Image URL</label>
                      <input
                        type="text"
                        placeholder="e.g., https://unsplash.com/photo-..."
                        value={imageUrl}
                        onChange={(e) => setImageUrl(e.target.value)}
                        className="w-full border border-neutral-200 rounded-xl px-3 py-2 text-xs focus:ring-1 focus:ring-neutral-400 focus:outline-none"
                      />
                    </div>

                    {/* Description */}
                    <div className="md:col-span-2 space-y-1">
                      <label className="text-xs font-bold text-neutral-500 uppercase">Detailed Product Description</label>
                      <textarea
                        rows={3}
                        placeholder="Provide details of attributes, materials, metrics, guarantees..."
                        value={description}
                        onChange={(e) => setDescription(e.target.value)}
                        className="w-full border border-neutral-200 rounded-xl px-3 py-2 text-xs focus:ring-1 focus:ring-neutral-400 focus:outline-none"
                      />
                    </div>

                    {/* Featured Choice Toggle */}
                    <div className="md:col-span-2 flex items-center gap-2 py-1.5 pl-1">
                      <input
                        type="checkbox"
                        id="featured"
                        checked={featured}
                        onChange={(e) => setFeatured(e.target.checked)}
                        className="h-4 w-4 rounded text-indigo-600 focus:ring-indigo-500"
                      />
                      <label htmlFor="featured" className="text-xs font-semibold text-neutral-700 select-none">
                        Promote to Home Page Carousel / Featured Collection
                      </label>
                    </div>
                  </div>

                  {/* Submission and cancellation controllers */}
                  <div className="flex justify-end gap-3 pt-4 border-t border-neutral-100">
                    <button
                      type="button"
                      onClick={() => { setShowAddForm(false); resetForm(); }}
                      className="px-4 py-2 text-xs font-bold text-neutral-500 hover:text-neutral-900 hover:bg-neutral-50 rounded-xl transition-all cursor-pointer"
                    >
                      Cancel
                    </button>
                    <button
                      type="submit"
                      className="px-5 py-2 text-xs font-bold text-white bg-neutral-900 hover:bg-neutral-850 rounded-xl transition-all shadow-sm cursor-pointer"
                    >
                      {editingProduct ? "Save Changes" : "Create Listing"}
                    </button>
                  </div>

                </form>

              </div>
            </div>
          )}

          {/* Active Inventory Table Lists */}
          <div className="bg-white rounded-2xl border border-neutral-105 overflow-hidden">
            <div className="overflow-x-auto">
              <table className="w-full text-left border-collapse">
                <thead>
                  <tr className="bg-neutral-50 text-[10px] font-bold text-neutral-400 uppercase tracking-widest border-b border-neutral-105">
                    <th className="py-3.5 px-4 sm:px-6">Product Details</th>
                    <th className="py-3.5 px-4">Category</th>
                    <th className="py-3.5 px-4 text-right">Price</th>
                    <th className="py-3.5 px-4 text-right">Stock</th>
                    <th className="py-3.5 px-4 text-center">Featured</th>
                    <th className="py-3.5 px-4 sm:px-6 text-right">Controls</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-neutral-105">
                  {products.map((p) => {
                    const isLow = p.stock <= 5;
                    const isOut = p.stock === 0;

                    return (
                      <tr key={p.id} className="hover:bg-neutral-50/50 transition-colors text-xs font-sans">
                        {/* Title block */}
                        <td className="py-4 px-4 sm:px-6 flex items-center gap-3">
                          <img
                            src={p.imageUrl}
                            alt={p.name}
                            referrerPolicy="no-referrer"
                            className="h-10 w-10 rounded-lg object-cover bg-neutral-100 border border-neutral-200"
                          />
                          <div>
                            <span className="font-semibold text-neutral-900 block">{p.name}</span>
                            <span className="text-[10px] text-neutral-400 block font-mono">ID: {p.id}</span>
                          </div>
                        </td>

                        {/* Category */}
                        <td className="py-4 px-4 text-neutral-500 font-medium">{p.category}</td>

                        {/* Price */}
                        <td className="py-4 px-4 text-right font-bold text-neutral-900 font-mono">${p.price.toFixed(2)}</td>

                        {/* Stock */}
                        <td className="py-4 px-4 text-right">
                          <span className={`font-semibold font-mono px-2 py-0.5 rounded-full text-[10px] ${
                            isOut ? "bg-red-50 text-red-700" :
                            isLow ? "bg-amber-50 text-amber-700 font-bold" : "bg-neutral-100 text-neutral-700"
                          }`}>
                            {p.stock} units
                          </span>
                        </td>

                        {/* Featured */}
                        <td className="py-4 px-4 text-center">
                          {p.featured ? (
                            <span className="inline-flex items-center justify-center p-1 bg-neutral-900 rounded-full text-white">
                              <Check className="h-2.5 w-2.5" />
                            </span>
                          ) : (
                            <span className="text-neutral-300">-</span>
                          )}
                        </td>

                        {/* Controls */}
                        <td className="py-4 px-4 sm:px-6 text-right space-x-1.5 shrink-0">
                          <button
                            onClick={() => handleEditClick(p)}
                            title="Edit"
                            className="p-1.5 text-neutral-400 hover:text-neutral-700 hover:bg-neutral-100 rounded-lg inline-block cursor-pointer"
                          >
                            <Edit2 className="h-4 w-4" />
                          </button>
                          <button
                            onClick={() => handleDeleteClick(p.id, p.name)}
                            title="Delete"
                            className="p-1.5 text-neutral-400 hover:text-red-600 hover:bg-neutral-100 rounded-lg inline-block cursor-pointer"
                          >
                            <Trash2 className="h-4 w-4" />
                          </button>
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>

            {products.length === 0 && (
              <div className="p-8 text-center text-xs text-neutral-400">
                Out of stock. Click 'Add New Product' to seed your catalog inventory.
              </div>
            )}
          </div>

        </div>
      )}

      {/* TAB 3: CUSTOMER ORDER LISTINGS */}
      {activeTab === "orders" && (
        <div id="admin-tab-orders" className="space-y-6 animate-fadeIn">
          
          <div className="bg-white rounded-2xl border border-neutral-105 overflow-hidden">
            <div className="overflow-x-auto">
              <table className="w-full text-left border-collapse">
                <thead>
                  <tr className="bg-neutral-50 text-[10px] font-bold text-neutral-400 uppercase tracking-widest border-b border-neutral-105">
                    <th className="py-3.5 px-4 sm:px-6">Order Details</th>
                    <th className="py-3.5 px-4">Recipient</th>
                    <th className="py-3.5 px-4">Items Summary</th>
                    <th className="py-3.5 px-4 text-right">Bill Total</th>
                    <th className="py-3.5 px-4 text-center">Tracking Status</th>
                    <th className="py-3.5 px-4 sm:px-6 text-right">Update Gate</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-neutral-105">
                  {orders.map((order) => {
                    const orderDate = new Date(order.createdAt).toLocaleDateString([], {
                      month: "short",
                      day: "numeric",
                      hour: "2-digit",
                      minute: "2-digit"
                    });

                    return (
                      <tr key={order.id} className="hover:bg-neutral-50/50 transition-colors text-xs font-sans">
                        
                        {/* Info */}
                        <td className="py-4 px-4 sm:px-6">
                          <span className="font-bold text-neutral-900 block tracking-tight font-mono">{order.id}</span>
                          <span className="text-[10px] text-neutral-400 mt-0.5 block">{orderDate}</span>
                        </td>

                        {/* Customer */}
                        <td className="py-4 px-4">
                          <span className="font-semibold text-neutral-800 block">{order.shippingDetails.fullName}</span>
                          <span className="text-[10px] text-neutral-500 block max-w-[150px] truncate">
                            {order.shippingDetails.city}, {order.shippingDetails.state}
                          </span>
                        </td>

                        {/* Items summary */}
                        <td className="py-4 px-4">
                          <div className="max-w-[220px] divide-y divide-neutral-100 max-h-[80px] overflow-y-auto pr-1">
                            {order.items.map((it) => (
                              <div key={it.id} className="text-[10.5px] py-1 flex justify-between gap-1">
                                <span className="text-neutral-600 truncate">{it.name}</span>
                                <span className="text-neutral-400 shrink-0">x{it.quantity}</span>
                              </div>
                            ))}
                          </div>
                        </td>

                        {/* Price */}
                        <td className="py-4 px-4 text-right font-black font-mono text-neutral-900">
                          ${order.totalAmount.toFixed(2)}
                        </td>

                        {/* Status tag */}
                        <td className="py-4 px-4 text-center">
                          <span className={`inline-block px-2.5 py-1 rounded-full text-[10px] font-bold tracking-wide uppercase ${
                            order.status === "Delivered" ? "bg-emerald-50 text-emerald-700" :
                            order.status === "Cancelled" ? "bg-red-50 text-red-700" :
                            order.status === "Shipped" ? "bg-indigo-50 text-indigo-700" :
                            order.status === "Processing" ? "bg-amber-50 text-amber-700 font-bold" :
                            "bg-neutral-100 text-neutral-600"
                          }`}>
                            {order.status}
                          </span>
                        </td>

                        {/* Update Select dropdown */}
                        <td className="py-4 px-4 sm:px-6 text-right">
                          <select
                            value={order.status}
                            onChange={(e) => updateOrderStatus(order.id, e.target.value as OrderStatus)}
                            className="border border-neutral-200 rounded-lg px-2 py-1 text-[11px] focus:ring-1 focus:ring-neutral-400 focus:outline-none bg-white font-medium text-neutral-700 cursor-pointer"
                          >
                            <option value="Pending">Pending</option>
                            <option value="Processing">Processing</option>
                            <option value="Shipped">Shipped</option>
                            <option value="Delivered">Delivered</option>
                            <option value="Cancelled">Cancelled</option>
                          </select>
                        </td>

                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>

            {orders.length === 0 && (
              <div className="p-8 text-center text-xs text-neutral-400">
                No orders logged in system database.
              </div>
            )}
          </div>

        </div>
      )}

    </div>
  );
};
