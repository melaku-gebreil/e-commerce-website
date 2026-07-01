import React from "react";
import { Star, ShoppingCart, Eye, AlertCircle } from "lucide-react";

export default function ProductCard({ product, onAddToCart, onViewDetails }) {
  // Check if stock is low or out of stock
  const isOutOfStock = product.stock <= 0;
  const isLowStock = product.stock > 0 && product.stock <= 5;

  return (
    <div 
      className="group relative flex flex-col overflow-hidden rounded-2xl border border-gray-100 bg-white shadow-xs transition-all duration-350 hover:border-gray-200/80 hover:shadow-lg"
      id={`product-card-${product.id}`}
    >
      {/* Product Image Section */}
      <div className="relative aspect-square overflow-hidden bg-gray-50">
        <img
          src={product.image}
          alt={product.name}
          referrerPolicy="no-referrer"
          className="h-full w-full object-cover object-center transition-transform duration-500 ease-out group-hover:scale-105"
        />
        
        {/* Hover action overlay */}
        <div className="absolute inset-0 bg-black/15 opacity-0 transition-opacity duration-300 group-hover:opacity-100 flex items-center justify-center space-x-2">
          <button
            onClick={() => onViewDetails(product)}
            className="flex h-11 w-11 items-center justify-center rounded-full bg-white text-gray-900 shadow-lg hover:bg-gray-900 hover:text-white transition-all duration-200 scale-90 group-hover:scale-100"
            title="Quick View"
          >
            <Eye className="h-5 w-5" />
          </button>
        </div>

        {/* Dynamic Badges */}
        <div className="absolute top-3 left-3 flex flex-col gap-1.5">
          <span className="rounded-lg bg-white/95 px-2.5 py-1 text-[10px] font-bold tracking-wider uppercase text-gray-800 shadow-sm backdrop-blur-xs">
            {product.category}
          </span>
          {isOutOfStock && (
            <span className="rounded-lg bg-red-500 px-2.5 py-1 text-[10px] font-bold uppercase tracking-wider text-white shadow-sm">
              Sold Out
            </span>
          )}
          {!isOutOfStock && isLowStock && (
            <span className="rounded-lg bg-amber-500 px-2.5 py-1 text-[10px] font-bold uppercase tracking-wider text-white shadow-sm flex items-center space-x-1">
              <AlertCircle className="h-3 w-3" />
              <span>Only {product.stock} left</span>
            </span>
          )}
        </div>
      </div>

      {/* Product Information Section */}
      <div className="flex flex-1 flex-col p-4 sm:p-5">
        <div className="flex items-center justify-between mb-1">
          {/* Average Stars */}
          <div className="flex items-center space-x-1">
            <Star className={`h-3.5 w-3.5 ${product.rating > 0 ? "fill-amber-400 text-amber-400" : "text-gray-200"}`} />
            <span className="text-xs font-semibold text-gray-600">
              {product.rating > 0 ? product.rating.toFixed(1) : "No rating"}
            </span>
            {product.numReviews > 0 && (
              <span className="text-xs text-gray-400">({product.numReviews})</span>
            )}
          </div>
        </div>

        {/* Title */}
        <h3 
          onClick={() => onViewDetails(product)}
          className="cursor-pointer font-serif text-base font-semibold text-gray-900 hover:text-gray-700 hover:underline transition-all line-clamp-1 mb-1.5"
        >
          {product.name}
        </h3>

        {/* Short Description */}
        <p className="text-xs text-gray-500 line-clamp-2 mb-4 leading-relaxed flex-1">
          {product.description}
        </p>

        {/* Footer Actions */}
        <div className="flex items-center justify-between mt-auto pt-3 border-t border-gray-50">
          <span className="text-lg font-bold text-gray-950">${product.price.toFixed(2)}</span>
          
          <button
            onClick={() => onAddToCart(product)}
            disabled={isOutOfStock}
            className={`flex h-9 items-center justify-center space-x-1.5 rounded-xl px-4 text-xs font-bold transition-all ${
              isOutOfStock
                ? "bg-gray-100 text-gray-400 cursor-not-allowed"
                : "bg-gray-950 text-white hover:bg-gray-900 shadow-sm hover:shadow-md active:scale-95"
            }`}
          >
            <ShoppingCart className="h-3.5 w-3.5" />
            <span>Add</span>
          </button>
        </div>
      </div>
    </div>
  );
}
