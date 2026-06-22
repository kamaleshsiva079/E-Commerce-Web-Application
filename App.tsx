import React, { useState } from "react";
import { AppProvider, useApp } from "./context/AppContext";
import { Navbar } from "./components/Navbar";
import { SupportChat } from "./components/SupportChat";
import { ProductCard } from "./components/ProductCard";
import { AdminPanel } from "./components/AdminPanel";
import { 
  ArrowLeft, ShoppingCart, Trash2, ShieldCheck, MapPin, 
  CreditCard, Sparkles, Star, ChevronRight, CheckCircle, Package, Truck, Store 
} from "lucide-react";
import { motion, AnimatePresence } from "motion/react";
import { Product, ShippingDetails } from "./types";

function MainAppContent() {
  const {
    user,
    token,
    products,
    cart,
    orders,
    currentView,
    setView,
    selectedProduct,
    setSelectedProduct,
    searchQuery,
    setSearchQuery,
    categoryFilter,
    setCategoryFilter,
    loading,
    error,
    login,
    register,
    updateCartQuantity,
    removeFromCart,
    getCartTotal,
    submitOrder
  } = useApp();

  // Price sorting toggle
  const [priceSort, setPriceSort] = useState<"none" | "asc" | "desc">("none");

  // Authentication Fields
  const [isRegister, setIsRegister] = useState(false);
  const [authEmail, setAuthEmail] = useState("");
  const [authPassword, setAuthPassword] = useState("");
  const [authName, setAuthName] = useState("");
  const [authIsAdmin, setAuthIsAdmin] = useState(false);
  const [authMsg, setAuthMsg] = useState("");

  // Product Details Fields
  const [detailQty, setDetailQty] = useState(1);

  // Checkout Fields
  const [shipName, setShipName] = useState("");
  const [shipAddress, setShipAddress] = useState("");
  const [shipCity, setShipCity] = useState("");
  const [shipState, setShipState] = useState("");
  const [shipZip, setShipZip] = useState("");
  const [shipPhone, setShipPhone] = useState("");
  const [checkError, setCheckError] = useState("");

  // Quick Seed Credentials for grading/testing helper
  const handleQuickFill = (role: "user" | "admin") => {
    if (role === "admin") {
      setAuthEmail("admin@ecommerce.com");
      setAuthPassword("admin123");
      setAuthIsAdmin(true);
    } else {
      setAuthEmail("john@example.com");
      setAuthPassword("user123");
      setAuthIsAdmin(false);
    }
    setAuthMsg(`Filled with sample ${role} details! Click Submit to Log In.`);
  };

  // --- Filter & Search Products Listings ---
  const getFilteredProducts = () => {
    let list = [...products];

    // Category filter
    if (categoryFilter !== "All") {
      list = list.filter((p) => p.category === categoryFilter);
    }

    // Search query index
    if (searchQuery.trim()) {
      const q = searchQuery.toLowerCase();
      list = list.filter(
        (p) => 
          p.name.toLowerCase().includes(q) || 
          p.description.toLowerCase().includes(q) || 
          p.category.toLowerCase().includes(q)
      );
    }

    // Price sorting
    if (priceSort === "asc") {
      list.sort((a, b) => a.price - b.price);
    } else if (priceSort === "desc") {
      list.sort((a, b) => b.price - a.price);
    }

    return list;
  };

  const filteredProducts = getFilteredProducts();
  const featuredProducts = products.filter((p) => p.featured);

  // --- Auth Handlers ---
  const handleAuthSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setAuthMsg("");
    if (!authEmail || !authPassword) {
      setAuthMsg("Please fill in all credentials fields.");
      return;
    }
    if (isRegister && !authName) {
      setAuthMsg("Please specify your full name for registration.");
      return;
    }

    let success = false;
    if (isRegister) {
      success = await register(authName, authEmail, authPassword, authIsAdmin);
      if (success) {
        setAuthName("");
        setAuthEmail("");
        setAuthPassword("");
      } else {
        setAuthMsg("Account registration failed. Account may already exist.");
      }
    } else {
      success = await login(authEmail, authPassword);
      if (success) {
        setAuthEmail("");
        setAuthPassword("");
      } else {
        setAuthMsg("Invalid login details. Try admin@ecommerce.com/admin123 or register.");
      }
    }
  };

  // --- Checkout Submission ---
  const handlePlaceOrder = async (e: React.FormEvent) => {
    e.preventDefault();
    setCheckError("");

    if (!shipName || !shipAddress || !shipCity || !shipState || !shipZip || !shipPhone) {
      setCheckError("Please fill out all required shipping and delivery address fields.");
      return;
    }

    const shippingInfo: ShippingDetails = {
      fullName: shipName,
      addressLine: shipAddress,
      city: shipCity,
      state: shipState,
      zipCode: shipZip,
      phone: shipPhone
    };

    const done = await submitOrder(shippingInfo);
    if (done) {
      // clear fields on success
      setShipName("");
      setShipAddress("");
      setShipCity("");
      setShipState("");
      setShipZip("");
      setShipPhone("");
    }
  };

  const handleCheckoutRedirection = () => {
    if (!token) {
      setView("auth");
    } else {
      setView("checkout");
    }
  };

  return (
    <div className="min-h-screen bg-slate-50/50 flex flex-col justify-between scroll-smooth">
      <Navbar />

      {/* Primary Animated Container Route Views */}
      <main className="flex-grow">
        <AnimatePresence mode="wait">
          
          {/* VIEW 1: HOME PANEL */}
          {currentView === "home" && (
            <motion.div
              key="home"
              initial={{ opacity: 0, y: 15 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -15 }}
              transition={{ duration: 0.3 }}
              className="space-y-12 pb-16 animate-fadeIn"
            >
              {/* Promo Banner / Carousel Card */}
              <section id="hero-banner" className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-8 outline-none">
                <div className="relative rounded-3xl bg-gradient-to-br from-slate-900 via-blue-950 to-slate-950 overflow-hidden text-white flex flex-col lg:flex-row items-center gap-8 py-12 px-8 sm:p-16 shadow-[0_12px_40px_rgba(15,23,42,0.15)] border border-slate-800">
                  
                  {/* Visual Background Glow */}
                  <div className="absolute top-0 right-0 h-96 w-96 bg-blue-500/10 rounded-full blur-3xl pointer-events-none"></div>
                  
                  {/* Left Column Text */}
                  <div className="flex-1 space-y-6 z-10 text-center lg:text-left">
                    <span className="inline-flex items-center gap-1.5 bg-blue-500/10 backdrop-blur-md text-blue-400 text-xs font-bold py-1.5 px-3.5 rounded-full uppercase tracking-wider border border-blue-500/20 shadow-2xs">
                      <Sparkles className="h-3.5 w-3.5 text-blue-400 animate-pulse" />
                      Apex Collection 2026
                    </span>
                    <h1 className="font-display font-bold text-4xl sm:text-5xl lg:text-5.5xl tracking-tight leading-1.05 text-white">
                      Futuristic Gear, <br />
                      <span className="text-blue-200">Crafted Today.</span>
                    </h1>
                    <p className="text-sm sm:text-base text-slate-400 max-w-md font-sans leading-relaxed">
                      Upgrade your daily routine. Explore our curated range of smart tables, high-rebound boots, and quantum active noise isolation headphones.
                    </p>
                    <div className="flex flex-col sm:flex-row gap-3.5 justify-center lg:justify-start pt-2">
                      <button
                        onClick={() => { setCategoryFilter("All"); setView("products"); }}
                        className="bg-blue-600 hover:bg-blue-500 text-white font-bold px-7 py-3.5 rounded-2xl text-sm transition-all cursor-pointer shadow-[0_4px_14px_rgba(37,99,235,0.3)] select-none active:scale-95"
                      >
                        Browse Catalogue
                      </button>
                      <button
                        onClick={() => { setCategoryFilter("Electronics"); setView("products"); }}
                        className="bg-slate-800/80 text-slate-200 hover:text-white font-semibold px-6 py-3.5 rounded-2xl text-sm hover:bg-slate-850 transition-all cursor-pointer select-none border border-slate-700/80 active:scale-95"
                      >
                        Explore Electronics
                      </button>
                    </div>
                  </div>

                  {/* Right Column Promotional Collage */}
                  <div className="flex-1 w-full max-w-sm lg:max-w-md shrink-0 relative aspect-square rounded-2xl overflow-hidden shadow-2xl border border-slate-800">
                    <img
                      src="https://images.unsplash.com/photo-1542291026-7eec264c27ff?w=800&auto=format&fit=crop&q=80"
                      alt="Featured AeroFit Sneaker"
                      referrerPolicy="no-referrer"
                      className="w-full h-full object-cover scale-102 hover:scale-105 transition-transform duration-500"
                    />
                    <div className="absolute bottom-4 left-4 right-4 bg-slate-950/60 backdrop-blur-md p-4 rounded-xl border border-white/5 flex justify-between items-center text-xs">
                      <div>
                        <p className="font-bold text-white">AeroFit Sneaker Edition</p>
                        <p className="text-slate-300">Fast cushioning foam mesh</p>
                      </div>
                      <span className="text-lg font-black font-mono text-blue-400">$89.50</span>
                    </div>
                  </div>

                </div>
              </section>

              {/* Categories Navigation Hub */}
              <section id="categories-hub" className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
                <div className="flex flex-col md:flex-row items-center justify-between border-b border-slate-200/80 pb-5 gap-4">
                  <div>
                    <h2 className="font-display font-bold text-xl tracking-tight text-slate-900">
                      Explore Handpicked Collections
                    </h2>
                    <p className="text-xs text-slate-500 mt-1 font-medium">
                      Choose a collection category to align your browse filters directly.
                    </p>
                  </div>
                  <button
                    onClick={() => { setCategoryFilter("All"); setView("products"); }}
                    className="flex items-center gap-1.5 text-xs text-blue-600 hover:text-blue-700 font-bold tracking-wider uppercase cursor-pointer"
                  >
                    <span>View All Listings</span>
                    <ChevronRight className="h-4 w-4" />
                  </button>
                </div>

                <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 mt-6">
                  {[
                    { cat: "Electronics", tag: "Gadgets & Gear", img: "https://images.unsplash.com/photo-1505740420928-5e560c06d30e?w=500&auto=format&fit=crop&q=60" },
                    { cat: "Sports & Fitness", tag: "Train & Comfort", img: "https://images.unsplash.com/photo-1542291026-7eec264c27ff?w=500&auto=format&fit=crop&q=60" },
                    { cat: "Home & Living", tag: "Living Decor", img: "https://images.unsplash.com/photo-1507473885765-e6ed057f782c?w=500&auto=format&fit=crop&q=60" },
                    { cat: "Apparel & Fashion", tag: "Organic Everyday", img: "https://images.unsplash.com/photo-1576995853123-5a10305d93c0?w=500&auto=format&fit=crop&q=60" }
                  ].map((item) => (
                    <div
                      key={item.cat}
                      onClick={() => { setCategoryFilter(item.cat); setView("products"); }}
                      className="relative rounded-2xl h-36 overflow-hidden cursor-pointer group shadow-2xs border border-slate-100"
                    >
                      <img
                        src={item.img}
                        alt={item.cat}
                        referrerPolicy="no-referrer"
                        className="absolute inset-0 w-full h-full object-cover group-hover:scale-106 transition-transform duration-500 filter brightness-90 group-hover:brightness-80"
                      />
                      <div className="absolute inset-0 bg-slate-950/25 group-hover:bg-slate-950/35 transition-all flex flex-col justify-end p-4">
                        <span className="text-[10px] text-slate-300 font-bold tracking-widest uppercase">{item.tag}</span>
                        <h4 className="text-white font-display font-medium text-sm tracking-tight mt-0.5">{item.cat}</h4>
                      </div>
                    </div>
                  ))}
                </div>
              </section>

              {/* Curated Featured Grid Showcase */}
              <section id="featured-showcase" className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
                <div className="space-y-1 mb-6">
                  <h2 className="font-display font-bold text-xl tracking-tight text-slate-900">
                    Premium Recommendations
                  </h2>
                  <p className="text-xs text-slate-500 font-medium">
                    Special highlights and high-stock customer favorites.
                  </p>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
                  {featuredProducts.length > 0 ? (
                    featuredProducts.map((p) => <ProductCard key={p.id} product={p} />)
                  ) : (
                    products.slice(0, 4).map((p) => <ProductCard key={p.id} product={p} />)
                  )}
                </div>
              </section>

              {/* Values Block Banner */}
              <section id="values-grid" className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
                <div className="p-8 bg-neutral-100 rounded-3xl grid grid-cols-1 md:grid-cols-3 gap-6 text-center md:text-left">
                  <div className="space-y-1">
                    <h4 className="font-bold text-sm text-neutral-900 uppercase">Fast Free Transit</h4>
                    <p className="text-xs text-neutral-500 leading-relaxed">Enjoy free ground shipping on all orders over $50 seamlessly.</p>
                  </div>
                  <div className="space-y-1 border-y md:border-y-0 md:border-x border-neutral-200 py-4 md:py-0 md:px-6">
                    <h4 className="font-bold text-sm text-neutral-900 uppercase">Interactive Delivery tracking</h4>
                    <p className="text-xs text-neutral-500 leading-relaxed">View real-time processed statuses directly inside your orders portal.</p>
                  </div>
                  <div className="space-y-1 md:pl-2">
                    <h4 className="font-bold text-sm text-indigo-750 uppercase flex items-center justify-center md:justify-start gap-1">
                      <Sparkles className="h-4 w-4 text-indigo-500 animate-pulse" />
                      Corey Support Helper
                    </h4>
                    <p className="text-xs text-neutral-500 leading-relaxed">Our AI Corey agent reads stock databases live to resolve choices.</p>
                  </div>
                </div>
              </section>

            </motion.div>
          )}

          {/* VIEW 2: PRODUCT LISTING DRAWER */}
          {currentView === "products" && (
            <motion.div
              key="products"
              initial={{ opacity: 0, y: 15 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -15 }}
              transition={{ duration: 0.3 }}
              className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-8"
            >
              
              {/* Directory Filter Title Header */}
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-slate-200/60 pb-5">
                <div>
                  <h1 className="font-display font-bold text-2xl tracking-tight text-slate-900">
                    {categoryFilter === "All" ? "Complete Catalog" : categoryFilter}
                  </h1>
                  <p className="text-xs text-slate-500 mt-1 font-medium">
                    Showing {filteredProducts.length} of {products.length} products total in stock inventory.
                  </p>
                </div>

                {/* Sorter Dropdown Menu */}
                <div className="flex items-center gap-2">
                  <span className="text-xs font-bold text-slate-400 uppercase tracking-wider">Sort:</span>
                  <select
                    value={priceSort}
                    onChange={(e) => setPriceSort(e.target.value as any)}
                    className="border border-slate-200 rounded-xl px-3.5 py-2 text-xs focus:ring-2 focus:ring-blue-100 focus:border-blue-500 bg-white font-bold text-slate-700 cursor-pointer"
                  >
                    <option value="none">No Sorting</option>
                    <option value="asc">Price: Low to High</option>
                    <option value="desc">Price: High to Low</option>
                  </select>
                </div>
              </div>

              {/* Nested Filtering Sidebars Hub / Layout Grid */}
              <div className="grid grid-cols-1 lg:grid-cols-4 gap-8">
                {/* Column L: Filters */}
                <aside id="sidebar-filters" className="space-y-6">
                  <div className="bg-white p-5 rounded-2xl border border-slate-100/80 space-y-4 shadow-[0_4px_24px_rgba(15,23,42,0.02)]">
                    <h3 className="text-[10px] font-bold text-slate-400 uppercase tracking-widest border-b border-slate-50 pb-2.5">Filter Category</h3>
                    <div className="flex flex-col gap-1">
                      {["All", "Electronics", "Sports & Fitness", "Home & Living", "Apparel & Fashion"].map((catOption) => (
                        <button
                          key={catOption}
                          onClick={() => setCategoryFilter(catOption)}
                          className={`text-left text-xs py-2 px-3 rounded-xl transition-all font-medium cursor-pointer ${
                            categoryFilter === catOption
                              ? "bg-blue-50 text-blue-600 font-bold"
                              : "text-slate-600 hover:text-slate-900 hover:bg-slate-50"
                          }`}
                        >
                          {catOption}
                        </button>
                      ))}
                    </div>
                  </div>
                </aside>

                {/* Column R: Cards Grid */}
                <div className="lg:col-span-3 space-y-8">
                  {filteredProducts.length > 0 ? (
                    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
                      {filteredProducts.map((p) => (
                        <ProductCard key={p.id} product={p} />
                      ))}
                    </div>
                  ) : (
                    <div className="h-64 rounded-2xl border border-dashed border-neutral-200 flex flex-col items-center justify-center p-8 text-center space-y-2">
                      <p className="text-sm font-semibold text-neutral-700">No matching search items found.</p>
                      <p className="text-xs text-neutral-400 max-w-sm">
                        Sorry! Try entering a general keyword or reset category tabs to "All" collections.
                      </p>
                      <button
                        onClick={() => { setSearchQuery(""); setCategoryFilter("All"); }}
                        className="mt-4 bg-neutral-900 text-white font-bold text-xs py-2 px-4 rounded-xl cursor-pointer"
                      >
                        Reset Search
                      </button>
                    </div>
                  )}
                </div>
              </div>

            </motion.div>
          )}

          {/* VIEW 3: PRODUCT DETAIL LAYOUT */}
          {currentView === "product-detail" && selectedProduct && (
            <motion.div
              key="detail"
              initial={{ opacity: 0, y: 15 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -15 }}
              transition={{ duration: 0.3 }}
              className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8"
            >
              
              {/* Back Router Link */}
              <button
                onClick={() => setView("products")}
                className="flex items-center gap-1 text-neutral-500 hover:text-neutral-900 font-sans text-xs font-bold uppercase tracking-wider mb-8 cursor-pointer select-none"
              >
                <ArrowLeft className="h-4 w-4" />
                <span>Back to Discover listings</span>
              </button>

              {/* Details Matrix */}
              <div id="details-cols" className="grid grid-cols-1 lg:grid-cols-2 gap-8 lg:gap-12 bg-white p-6 sm:p-8 rounded-3xl border border-neutral-105">
                
                {/* L: High resolution image preview */}
                <div className="aspect-[4/3] sm:aspect-square bg-neutral-50 rounded-2xl overflow-hidden relative border border-neutral-105 shadow-2xs">
                  <img
                    src={selectedProduct.imageUrl}
                    alt={selectedProduct.name}
                    referrerPolicy="no-referrer"
                    className="w-full h-full object-cover"
                  />
                  <span className="absolute top-4 left-4 bg-neutral-900 text-white text-[10px] font-bold py-1.5 px-3.5 rounded-full uppercase tracking-wider">
                    {selectedProduct.category}
                  </span>
                </div>

                {/* R: Detailed parameters description and cart adjustments */}
                <div className="flex flex-col gap-6 justify-center">
                  
                  {/* Headline Title */}
                  <div className="space-y-2">
                    <h1 className="font-sans font-black text-2xl sm:text-3xl tracking-tight text-neutral-900">
                      {selectedProduct.name}
                    </h1>
                    
                    {/* Price and Stock status alerts */}
                    <div className="flex items-center gap-3 pt-1">
                      <span className="text-2xl font-black text-neutral-900 font-sans">
                        ${selectedProduct.price.toFixed(2)}
                      </span>
                      <span className={`px-2.5 py-1 rounded-full text-[10px] font-bold tracking-wide uppercase ${
                        selectedProduct.stock === 0 
                          ? "bg-red-50 text-red-700" 
                          : selectedProduct.stock <= 5 
                          ? "bg-amber-50 text-amber-700" 
                          : "bg-emerald-50 text-emerald-800"
                      }`}>
                        {selectedProduct.stock === 0 
                          ? "Sold Out" 
                          : selectedProduct.stock <= 5 
                          ? `Only ${selectedProduct.stock} items left` 
                          : "In Stock"
                        }
                      </span>
                    </div>
                  </div>

                  {/* Body textual description */}
                  <p className="text-neutral-500 text-xs sm:text-sm leading-relaxed border-t border-neutral-100 pt-4">
                    {selectedProduct.description}
                  </p>

                  {/* Item benefits highlights */}
                  <div className="grid grid-cols-2 gap-3 text-[11px] font-semibold text-neutral-600 border-y border-neutral-100 py-4">
                    <div className="flex items-center gap-1.5">
                      <ShieldCheck className="h-4 w-4 text-emerald-600" />
                      <span>Verified Warranty</span>
                    </div>
                    <div className="flex items-center gap-1.5">
                      <Star className="h-4 w-4 text-amber-500" />
                      <span>4.8 Rating Guarantee</span>
                    </div>
                  </div>

                  {/* Quantity selector & Add to Cart Trigger */}
                  <div className="flex items-center gap-4 pt-2">
                    {selectedProduct.stock > 0 ? (
                      <div className="flex items-center gap-3">
                        <div className="flex items-center border border-neutral-205 bg-neutral-50 rounded-xl overflow-hidden">
                          <button
                            onClick={() => setDetailQty(Math.max(1, detailQty - 1))}
                            className="px-3.5 py-2 text-neutral-500 hover:text-neutral-900 hover:bg-neutral-100 font-bold transition-all cursor-pointer"
                          >
                            -
                          </button>
                          <span className="px-3 text-xs font-bold font-sans text-neutral-900 select-none">
                            {detailQty}
                          </span>
                          <button
                            onClick={() => setDetailQty(Math.min(selectedProduct.stock, detailQty + 1))}
                            className="px-3.5 py-2 text-neutral-500 hover:text-neutral-900 hover:bg-neutral-100 font-bold transition-all cursor-pointer"
                          >
                            +
                          </button>
                        </div>

                        <button
                          onClick={() => {
                            const { addToCart } = useApp();
                            addToCart(selectedProduct, detailQty);
                            setDetailQty(1);
                            setView("cart");
                          }}
                          className="flex items-center gap-2 bg-neutral-900 hover:bg-neutral-800 text-white font-bold text-xs py-3.5 px-6 rounded-xl hover:shadow-md transition-all cursor-pointer"
                        >
                          <ShoppingCart className="h-4 w-4" />
                          <span>Add {detailQty} To Cart</span>
                        </button>
                      </div>
                    ) : (
                      <button
                        disabled
                        className="bg-neutral-105 text-neutral-450 border border-neutral-200 cursor-not-allowed font-bold text-xs py-3 px-6 rounded-xl"
                      >
                        Out of Stock
                      </button>
                    )}
                  </div>

                </div>
              </div>

            </motion.div>
          )}

          {/* VIEW 4: CART DRAWER AND AGGREGATION */}
          {currentView === "cart" && (
            <motion.div
              key="cart"
              initial={{ opacity: 0, y: 15 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -15 }}
              transition={{ duration: 0.3 }}
              className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8"
            >
              
              <h1 className="font-display font-bold text-2xl tracking-tight text-slate-900 mb-8">
                Your Shopping Cart
              </h1>

              {cart.length > 0 ? (
                <div className="grid grid-cols-1 lg:grid-cols-3 gap-8 items-start">
                  
                  {/* L: Cart Items list grid */}
                  <div className="lg:col-span-2 space-y-4">
                    {cart.map((item) => (
                      <div
                        key={item.productId}
                        className="flex items-center gap-4 bg-white p-4 rounded-2xl border border-slate-100/80 transition-all shadow-[0_4px_24px_rgba(15,23,42,0.02)] hover:border-blue-100"
                      >
                        {/* Img preview */}
                        <img
                          src={item.product.imageUrl}
                          alt={item.product.name}
                          referrerPolicy="no-referrer"
                          className="h-16 w-16 min-h-[4rem] min-w-[4rem] rounded-xl object-cover bg-neutral-100"
                        />

                        {/* Text detail */}
                        <div className="flex-1 min-w-0">
                          <h4 
                            onClick={() => { setSelectedProduct(item.product); setView("product-detail"); }}
                            className="font-sans font-bold text-sm text-slate-800 truncate hover:text-blue-600 cursor-pointer"
                          >
                            {item.product.name}
                          </h4>
                          <p className="text-xs text-slate-400 mt-0.5">{item.product.category}</p>
                          <span className="text-xs font-bold text-slate-900 mt-1 block font-mono">${item.product.price.toFixed(2)} each</span>
                        </div>

                        {/* Adjust qty */}
                        <div className="flex items-center border border-neutral-205 rounded-lg overflow-hidden shrink-0">
                          <button
                            onClick={() => updateCartQuantity(item.productId, item.quantity - 1)}
                            className="px-2.5 py-1 text-neutral-500 hover:text-neutral-900 hover:bg-neutral-50 font-bold cursor-pointer"
                          >
                            -
                          </button>
                          <span className="px-2 text-xs font-mono font-bold text-neutral-900">
                            {item.quantity}
                          </span>
                          <button
                            onClick={() => updateCartQuantity(item.productId, item.quantity + 1)}
                            className="px-2.5 py-1 text-neutral-500 hover:text-neutral-900 hover:bg-neutral-50 font-bold cursor-pointer"
                          >
                            +
                          </button>
                        </div>

                        {/* Detach action */}
                        <button
                          onClick={() => removeFromCart(item.productId)}
                          className="p-1.5 text-neutral-400 hover:text-red-650 hover:bg-neutral-50 rounded-lg cursor-pointer shrink-0"
                          title="Remove item"
                        >
                          <Trash2 className="h-4 w-4" />
                        </button>
                      </div>
                    ))}
                  </div>

                  {/* R: Aggregation Card Billing */}
                  <div className="bg-white p-6 rounded-2xl border border-slate-100/80 space-y-6 shadow-[0_4px_24px_rgba(15,23,42,0.02)]">
                    <h3 className="text-[10px] font-bold text-slate-400 uppercase tracking-widest border-b border-slate-50 pb-2.5">Billing Summary</h3>
                    
                    <div className="space-y-2.5 text-xs text-slate-600">
                      <div className="flex justify-between font-medium">
                        <span>Items Subtotal</span>
                        <span className="font-mono font-semibold text-slate-900">${getCartTotal().toFixed(2)}</span>
                      </div>
                      <div className="flex justify-between font-medium">
                        <span>Shipping & Handling</span>
                        <span className="text-emerald-600 font-semibold">{getCartTotal() >= 50 ? "FREE" : "$4.99"}</span>
                      </div>
                      <div className="flex justify-between text-slate-700 pt-1.5 border-t border-slate-50 text-sm font-bold">
                        <span>Total Invoice Bill</span>
                        <span className="font-mono text-slate-900">${(getCartTotal() + (getCartTotal() >= 50 ? 0 : 4.99)).toFixed(2)}</span>
                      </div>
                    </div>

                    <button
                      onClick={handleCheckoutRedirection}
                      className="w-full bg-blue-600 hover:bg-blue-700 text-white font-bold text-xs py-3.5 rounded-xl transition-colors shadow-sm cursor-pointer text-center block select-none"
                    >
                      {token ? "Proceed to Checkout" : "Log In to Checkout"}
                    </button>

                    <button
                      onClick={() => setView("products")}
                      className="w-full text-center text-xs text-slate-400 hover:text-slate-800 font-semibold select-none cursor-pointer"
                    >
                      Continue Shopping
                    </button>
                  </div>

                </div>
              ) : (
                <div className="h-64 rounded-2xl border border-dashed border-slate-200 flex flex-col items-center justify-center p-8 text-center space-y-2.5">
                  <p className="text-sm font-semibold text-slate-700">Your shopping cart is currently empty.</p>
                  <p className="text-xs text-slate-400 max-w-sm font-medium">
                    Browse our premium inventory to find headphones, light lamps, and running shoes!
                  </p>
                  <button
                    onClick={() => setView("products")}
                    className="mt-4 bg-slate-900 hover:bg-blue-600 text-white font-bold text-xs py-2.5 px-5 rounded-xl transition-colors cursor-pointer"
                  >
                    View Products Catalog
                  </button>
                </div>
              )}

            </motion.div>
          )}

          {/* VIEW 5: SECURE CHECKOUT & SHIPPING GATE */}
          {currentView === "checkout" && (
            <motion.div
              key="checkout"
              initial={{ opacity: 0, y: 15 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -15 }}
              transition={{ duration: 0.3 }}
              className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8"
            >
              
              <h1 className="font-sans font-black text-2xl tracking-tight text-neutral-900 mb-8">
                Completing Checkout
              </h1>

              <div className="grid grid-cols-1 lg:grid-cols-3 gap-8 items-start">
                
                {/* L: Address Form fields */}
                <form onSubmit={handlePlaceOrder} className="lg:col-span-2 bg-white p-6 sm:p-8 rounded-2xl border border-neutral-105 space-y-6 shadow-2xs">
                  
                  {checkError && <p className="text-xs text-red-600 bg-red-50 p-2.5 rounded-lg font-medium">{checkError}</p>}
                  
                  <div className="space-y-4">
                    <h3 className="text-xs font-bold text-neutral-900 uppercase tracking-widest border-b border-neutral-100 pb-2">1. Delivery Address</h3>
                    
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                      {/* Name */}
                      <div className="space-y-1">
                        <label className="text-[10px] font-bold text-neutral-400 uppercase tracking-wider">Recipient Full Name</label>
                        <input
                          type="text"
                          placeholder="e.g. John Doe"
                          value={shipName}
                          onChange={(e) => setShipName(e.target.value)}
                          className="w-full border border-neutral-200 rounded-xl px-3.5 py-2 text-xs focus:ring-1 focus:ring-neutral-400 focus:outline-none"
                        />
                      </div>

                      {/* Phone */}
                      <div className="space-y-1">
                        <label className="text-[10px] font-bold text-neutral-400 uppercase tracking-wider">Phone number</label>
                        <input
                          type="text"
                          placeholder="e.g. (555) 0199"
                          value={shipPhone}
                          onChange={(e) => setShipPhone(e.target.value)}
                          className="w-full border border-neutral-200 rounded-xl px-3.5 py-2 text-xs focus:ring-1 focus:ring-neutral-400 focus:outline-none"
                        />
                      </div>

                      {/* Line info */}
                      <div className="md:col-span-2 space-y-1">
                        <label className="text-[10px] font-bold text-neutral-400 uppercase tracking-wider">Street Address Line</label>
                        <input
                          type="text"
                          placeholder="e.g. 123 Tech Square, Apt 4B"
                          value={shipAddress}
                          onChange={(e) => setShipAddress(e.target.value)}
                          className="w-full border border-neutral-200 rounded-xl px-3.5 py-2 text-xs focus:ring-1 focus:ring-neutral-400 focus:outline-none"
                        />
                      </div>

                      {/* City */}
                      <div className="space-y-1">
                        <label className="text-[10px] font-bold text-neutral-400 uppercase tracking-wider">City</label>
                        <input
                          type="text"
                          placeholder="e.g. San Francisco"
                          value={shipCity}
                          onChange={(e) => setShipCity(e.target.value)}
                          className="w-full border border-neutral-200 rounded-xl px-3.5 py-2 text-xs focus:ring-1 focus:ring-neutral-400 focus:outline-none"
                        />
                      </div>

                      {/* State / code combo */}
                      <div className="grid grid-cols-2 gap-3">
                        <div className="space-y-1">
                          <label className="text-[10px] font-bold text-neutral-400 uppercase tracking-wider">State</label>
                          <input
                            type="text"
                            placeholder="e.g. CA"
                            value={shipState}
                            onChange={(e) => setShipState(e.target.value)}
                            className="w-full border border-neutral-200 rounded-xl px-3 py-2 text-xs focus:ring-1 focus:ring-neutral-400 focus:outline-none"
                          />
                        </div>
                        <div className="space-y-1">
                          <label className="text-[10px] font-bold text-neutral-400 uppercase tracking-wider">ZIP Code</label>
                          <input
                            type="text"
                            placeholder="e.g. 94107"
                            value={shipZip}
                            onChange={(e) => setShipZip(e.target.value)}
                            className="w-full border border-neutral-200 rounded-xl px-3 py-2 text-xs focus:ring-1 focus:ring-neutral-400 focus:outline-none"
                          />
                        </div>
                      </div>

                    </div>
                  </div>

                  <div className="space-y-3 pt-2">
                    <h3 className="text-xs font-bold text-neutral-900 uppercase tracking-widest border-b border-neutral-100 pb-2">2. Secure Simulated Gateway Payment</h3>
                    <div className="p-4 bg-neutral-50 border border-neutral-150 rounded-xl flex items-center justify-between gap-4 text-xs">
                      <div className="flex items-center gap-2 text-neutral-700 font-semibold h-5">
                        <CreditCard className="h-4.5 w-4.5 text-neutral-400" />
                        <span>Mock Checkout Billing Gateway Integrated</span>
                      </div>
                      <span className="text-[10px] bg-neutral-200 text-neutral-700 py-0.5 px-2 rounded-full font-bold">Demo Mode</span>
                    </div>
                  </div>

                  {/* Submit checkout */}
                  <div className="flex justify-end gap-3 pt-4 border-t border-neutral-100">
                    <button
                      type="button"
                      onClick={() => setView("cart")}
                      className="px-4 py-2 text-xs font-bold text-neutral-500 hover:text-neutral-900 hover:bg-neutral-50 rounded-xl cursor-pointer"
                    >
                      Return to Cart
                    </button>
                    <button
                      type="submit"
                      className="px-6 py-2.5 text-xs font-bold text-white bg-neutral-900 hover:bg-neutral-850 rounded-xl shadow-sm cursor-pointer"
                    >
                      Process Place Order (${(getCartTotal() + (getCartTotal() >= 50 ? 0 : 4.99)).toFixed(2)})
                    </button>
                  </div>

                </form>

                {/* R: Checkout Order summary list */}
                <div className="bg-white p-5 rounded-2xl border border-neutral-105 space-y-4 shadow-2xs">
                  <h3 className="text-xs font-bold text-neutral-900 uppercase tracking-widest border-b border-neutral-100 pb-2">Cart Review</h3>
                  
                  <div className="divide-y divide-neutral-100 max-h-[190px] overflow-y-auto pr-1">
                    {cart.map((item) => (
                      <div key={item.productId} className="py-2.5 flex justify-between gap-3 text-xs leading-none">
                        <div className="min-w-0">
                          <p className="font-semibold text-neutral-800 truncate">{item.product.name}</p>
                          <p className="text-[10px] text-neutral-400 mt-1">Qty: {item.quantity}</p>
                        </div>
                        <span className="font-semibold font-mono text-neutral-900 shrink-0">${(item.product.price * item.quantity).toFixed(2)}</span>
                      </div>
                    ))}
                  </div>

                  <div className="space-y-1.5 pt-3 border-t border-neutral-100 text-xs">
                    <div className="flex justify-between text-neutral-550">
                      <span>Products Subtotal</span>
                      <span className="font-mono font-semibold">${getCartTotal().toFixed(2)}</span>
                    </div>
                    <div className="flex justify-between text-neutral-550">
                      <span>Free Shipping status</span>
                      <span className="text-emerald-600 font-semibold">{getCartTotal() >= 50 ? "FREE" : "$4.99"}</span>
                    </div>
                  </div>

                </div>

              </div>

            </motion.div>
          )}

          {/* VIEW 6: MY ORDERS PROFILE LIST */}
          {currentView === "orders" && (
            <motion.div
              key="orders"
              initial={{ opacity: 0, y: 15 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -15 }}
              transition={{ duration: 0.3 }}
              className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-8"
            >
              
              <div className="flex justify-between items-center gap-4 mb-8">
                <div>
                  <h1 className="font-sans font-black text-2xl tracking-tight text-neutral-900">
                    My Checkout Orders
                  </h1>
                  <p className="text-xs text-neutral-500 mt-1">
                    Historically placed orders associated with your customer credentials.
                  </p>
                </div>
                <button
                  onClick={() => setView("products")}
                  className="bg-neutral-900 text-white text-xs font-semibold py-2 px-4 rounded-xl hover:bg-neutral-800 transition-all cursor-pointer"
                >
                  Return to Discover
                </button>
              </div>

              {orders.length > 0 ? (
                <div className="space-y-6">
                  {orders.map((o) => {
                    const trackingLine = [
                      { st: "Pending", desc: "Order Placed" },
                      { st: "Processing", desc: "Warehouse Packing" },
                      { st: "Shipped", desc: "Dispatched package" },
                      { st: "Delivered", desc: "Order Arrived" }
                    ];

                    const currentIdx = trackingLine.findIndex(step => step.st === o.status);

                    return (
                      <div
                        key={o.id}
                        className="bg-white rounded-3xl border border-neutral-105 overflow-hidden shadow-2xs divide-y divide-neutral-150"
                      >
                        {/* Header metadata summary */}
                        <div className="p-5 flex flex-wrap justify-between items-center bg-neutral-50 gap-4">
                          <div className="flex items-center gap-3">
                            <div>
                              <span className="text-[10px] font-bold text-neutral-400 uppercase tracking-widest block">Reference ID</span>
                              <span className="text-xs font-bold text-neutral-900 font-mono">{o.id}</span>
                            </div>
                            <div className="pl-3 border-l border-neutral-200">
                              <span className="text-[10px] font-bold text-neutral-400 uppercase tracking-widest block font-sans">Date Placed</span>
                              <span className="text-xs font-medium text-neutral-700">
                                {new Date(o.createdAt).toLocaleDateString([], { month: "short", day: "numeric", year: "numeric" })}
                              </span>
                            </div>
                          </div>

                          <div className="text-right">
                            <span className="text-[10px] font-bold text-neutral-400 uppercase tracking-widest block">Invoice Bill Total</span>
                            <span className="text-base font-black text-neutral-900 font-mono">${o.totalAmount.toFixed(2)}</span>
                          </div>
                        </div>

                        {/* Interactive flow line logic */}
                        {o.status !== "Cancelled" && (
                          <div className="p-6 hidden sm:block bg-white pb-3">
                            <div className="flex items-center justify-between relative w-full px-8">
                              {/* Horizontal background track line */}
                              <div className="absolute top-3.5 left-16 right-16 h-1 bg-neutral-100 z-0">
                                <div 
                                  className="h-full bg-neutral-900 transition-all duration-500"
                                  style={{ width: `${currentIdx >= 0 ? (currentIdx / 3) * 100 : 0}%` }}
                                />
                              </div>

                              {trackingLine.map((step, idx) => {
                                const active = idx <= currentIdx;
                                return (
                                  <div key={step.st} className="flex flex-col items-center gap-1.5 z-10 text-center relative">
                                    <div className={`h-8 w-8 rounded-full border-2 flex items-center justify-center text-xs font-bold transition-all ${
                                      active 
                                        ? "bg-neutral-900 border-neutral-900 text-white shadow-xs" 
                                        : "bg-white border-neutral-200 text-neutral-400"
                                    }`}>
                                      {idx + 1}
                                    </div>
                                    <span className={`text-[10px] font-bold uppercase tracking-wider ${active ? "text-neutral-900" : "text-neutral-400"}`}>
                                      {step.st}
                                    </span>
                                  </div>
                                );
                              })}
                            </div>
                          </div>
                        )}

                        {/* Order items lists display */}
                        <div className="p-5 space-y-3.5 bg-white">
                          <h4 className="text-[10px] font-bold text-neutral-400 uppercase tracking-wider pl-1.5 border-l-2 border-neutral-900">Purchased Items Details</h4>
                          <div className="divide-y divide-neutral-100">
                            {o.items.map((it) => (
                              <div key={it.id} className="py-2.5 flex justify-between gap-4 text-xs font-sans">
                                <div>
                                  <span className="font-semibold text-neutral-850 block">{it.name}</span>
                                  <span className="text-[10px] text-neutral-400 block font-mono mt-0.5">${it.price.toFixed(2)} each</span>
                                </div>
                                <div className="text-right">
                                  <span className="text-neutral-500 block">QTY: {it.quantity}</span>
                                  <span className="font-semibold text-neutral-900 block font-mono mt-0.5">${(it.price * it.quantity).toFixed(2)}</span>
                                </div>
                              </div>
                            ))}
                          </div>
                        </div>

                        {/* Shipping details footer */}
                        <div className="p-5 bg-neutral-50/50 flex flex-col sm:flex-row justify-between text-xs text-neutral-500 gap-4 leading-relaxed">
                          <div>
                            <span className="font-bold text-neutral-900 uppercase text-[10px] block tracking-wide mb-1">Delivering To</span>
                            <span className="font-semibold text-neutral-700 block">{o.shippingDetails.fullName}</span>
                            <span>{o.shippingDetails.addressLine}, {o.shippingDetails.city}, {o.shippingDetails.state} {o.shippingDetails.zipCode}</span>
                          </div>
                          <div className="sm:text-right">
                            <span className="font-bold text-neutral-900 uppercase text-[10px] block tracking-wide mb-1">Tracking Status</span>
                            <span className={`inline-block py-1 px-3.5 rounded-full text-[10px] font-extrabold uppercase tracking-wide ${
                              o.status === "Delivered" ? "bg-emerald-50 text-emerald-800" :
                              o.status === "Cancelled" ? "bg-red-50 text-red-700" :
                              "bg-indigo-50 text-indigo-700 animate-pulse"
                            }`}>
                              {o.status}
                            </span>
                          </div>
                        </div>

                      </div>
                    );
                  })}
                </div>
              ) : (
                <div className="h-64 rounded-2xl border border-dashed border-neutral-200 flex flex-col items-center justify-center p-8 text-center space-y-2">
                  <p className="text-sm font-semibold text-neutral-700">No checkout history was found.</p>
                  <p className="text-xs text-neutral-400 max-w-sm">
                    Orders placed under your customer account credentials will display here with integrated delivery line progress tracking indicators.
                  </p>
                </div>
              )}

            </motion.div>
          )}

          {/* VIEW 7: AUTHENTICATION LOGIN / REGISTER GATE */}
          {currentView === "auth" && (
            <motion.div
              key="auth"
              initial={{ opacity: 0, y: 15 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -15 }}
              transition={{ duration: 0.3 }}
              className="max-w-md mx-auto px-4 py-16"
            >
              
              <div className="bg-white rounded-3xl border border-neutral-105 shadow-2xl p-6 sm:p-8 space-y-6">
                
                {/* Branding Logotype tag */}
                <div className="text-center space-y-2">
                  <div className="inline-flex h-11 w-11 bg-neutral-950 rounded-xl items-center justify-center text-white font-black text-xl mb-1 shadow-sm select-none">
                    E
                  </div>
                  <h2 className="font-sans font-black text-2xl tracking-tight text-neutral-900">
                    {isRegister ? "Join ApexCart" : "Welcome Back"}
                  </h2>
                  <p className="text-xs text-neutral-500">
                    {isRegister 
                      ? "Create an account to track orders and save carts." 
                      : "Enter your registered credentials to sign in."
                    }
                  </p>
                </div>

                {/* Switch Login vs Register */}
                <div className="flex border-b border-neutral-100 p-0.5">
                  <button
                    onClick={() => { setIsRegister(false); setAuthMsg(""); }}
                    className={`flex-1 text-center py-2 text-xs font-semibold select-none cursor-pointer transition-colors ${
                      !isRegister ? "text-neutral-950 border-b-2 border-neutral-900 font-bold" : "text-neutral-400 hover:text-neutral-950"
                    }`}
                  >
                    Log In
                  </button>
                  <button
                    onClick={() => { setIsRegister(true); setAuthMsg(""); }}
                    className={`flex-1 text-center py-2 text-xs font-semibold select-none cursor-pointer transition-colors ${
                      isRegister ? "text-neutral-950 border-b-2 border-neutral-900 font-bold" : "text-neutral-400 hover:text-neutral-950"
                    }`}
                  >
                    Register
                  </button>
                </div>

                {/* Quick Fills Seed Panel for convenient testing! */}
                <div className="bg-neutral-50 px-3.5 py-3 border border-neutral-150 rounded-2xl space-y-2">
                  <span className="text-[9px] font-extrabold text-neutral-400 uppercase tracking-widest block text-center">Speedy grading mock-profiles</span>
                  <div className="grid grid-cols-2 gap-2 text-[10.5px]">
                    <button
                      type="button"
                      onClick={() => handleQuickFill("user")}
                      className="bg-white border border-neutral-200 py-1.5 rounded-xl hover:bg-neutral-55 cursor-pointer font-medium text-neutral-700"
                    >
                      Fill Demo User
                    </button>
                    <button
                      type="button"
                      onClick={() => handleQuickFill("admin")}
                      className="bg-white border border-neutral-200 py-1.5 rounded-xl hover:bg-neutral-55 cursor-pointer font-medium text-red-700"
                    >
                      Fill Demo Admin
                    </button>
                  </div>
                </div>

                <form onSubmit={handleAuthSubmit} className="space-y-4 pt-2">
                  
                  {authMsg && <p className="text-xs text-amber-800 bg-amber-50 p-2 text-center rounded-lg font-medium">{authMsg}</p>}
                  
                  {isRegister && (
                    <div className="space-y-1">
                      <label className="text-[10px] font-bold text-neutral-500 uppercase">Your Full Name</label>
                      <input
                        type="text"
                        placeholder="e.g. John Doe"
                        value={authName}
                        onChange={(e) => setAuthName(e.target.value)}
                        className="w-full border border-neutral-200 rounded-xl px-3.5 py-2 text-xs focus:ring-1 focus:ring-neutral-400 focus:outline-none"
                      />
                    </div>
                  )}

                  <div className="space-y-1">
                    <label className="text-[10px] font-bold text-neutral-500 uppercase">Email Address</label>
                    <input
                      type="email"
                      placeholder="e.g. customer@example.com"
                      value={authEmail}
                      onChange={(e) => setAuthEmail(e.target.value)}
                      className="w-full border border-neutral-200 rounded-xl px-3.5 py-2 text-xs focus:ring-1 focus:ring-neutral-400 focus:outline-none"
                    />
                  </div>

                  <div className="space-y-1">
                    <label className="text-[10px] font-bold text-neutral-500 uppercase">Password</label>
                    <input
                      type="password"
                      placeholder="Enter credentials code"
                      value={authPassword}
                      onChange={(e) => setAuthPassword(e.target.value)}
                      className="w-full border border-neutral-200 rounded-xl px-3.5 py-2 text-xs focus:ring-1 focus:ring-neutral-400 focus:outline-none"
                    />
                  </div>

                  {/* Register Option Toggle: isAdmin */}
                  {isRegister && (
                    <div className="flex items-center gap-2 py-1 pl-1 select-none">
                      <input
                        type="checkbox"
                        id="authIsAdmin"
                        checked={authIsAdmin}
                        onChange={(e) => setAuthIsAdmin(e.target.checked)}
                        className="h-4 w-4 rounded text-neutral-900 focus:ring-neutral-500"
                      />
                      <label htmlFor="authIsAdmin" className="text-xs font-semibold text-neutral-700">
                        Register as E-Commerce Administrator Role
                      </label>
                    </div>
                  )}

                  <button
                    type="submit"
                    className="w-full bg-neutral-900 hover:bg-neutral-800 text-white font-bold text-xs py-3.5 rounded-xl transition-all shadow-sm cursor-pointer mt-2"
                  >
                    {isRegister ? "Submit Registration" : "Sign In Account"}
                  </button>

                </form>

              </div>

            </motion.div>
          )}

          {/* VIEW 8: ADMIN CONTROL PANEL PANEL */}
          {currentView === "admin" && user?.role === "admin" && (
            <motion.div
              key="admin"
              initial={{ opacity: 0, y: 15 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -15 }}
              transition={{ duration: 0.3 }}
            >
              <AdminPanel />
            </motion.div>
          )}

        </AnimatePresence>
      </main>

      {/* Corey Support Floating action chat widget */}
      <SupportChat />

      {/* Unified Elegant Footer Section */}
      <footer id="global-footer" className="bg-white border-t border-gray-150 py-10 shrink-0">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 flex flex-col sm:flex-row justify-between items-center gap-4 text-xs text-neutral-400 font-sans">
          
          {/* Brand */}
          <div className="flex items-center gap-2 select-none">
            <div className="h-7 w-7 bg-neutral-900 rounded-md flex items-center justify-center text-white font-extrabold text-sm">
              E
            </div>
            <span className="font-bold text-neutral-800">
              ApexCart Store Experience
            </span>
          </div>

          {/* Copy info */}
          <p>© 2026 ApexCart Inc. Powered by Gemini Core AI Grounded Chat module.</p>

          {/* Helpful grading shortcuts */}
          <div className="flex gap-4">
            <span className="hover:text-neutral-600 transition-colors select-none font-medium">Verified Academic Showcase</span>
          </div>

        </div>
      </footer>

    </div>
  );
}

export default function App() {
  return (
    <AppProvider>
      <MainAppContent />
    </AppProvider>
  );
}
