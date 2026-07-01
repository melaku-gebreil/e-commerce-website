import React, { useState } from "react";
import { X, Trash2, Plus, Minus, ArrowRight, Sparkles, AlertCircle } from "lucide-react";

export default function CartDrawer({
  isOpen,
  onClose,
  cartItems,
  onUpdateQuantity,
  onRemoveItem,
  onCheckout
}) {
  const [promoCode, setPromoCode] = useState("");
  const [discountPercent, setDiscountPercent] = useState(0);
  const [promoError, setPromoError] = useState("");
  const [promoSuccess, setPromoSuccess] = useState("");

  if (!isOpen) return null;

  const itemsSubtotal = cartItems.reduce((sum, item) => sum + item.product.price * item.quantity, 0);
  const discountAmount = itemsSubtotal * discountPercent;
  const deliveryFee = itemsSubtotal > 150 || itemsSubtotal === 0 ? 0 : 15.00;
  const calculatedTax = (itemsSubtotal - discountAmount) * 0.08;
  const absoluteTotal = itemsSubtotal - discountAmount + deliveryFee + calculatedTax;

  const handleApplyPromo = () => {
    setPromoError("");
    setPromoSuccess("");
    const normalized = promoCode.trim().toUpperCase();

    if (normalized === "STUDIO20") {
      setDiscountPercent(0.20);
      setPromoSuccess("Promo applied successfully! 20% off your subtotal.");
    } else if (normalized === "WELCOME10") {
      setDiscountPercent(0.10);
      setPromoSuccess("Promo applied successfully! 10% off your subtotal.");
    } else if (normalized === "") {
      setPromoError("Please enter a promotional code.");
    } else {
      setPromoError("Invalid promotional code. Try 'STUDIO20' or 'WELCOME10'.");
    }
  };

  return (
    <div className="fixed inset-0 z-50 overflow-hidden" id="cart-drawer-container">
      {/* Dark overlay backdrop */}
      <div 
        onClick={onClose} 
        className="absolute inset-0 bg-black/40 backdrop-blur-xs transition-opacity duration-300"
      />

      <div className="absolute inset-y-0 right-0 flex max-w-full pl-10">
        <div className="w-screen max-w-md transform bg-white shadow-2xl transition-all duration-300 flex flex-col h-full border-l border-gray-100">
          
          {/* Header */}
          <div className="flex items-center justify-between px-6 py-5 border-b border-gray-100">
            <h2 className="font-serif text-lg font-semibold text-gray-950 flex items-center space-x-2">
              <span>Shopping Bag</span>
              <span className="text-xs bg-gray-100 text-gray-700 px-2.5 py-0.5 rounded-full font-sans font-bold">
                {cartItems.reduce((sum, item) => sum + item.quantity, 0)}
              </span>
            </h2>
            <button 
              onClick={onClose} 
              className="rounded-full p-1.5 text-gray-400 hover:bg-gray-100 hover:text-gray-950 transition-all"
              id="btn-close-cart"
            >
              <X className="h-5 w-5" />
            </button>
          </div>

          {/* Cart Item List */}
          <div className="flex-1 overflow-y-auto px-6 py-4 space-y-4" id="cart-items-list">
            {cartItems.length === 0 ? (
              <div className="flex flex-col items-center justify-center h-80 text-center">
                <div className="flex h-16 w-16 items-center justify-center rounded-full bg-gray-50 text-gray-400 mb-4">
                  <Sparkles className="h-7 w-7" />
                </div>
                <h3 className="font-serif text-base font-semibold text-gray-950">Your bag is empty</h3>
                <p className="text-xs text-gray-400 mt-1 max-w-[240px]">
                  Explore our luxury minimalist catalog and find your next premium piece.
                </p>
                <button
                  onClick={onClose}
                  className="mt-5 rounded-xl bg-gray-950 px-5 py-2.5 text-xs font-semibold text-white hover:bg-gray-900 transition-all shadow-md active:scale-95"
                >
                  Continue Shopping
                </button>
              </div>
            ) : (
              cartItems.map((item) => (
                <div 
                  key={item.product.id} 
                  className="flex items-center space-x-4 rounded-xl border border-gray-50 bg-white p-3 shadow-xs hover:shadow-sm"
                  id={`cart-item-${item.product.id}`}
                >
                  <img
                    src={item.product.image}
                    alt={item.product.name}
                    referrerPolicy="no-referrer"
                    className="h-16 w-16 rounded-lg object-cover object-center bg-gray-50 border border-gray-100"
                  />
                  <div className="flex-1 min-w-0">
                    <h4 className="text-sm font-semibold text-gray-900 truncate font-serif">{item.product.name}</h4>
                    <p className="text-xs text-gray-400 mb-2 uppercase tracking-wide">{item.product.category}</p>
                    
                    <div className="flex items-center justify-between">
                      {/* Quantity Selector */}
                      <div className="flex items-center border border-gray-100 rounded-lg bg-gray-50/50">
                        <button
                          onClick={() => onUpdateQuantity(item.product.id, item.quantity - 1)}
                          className="p-1 hover:text-gray-900 text-gray-400 hover:bg-gray-100 rounded-l-lg"
                        >
                          <Minus className="h-3 w-3" />
                        </button>
                        <span className="px-2.5 text-xs font-bold text-gray-800">{item.quantity}</span>
                        <button
                          onClick={() => onUpdateQuantity(item.product.id, item.quantity + 1)}
                          className="p-1 hover:text-gray-900 text-gray-400 hover:bg-gray-100 rounded-r-lg"
                        >
                          <Plus className="h-3 w-3" />
                        </button>
                      </div>

                      <span className="text-sm font-bold text-gray-950">${(item.product.price * item.quantity).toFixed(2)}</span>
                    </div>
                  </div>
                  <button
                    onClick={() => onRemoveItem(item.product.id)}
                    className="p-1 text-gray-300 hover:text-red-500 rounded-lg hover:bg-red-50/50 transition-all self-start"
                  >
                    <Trash2 className="h-4 w-4" />
                  </button>
                </div>
              ))
            )}
          </div>

          {/* Pricing Summary Footer */}
          {cartItems.length > 0 && (
            <div className="border-t border-gray-100 bg-gray-50/40 p-6 space-y-4">
              {/* Promo Code Input */}
              <div className="space-y-1.5">
                <label className="text-xs font-bold text-gray-700 tracking-wide uppercase">Promo Code</label>
                <div className="flex space-x-2">
                  <input
                    type="text"
                    placeholder="Try STUDIO20 or WELCOME10"
                    value={promoCode}
                    onChange={(e) => setPromoCode(e.target.value)}
                    className="flex-1 rounded-xl border border-gray-200 bg-white px-3 py-2 text-xs outline-none focus:border-gray-900 focus:ring-1 focus:ring-gray-950 transition-all uppercase"
                  />
                  <button
                    onClick={handleApplyPromo}
                    className="rounded-xl bg-gray-900 px-4 py-2 text-xs font-bold text-white hover:bg-gray-950 active:scale-95 transition-all"
                  >
                    Apply
                  </button>
                </div>
                {promoError && (
                  <p className="text-[10px] font-semibold text-red-500 flex items-center space-x-1 mt-1">
                    <AlertCircle className="h-3 w-3" />
                    <span>{promoError}</span>
                  </p>
                )}
                {promoSuccess && (
                  <p className="text-[10px] font-semibold text-emerald-600 flex items-center space-x-1 mt-1">
                    <Sparkles className="h-3 w-3" />
                    <span>{promoSuccess}</span>
                  </p>
                )}
              </div>

              {/* Bill Details */}
              <div className="space-y-2 border-b border-gray-100 pb-3 text-xs text-gray-600">
                <div className="flex justify-between">
                  <span>Bag Subtotal</span>
                  <span className="font-semibold text-gray-900">${itemsSubtotal.toFixed(2)}</span>
                </div>
                {discountPercent > 0 && (
                  <div className="flex justify-between text-emerald-600 font-semibold">
                    <span>Discount ({(discountPercent * 100)}%)</span>
                    <span>-${discountAmount.toFixed(2)}</span>
                  </div>
                )}
                <div className="flex justify-between">
                  <span>Delivery fee</span>
                  <span>{deliveryFee === 0 ? "FREE" : `$${deliveryFee.toFixed(2)}`}</span>
                </div>
                <div className="flex justify-between">
                  <span>Estimated Taxes (8%)</span>
                  <span>${calculatedTax.toFixed(2)}</span>
                </div>
              </div>

              {/* Checkout CTA */}
              <div className="flex items-center justify-between text-base font-bold text-gray-950">
                <span>Total Amount</span>
                <span className="text-lg font-serif">${absoluteTotal.toFixed(2)}</span>
              </div>

              <button
                onClick={() => onCheckout(discountAmount, discountPercent > 0 ? (discountPercent === 0.20 ? "STUDIO20" : "WELCOME10") : "")}
                className="group flex w-full items-center justify-center space-x-2 rounded-xl bg-gray-950 py-3 text-sm font-semibold text-white shadow-lg hover:bg-gray-900 active:scale-95 transition-all"
                id="btn-cart-checkout"
              >
                <span>Checkout Securely</span>
                <ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-1" />
              </button>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
