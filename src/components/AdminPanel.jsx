import React, { useState, useEffect } from "react";
import { Plus, Edit3, Trash2, DollarSign, ShoppingCart, Tag, Users, Package, FileText, Check, AlertCircle, X } from "lucide-react";

export default function AdminPanel({ currentUser, products, onRefreshProducts }) {
  const [stats, setStats] = useState(null);
  const [orders, setOrders] = useState([]);
  const [isLoading, setIsLoading] = useState(true);
  const [activeTab, setActiveTab] = useState('stats');

  // Product CRUD states
  const [showProductForm, setShowProductForm] = useState(false);
  const [editingProduct, setEditingProduct] = useState(null);
  const [formName, setFormName] = useState("");
  const [formDescription, setFormDescription] = useState("");
  const [formPrice, setFormPrice] = useState("");
  const [formCategory, setFormCategory] = useState("Tech");
  const [formStock, setFormStock] = useState("");
  const [formImage, setFormImage] = useState("");
  const [formMsg, setFormMsg] = useState("");

  useEffect(() => {
    fetchStatsAndOrders();
  }, [products]);

  const fetchStatsAndOrders = async () => {
    if (!currentUser) return;
    try {
      setIsLoading(true);
      const headers = { "Authorization": `Bearer ${currentUser.id}`, "Content-Type": "application/json" };
      
      const [statsRes, ordersRes] = await Promise.all([
        fetch("/api/admin/stats", { headers }),
        fetch("/api/orders", { headers })
      ]);

      if (statsRes.ok && ordersRes.ok) {
        const statsData = await statsRes.json();
        const ordersData = await ordersRes.json();
        setStats(statsData);
        setOrders(ordersData);
      }
    } catch (err) {
      console.error("Error fetching admin data", err);
    } finally {
      setIsLoading(false);
    }
  };

  const handleUpdateOrderStatus = async (orderId, status) => {
    try {
      const headers = { "Authorization": `Bearer ${currentUser?.id}`, "Content-Type": "application/json" };
      const res = await fetch(`/api/orders/${orderId}/status`, {
        method: "PUT",
        headers,
        body: JSON.stringify({ status })
      });

      if (res.ok) {
        fetchStatsAndOrders();
      }
    } catch (err) {
      console.error("Error updating order status", err);
    }
  };

  const handleDeleteProduct = async (productId) => {
    if (!window.confirm("Are you sure you want to delete this product? This action is permanent.")) return;
    try {
      const headers = { "Authorization": `Bearer ${currentUser?.id}`, "Content-Type": "application/json" };
      const res = await fetch(`/api/products/${productId}`, {
        method: "DELETE",
        headers
      });

      if (res.ok) {
        onRefreshProducts();
      }
    } catch (err) {
      console.error("Error deleting product", err);
    }
  };

  const handleOpenCreateForm = () => {
    setEditingProduct(null);
    setFormName("");
    setFormDescription("");
    setFormPrice("");
    setFormCategory("Tech");
    setFormStock("10");
    setFormImage("");
    setFormMsg("");
    setShowProductForm(true);
  };

  const handleOpenEditForm = (prod) => {
    setEditingProduct(prod);
    setFormName(prod.name);
    setFormDescription(prod.description);
    setFormPrice(prod.price.toString());
    setFormCategory(prod.category);
    setFormStock(prod.stock.toString());
    setFormImage(prod.image);
    setFormMsg("");
    setShowProductForm(true);
  };

  const handleSubmitProductForm = async (e) => {
    e.preventDefault();
    setFormMsg("");

    if (!formName || !formDescription || !formPrice || !formStock) {
      setFormMsg("Please complete all required fields.");
      return;
    }

    const payload = {
      name: formName,
      description: formDescription,
      price: parseFloat(formPrice),
      category: formCategory,
      stock: parseInt(formStock),
      image: formImage
    };

    try {
      const headers = { "Authorization": `Bearer ${currentUser?.id}`, "Content-Type": "application/json" };
      const url = editingProduct ? `/api/products/${editingProduct.id}` : "/api/products";
      const method = editingProduct ? "PUT" : "POST";

      const res = await fetch(url, {
        method,
        headers,
        body: JSON.stringify(payload)
      });

      if (res.ok) {
        setShowProductForm(false);
        onRefreshProducts();
      } else {
        const errData = await res.json();
        setFormMsg(errData.message || "Failed to submit product.");
      }
    } catch (err) {
      console.error("Error submitting product", err);
      setFormMsg("Network error occurred.");
    }
  };

  if (isLoading && !stats) {
    return (
      <div className="flex flex-col items-center justify-center py-20 space-y-4">
        <div className="h-10 w-10 animate-spin rounded-full border-4 border-gray-200 border-t-gray-950" />
        <p className="text-sm font-semibold text-gray-500">Loading administrative reports...</p>
      </div>
    );
  }

  return (
    <div className="mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:px-8" id="admin-panel-container">
      {/* Title & Stats Navigation */}
      <div className="flex flex-col md:flex-row md:items-center md:justify-between border-b border-gray-100 pb-5 mb-8 gap-4">
        <div>
          <h1 className="font-serif text-2xl font-semibold tracking-tight text-gray-950">Administrative Portal</h1>
          <p className="text-xs text-gray-500 mt-1">Manage global inventory catalog, oversee client invoices, and track analytics.</p>
        </div>

        <div className="flex space-x-2 border border-gray-100 rounded-xl p-1 bg-gray-50/50">
          <button
            onClick={() => setActiveTab('stats')}
            className={`px-4 py-1.5 rounded-lg text-xs font-bold transition-all ${
              activeTab === 'stats' ? "bg-white text-gray-950 shadow-xs" : "text-gray-500 hover:text-gray-900"
            }`}
          >
            Dashboard
          </button>
          <button
            onClick={() => setActiveTab('products')}
            className={`px-4 py-1.5 rounded-lg text-xs font-bold transition-all ${
              activeTab === 'products' ? "bg-white text-gray-950 shadow-xs" : "text-gray-500 hover:text-gray-900"
            }`}
          >
            Inventory ({products.length})
          </button>
          <button
            onClick={() => setActiveTab('orders')}
            className={`px-4 py-1.5 rounded-lg text-xs font-bold transition-all ${
              activeTab === 'orders' ? "bg-white text-gray-950 shadow-xs" : "text-gray-500 hover:text-gray-900"
            }`}
          >
            Orders ({orders.length})
          </button>
        </div>
      </div>

      {/* TABS CONTAINER */}
      {activeTab === 'stats' && stats && (
        <div className="space-y-8 animate-fade-in">
          {/* Summary Cards */}
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 sm:gap-6">
            <div className="rounded-2xl border border-gray-100 bg-white p-5 shadow-xs flex items-center space-x-4">
              <div className="p-3 bg-emerald-50 rounded-xl text-emerald-600">
                <DollarSign className="h-6 w-6" />
              </div>
              <div>
                <p className="text-[10px] font-bold text-gray-400 uppercase tracking-wider">Gross Sales</p>
                <p className="text-lg sm:text-xl font-bold font-serif text-gray-950">${stats.totalSales.toFixed(2)}</p>
              </div>
            </div>

            <div className="rounded-2xl border border-gray-100 bg-white p-5 shadow-xs flex items-center space-x-4">
              <div className="p-3 bg-blue-50 rounded-xl text-blue-600">
                <ShoppingCart className="h-6 w-6" />
              </div>
              <div>
                <p className="text-[10px] font-bold text-gray-400 uppercase tracking-wider">Invoices</p>
                <p className="text-lg sm:text-xl font-bold font-serif text-gray-950">{stats.ordersCount}</p>
              </div>
            </div>

            <div className="rounded-2xl border border-gray-100 bg-white p-5 shadow-xs flex items-center space-x-4">
              <div className="p-3 bg-indigo-50 rounded-xl text-indigo-600">
                <Tag className="h-6 w-6" />
              </div>
              <div>
                <p className="text-[10px] font-bold text-gray-400 uppercase tracking-wider">Products</p>
                <p className="text-lg sm:text-xl font-bold font-serif text-gray-950">{stats.productsCount}</p>
              </div>
            </div>

            <div className="rounded-2xl border border-gray-100 bg-white p-5 shadow-xs flex items-center space-x-4">
              <div className="p-3 bg-amber-50 rounded-xl text-amber-600">
                <Users className="h-6 w-6" />
              </div>
              <div>
                <p className="text-[10px] font-bold text-gray-400 uppercase tracking-wider">Customers</p>
                <p className="text-lg sm:text-xl font-bold font-serif text-gray-950">{stats.usersCount}</p>
              </div>
            </div>
          </div>

          {/* Detailed Reports Grid */}
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
            {/* Category sales breakdown */}
            <div className="rounded-2xl border border-gray-100 bg-white p-6 shadow-xs lg:col-span-1">
              <h3 className="font-serif text-base font-semibold text-gray-950 mb-1">Sales by Category</h3>
              <p className="text-xs text-gray-400 mb-6">Revenue contributions categorized by product grouping.</p>
              
              <div className="space-y-4">
                {stats.categoryBreakdown.length === 0 ? (
                  <p className="text-xs text-gray-400 py-6 text-center">No catalog purchase data yet.</p>
                ) : (
                  stats.categoryBreakdown.map((item, idx) => {
                    const percentage = Math.min(100, Math.round((item.value / stats.totalSales) * 100));
                    return (
                      <div key={idx} className="space-y-1.5">
                        <div className="flex justify-between text-xs font-semibold">
                          <span className="text-gray-700">{item.name}</span>
                          <span className="text-gray-900">${item.value.toFixed(2)} ({percentage}%)</span>
                        </div>
                        <div className="h-2 w-full bg-gray-100 rounded-full overflow-hidden">
                          <div 
                            style={{ width: `${percentage}%` }}
                            className="h-full bg-gray-900 rounded-full"
                          />
                        </div>
                      </div>
                    );
                  })
                )}
              </div>
            </div>

            {/* Recent activity list */}
            <div className="rounded-2xl border border-gray-100 bg-white p-6 shadow-xs lg:col-span-2">
              <h3 className="font-serif text-base font-semibold text-gray-950 mb-1">Latest Store Invoices</h3>
              <p className="text-xs text-gray-400 mb-6">Overview of recently authorized transaction sheets.</p>

              <div className="overflow-x-auto">
                <table className="w-full text-left text-xs border-collapse">
                  <thead>
                    <tr className="border-b border-gray-100 text-gray-400 font-bold uppercase tracking-wider">
                      <th className="pb-3">Order ID</th>
                      <th className="pb-3">Customer</th>
                      <th className="pb-3">Total Paid</th>
                      <th className="pb-3">Status</th>
                    </tr>
                  </thead>
                  <tbody>
                    {orders.slice(0, 5).map((order) => (
                      <tr key={order.id} className="border-b border-gray-50 hover:bg-gray-50/50">
                        <td className="py-3.5 font-mono font-bold text-gray-900">{order.id}</td>
                        <td className="py-3.5 text-gray-700">{order.customerName}</td>
                        <td className="py-3.5 font-bold text-gray-900">${order.totalPrice.toFixed(2)}</td>
                        <td className="py-3.5">
                          <span className={`px-2 py-0.5 rounded-full text-[10px] font-bold ${
                            order.status === 'Delivered' ? 'bg-emerald-50 text-emerald-700 border border-emerald-200' :
                            order.status === 'Cancelled' ? 'bg-red-50 text-red-700 border border-red-200' :
                            order.status === 'Shipped' ? 'bg-blue-50 text-blue-700 border border-blue-200' :
                            'bg-amber-50 text-amber-700 border border-amber-200'
                          }`}>
                            {order.status}
                          </span>
                        </td>
                      </tr>
                    ))}
                    {orders.length === 0 && (
                      <tr>
                        <td colSpan={4} className="py-8 text-center text-gray-400">No transactions recorded yet.</td>
                      </tr>
                    )}
                  </tbody>
                </table>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* PRODUCTS TAB */}
      {activeTab === 'products' && (
        <div className="space-y-6 animate-fade-in">
          <div className="flex items-center justify-between">
            <h2 className="font-serif text-lg font-semibold text-gray-950">Catalog Inventory Management</h2>
            <button
              onClick={handleOpenCreateForm}
              className="flex items-center space-x-1.5 rounded-xl bg-gray-950 px-4 py-2 text-xs font-bold text-white shadow-sm hover:bg-gray-900 transition-all active:scale-95 cursor-pointer"
            >
              <Plus className="h-4 w-4" />
              <span>Add New Item</span>
            </button>
          </div>

          <div className="overflow-x-auto rounded-2xl border border-gray-100 bg-white shadow-xs">
            <table className="w-full text-left text-xs border-collapse">
              <thead>
                <tr className="border-b border-gray-100 text-gray-400 font-bold uppercase tracking-wider bg-gray-50/50">
                  <th className="p-4">Visual</th>
                  <th className="p-4">Item Details</th>
                  <th className="p-4">Category</th>
                  <th className="p-4">Price</th>
                  <th className="p-4">Stock Levels</th>
                  <th className="p-4 text-right">Actions</th>
                </tr>
              </thead>
              <tbody>
                {products.map((prod) => (
                  <tr key={prod.id} className="border-b border-gray-50 hover:bg-gray-50/50">
                    <td className="p-4">
                      <img
                        src={prod.image}
                        alt={prod.name}
                        referrerPolicy="no-referrer"
                        className="h-11 w-11 rounded-lg object-cover bg-gray-50 border border-gray-100"
                      />
                    </td>
                    <td className="p-4">
                      <p className="font-serif text-sm font-semibold text-gray-950">{prod.name}</p>
                      <p className="text-gray-400 truncate max-w-[240px] text-[10px]">{prod.description}</p>
                    </td>
                    <td className="p-4">
                      <span className="rounded-md bg-gray-100 px-2.5 py-0.5 font-bold uppercase tracking-wider text-[10px] text-gray-700">
                        {prod.category}
                      </span>
                    </td>
                    <td className="p-4 font-bold text-sm text-gray-950">${prod.price.toFixed(2)}</td>
                    <td className="p-4">
                      <span className={`font-bold ${prod.stock <= 0 ? "text-red-600" : prod.stock <= 5 ? "text-amber-600" : "text-gray-700"}`}>
                        {prod.stock} units
                      </span>
                    </td>
                    <td className="p-4 text-right space-x-1.5">
                      <button
                        onClick={() => handleOpenEditForm(prod)}
                        className="p-1.5 rounded-lg text-gray-500 hover:text-gray-950 hover:bg-gray-100 transition-all inline-block"
                        title="Edit Item"
                      >
                        <Edit3 className="h-4 w-4" />
                      </button>
                      <button
                        onClick={() => handleDeleteProduct(prod.id)}
                        className="p-1.5 rounded-lg text-gray-400 hover:text-red-600 hover:bg-red-50/50 transition-all inline-block"
                        title="Delete Item"
                      >
                        <Trash2 className="h-4 w-4" />
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* ORDERS TAB */}
      {activeTab === 'orders' && (
        <div className="space-y-6 animate-fade-in">
          <h2 className="font-serif text-lg font-semibold text-gray-950">Store Invoices & Dispatch Controls</h2>

          <div className="overflow-x-auto rounded-2xl border border-gray-100 bg-white shadow-xs">
            <table className="w-full text-left text-xs border-collapse">
              <thead>
                <tr className="border-b border-gray-100 text-gray-400 font-bold uppercase tracking-wider bg-gray-50/50">
                  <th className="p-4">Invoice ID</th>
                  <th className="p-4">Client Name</th>
                  <th className="p-4">Authorized Date</th>
                  <th className="p-4">Total Amount</th>
                  <th className="p-4">Tracking Status</th>
                  <th className="p-4 text-right">Dispatch Actions</th>
                </tr>
              </thead>
              <tbody>
                {orders.map((order) => (
                  <tr key={order.id} className="border-b border-gray-50 hover:bg-gray-50/50">
                    <td className="p-4 font-mono font-bold text-gray-900">{order.id}</td>
                    <td className="p-4 font-semibold text-gray-800">{order.customerName}</td>
                    <td className="p-4 text-gray-500">{new Date(order.createdAt).toLocaleDateString()}</td>
                    <td className="p-4 font-bold text-sm text-gray-950">${order.totalPrice.toFixed(2)}</td>
                    <td className="p-4">
                      <span className={`px-2.5 py-0.5 rounded-full text-[10px] font-bold ${
                        order.status === 'Delivered' ? 'bg-emerald-50 text-emerald-700 border border-emerald-200' :
                        order.status === 'Cancelled' ? 'bg-red-50 text-red-700 border border-red-200' :
                        order.status === 'Shipped' ? 'bg-blue-50 text-blue-700 border border-blue-200' :
                        'bg-amber-50 text-amber-700 border border-amber-200'
                      }`}>
                        {order.status}
                      </span>
                    </td>
                    <td className="p-4 text-right">
                      <select
                        value={order.status}
                        onChange={(e) => handleUpdateOrderStatus(order.id, e.target.value)}
                        className="rounded-lg border border-gray-200 bg-white px-2 py-1 text-[11px] font-semibold outline-none focus:border-gray-950"
                      >
                        <option value="Pending">Pending</option>
                        <option value="Processing">Processing</option>
                        <option value="Shipped">Shipped</option>
                        <option value="Delivered">Delivered</option>
                        <option value="Cancelled">Cancelled</option>
                      </select>
                    </td>
                  </tr>
                ))}
                {orders.length === 0 && (
                  <tr>
                    <td colSpan={6} className="p-12 text-center text-gray-400">No catalog invoices placed yet.</td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* DYNAMIC PRODUCT EDIT/CREATE MODAL */}
      {showProductForm && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
          <div 
            onClick={() => setShowProductForm(false)} 
            className="fixed inset-0 bg-black/40 backdrop-blur-xs"
          />

          <form 
            onSubmit={handleSubmitProductForm} 
            className="relative w-full max-w-lg rounded-2xl border border-gray-150 bg-white p-6 sm:p-8 shadow-2xl z-50 overflow-y-auto max-h-[90vh] space-y-4"
          >
            <div className="flex items-center justify-between pb-3 border-b border-gray-100">
              <h3 className="font-serif text-lg font-semibold text-gray-950">
                {editingProduct ? "Modify Active Item" : "Publish New Catalog Item"}
              </h3>
              <button 
                type="button"
                onClick={() => setShowProductForm(false)} 
                className="rounded-full p-1 text-gray-400 hover:bg-gray-100 hover:text-gray-950"
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            {formMsg && (
              <p className="text-xs font-semibold text-red-500 bg-red-50 border border-red-100 rounded-xl p-3 flex items-center space-x-1.5">
                <AlertCircle className="h-4 w-4 shrink-0" />
                <span>{formMsg}</span>
              </p>
            )}

            <div className="space-y-3.5 text-xs">
              <div>
                <label className="block font-bold text-gray-500 uppercase tracking-wide mb-1">Product Title *</label>
                <input
                  type="text"
                  required
                  value={formName}
                  onChange={(e) => setFormName(e.target.value)}
                  placeholder="e.g. AeroSound Headphones"
                  className="w-full rounded-xl border border-gray-200 px-3 py-2 text-sm outline-none focus:border-gray-900"
                />
              </div>

              <div>
                <label className="block font-bold text-gray-500 uppercase tracking-wide mb-1">Product Description *</label>
                <textarea
                  required
                  rows={3}
                  value={formDescription}
                  onChange={(e) => setFormDescription(e.target.value)}
                  placeholder="Summarize product materials, features, specs, and details..."
                  className="w-full rounded-xl border border-gray-200 px-3 py-2 text-sm outline-none focus:border-gray-900"
                />
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block font-bold text-gray-500 uppercase tracking-wide mb-1">Price ($) *</label>
                  <input
                    type="number"
                    step="0.01"
                    required
                    value={formPrice}
                    onChange={(e) => setFormPrice(e.target.value)}
                    placeholder="e.g. 299.99"
                    className="w-full rounded-xl border border-gray-200 px-3 py-2 text-sm outline-none focus:border-gray-900"
                  />
                </div>

                <div>
                  <label className="block font-bold text-gray-500 uppercase tracking-wide mb-1">Stock (Units) *</label>
                  <input
                    type="number"
                    required
                    value={formStock}
                    onChange={(e) => setFormStock(e.target.value)}
                    placeholder="e.g. 15"
                    className="w-full rounded-xl border border-gray-200 px-3 py-2 text-sm outline-none focus:border-gray-900"
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block font-bold text-gray-500 uppercase tracking-wide mb-1">Category *</label>
                  <select
                    value={formCategory}
                    onChange={(e) => setFormCategory(e.target.value)}
                    className="w-full rounded-xl border border-gray-200 px-3 py-2 text-sm outline-none focus:border-gray-900 bg-white"
                  >
                    <option value="Tech">Tech</option>
                    <option value="Apparel">Apparel</option>
                    <option value="Home">Home</option>
                    <option value="Wellness">Wellness</option>
                  </select>
                </div>

                <div>
                  <label className="block font-bold text-gray-500 uppercase tracking-wide mb-1">Image URL (Optional)</label>
                  <input
                    type="text"
                    value={formImage}
                    onChange={(e) => setFormImage(e.target.value)}
                    placeholder="Unsplash image URL..."
                    className="w-full rounded-xl border border-gray-200 px-3 py-2 text-sm outline-none focus:border-gray-900"
                  />
                </div>
              </div>
            </div>

            <div className="pt-3 border-t border-gray-100 flex justify-end space-x-2">
              <button
                type="button"
                onClick={() => setShowProductForm(false)}
                className="rounded-xl border border-gray-200 px-4 py-2 text-xs font-bold text-gray-700 hover:bg-gray-50"
              >
                Cancel
              </button>
              <button
                type="submit"
                className="rounded-xl bg-gray-950 px-5 py-2.5 text-xs font-bold text-white shadow-md hover:bg-gray-900 active:scale-95"
              >
                {editingProduct ? "Save Changes" : "Publish Item"}
              </button>
            </div>
          </form>
        </div>
      )}
    </div>
  );
}
