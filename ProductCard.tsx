import React from "react";
import { useApp } from "../context/AppContext";
import { Product } from "../types";
import { Plus, Eye, ShoppingCart } from "lucide-react";

interface ProductCardProps {
  product: Product;
}

export const ProductCard: React.FC<ProductCardProps> = ({ product }) => {
  const { addToCart, setView, setSelectedProduct } = useApp();

  const isOutOfStock = product.stock <= 0;
  const isLowStock = product.stock > 0 && product.stock <= 5;

  const handleViewDetail = () => {
    setSelectedProduct(product);
    setView("product-detail");
  };

  return (
    <div 
      id={`product-card-${product.id}`}
      className="bg-white rounded-2xl border border-slate-100/80 overflow-hidden group hover:shadow-[0_8px_30px_rgba(15,23,42,0.06)] hover:border-blue-200 transition-all duration-300 flex flex-col h-full"
    >
      {/* Product Image Frame */}
      <div className="relative pt-[80%] bg-slate-50/55 overflow-hidden shrink-0 cursor-pointer" onClick={handleViewDetail}>
        <img
          src={product.imageUrl}
          alt={product.name}
          referrerPolicy="no-referrer"
          className="absolute inset-0 w-full h-full object-cover group-hover:scale-106 transition-transform duration-500"
        />
        
        {/* Category Pill */}
        <span className="absolute top-3 left-3 bg-blue-50/90 backdrop-blur-xs border border-blue-100/60 text-blue-600 text-[10px] font-bold py-1 px-3 rounded-full uppercase tracking-wider shadow-2xs">
          {product.category}
        </span>

        {/* Stock Alerts */}
        {isOutOfStock ? (
          <span className="absolute top-3 right-3 bg-slate-500 text-white text-[10px] font-bold py-1 px-3 rounded-full uppercase tracking-wider shadow-sm">
            Sold Out
          </span>
        ) : isLowStock ? (
          <span className="absolute top-3 right-3 bg-amber-550 text-white text-[10px] font-bold py-1 px-3 rounded-full uppercase tracking-wider shadow-sm">
            Only {product.stock} Left
          </span>
        ) : null}
        
        {/* Hover action overlay for desktop */}
        <div className="absolute inset-0 bg-slate-950/5 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center gap-2">
          <button 
            title="View Details"
            onClick={(e) => { e.stopPropagation(); handleViewDetail(); }}
            className="p-3 bg-white text-slate-800 rounded-full hover:bg-slate-50 hover:text-blue-600 transition-colors shadow-lg cursor-pointer translate-y-2 group-hover:translate-y-0 duration-300"
          >
            <Eye className="h-4.5 w-4.5" />
          </button>
        </div>
      </div>

      {/* Card Content Description */}
      <div className="p-4 flex flex-col flex-1 gap-2.5 bg-white">
        <div>
          {/* Title click */}
          <h3 
            onClick={handleViewDetail}
            className="font-sans font-bold text-slate-900 text-sm line-clamp-1 hover:text-blue-600 cursor-pointer transition-colors"
          >
            {product.name}
          </h3>
          <p className="text-xs text-slate-450 line-clamp-2 mt-1.5 leading-relaxed min-h-[2.25rem]">
            {product.description}
          </p>
        </div>

        {/* Pricing tag & controls */}
        <div className="mt-auto pt-2.5 flex items-center justify-between gap-2 border-t border-slate-50/80">
          <div className="flex flex-col">
            <span className="text-lg font-bold text-slate-900 font-sans tracking-tight">
              ${product.price.toFixed(2)}
            </span>
            <span className="text-[10px] text-slate-400 font-medium">
              {product.stock > 0 ? `${product.stock} standard units` : "Out of stock"}
            </span>
          </div>

          <button
            onClick={() => addToCart(product)}
            disabled={isOutOfStock}
            className={`flex items-center gap-1.5 py-2 px-4 rounded-xl text-xs font-bold cursor-pointer transition-all ${
              isOutOfStock
                ? "bg-slate-100 text-slate-400 cursor-not-allowed border border-slate-200"
                : "bg-slate-900 text-white hover:bg-blue-600 hover:shadow-md active:scale-95"
            }`}
          >
            <ShoppingCart className="h-3.5 w-3.5" />
            <span>Add</span>
          </button>
        </div>
      </div>
    </div>
  );
};
