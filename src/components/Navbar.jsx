import React, { useState } from "react";
import { Search, ShoppingBag, User, LogOut, Settings, Key, ShieldAlert } from "lucide-react";

const CATEGORIES = ["All", "Tech", "Apparel", "Home", "Wellness"];

export default function Navbar({
  currentUser,
  onLogout,
  onOpenLogin,
  onOpenCart,
  cartCount,
  searchQuery,
  setSearchQuery,
  activeCategory,
  setActiveCategory,
  activeView,
  setActiveView
}) {
  const [showProfileMenu, setShowProfileMenu] = useState(false);

  return (
    <header className="sticky top-0 z-40 w-full border-b border-gray-100 bg-white/80 backdrop-blur-md">
      <div className="mx-auto flex h-16 max-w-7xl items-center justify-between px-4 sm:px-6 lg:px-8">
        
        {/* Brand Logo */}
        <div 
          onClick={() => { setActiveView('store'); setActiveCategory('All'); }} 
          className="flex cursor-pointer items-center space-x-2"
          id="navbar-logo"
        >
          <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-gray-900 text-white font-serif text-xl font-bold">
            S
          </div>
          <span className="font-serif text-xl font-semibold tracking-tight text-gray-950">STUDIO</span>
        </div>

        {/* Dynamic Category Navigation */}
        <nav className="hidden md:flex space-x-1" id="navbar-categories">
          {CATEGORIES.map((cat) => (
            <button
              key={cat}
              onClick={() => {
                setActiveCategory(cat);
                setActiveView('store');
              }}
              className={`rounded-lg px-4 py-2 text-sm font-medium transition-all duration-200 ${
                activeCategory === cat && activeView === 'store'
                  ? "bg-gray-100 text-gray-900"
                  : "text-gray-500 hover:bg-gray-50 hover:text-gray-900"
              }`}
            >
              {cat}
            </button>
          ))}
        </nav>

        {/* Search, Cart & User Action Bar */}
        <div className="flex items-center space-x-4" id="navbar-actions">
          {/* Elegant Interactive Search */}
          <div className="relative hidden sm:block w-48 lg:w-64">
            <span className="absolute inset-y-0 left-0 flex items-center pl-3 text-gray-400">
              <Search className="h-4 w-4" />
            </span>
            <input
              type="text"
              placeholder="Search catalog..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="w-full rounded-xl border border-gray-200 bg-gray-50 py-2 pl-9 pr-4 text-sm outline-none transition-all duration-200 focus:border-gray-900 focus:bg-white focus:ring-1 focus:ring-gray-900"
            />
          </div>

          {/* Cart Icon & Badge */}
          <button
            onClick={onOpenCart}
            className="group relative flex h-10 w-10 items-center justify-center rounded-xl border border-gray-100 bg-white shadow-xs transition-all hover:border-gray-200 hover:bg-gray-50"
            id="btn-navbar-cart"
          >
            <ShoppingBag className="h-5 w-5 text-gray-700 transition-transform group-hover:scale-105" />
            {cartCount > 0 && (
              <span className="absolute -top-1.5 -right-1.5 flex h-5.5 w-5.5 items-center justify-center rounded-full bg-red-500 text-[10px] font-bold text-white shadow-sm ring-2 ring-white animate-pulse">
                {cartCount}
              </span>
            )}
          </button>

          {/* User Profile / Auth State */}
          <div className="relative">
            {currentUser ? (
              <div>
                <button
                  onClick={() => setShowProfileMenu(!showProfileMenu)}
                  className="flex items-center space-x-2 rounded-xl border border-gray-150 bg-white p-1.5 pr-3 shadow-xs hover:bg-gray-50"
                  id="btn-profile-menu"
                >
                  <div className="flex h-7 w-7 items-center justify-center rounded-lg bg-gray-100 text-gray-700">
                    <User className="h-4 w-4" />
                  </div>
                  <span className="hidden lg:block text-xs font-semibold text-gray-700 truncate max-w-[100px]">
                    {currentUser.name}
                  </span>
                </button>

                {/* Profile Slide-Down Dropdown */}
                {showProfileMenu && (
                  <div className="absolute right-0 mt-2 w-56 origin-top-right rounded-2xl border border-gray-100 bg-white p-2 shadow-xl ring-1 ring-black/5 z-50">
                    <div className="px-3 py-2 border-b border-gray-50">
                      <p className="text-xs font-medium text-gray-400">Signed in as</p>
                      <p className="text-sm font-semibold text-gray-900 truncate">{currentUser.name}</p>
                      <p className="text-xs text-gray-500 truncate">{currentUser.email}</p>
                      {currentUser.isAdmin && (
                        <span className="mt-1.5 inline-flex items-center space-x-1 rounded-md bg-amber-50 px-2 py-0.5 text-[10px] font-bold text-amber-700 ring-1 ring-amber-600/10">
                          <ShieldAlert className="h-3 w-3" />
                          <span>Admin</span>
                        </span>
                      )}
                    </div>

                    <div className="py-1">
                      <button
                        onClick={() => {
                          setActiveView('store');
                          setShowProfileMenu(false);
                        }}
                        className={`flex w-full items-center space-x-2 rounded-lg px-3 py-2 text-left text-sm font-medium ${
                          activeView === 'store' ? 'bg-gray-50 text-gray-900' : 'text-gray-700 hover:bg-gray-50'
                        }`}
                      >
                        <ShoppingBag className="h-4 w-4" />
                        <span>Browse Catalog</span>
                      </button>

                      <button
                        onClick={() => {
                          setActiveView('orders');
                          setShowProfileMenu(false);
                        }}
                        className={`flex w-full items-center space-x-2 rounded-lg px-3 py-2 text-left text-sm font-medium ${
                          activeView === 'orders' ? 'bg-gray-50 text-gray-900' : 'text-gray-700 hover:bg-gray-50'
                        }`}
                      >
                        <User className="h-4 w-4" />
                        <span>Order History</span>
                      </button>

                      {currentUser.isAdmin && (
                        <button
                          onClick={() => {
                            setActiveView('admin');
                            setShowProfileMenu(false);
                          }}
                          className={`flex w-full items-center space-x-2 rounded-lg px-3 py-2 text-left text-sm font-medium text-amber-700 ${
                            activeView === 'admin' ? 'bg-amber-50/50' : 'hover:bg-amber-50/20'
                          }`}
                        >
                          <Settings className="h-4 w-4 text-amber-600" />
                          <span>Admin Controls</span>
                        </button>
                      )}
                    </div>

                    <div className="border-t border-gray-50 pt-1">
                      <button
                        onClick={() => {
                          onLogout();
                          setShowProfileMenu(false);
                        }}
                        className="flex w-full items-center space-x-2 rounded-lg px-3 py-2 text-left text-sm font-medium text-red-600 hover:bg-red-50/50"
                      >
                        <LogOut className="h-4 w-4" />
                        <span>Sign Out</span>
                      </button>
                    </div>
                  </div>
                )}
              </div>
            ) : (
              <button
                onClick={onOpenLogin}
                className="flex items-center space-x-2 rounded-xl bg-gray-950 px-4 py-2 text-sm font-semibold text-white shadow-md hover:bg-gray-900 transition-all active:scale-95"
                id="btn-login-trigger"
              >
                <User className="h-4 w-4" />
                <span>Sign In</span>
              </button>
            )}
          </div>
        </div>
      </div>
      
      {/* Mobile Search Bar Expansion */}
      <div className="sm:hidden border-t border-gray-50 px-4 py-2 bg-white">
        <div className="relative">
          <span className="absolute inset-y-0 left-0 flex items-center pl-3 text-gray-400">
            <Search className="h-4 w-4" />
          </span>
          <input
            type="text"
            placeholder="Search catalog..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="w-full rounded-xl border border-gray-200 bg-gray-50 py-1.5 pl-9 pr-4 text-sm outline-none transition-all duration-200 focus:border-gray-900 focus:bg-white"
          />
        </div>
      </div>
    </header>
  );
}
