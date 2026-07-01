import React, { useState } from "react";
import { X, CreditCard, ShieldCheck, Truck, ShoppingCart, HelpCircle, CheckCircle } from "lucide-react";

export default function CheckoutModal({
  isOpen,
  onClose,
  cartItems,
  discountAmount,
  promoCode,
  onPlaceOrder
}) {
  // Shipping details state
  const [address, setAddress] = useState("");
  const [city, setCity] = useState("");
  const [postalCode, setPostalCode] = useState("");
  const [country, setCountry] = useState("United States");
  const [paymentMethod, setPaymentMethod] = useState("Credit Card");

  // Card details state
  const [cardNumber, setCardNumber] = useState("");
  const [cardExpiry, setCardExpiry] = useState("");
  const [cardCvv, setCardCvv] = useState("");

  // UI state
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [submitStep, setSubmitStep] = useState("");
  const [successOrder, setSuccessOrder] = useState(null);
  const [formError, setFormError] = useState("");

  if (!isOpen) return null;

  const itemsSubtotal = cartItems.reduce((sum, item) => sum + item.product.price * item.quantity, 0);
  const deliveryFee = itemsSubtotal > 150 || itemsSubtotal === 0 ? 0 : 15.00;
  const calculatedTax = (itemsSubtotal - discountAmount) * 0.08;
  const absoluteTotal = itemsSubtotal - discountAmount + deliveryFee + calculatedTax;

  const handleSubmitOrder = async (e) => {
    e.preventDefault();
    setFormError("");

    if (!address || !city || !postalCode || !country) {
      setFormError("Please fill out all shipping details.");
      return;
    }

    if (paymentMethod === "Credit Card" && (!cardNumber || !cardExpiry || !cardCvv)) {
      setFormError("Please provide your credit card payment details.");
      return;
    }

    try {
      setIsSubmitting(true);
      
      // Simulate multi-step bank gateway authorization for immersive realism
      setSubmitStep("Verifying shipping routing...");
      await new Promise(r => setTimeout(r, 800));
      setSubmitStep("Securing connection with bank gateway...");
      await new Promise(r => setTimeout(r, 800));
      setSubmitStep("Authorizing payments of " + absoluteTotal.toFixed(2) + "...");
      await new Promise(r => setTimeout(r, 800));
      setSubmitStep("Placing your order secure token...");

      const orderResult = await onPlaceOrder({
        address,
        city,
        postalCode,
        country
      }, paymentMethod);

      setSuccessOrder(orderResult);
    } catch (err) {
      console.error(err);
      setFormError(err.message || "An unexpected error occurred while placing your order.");
    } finally {
      setIsSubmitting(false);
      setSubmitStep("");
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 overflow-y-auto" id="checkout-modal-root">
      {/* Dark overlay backdrop */}
      <div 
        onClick={() => !isSubmitting && onClose()} 
        className="fixed inset-0 bg-black/40 backdrop-blur-xs transition-opacity duration-300"
      />

      <div className="relative w-full max-w-4xl rounded-2xl border border-gray-100 bg-white shadow-2xl z-50 overflow-hidden flex flex-col md:flex-row max-h-[90vh]">
        
        {/* Success Screen */}
        {successOrder ? (
          <div className="w-full flex flex-col items-center justify-center p-8 text-center bg-white min-h-[500px]">
            <div className="flex h-16 w-16 items-center justify-center rounded-full bg-emerald-50 text-emerald-500 mb-6 animate-bounce">
              <CheckCircle className="h-10 w-10" />
            </div>
            <h2 className="font-serif text-2xl font-semibold text-gray-950">Thank you for your purchase!</h2>
            <p className="text-sm text-gray-600 mt-2 max-w-md">
              Your order <span className="font-mono font-bold text-gray-950">{successOrder.id}</span> has been confirmed. 
              We've dispatched a secure receipt and shipping tracker to your email address.
            </p>

            <div className="mt-8 border border-gray-100 rounded-2xl p-5 max-w-md w-full bg-gray-50/50 text-left text-xs space-y-3">
              <div className="flex justify-between border-b border-gray-100 pb-2.5">
                <span className="text-gray-400 font-medium">Estimated Delivery</span>
                <span className="font-bold text-gray-950">3-5 Business Days (Standard)</span>
              </div>
              <div className="flex justify-between border-b border-gray-100 pb-2.5">
                <span className="text-gray-400 font-medium">Shipping Destination</span>
                <span className="font-bold text-gray-950 truncate max-w-[200px]">{successOrder.shippingAddress.address}, {successOrder.shippingAddress.city}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-gray-400 font-medium">Total Paid Amount</span>
                <span className="font-bold text-gray-950 text-sm">${successOrder.totalPrice.toFixed(2)}</span>
              </div>
            </div>

            <button
              onClick={onClose}
              className="mt-8 rounded-xl bg-gray-950 px-6 py-3 text-xs font-semibold text-white shadow-lg hover:bg-gray-900 transition-all active:scale-95"
            >
              Continue Exploring
            </button>
          </div>
        ) : (
          <>
            {/* Form Section */}
            <form onSubmit={handleSubmitOrder} className="flex-1 p-6 md:p-8 overflow-y-auto max-h-[85vh] md:max-h-[90vh]">
              <div className="flex items-center justify-between mb-6">
                <h2 className="font-serif text-xl font-semibold text-gray-950 flex items-center space-x-2">
                  <ShieldCheck className="h-5 w-5 text-gray-900" />
                  <span>Secure Checkout</span>
                </h2>
                {!isSubmitting && (
                  <button 
                    type="button"
                    onClick={onClose} 
                    className="rounded-full p-1.5 text-gray-400 hover:bg-gray-100 hover:text-gray-950 transition-all"
                  >
                    <X className="h-5 w-5" />
                  </button>
                )}
              </div>

              {isSubmitting ? (
                <div className="flex flex-col items-center justify-center h-[350px] space-y-4">
                  <div className="h-10 w-10 animate-spin rounded-full border-4 border-gray-200 border-t-gray-950" />
                  <p className="text-sm font-semibold text-gray-950 animate-pulse">{submitStep}</p>
                  <p className="text-xs text-gray-400">Please do not close or refresh this tab.</p>
                </div>
              ) : (
                <div className="space-y-6">
                  {formError && (
                    <div className="rounded-xl bg-red-50 p-4 text-xs font-semibold text-red-600 border border-red-100 flex items-center space-x-2">
                      <HelpCircle className="h-4 w-4 shrink-0" />
                      <span>{formError}</span>
                    </div>
                  )}

                  {/* Shipping Form */}
                  <div className="space-y-4">
                    <h3 className="text-xs font-bold text-gray-800 tracking-wide uppercase flex items-center space-x-2">
                      <Truck className="h-4 w-4" />
                      <span>1. Shipping Address</span>
                    </h3>

                    <div className="space-y-3">
                      <div>
                        <label className="block text-[10px] font-bold text-gray-500 uppercase tracking-wide mb-1">Street Address</label>
                        <input
                          type="text"
                          required
                          value={address}
                          onChange={(e) => setAddress(e.target.value)}
                          placeholder="e.g. 100 Main St, Apt 4B"
                          className="w-full rounded-xl border border-gray-200 px-3 py-2 text-sm outline-none focus:border-gray-900 focus:ring-1 focus:ring-gray-950"
                        />
                      </div>

                      <div className="grid grid-cols-2 gap-4">
                        <div>
                          <label className="block text-[10px] font-bold text-gray-500 uppercase tracking-wide mb-1">City</label>
                          <input
                            type="text"
                            required
                            value={city}
                            onChange={(e) => setCity(e.target.value)}
                            placeholder="e.g. New York"
                            className="w-full rounded-xl border border-gray-200 px-3 py-2 text-sm outline-none focus:border-gray-900 focus:ring-1 focus:ring-gray-950"
                          />
                        </div>

                        <div>
                          <label className="block text-[10px] font-bold text-gray-500 uppercase tracking-wide mb-1">Postal Code</label>
                          <input
                            type="text"
                            required
                            value={postalCode}
                            onChange={(e) => setPostalCode(e.target.value)}
                            placeholder="e.g. 10001"
                            className="w-full rounded-xl border border-gray-200 px-3 py-2 text-sm outline-none focus:border-gray-900 focus:ring-1 focus:ring-gray-950"
                          />
                        </div>
                      </div>

                      <div>
                        <label className="block text-[10px] font-bold text-gray-500 uppercase tracking-wide mb-1">Country</label>
                        <select
                          value={country}
                          onChange={(e) => setCountry(e.target.value)}
                          className="w-full rounded-xl border border-gray-200 px-3 py-2 text-sm outline-none focus:border-gray-900 focus:ring-1 focus:ring-gray-950 bg-white"
                        >
                          <option>United States</option>
                          <option>Canada</option>
                          <option>United Kingdom</option>
                          <option>Germany</option>
                          <option>Japan</option>
                        </select>
                      </div>
                    </div>
                  </div>

                  {/* Payment Selection */}
                  <div className="space-y-4 pt-4 border-t border-gray-100">
                    <h3 className="text-xs font-bold text-gray-800 tracking-wide uppercase flex items-center space-x-2">
                      <CreditCard className="h-4 w-4" />
                      <span>2. Payment Details</span>
                    </h3>

                    <div className="flex space-x-4">
                      {["Credit Card", "PayPal", "Google Pay"].map((pm) => (
                        <button
                          key={pm}
                          type="button"
                          onClick={() => setPaymentMethod(pm)}
                          className={`flex-1 py-2.5 rounded-xl text-xs font-bold border transition-all ${
                            paymentMethod === pm
                              ? "border-gray-900 bg-gray-50 text-gray-950"
                              : "border-gray-200 bg-white text-gray-500 hover:bg-gray-50"
                          }`}
                        >
                          {pm}
                        </button>
                      ))}
                    </div>

                    {paymentMethod === "Credit Card" && (
                      <div className="space-y-3 bg-gray-50/50 border border-gray-100 rounded-2xl p-4">
                        <div>
                          <label className="block text-[10px] font-bold text-gray-500 uppercase tracking-wide mb-1">Card Number</label>
                          <input
                            type="text"
                            maxLength={19}
                            value={cardNumber}
                            onChange={(e) => setCardNumber(e.target.value)}
                            placeholder="e.g. 4111 2222 3333 4444"
                            className="w-full rounded-xl border border-gray-200 bg-white px-3 py-2 text-sm outline-none focus:border-gray-900 focus:ring-1 focus:ring-gray-950"
                          />
                        </div>

                        <div className="grid grid-cols-2 gap-4">
                          <div>
                            <label className="block text-[10px] font-bold text-gray-500 uppercase tracking-wide mb-1">Expiration Date</label>
                            <input
                              type="text"
                              maxLength={5}
                              value={cardExpiry}
                              onChange={(e) => setCardExpiry(e.target.value)}
                              placeholder="MM/YY"
                              className="w-full rounded-xl border border-gray-200 bg-white px-3 py-2 text-sm outline-none focus:border-gray-900 focus:ring-1 focus:ring-gray-950"
                            />
                          </div>

                          <div>
                            <label className="block text-[10px] font-bold text-gray-500 uppercase tracking-wide mb-1">Security Code (CVV)</label>
                            <input
                              type="password"
                              maxLength={4}
                              value={cardCvv}
                              onChange={(e) => setCardCvv(e.target.value)}
                              placeholder="123"
                              className="w-full rounded-xl border border-gray-200 bg-white px-3 py-2 text-sm outline-none focus:border-gray-900 focus:ring-1 focus:ring-gray-950"
                            />
                          </div>
                        </div>
                      </div>
                    )}
                  </div>

                  <button
                    type="submit"
                    className="w-full rounded-xl bg-gray-950 py-3.5 text-xs font-bold text-white shadow-lg hover:bg-gray-900 active:scale-95 transition-all mt-4 flex items-center justify-center space-x-1"
                  >
                    <span>Authorize & Pay ${absoluteTotal.toFixed(2)}</span>
                  </button>
                </div>
              )}
            </form>

            {/* Sidebar Summary Section */}
            <div className="w-full md:w-80 bg-gray-50/50 border-t md:border-t-0 md:border-l border-gray-100 p-6 flex flex-col justify-between max-h-[85vh] md:max-h-[90vh]">
              <div>
                <h3 className="text-xs font-bold text-gray-700 tracking-wide uppercase mb-4 flex items-center space-x-2">
                  <ShoppingCart className="h-4 w-4" />
                  <span>Order Summary</span>
                </h3>

                {/* Items List */}
                <div className="space-y-3 overflow-y-auto max-h-[40vh] mb-6">
                  {cartItems.map((item) => (
                    <div key={item.product.id} className="flex items-center space-x-3 text-xs">
                      <img
                        src={item.product.image}
                        alt={item.product.name}
                        referrerPolicy="no-referrer"
                        className="h-10 w-10 rounded-lg object-cover bg-white border border-gray-100"
                      />
                      <div className="flex-1 min-w-0">
                        <p className="font-semibold text-gray-900 truncate font-serif">{item.product.name}</p>
                        <p className="text-gray-400">Qty {item.quantity}</p>
                      </div>
                      <span className="font-bold text-gray-950">${(item.product.price * item.quantity).toFixed(2)}</span>
                    </div>
                  ))}
                </div>
              </div>

              {/* Pricing breakdown */}
              <div className="border-t border-gray-200/80 pt-4 space-y-2.5 text-xs text-gray-600">
                <div className="flex justify-between">
                  <span>Subtotal</span>
                  <span className="font-semibold text-gray-950">${itemsSubtotal.toFixed(2)}</span>
                </div>
                {discountAmount > 0 && (
                  <div className="flex justify-between text-emerald-600 font-semibold">
                    <span>Discount ({promoCode})</span>
                    <span>-${discountAmount.toFixed(2)}</span>
                  </div>
                )}
                <div className="flex justify-between">
                  <span>Shipping</span>
                  <span>{deliveryFee === 0 ? "FREE" : `$${deliveryFee.toFixed(2)}`}</span>
                </div>
                <div className="flex justify-between">
                  <span>Est. Tax (8%)</span>
                  <span>${calculatedTax.toFixed(2)}</span>
                </div>
                <div className="flex justify-between text-sm font-bold text-gray-950 border-t border-gray-100 pt-3">
                  <span>Grand Total</span>
                  <span className="font-serif">${absoluteTotal.toFixed(2)}</span>
                </div>
              </div>
            </div>
          </>
        )}
      </div>
    </div>
  );
}
