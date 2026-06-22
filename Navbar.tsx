import React, { useState } from "react";
import { useApp } from "../context/AppContext";
import { ShoppingCart, User, Search, LogOut, Package, LayoutDashboard, Compass, ReceiptText } from "lucide-react";

export const Navbar: React.FC = () => {
  const {
    user,
    cart,
    searchQuery,
    setSearchQuery,
    setView,
    currentView,
    logout
  } = useApp();

  const [localSearch, setLocalSearch] = useState(searchQuery);

  const handleSearchSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setSearchQuery(localSearch);
    setView("products");
  };

  const cartItemsCount = cart.reduce((acc, item) => acc + item.quantity, 0);

  return (
    <header id="app-header" className="sticky top-0 z-45 bg-white/90 border-b border-slate-100 shadow-[0_2px_14px_rgba(15,23,42,0.03)] backdrop-blur-md">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between h-16 gap-4">
          
          {/* Brand Logo */}
          <div 
            id="brand-logo" 
            onClick={() => { setLocalSearch(""); setSearchQuery(""); setView("home"); }} 
            className="flex items-center gap-2.5 cursor-pointer select-none group"
          >
            <div className="h-9.5 w-9.5 bg-gradient-to-tr from-blue-600 to-indigo-600 rounded-2xl flex items-center justify-center text-white font-black text-lg shadow-[0_3px_12px_rgba(37,99,235,0.25)] group-hover:scale-105 transition-transform">
              A
            </div>
            <span className="font-display font-bold text-xl tracking-tight text-slate-900 hidden sm:block">
              Apex<span className="text-blue-600 font-medium">Cart</span>
            </span>
          </div>

          {/* Catalog Search Bar */}
          <form id="search-form" onSubmit={handleSearchSubmit} className="flex-1 max-w-md relative mx-2 hidden md:block">
            <input
              type="text"
              placeholder="Search premium products or categories..."
              value={localSearch}
              onChange={(e) => setLocalSearch(e.target.value)}
              className="w-full pl-10 pr-4 py-2 border border-slate-200 rounded-full focus:outline-none focus:ring-2 focus:ring-blue-100 focus:border-blue-500 bg-slate-50/60 font-sans text-sm transition-all text-slate-800 placeholder-slate-400"
            />
            <Search className="absolute left-3.5 top-2.5 h-4 w-4 text-slate-400" />
          </form>

          {/* Desktop Right navigation elements */}
          <nav id="desktop-nav" className="flex items-center gap-1.5 sm:gap-3">
            
            {/* Discover products */}
            <button
              id="nav-catalog"
              onClick={() => { setSearchQuery(""); setLocalSearch(""); setView("products"); }}
              className={`flex items-center gap-1.5 px-3.5 py-1.5 rounded-full text-sm font-sans transition-all cursor-pointer ${
                currentView === "products" 
                  ? "bg-blue-50 text-blue-600 font-semibold" 
                  : "text-slate-600 hover:text-slate-900 hover:bg-slate-50"
              }`}
            >
              <Compass className="h-4 w-4" />
              <span className="hidden lg:block">Discover</span>
            </button>

            {/* Cart Button */}
            <button
              id="nav-cart"
              onClick={() => setView("cart")}
              className={`flex items-center gap-1.5 px-3.5 py-1.5 rounded-full text-sm font-sans transition-all relative cursor-pointer ${
                currentView === "cart"
                  ? "bg-blue-50 text-blue-600 font-semibold"
                  : "text-slate-600 hover:text-slate-900 hover:bg-slate-50"
              }`}
            >
              <ShoppingCart className="h-4 w-4" />
              <span className="hidden sm:block">Cart</span>
              {cartItemsCount > 0 && (
                <span className="absolute -top-1 -right-0.5 bg-blue-600 text-white text-[10px] font-bold h-4.5 w-4.5 rounded-full flex items-center justify-center shadow-sm">
                  {cartItemsCount}
                </span>
              )}
            </button>

            {/* Auth check / User details */}
            {user ? (
              <div id="user-menu" className="flex items-center gap-1.5 sm:gap-2">
                {/* Orders tracking */}
                <button
                  id="nav-orders"
                  onClick={() => setView("orders")}
                  className={`flex items-center gap-1.5 px-3.5 py-1.5 rounded-full text-sm font-sans transition-all cursor-pointer ${
                    currentView === "orders"
                      ? "bg-blue-50 text-blue-600 font-semibold"
                      : "text-slate-600 hover:text-slate-900 hover:bg-slate-50"
                  }`}
                >
                  <ReceiptText className="h-4 w-4" />
                  <span className="hidden lg:block">My Orders</span>
                </button>

                {/* Admin dashboard if roles match */}
                {user.role === "admin" && (
                  <button
                    id="nav-admin"
                    onClick={() => setView("admin")}
                    className={`flex items-center gap-1.5 px-3 py-1.5 rounded-full text-sm font-sans transition-all cursor-pointer text-amber-700 bg-amber-50 hover:bg-amber-100 ${
                      currentView === "admin" ? "ring-2 ring-amber-200 font-semibold" : ""
                    }`}
                  >
                    <LayoutDashboard className="h-4 w-4" />
                    <span>Admin</span>
                  </button>
                )}

                {/* Profile pill */}
                <div className="flex items-center gap-2 pl-2 border-l border-slate-200">
                  <div className="h-8 w-8 rounded-full bg-slate-900 text-white flex items-center justify-center font-semibold text-sm select-none">
                    {user.name.charAt(0).toUpperCase()}
                  </div>
                  <span className="text-sm font-semibold text-slate-800 hidden xl:block max-w-[100px] truncate">{user.name}</span>
                  <button
                    id="nav-logout"
                    onClick={logout}
                    title="Log Out"
                    className="p-1.5 text-slate-400 hover:text-slate-900 rounded-full hover:bg-slate-50 cursor-pointer transition-colors"
                  >
                    <LogOut className="h-4 w-4" />
                  </button>
                </div>
              </div>
            ) : (
              <button
                id="nav-auth-login"
                onClick={() => setView("auth")}
                className="flex items-center gap-1.5 px-4.5 py-2 rounded-full text-sm font-sans font-semibold text-white bg-slate-900 hover:bg-slate-800 transition-all shadow-[0_2px_8px_rgba(15,23,42,0.08)] cursor-pointer ml-1 active:scale-95"
              >
                <User className="h-4 w-4" />
                <span>Log In</span>
              </button>
            )}

          </nav>

        </div>
      </div>

      {/* Mobile search bar block */}
      <div id="mobile-search-section" className="px-4 pb-3 md:hidden">
        <form onSubmit={handleSearchSubmit} className="relative w-full">
          <input
            type="text"
            placeholder="Search catalog items..."
            value={localSearch}
            onChange={(e) => setLocalSearch(e.target.value)}
            className="w-full pl-10 pr-4 py-2 border border-slate-200 rounded-full focus:outline-none focus:ring-2 focus:ring-blue-100 focus:border-blue-500 bg-slate-50 font-sans text-xs transition-all text-slate-800"
          />
          <Search className="absolute left-3.5 top-2.5 h-3.5 w-3.5 text-slate-400" />
        </form>
      </div>

    </header>
  );
};
