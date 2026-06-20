import React, { useState, useMemo } from 'react';
import { ArrowLeft, Search, AlertCircle, ShoppingBag, Store, ShoppingBasket } from 'lucide-react';
import { Shop, Product } from '../types';
import { CATEGORY_TRANSLATIONS, formatINR } from '../utils';

interface ShopDetailViewProps {
  shop: Shop;
  products: Product[];
  onBack: () => void;
  onAddToCart: (product: Product) => void;
}

export default function ShopDetailView({
  shop,
  products,
  onBack,
  onAddToCart
}: ShopDetailViewProps) {
  const [productSearch, setProductSearch] = useState('');

  // Get products for this shop
  const shopProducts = useMemo(() => {
    return products.filter(p => p.shopId === shop.id);
  }, [products, shop.id]);

  const filteredProducts = useMemo(() => {
    return shopProducts.filter(p => {
      return (
        p.name.toLowerCase().includes(productSearch.toLowerCase()) ||
        p.description.toLowerCase().includes(productSearch.toLowerCase()) ||
        p.category.toLowerCase().includes(productSearch.toLowerCase())
      );
    });
  }, [shopProducts, productSearch]);

  return (
    <div className="space-y-6 pb-16 font-sans">
      
      {/* Back Button - Clear and Bilingual */}
      <button
        onClick={onBack}
        className="inline-flex items-center space-x-2 px-5 py-2.5 rounded-2xl text-xs font-black uppercase tracking-wider text-stone-600 hover:text-[#10B981] bg-white hover:bg-[#EBF5EE] border-2 border-[#E6E2D8] hover:border-[#10B981] transition-all cursor-pointer btn-playful"
      >
        <ArrowLeft className="w-4 h-4 text-[#10B981] font-bold" />
        <span>👈 बाज़ार में वापस जाएं | Go Back</span>
      </button>

      {/* Playful Merchant Banner - Soil Cream Tone */}
      <div className="bg-[#FFFDF3] border-4 border-[#FFAA00] rounded-[32px] p-6 sm:p-8 flex flex-col md:flex-row items-start md:items-center justify-between gap-6 relative overflow-hidden shadow-sm">
        <div className="absolute -top-10 -right-10 w-48 h-48 bg-[#FFAA00]/10 rounded-full -z-10 blur-xl"></div>
        
        <div className="flex flex-col sm:flex-row items-center sm:items-start gap-6 w-full">
          {/* Logo Frame */}
          <div className="h-20 w-20 rounded-[24px] bg-[#EBF5EE] border-3 border-[#10B981] flex items-center justify-center text-4xl shadow-sm shrink-0 select-none">
            {shop.logo || "🌾"}
          </div>

          <div className="space-y-2 text-center sm:text-left flex-1">
            <div className="flex flex-col sm:flex-row sm:items-center justify-center sm:justify-start gap-3">
              <h2 className="text-2xl sm:text-3xl font-serif text-[#123C24] leading-tight font-extrabold">{shop.name}</h2>
              <span className="inline-flex max-w-fit mx-auto sm:mx-0 items-center px-4 py-1 rounded-full text-[10px] font-black uppercase tracking-wider bg-[#EBF5EE] text-[#079967] border border-[#CDE5D4] select-none">
                {CATEGORY_TRANSLATIONS[shop.category]?.split('|')[0] || shop.category}
              </span>
            </div>

            <p className="text-xs text-amber-600 font-extrabold uppercase flex items-center justify-center sm:justify-start gap-1.5 select-none">
              <Store className="w-4 h-4" />
              <span>किराना संचालक (Storekeeper): {shop.ownerName}</span>
            </p>

            <p className="text-stone-600 text-xs sm:text-sm font-medium leading-relaxed max-w-xl">
              {shop.description}
            </p>
          </div>
        </div>
      </div>

      {/* Search and Products Heading */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b-2 border-[#EBE8E0] pb-4">
        <div>
          <h3 className="text-lg font-serif text-[#123C24] flex items-center gap-2 leading-none font-black">
            <ShoppingBag className="w-5.5 h-5.5 text-[#10B981]" />
            <span>दुकान का पूरा सामान | Dukaan Catalog ({filteredProducts.length})</span>
          </h3>
          <p className="text-xs text-stone-500 mt-1">शुद्ध दालें, अनाज, घी और किराना का सामान सीधा खरीदें।</p>
        </div>

        {/* Product Specific Search Box */}
        <div className="relative w-full sm:max-w-xs">
          <Search className="absolute left-4 top-1/2 -translate-y-1/2 w-4 h-4 text-[#10B981] font-bold" />
          <input
            type="text"
            placeholder="सामान खोजें... (Search items...)"
            value={productSearch}
            onChange={(e) => setProductSearch(e.target.value)}
            className="w-full pl-10 pr-4 py-2.5 bg-white border-2 border-[#E6E2D8] rounded-2xl focus:border-[#10B981] focus:outline-none text-xs placeholder:text-[#8E8A81] font-bold"
          />
        </div>
      </div>

      {/* Grid List */}
      {filteredProducts.length === 0 ? (
        <div className="flex flex-col items-center justify-center py-16 bg-white rounded-[32px] border-4 border-dashed border-[#EBE8E0] text-center text-stone-400 space-y-4">
          <AlertCircle className="w-14 h-14 text-[#FFAA00] stroke-1" />
          <div>
            <p className="text-lg font-serif font-extrabold text-[#123C24]">कोई सामान नहीं मिला! (No items found)</p>
            <p className="text-xs max-w-xs mx-auto mt-1">कृपया अपना सर्च बदलें या दुकानदार से बाद में संपर्क करें।</p>
          </div>
        </div>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
          {filteredProducts.map((product) => (
            <div 
              key={product.id}
              className="bg-white border-2 border-[#E6E2D8] rounded-[28px] overflow-hidden p-4 hover:shadow-md hover:border-[#10B981] transition-all duration-300 flex flex-col justify-between"
            >
              <div>
                {/* Visual Image Banner */}
                <div className="h-40 w-full bg-[#FAF8F5] rounded-[20px] mb-4 flex items-center justify-center text-5xl select-none">
                  {product.image || "📦"}
                </div>
                
                {/* Title */}
                <h3 className="text-base font-serif text-[#123C24] font-black line-clamp-1 mb-1">
                  {product.name}
                </h3>
                <p className="text-xs text-stone-500 line-clamp-2 mb-4 leading-relaxed">
                  {product.description}
                </p>
              </div>

              {/* Price / Stock / Trigger */}
              <div className="pt-3 border-t-2 border-[#FAF8F5]">
                <div className="flex items-baseline justify-between mb-3.5">
                  <span className="text-base font-black text-[#10B981]">
                    {formatINR(product.price)}
                  </span>
                  <span className={`text-[10px] font-bold uppercase tracking-wider ${product.stock > 0 ? "text-amber-600" : "text-stone-400"}`}>
                    {product.stock > 0 ? `स्टॉक: ${product.stock} पीस` : "बिक गया (Sold Out)"}
                  </span>
                </div>

                <button
                  disabled={product.stock <= 0}
                  onClick={() => onAddToCart(product)}
                  className={`w-full py-2.5 rounded-xl text-xs font-black uppercase tracking-wider transition-all cursor-pointer btn-playful flex items-center justify-center gap-1 border-b-4 ${
                    product.stock > 0 
                      ? 'bg-[#10B981] text-white border-emerald-800 hover:bg-[#079967]'
                      : 'bg-[#FAF8F2] text-stone-400 cursor-not-allowed border-stone-300'
                  }`}
                >
                  <ShoppingBasket className="w-4 h-4 shrink-0" />
                  <span>{product.stock > 0 ? "थैले में डालें | Add" : "बिक गया | Sold Out"}</span>
                </button>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
