import React, { useState, useEffect } from "react";
import { Sparkles, Star, ShoppingBag, ShieldAlert, Key, LogIn, KeyRound, AlertCircle, ShoppingCart, Calendar, Clock, ChevronRight } from "lucide-react";
import Navbar from "./components/Navbar";
import ProductCard from "./components/ProductCard";
import CartDrawer from "./components/CartDrawer";
import CheckoutModal from "./components/CheckoutModal";
import ChatAssistant from "./components/ChatAssistant";
import AdminPanel from "./components/AdminPanel";
import ProductDetailModal from "./components/ProductDetailModal";

export default function App() {
  // Authentication states
  const [currentUser, setCurrentUser] = useState(() => {
    const cached = localStorage.getItem("studio_user");
    return cached ? JSON.parse(cached) : null;
  });

  // Database lists
  const [products, setProducts] = useState([]);
  const [orders, setOrders] = useState([]);
  const [isLoading, setIsLoading] = useState(true);

  // Cart Management
  const [cartItems, setCartItems] = useState(() => {
    const cached = localStorage.getItem("studio_cart");
    return cached ? JSON.parse(cached) : [];
  });

  // Query and Filtering States
  const [searchQuery, setSearchQuery] = useState("");
  const [activeCategory, setActiveCategory] = useState("All");
  const [activeSort, setActiveSort] = useState("default");
  const [activeView, setActiveView] = useState('store');

  // Modal display states
  const [selectedProduct, setSelectedProduct] = useState(null);
  const [isCartOpen, setIsCartOpen] = useState(false);
  const [isCheckoutOpen, setIsCheckoutOpen] = useState(false);
  const [isLoginOpen, setIsLoginOpen] = useState(false);

  // Authentication form fields
  const [isSignUpMode, setIsSignUpMode] = useState(false);
  const [loginEmail, setLoginEmail] = useState("");
  const [loginName, setLoginName] = useState("");
  const [loginError, setLoginError] = useState("");

  // Checkout meta-parameters
  const [checkoutDiscount, setCheckoutDiscount] = useState(0);
  const [checkoutPromoCode, setCheckoutPromoCode] = useState("");

  // Sync cart to localStorage whenever it changes
  useEffect(() => {
    localStorage.setItem("studio_cart", JSON.stringify(cartItems));
  }, [cartItems]);

  // Sync user details to localStorage
  useEffect(() => {
    if (currentUser) {
      localStorage.setItem("studio_user", JSON.stringify(currentUser));
    } else {
      localStorage.removeItem("studio_user");
    }
  }, [currentUser]);

  // Load products catalog from backend Express server
  useEffect(() => {
    fetchProducts();
  }, [activeCategory, searchQuery, activeSort]);

  // Load client order sheets when views swap
  useEffect(() => {
    if (activeView === 'orders' && currentUser) {
      fetchUserOrders();
    }
  }, [activeView, currentUser]);

  const fetchProducts = async () => {
    try {
      setIsLoading(true);
      const params = new URLSearchParams();
      if (activeCategory && activeCategory !== "All") params.append("category", activeCategory);
      if (searchQuery) params.append("search", searchQuery);
      if (activeSort && activeSort !== "default") params.append("sort", activeSort);

      const res = await fetch(`/api/products?${params.toString()}`);
      if (res.ok) {
        const data = await res.json();
        setProducts(data);
        
        // Update selected product reference if it's currently open to sync reviews on-the-fly
        if (selectedProduct) {
          const matched = data.find((p) => p.id === selectedProduct.id);
          if (matched) setSelectedProduct(matched);
        }
      }
    } catch (err) {
      console.error("Error loading products", err);
    } finally {
      setIsLoading(false);
    }
  };

  const fetchUserOrders = async () => {
    if (!currentUser) return;
    try {
      const res = await fetch("/api/orders/my", {
        headers: { "Authorization": `Bearer ${currentUser.id}` }
      });
      if (res.ok) {
        const data = await res.json();
        setOrders(data);
      }
    } catch (err) {
      console.error("Error loading user orders", err);
    }
  };

  // --- CART HANDLERS ---
  const handleAddToCart = (product, quantity = 1) => {
    setCartItems((prev) => {
      const existsIdx = prev.findIndex((item) => item.product.id === product.id);
      if (existsIdx > -1) {
        const updated = [...prev];
        const newQty = updated[existsIdx].quantity + quantity;
        if (newQty > product.stock) {
          alert(`Unable to add. Only ${product.stock} items remaining in inventory.`);
          return prev;
        }
        updated[existsIdx].quantity = newQty;
        return updated;
      } else {
        if (quantity > product.stock) {
          alert(`Unable to add. Only ${product.stock} items remaining in inventory.`);
          return prev;
        }
        return [...prev, { product, quantity }];
      }
    });
  };

  const handleUpdateCartQty = (productId, qty) => {
    if (qty <= 0) {
      handleRemoveFromCart(productId);
      return;
    }

    setCartItems((prev) => {
      const item = prev.find((i) => i.product.id === productId);
      if (item && qty > item.product.stock) {
        alert(`Insufficient stock. Only ${item.product.stock} units are currently available.`);
        return prev;
      }
      return prev.map((i) => (i.product.id === productId ? { ...i, quantity: qty } : i));
    });
  };

  const handleRemoveFromCart = (productId) => {
    setCartItems((prev) => prev.filter((i) => i.product.id !== productId));
  };

  const handleOpenCheckout = (discount, promo) => {
    setCheckoutDiscount(discount);
    setCheckoutPromoCode(promo);
    setIsCartOpen(false);
    
    if (!currentUser) {
      setLoginError("Please sign in or create an account to complete your secure checkout.");
      setIsSignUpMode(false);
      setIsLoginOpen(true);
    } else {
      setIsCheckoutOpen(true);
    }
  };

  // --- USER AUTH HANDLERS ---
  const handleLoginSubmit = async (e) => {
    if (e) e.preventDefault();
    setLoginError("");

    if (!loginEmail) {
      setLoginError("Please provide an email address.");
      return;
    }

    try {
      const res = await fetch("/api/auth/login", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email: loginEmail })
      });

      if (res.ok) {
        const userData = await res.json();
        setCurrentUser(userData);
        setIsLoginOpen(false);
        setLoginEmail("");
        
        // Auto launch secure checkout modal if cart has items
        if (cartItems.length > 0) {
          setIsCheckoutOpen(true);
        }
      } else {
        const errData = await res.json();
        setLoginError(errData.message || "Sign in failed.");
      }
    } catch (err) {
      setLoginError("An unexpected connection issue occurred.");
    }
  };

  const handleRegisterSubmit = async (e) => {
    e.preventDefault();
    setLoginError("");

    if (!loginEmail || !loginName) {
      setLoginError("All registration fields are required.");
      return;
    }

    try {
      const res = await fetch("/api/auth/register", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email: loginEmail, name: loginName })
      });

      if (res.ok) {
        const userData = await res.json();
        setCurrentUser(userData);
        setIsLoginOpen(false);
        setLoginEmail("");
        setLoginName("");
        
        if (cartItems.length > 0) {
          setIsCheckoutOpen(true);
        }
      } else {
        const errData = await res.json();
        setLoginError(errData.message || "Registration failed.");
      }
    } catch (err) {
      setLoginError("An unexpected connection issue occurred.");
    }
  };

  const handleLogout = () => {
    setCurrentUser(null);
    setOrders([]);
    setActiveView('store');
  };

  const handleQuickLogin = async (email) => {
    setLoginError("");
    try {
      const res = await fetch("/api/auth/login", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email })
      });

      if (res.ok) {
        const userData = await res.json();
        setCurrentUser(userData);
        setIsLoginOpen(false);
        
        if (cartItems.length > 0) {
          setIsCheckoutOpen(true);
        }
      }
    } catch (err) {
      console.error(err);
    }
  };

  // --- ORDER PLACEMENT ---
  const handlePlaceOrder = async (shippingAddress, paymentMethod) => {
    if (!currentUser) throw new Error("Please log in to complete your purchase.");

    const itemsPrice = cartItems.reduce((sum, i) => sum + i.product.price * i.quantity, 0);
    const deliveryFee = itemsPrice > 150 ? 0 : 15.00;
    const taxes = (itemsPrice - checkoutDiscount) * 0.08;
    const total = itemsPrice - checkoutDiscount + deliveryFee + taxes;

    const itemsPayload = cartItems.map((item) => ({
      id: item.product.id,
      name: item.product.name,
      price: item.product.price,
      image: item.product.image,
      quantity: item.quantity
    }));

    const res = await fetch("/api/orders", {
      method: "POST",
      headers: {
        "Authorization": `Bearer ${currentUser.id}`,
        "Content-Type": "application/json"
      },
      body: JSON.stringify({
        items: itemsPayload,
        shippingAddress,
        paymentMethod,
        itemsPrice,
        shippingPrice: deliveryFee,
        taxPrice: taxes,
        totalPrice: total
      })
    });

    if (res.ok) {
      const orderData = await res.json();
      setCartItems([]); // Clear local shopping cart
      fetchProducts(); // Refresh stocks list
      return orderData;
    } else {
      const errData = await res.json();
      throw new Error(errData.message || "Failed to process order.");
    }
  };

  // --- REVIEWS HANDLER ---
  const handleAddReview = async (productId, rating, comment) => {
    if (!currentUser) return;

    const res = await fetch(`/api/products/${productId}/reviews`, {
      method: "POST",
      headers: {
        "Authorization": `Bearer ${currentUser.id}`,
        "Content-Type": "application/json"
      },
      body: JSON.stringify({ rating, comment })
    });

    if (res.ok) {
      fetchProducts(); // Sync reviews catalog and averages
    } else {
      const errData = await res.json();
      throw new Error(errData.message || "Failed to post review.");
    }
  };

  // Get active cart count
  const cartCount = cartItems.reduce((sum, item) => sum + item.quantity, 0);

  return (
    <div className="min-h-screen bg-gray-50/30 flex flex-col font-sans" id="app-root">
      {/* Navbar header */}
      <Navbar
        currentUser={currentUser}
        onLogout={handleLogout}
        onOpenLogin={() => { setIsSignUpMode(false); setLoginError(""); setIsLoginOpen(true); }}
        onOpenCart={() => setIsCartOpen(true)}
        cartCount={cartCount}
        searchQuery={searchQuery}
        setSearchQuery={setSearchQuery}
        activeCategory={activeCategory}
        setActiveCategory={setActiveCategory}
        activeView={activeView}
        setActiveView={setActiveView}
      />

      {/* VIEW PANEL ROUTING */}
      <main className="flex-1 pb-16">
        {activeView === 'admin' && currentUser?.isAdmin ? (
          <AdminPanel 
            currentUser={currentUser} 
            products={products} 
            onRefreshProducts={fetchProducts} 
          />
        ) : activeView === 'orders' ? (
          /* Client invoices history panel */
          <div className="mx-auto max-w-4xl px-4 py-8 sm:px-6 lg:px-8 animate-fade-in" id="orders-panel">
            <h1 className="font-serif text-2xl font-semibold tracking-tight text-gray-950 mb-1">Your Order History</h1>
            <p className="text-xs text-gray-500 mb-8">Access receipts, estimated shipping schedules, and order receipts.</p>

            {orders.length === 0 ? (
              <div className="flex flex-col items-center justify-center py-20 text-center border border-dashed border-gray-200 rounded-2xl bg-white p-8">
                <div className="h-12 w-12 rounded-full bg-gray-50 text-gray-400 flex items-center justify-center mb-3">
                  <ShoppingBag className="h-6 w-6" />
                </div>
                <h3 className="font-serif text-base font-semibold text-gray-950">No orders placed yet</h3>
                <p className="text-xs text-gray-400 mt-1 max-w-sm">When you checkout items from our store, they will populate here in real-time.</p>
                <button
                  onClick={() => setActiveView('store')}
                  className="mt-6 rounded-xl bg-gray-950 px-5 py-2.5 text-xs font-semibold text-white hover:bg-gray-900 transition-all active:scale-95"
                >
                  Start Shopping
                </button>
              </div>
            ) : (
              <div className="space-y-6">
                {orders.map((order) => (
                  <div key={order.id} className="rounded-2xl border border-gray-100 bg-white p-5 sm:p-6 shadow-xs space-y-4">
                    {/* Order header row */}
                    <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-b border-gray-50 pb-4 text-xs">
                      <div className="flex flex-wrap gap-x-4 gap-y-1">
                        <div>
                          <p className="text-gray-400 font-semibold uppercase tracking-wider text-[9px]">Invoice Reference</p>
                          <p className="font-mono font-bold text-gray-950 text-sm mt-0.5">{order.id}</p>
                        </div>
                        <div>
                          <p className="text-gray-400 font-semibold uppercase tracking-wider text-[9px]">Authorized Date</p>
                          <p className="font-bold text-gray-700 mt-0.5">{new Date(order.createdAt).toLocaleDateString()}</p>
                        </div>
                        <div>
                          <p className="text-gray-400 font-semibold uppercase tracking-wider text-[9px]">Total Amount</p>
                          <p className="font-bold text-gray-950 text-sm mt-0.5">${order.totalPrice.toFixed(2)}</p>
                        </div>
                      </div>

                      <span className={`px-3 py-1 rounded-full font-bold text-[10px] self-start sm:self-center uppercase tracking-wider ${
                        order.status === 'Delivered' ? 'bg-emerald-50 text-emerald-700 border border-emerald-200' :
                        order.status === 'Cancelled' ? 'bg-red-50 text-red-700 border border-red-200' :
                        order.status === 'Shipped' ? 'bg-blue-50 text-blue-700 border border-blue-200' :
                        'bg-amber-50 text-amber-700 border border-amber-200 mt-0.5'
                      }`}>
                        {order.status}
                      </span>
                    </div>

                    {/* Order items grids */}
                    <div className="divide-y divide-gray-50">
                      {order.items.map((item, i) => (
                        <div key={i} className="flex items-center space-x-4 py-3 first:pt-0 last:pb-0 text-xs">
                          <img
                            src={item.image}
                            alt={item.name}
                            referrerPolicy="no-referrer"
                            className="h-12 w-12 rounded-lg object-cover bg-gray-50 border border-gray-100"
                          />
                          <div className="flex-1 min-w-0">
                            <h4 className="font-serif text-sm font-semibold text-gray-950 truncate">{item.name}</h4>
                            <p className="text-gray-400 mt-0.5">Qty {item.quantity} × ${item.price.toFixed(2)}</p>
                          </div>
                          <span className="font-bold text-gray-950 text-sm">${(item.price * item.quantity).toFixed(2)}</span>
                        </div>
                      ))}
                    </div>

                    {/* Order Footer - Shipping address */}
                    <div className="border-t border-gray-50 pt-3 text-[11px] text-gray-500 flex justify-between flex-wrap gap-2">
                      <p>
                        <span className="font-bold text-gray-700">Shipping To:</span> {order.shippingAddress.address}, {order.shippingAddress.city}, {order.shippingAddress.postalCode}, {order.shippingAddress.country}
                      </p>
                      <p className="text-right">
                        <span className="font-bold text-gray-700">Payment method:</span> {order.paymentMethod}
                      </p>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        ) : (
          /* STORE VIEW */
          <div id="store-panel">
            {/* Elegant Hero Banner (only shows when category is All and no active search query) */}
            {activeCategory === "All" && !searchQuery && (
              <div className="relative overflow-hidden bg-white border-b border-gray-100 py-12 sm:py-16 mb-8">
                <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 relative z-10 flex flex-col md:flex-row items-center justify-between gap-8">
                  <div className="max-w-xl text-center md:text-left space-y-4">
                    <span className="inline-flex items-center space-x-1.5 rounded-full bg-gray-100 px-3 py-1 text-xs font-semibold text-gray-800 shadow-xs">
                      <Sparkles className="h-3.5 w-3.5 text-amber-500 animate-spin" />
                      <span>Studio Collection</span>
                    </span>
                    <h1 className="font-serif text-3xl sm:text-4xl md:text-5xl font-semibold tracking-tight text-gray-950 leading-tight">
                      Crafting luxury through minimalist details.
                    </h1>
                    <p className="text-sm sm:text-base text-gray-500 leading-relaxed">
                      Discover refined everyday essentials, tactile computing setups, bio-compostable apparel, and hand-molded wellness items curated for pure ergonomics.
                    </p>
                    
                    <div className="flex flex-wrap items-center justify-center md:justify-start gap-3 pt-2">
                      <button 
                        onClick={() => { setActiveCategory("Tech"); }}
                        className="rounded-xl border border-gray-200 bg-white px-4 py-2.5 text-xs font-bold text-gray-700 hover:border-gray-900 transition-all shadow-2xs"
                      >
                        Browse Technical Setups
                      </button>
                      <button 
                        onClick={() => { setActiveCategory("Wellness"); }}
                        className="rounded-xl bg-gray-950 px-5 py-2.5 text-xs font-bold text-white hover:bg-gray-900 transition-all shadow-md"
                      >
                        Explore Wellness Goods
                      </button>
                    </div>
                  </div>

                  {/* Aesthetic mock feature card on hero */}
                  <div className="hidden lg:block w-80 rounded-2xl border border-gray-100 bg-white p-5 shadow-xl space-y-4 transform hover:rotate-1 transition-transform duration-300">
                    <div className="aspect-video overflow-hidden rounded-xl bg-gray-50">
                      <img 
                        src="https://images.unsplash.com/photo-1587829741301-dc798b83add3?w=600&auto=format&fit=crop&q=80" 
                        alt="Kinesis Keyboard"
                        className="h-full w-full object-cover object-center" 
                      />
                    </div>
                    <div>
                      <span className="text-[9px] font-bold uppercase tracking-wider bg-gray-100 text-gray-700 px-2 py-0.5 rounded">Featured Design</span>
                      <h4 className="font-serif text-sm font-semibold text-gray-950 mt-1.5">Kinesis Tactile Keyboard</h4>
                      <p className="text-[11px] text-gray-500 line-clamp-2 mt-1 leading-relaxed">Bespoke tactile mechanical typing experience with a creaming orange feedback.</p>
                      <div className="flex items-center justify-between pt-3 border-t border-gray-50 mt-4">
                        <span className="text-xs font-bold text-gray-900">$149.50</span>
                        <button 
                          onClick={() => {
                            const match = products.find(p => p.id === "prod_2");
                            if (match) setSelectedProduct(match);
                          }}
                          className="text-[10px] font-bold text-gray-700 hover:underline flex items-center space-x-0.5"
                        >
                          <span>Explore specs</span>
                          <ChevronRight className="h-3.5 w-3.5" />
                        </button>
                      </div>
                    </div>
                  </div>
                </div>

                {/* Aesthetic ambient shapes */}
                <div className="absolute top-0 right-0 h-96 w-96 rounded-full bg-gray-100/30 blur-3xl -z-10 translate-x-1/2 -translate-y-1/2" />
                <div className="absolute bottom-0 left-10 h-72 w-72 rounded-full bg-gray-50 blur-3xl -z-10 translate-y-1/2" />
              </div>
            )}

            {/* Grid Filters and sorting bar */}
            <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 mb-6 flex flex-col sm:flex-row items-center justify-between gap-4">
              <div>
                <p className="text-xs text-gray-400 font-semibold tracking-wide uppercase">
                  {searchQuery ? `Search results for "${searchQuery}"` : activeCategory ? `${activeCategory} Collection` : "All Items"}
                </p>
                <h2 className="font-serif text-xl font-semibold text-gray-950 mt-0.5">
                  {products.length} Products Available
                </h2>
              </div>

              {/* Sorting triggers */}
              <div className="flex items-center space-x-2 text-xs">
                <span className="text-gray-400 font-semibold">Sort By:</span>
                <select
                  value={activeSort}
                  onChange={(e) => setActiveSort(e.target.value)}
                  className="rounded-xl border border-gray-200 bg-white px-3 py-1.5 font-semibold text-gray-700 outline-none focus:border-gray-950 transition-all"
                >
                  <option value="default">Default Relevance</option>
                  <option value="price-low">Price: Low to High</option>
                  <option value="price-high">Price: High to Low</option>
                  <option value="rating">Highest Star Rated</option>
                </select>
              </div>
            </div>

            {/* Products Grid Showcase */}
            <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
              {isLoading ? (
                <div className="flex flex-col items-center justify-center py-20 space-y-4">
                  <div className="h-10 w-10 animate-spin rounded-full border-4 border-gray-200 border-t-gray-950" />
                  <p className="text-sm font-semibold text-gray-400">Syncing database products...</p>
                </div>
              ) : products.length === 0 ? (
                <div className="text-center py-24 border border-dashed border-gray-200 rounded-3xl bg-white p-8">
                  <div className="h-12 w-12 rounded-full bg-gray-50 text-gray-400 flex items-center justify-center mx-auto mb-3">
                    <ShoppingBag className="h-6 w-6" />
                  </div>
                  <h3 className="font-serif text-base font-semibold text-gray-950">No products matched</h3>
                  <p className="text-xs text-gray-400 mt-1 max-w-xs mx-auto">Try refining your keyword queries or resetting category sheets.</p>
                  <button
                    onClick={() => { setSearchQuery(""); setActiveCategory("All"); }}
                    className="mt-6 rounded-xl bg-gray-950 px-5 py-2.5 text-xs font-semibold text-white hover:bg-gray-900 transition-all active:scale-95 animate-fade-in"
                  >
                    Reset Filters
                  </button>
                </div>
              ) : (
                <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-6 animate-fade-in">
                  {products.map((prod) => (
                    <ProductCard
                      key={prod.id}
                      product={prod}
                      onAddToCart={(p) => handleAddToCart(p)}
                      onViewDetails={(p) => setSelectedProduct(p)}
                    />
                  ))}
                </div>
              )}
            </div>
          </div>
        )}
      </main>

      {/* FLOATING CHAT COMPONENT (Always accessible) */}
      <ChatAssistant onViewProductDetails={(p) => setSelectedProduct(p)} />

      {/* --- CART DRAWER OVERLAY --- */}
      <CartDrawer
        isOpen={isCartOpen}
        onClose={() => setIsCartOpen(false)}
        cartItems={cartItems}
        onUpdateQuantity={handleUpdateCartQty}
        onRemoveItem={handleRemoveFromCart}
        onCheckout={handleOpenCheckout}
      />

      {/* --- PRODUCT SECURE CHECKOUT MODAL --- */}
      <CheckoutModal
        isOpen={isCheckoutOpen}
        onClose={() => setIsCheckoutOpen(false)}
        cartItems={cartItems}
        discountAmount={checkoutDiscount}
        promoCode={checkoutPromoCode}
        onPlaceOrder={handlePlaceOrder}
      />

      {/* --- PRODUCT QUICK DETAIL EXPANSION MODAL --- */}
      {selectedProduct && (
        <ProductDetailModal
          product={selectedProduct}
          isOpen={!!selectedProduct}
          onClose={() => setSelectedProduct(null)}
          onAddToCart={handleAddToCart}
          currentUser={currentUser}
          onAddReview={handleAddReview}
        />
      )}

      {/* --- MODULAR AUTHENTICATION MODAL --- */}
      {isLoginOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4" id="login-modal-root">
          <div 
            onClick={() => setIsLoginOpen(false)} 
            className="fixed inset-0 bg-black/40 backdrop-blur-xs transition-opacity duration-300"
          />

          <div className="relative w-full max-w-md rounded-2xl border border-gray-150 bg-white p-6 sm:p-8 shadow-2xl z-50 overflow-hidden space-y-6">
            
            {/* Header */}
            <div className="text-center space-y-1.5">
              <div className="mx-auto flex h-11 w-11 items-center justify-center rounded-xl bg-gray-950 text-white font-serif text-lg font-bold">
                S
              </div>
              <h3 className="font-serif text-xl font-semibold text-gray-950">
                {isSignUpMode ? "Create an Account" : "Welcome Back"}
              </h3>
              <p className="text-xs text-gray-400">
                {isSignUpMode ? "Sign up to review items and track receipts." : "Sign in to complete your checkout invoices."}
              </p>
            </div>

            {loginError && (
              <p className="text-xs font-semibold text-red-600 bg-red-50 border border-red-100 rounded-xl p-3 flex items-center space-x-1.5">
                <AlertCircle className="h-4 w-4 shrink-0" />
                <span>{loginError}</span>
              </p>
            )}

            {/* Quick Demo Logins Selection Panel */}
            <div className="bg-gray-50/50 rounded-2xl border border-gray-100 p-4 space-y-3">
              <p className="text-[10px] font-bold text-gray-400 uppercase tracking-wide flex items-center space-x-1">
                <Key className="h-3 w-3" />
                <span>Quick Login Demo (No registration needed)</span>
              </p>
              
              <div className="grid grid-cols-2 gap-3">
                <button
                  type="button"
                  onClick={() => handleQuickLogin("user@store.com")}
                  className="flex flex-col items-center p-2.5 rounded-xl border border-gray-200 bg-white hover:border-gray-400 text-center transition-all cursor-pointer"
                >
                  <ShoppingBag className="h-4.5 w-4.5 text-gray-600 mb-1" />
                  <span className="text-xs font-bold text-gray-900">Customer</span>
                  <span className="text-[9px] text-gray-400 font-mono mt-0.5">user@store.com</span>
                </button>

                <button
                  type="button"
                  onClick={() => handleQuickLogin("admin@store.com")}
                  className="flex flex-col items-center p-2.5 rounded-xl border border-gray-200 bg-white hover:border-amber-400 hover:bg-amber-50/10 text-center transition-all cursor-pointer"
                >
                  <ShieldAlert className="h-4.5 w-4.5 text-amber-600 mb-1" />
                  <span className="text-xs font-bold text-amber-700">Administrator</span>
                  <span className="text-[9px] text-gray-400 font-mono mt-0.5">admin@store.com</span>
                </button>
              </div>
            </div>

            {/* Normal Registration Forms */}
            <form onSubmit={isSignUpMode ? handleRegisterSubmit : handleLoginSubmit} className="space-y-4">
              {isSignUpMode && (
                <div>
                  <label className="block text-[10px] font-bold text-gray-500 uppercase tracking-wide mb-1">Full Name</label>
                  <input
                    type="text"
                    required
                    value={loginName}
                    onChange={(e) => setLoginName(e.target.value)}
                    placeholder="e.g. Liam Sterling"
                    className="w-full rounded-xl border border-gray-200 px-3.5 py-2 text-xs sm:text-sm outline-none focus:border-gray-950"
                  />
                </div>
              )}

              <div>
                <label className="block text-[10px] font-bold text-gray-500 uppercase tracking-wide mb-1">Email Address</label>
                <input
                  type="email"
                  required
                  value={loginEmail}
                  onChange={(e) => setLoginEmail(e.target.value)}
                  placeholder="e.g. customer@example.com"
                  className="w-full rounded-xl border border-gray-200 px-3.5 py-2 text-xs sm:text-sm outline-none focus:border-gray-950"
                />
              </div>

              <button
                type="submit"
                className="w-full rounded-xl bg-gray-950 py-3.5 text-xs font-bold text-white hover:bg-gray-900 transition-all shadow-md active:scale-95"
              >
                {isSignUpMode ? "Register Account" : "Access Account"}
              </button>
            </form>

            {/* Toggle Sign Up / Sign In modes */}
            <div className="text-center pt-2 text-xs text-gray-400">
              {isSignUpMode ? (
                <p>
                  Already have an account?{" "}
                  <button onClick={() => { setIsSignUpMode(false); setLoginError(""); }} className="font-bold text-gray-950 hover:underline">
                    Sign In
                  </button>
                </p>
              ) : (
                <p>
                  Don't have an account yet?{" "}
                  <button onClick={() => { setIsSignUpMode(true); setLoginError(""); }} className="font-bold text-gray-950 hover:underline">
                    Sign Up
                  </button>
                </p>
              )}
            </div>

          </div>
        </div>
      )}

      {/* Simple Footer */}
      <footer className="bg-white border-t border-gray-100 py-8 text-center text-xs text-gray-400">
        <p className="font-serif text-sm font-semibold tracking-wide text-gray-950 mb-1">STUDIO STORE</p>
        <p className="font-sans">© 2026 Studio E-Commerce. Built with React, Node.js, and Gemini AI. All rights reserved.</p>
      </footer>
    </div>
  );
}
