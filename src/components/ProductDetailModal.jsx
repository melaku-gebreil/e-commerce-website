import React, { useState } from "react";
import { X, Star, ShoppingCart, Plus, Minus, Send, AlertCircle, Calendar } from "lucide-react";

export default function ProductDetailModal({
  product,
  isOpen,
  onClose,
  onAddToCart,
  currentUser,
  onAddReview
}) {
  const [quantity, setQuantity] = useState(1);
  const [reviewRating, setReviewRating] = useState(5);
  const [reviewComment, setReviewComment] = useState("");
  const [reviewError, setReviewError] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);

  if (!isOpen) return null;

  const isOutOfStock = product.stock <= 0;
  const isLowStock = product.stock > 0 && product.stock <= 5;

  const handleQtyChange = (val) => {
    if (val < 1 || val > product.stock) return;
    setQuantity(val);
  };

  const handleSubmitReview = async (e) => {
    e.preventDefault();
    setReviewError("");

    if (!currentUser) {
      setReviewError("You must sign in to write a product review.");
      return;
    }

    if (!reviewComment.trim()) {
      setReviewError("Please write a comment for your review.");
      return;
    }

    try {
      setIsSubmitting(true);
      await onAddReview(product.id, reviewRating, reviewComment);
      
      // Reset review form
      setReviewComment("");
      setReviewRating(5);
    } catch (err) {
      setReviewError(err.message || "Failed to submit review.");
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 overflow-y-auto" id="product-detail-modal-root">
      {/* Dark overlay backdrop */}
      <div 
        onClick={onClose} 
        className="fixed inset-0 bg-black/40 backdrop-blur-xs transition-opacity duration-300"
      />

      <div className="relative w-full max-w-4xl rounded-2xl border border-gray-100 bg-white shadow-2xl z-50 overflow-hidden flex flex-col md:flex-row max-h-[90vh]">
        
        {/* Close Button */}
        <button 
          onClick={onClose}
          className="absolute top-4 right-4 z-10 rounded-full bg-white/80 p-1.5 text-gray-500 hover:bg-gray-100 hover:text-gray-950 shadow-sm backdrop-blur-xs transition-all"
        >
          <X className="h-5 w-5" />
        </button>

        {/* Left: Product Images Column */}
        <div className="w-full md:w-1/2 bg-gray-50 flex items-center justify-center aspect-square md:aspect-auto md:min-h-[500px]">
          <img
            src={product.image}
            alt={product.name}
            referrerPolicy="no-referrer"
            className="h-full w-full object-cover object-center max-h-[40vh] md:max-h-none"
          />
        </div>

        {/* Right: Detailed content Column (scrollable) */}
        <div className="w-full md:w-1/2 p-6 sm:p-8 overflow-y-auto max-h-[50vh] md:max-h-[90vh] flex flex-col justify-between space-y-6">
          <div className="space-y-4">
            {/* Category */}
            <span className="inline-block rounded-lg bg-gray-100 px-2.5 py-1 text-[10px] font-bold tracking-wider uppercase text-gray-700">
              {product.category}
            </span>

            {/* Title */}
            <h2 className="font-serif text-xl sm:text-2xl font-semibold tracking-tight text-gray-950">{product.name}</h2>

            {/* Ratings and Reviews summary */}
            <div className="flex items-center space-x-2">
              <div className="flex items-center space-x-0.5">
                {[1, 2, 3, 4, 5].map((star) => (
                  <Star 
                    key={star} 
                    className={`h-4 w-4 ${
                      star <= Math.round(product.rating) ? "fill-amber-400 text-amber-400" : "text-gray-200"
                    }`} 
                  />
                ))}
              </div>
              <span className="text-sm font-semibold text-gray-700">{product.rating ? product.rating.toFixed(1) : "No rating"}</span>
              <span className="text-xs text-gray-400">|</span>
              <span className="text-xs text-gray-500 font-medium">{product.numReviews} active reviews</span>
            </div>

            {/* Price */}
            <p className="text-2xl font-bold text-gray-950 font-sans">${product.price.toFixed(2)}</p>

            {/* Description */}
            <p className="text-xs sm:text-sm text-gray-600 leading-relaxed border-t border-b border-gray-50 py-4">
              {product.description}
            </p>

            {/* Stock Levels & Add to Cart Controls */}
            <div className="space-y-3 pt-2">
              <div className="flex items-center justify-between text-xs font-bold uppercase tracking-wide">
                <span className="text-gray-500">Inventory Status</span>
                {isOutOfStock ? (
                  <span className="text-red-600">Out of Stock</span>
                ) : isLowStock ? (
                  <span className="text-amber-600">Limited Availability (Only {product.stock} units left)</span>
                ) : (
                  <span className="text-emerald-600">In Stock ({product.stock} units)</span>
                )}
              </div>

              {!isOutOfStock && (
                <div className="flex space-x-3 items-center">
                  {/* Quantity Adjustment */}
                  <div className="flex items-center border border-gray-200 rounded-xl bg-gray-50">
                    <button
                      onClick={() => handleQtyChange(quantity - 1)}
                      disabled={quantity <= 1}
                      className="p-2.5 text-gray-400 hover:text-gray-950 disabled:opacity-50"
                    >
                      <Minus className="h-4 w-4" />
                    </button>
                    <span className="px-4 text-sm font-bold text-gray-800">{quantity}</span>
                    <button
                      onClick={() => handleQtyChange(quantity + 1)}
                      disabled={quantity >= product.stock}
                      className="p-2.5 text-gray-400 hover:text-gray-950 disabled:opacity-50"
                    >
                      <Plus className="h-4 w-4" />
                    </button>
                  </div>

                  <button
                    onClick={() => {
                      onAddToCart(product, quantity);
                      onClose();
                    }}
                    className="flex-1 rounded-xl bg-gray-950 py-3 text-xs font-bold text-white shadow-lg hover:bg-gray-900 active:scale-95 transition-all flex items-center justify-center space-x-2"
                  >
                    <ShoppingCart className="h-4 w-4" />
                    <span>Add to Bag</span>
                  </button>
                </div>
              )}
            </div>
          </div>

          {/* Reviews Thread Section */}
          <div className="border-t border-gray-100 pt-6 space-y-6">
            <h3 className="font-serif text-base font-semibold text-gray-950">Customer Reviews</h3>

            {/* Write a Review Section */}
            <div className="bg-gray-50/50 rounded-2xl border border-gray-100 p-4 space-y-3">
              <h4 className="text-xs font-bold uppercase tracking-wide text-gray-700">Write a Review</h4>
              
              {reviewError && (
                <p className="text-[10px] font-semibold text-red-500 flex items-center space-x-1">
                  <AlertCircle className="h-3.5 w-3.5" />
                  <span>{reviewError}</span>
                </p>
              )}

              {currentUser ? (
                <form onSubmit={handleSubmitReview} className="space-y-3">
                  {/* Rating Selector */}
                  <div className="flex items-center space-x-2">
                    <span className="text-xs text-gray-500 font-semibold">Your Rating:</span>
                    <div className="flex space-x-1">
                      {[1, 2, 3, 4, 5].map((star) => (
                        <button
                          key={star}
                          type="button"
                          onClick={() => setReviewRating(star)}
                          className="p-0.5 focus:outline-none transition-transform active:scale-110"
                        >
                          <Star 
                            className={`h-5 w-5 ${
                              star <= reviewRating ? "fill-amber-400 text-amber-400" : "text-gray-200"
                            }`} 
                          />
                        </button>
                      ))}
                    </div>
                  </div>

                  {/* Comment Box */}
                  <div className="flex space-x-2">
                    <input
                      type="text"
                      placeholder="Share your experience with this item..."
                      value={reviewComment}
                      onChange={(e) => setReviewComment(e.target.value)}
                      className="flex-1 rounded-xl border border-gray-200 bg-white px-3 py-2 text-xs outline-none focus:border-gray-900"
                    />
                    <button
                      type="submit"
                      disabled={isSubmitting}
                      className="rounded-xl bg-gray-900 px-3.5 text-white hover:bg-gray-950 flex items-center justify-center"
                    >
                      <Send className="h-3.5 w-3.5" />
                    </button>
                  </div>
                </form>
              ) : (
                <p className="text-xs text-gray-400">Please sign in to write your review on this item.</p>
              )}
            </div>

            {/* List of Reviews */}
            <div className="space-y-4 max-h-[300px] overflow-y-auto pr-1">
              {product.reviews && product.reviews.length > 0 ? (
                product.reviews.map((rev) => (
                  <div key={rev.id} className="border-b border-gray-50 pb-3 last:border-0 last:pb-0 text-xs">
                    <div className="flex items-center justify-between mb-1">
                      <p className="font-semibold text-gray-900">{rev.name}</p>
                      <span className="text-[10px] text-gray-400 flex items-center space-x-1">
                        <Calendar className="h-3 w-3" />
                        <span>{rev.date}</span>
                      </span>
                    </div>

                    <div className="flex items-center space-x-1 mb-1.5">
                      {[1, 2, 3, 4, 5].map((s) => (
                        <Star 
                          key={s} 
                          className={`h-3 w-3 ${
                            s <= rev.rating ? "fill-amber-400 text-amber-400" : "text-gray-200"
                          }`} 
                        />
                      ))}
                    </div>

                    <p className="text-gray-500 leading-relaxed font-sans">{rev.comment}</p>
                  </div>
                ))
              ) : (
                <p className="text-xs text-gray-400 text-center py-4">No reviews yet. Be the first to write one!</p>
              )}
            </div>
          </div>
        </div>

      </div>
    </div>
  );
}
