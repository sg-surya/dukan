import React, { useState, useMemo } from 'react';
import { Search, Store, ArrowRightCircle, Sparkles, AlertCircle, ShoppingBasket } from 'lucide-react';
import { Shop, Product } from '../types';
import { CATEGORIES, CATEGORY_TRANSLATIONS, formatINR } from '../utils';

interface HomeViewProps {
  shops: Shop[];
  products: Product[];
  onSelectShop: (shopId: string) => void;
  onAddToCart: (product: Product) => void;
}

export default function HomeView({
  shops,
  products,
  onSelectShop,
  onAddToCart
}: HomeViewProps) {
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedCategory, setSelectedCategory] = useState('All Categories');
  const [activeTab, setActiveTab] = useState<'shops' | 'products'>('shops');

  // Filter approved shops ONLY
  const approvedShops = useMemo(() => {
    return shops.filter(shop => shop.status === 'approved');
  }, [shops]);

  // Filter products whose shops are approved
  const approvedProducts = useMemo(() => {
    const approvedShopIds = new Set(approvedShops.map(s => s.id));
    return products.filter(p => approvedShopIds.has(p.shopId));
  }, [products, approvedShops]);

  // Filtered lists based on search and category
  const filteredShops = useMemo(() => {
    return approvedShops.filter(shop => {
      const matchesSearch = 
        shop.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
        shop.description.toLowerCase().includes(searchQuery.toLowerCase());
      const matchesCategory = 
        selectedCategory === 'All Categories' || shop.category === selectedCategory;
      return matchesSearch && matchesCategory;
    });
  }, [approvedShops, searchQuery, selectedCategory]);

  const filteredProducts = useMemo(() => {
    return approvedProducts.filter(prod => {
      const matchesSearch = 
        prod.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
        prod.description.toLowerCase().includes(searchQuery.toLowerCase()) ||
        prod.shopName.toLowerCase().includes(searchQuery.toLowerCase());
      const matchesCategory = 
        selectedCategory === 'All Categories' || prod.category === selectedCategory || 
        shops.find(s => s.id === prod.shopId)?.category === selectedCategory;
      return matchesSearch && matchesCategory;
    });
  }, [approvedProducts, searchQuery, selectedCategory, shops]);

  return (
    <div className="space-y-6 pb-16 font-sans">
      
      {/* Playful & Cozy Village Kirana Hero Banner */}
      <div className="relative bg-gradient-to-br from-[#FFFCEE] via-white to-[#EBF9F2] rounded-[36px] p-6 sm:p-10 border-4 border-[#FFAA00] overflow-hidden shadow-sm">
        <div className="absolute right-0 bottom-0 w-80 h-80 bg-[#FFAA00]/10 rounded-full blur-3xl -mr-16 -mb-16"></div>
        <div className="absolute top-5 left-1/3 w-60 h-60 bg-[#10B981]/10 rounded-full blur-2xl"></div>

        <div className="relative max-w-2xl space-y-4">
          <div className="inline-flex items-center space-x-2 px-4 py-1.5 bg-[#EBF5EE] border-2 border-[#10B981] text-[#079967] text-xs font-black uppercase rounded-2xl select-none animate-pulse">
            <Sparkles className="w-4 h-4 text-[#FFAA00]" />
            <span>🌾 100% शुद्ध और ताज़ा सामान | Pure & Trusted Store</span>
          </div>
          
          <h2 className="text-3xl sm:text-4xl font-serif text-[#123C24] leading-tight font-extrabold">
            घर बैठे ऑर्डर करें <span className="text-[#10B981] italic">ताज़ा राशन</span>, दूध-घी और किराना!
          </h2>
          
          <p className="text-stone-600 text-xs sm:text-sm leading-relaxed max-w-xl font-medium">
            अपने गाँव-मुहल्ले की भरोसेमंद दुकानों से सीधे शुद्ध सामान मंगाएं। पत्थर की चक्की का आटा, गाँव का देशी शुद्ध घी, दालें और तेल—हाथों-हाथ नकद भुगतान (Cash-On-Delivery) के साथ!
          </p>

          <div className="flex flex-wrap gap-2.5 pt-1.5 text-[10px] font-bold text-stone-500 uppercase select-none">
            <span className="bg-white border-2 border-[#E6E2D8] px-3 py-1 rounded-xl">✔️ असली और शुद्ध माल</span>
            <span className="bg-white border-2 border-[#E6E2D8] px-3 py-1 rounded-xl">📍 नज़दीकी किराना दुकान</span>
            <span className="bg-white border-2 border-[#E6E2D8] px-3 py-1 rounded-xl">💵 डिलीवरी पर नकद (COD)</span>
          </div>
        </div>
      </div>

      {/* Control Bar: Search input and Horizontal Categories tabs switcher */}
      <div className="flex flex-col space-y-4 md:flex-row md:space-y-0 md:space-x-4 md:items-center justify-between pb-2 border-b-2 border-[#EBE8E0]">
        
        {/* Search Input Box */}
        <div className="relative flex-1 max-w-md">
          <Search className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-[#10B981] font-bold" />
          <input
            type="text"
            placeholder={activeTab === 'shops' 
              ? "दुकान या स्टोर खोजें... (Search kirana stores...)" 
              : "आटा, घी, तेल, चीनी खोजें... (Search ghee, rice, spices...)"}
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="w-full pl-11 pr-4 py-3 bg-white rounded-2xl border-3 border-[#E6E2D8] focus:border-[#10B981] focus:outline-none text-sm placeholder:text-[#8E8A81] font-bold"
          />
        </div>

        {/* View Toggle Category Tabs (Stores vs Products) */}
        <div className="flex space-x-1.5 bg-[#FAF8F5] p-1.5 rounded-2xl self-start md:self-auto border-2 border-[#E6E2D8] select-none">
          <button
            onClick={() => { setActiveTab('shops'); }}
            className={`px-5 py-2.5 text-xs font-black uppercase tracking-wider rounded-xl transition-all cursor-pointer btn-playful ${
              activeTab === 'shops'
                ? 'bg-[#10B981] text-white shadow-xs border border-[#10B981]'
                : 'text-stone-500 hover:text-[#10B981]'
            }`}
          >
            🏪 दुकानें | Stores ({filteredShops.length})
          </button>
          
          <button
            onClick={() => { setActiveTab('products'); }}
            className={`px-5 py-2.5 text-xs font-black uppercase tracking-wider rounded-xl transition-all cursor-pointer btn-playful ${
              activeTab === 'products'
                ? 'bg-[#10B981] text-white shadow-xs border border-[#10B981]'
                : 'text-stone-500 hover:text-[#10B981]'
            }`}
          >
            🌾 पूरा सामान | Items ({filteredProducts.length})
          </button>
        </div>
      </div>

      {/* Bilingual Category Badges filters with easy graphic emojis */}
      <div className="flex items-center space-x-2.5 overflow-x-auto pb-4 pt-1 select-none scrollbar-none">
        {CATEGORIES.map((cat) => {
          const transLabel = CATEGORY_TRANSLATIONS[cat] || cat;
          const isSelected = selectedCategory === cat;
          return (
            <button
              key={cat}
              onClick={() => setSelectedCategory(cat)}
              className={`px-4.5 py-2 rounded-2xl text-xs font-black whitespace-nowrap border-2 transition-all cursor-pointer btn-playful ${
                isSelected
                  ? 'bg-[#FFAA00] border-[#FFAA00] text-stone-900 shadow-xs'
                  : 'bg-white border-[#E6E2D8] text-stone-600 hover:border-[#10B981] hover:bg-[#EBF5EE]'
              }`}
            >
              {transLabel}
            </button>
          );
        })}
      </div>

      {/* Primary Grid Layout Panel based on activeTab */}
      {activeTab === 'shops' ? (
        filteredShops.length === 0 ? (
          <div className="flex flex-col items-center justify-center py-16 bg-white rounded-[32px] border-4 border-dashed border-[#EBE8E0] text-center text-stone-400 space-y-4">
            <Store className="w-14 h-14 text-[#FFAA00] stroke-1" />
            <div>
              <p className="text-lg font-serif font-extrabold text-[#123C24]">कोई दुकान नहीं मिली! (No stores matches)</p>
              <p className="text-xs max-w-xs mx-auto mt-1">कृपया अपना सर्च बदलें या किसी अन्य केटेगरी में तलाश करें।</p>
            </div>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {filteredShops.map((shop) => (
              <div 
                key={shop.id}
                onClick={() => onSelectShop(shop.id)}
                className="group bg-white border-2 border-[#E6E2D8] rounded-[28px] p-6 hover:shadow-md hover:border-[#10B981] transition-all duration-300 cursor-pointer flex flex-col justify-between"
              >
                <div className="space-y-4">
                  {/* Shop Headline / Meta metadata header */}
                  <div className="flex items-start justify-between">
                    <div className="h-16 w-16 rounded-2xl bg-gradient-to-br from-[#FFF9E6] to-[#FFF0CC] border-2 border-[#FFAA00] flex items-center justify-center text-4xl group-hover:scale-110 transition-transform">
                      {shop.logo || "🌻"}
                    </div>
                    <span className="inline-flex items-center px-4 py-1.5 rounded-full text-[10px] font-black uppercase tracking-wider bg-[#EBF5EE] text-[#079967] border border-emerald-100">
                      {CATEGORY_TRANSLATIONS[shop.category]?.split('|')[0] || shop.category}
                    </span>
                  </div>

                  {/* Body Shop descriptions */}
                  <div className="space-y-1.5">
                    <h3 className="text-lg font-serif text-[#123C24] font-black group-hover:text-[#10B981] transition-colors leading-tight">
                      {shop.name}
                    </h3>
                    <p className="text-[10px] text-amber-600 font-extrabold uppercase">किराना मालिक (Storekeeper): {shop.ownerName}</p>
                    <p className="text-xs text-stone-600 line-clamp-2 leading-relaxed">
                      {shop.description}
                    </p>
                  </div>
                </div>

                {/* Footer Action Card line */}
                <div className="mt-5 pt-4 border-t-2 border-[#FAF8F5] flex items-center justify-between text-[11px] text-[#10B981] font-black uppercase tracking-wider group-hover:text-[#123C24] transition-colors">
                  <span>दुकान के भीतर जाएं | View Store</span>
                  <ArrowRightCircle className="w-5 h-5 text-[#10B981] translate-x-0 group-hover:translate-x-1.5 transition-transform" />
                </div>
              </div>
            ))}
          </div>
        )
      ) : (
        /* Products Tab */
        filteredProducts.length === 0 ? (
          <div className="flex flex-col items-center justify-center py-16 bg-white rounded-[32px] border-4 border-dashed border-[#EBE8E0] text-center text-stone-400 space-y-4">
            <AlertCircle className="w-14 h-14 text-[#FFAA00] stroke-1" />
            <div>
              <p className="text-lg font-serif font-extrabold text-[#123C24]">सामान समाप्त है! (Out of items)</p>
              <p className="text-xs max-w-xs mx-auto mt-1">इस केटेगरी में अभी कोई अनाज या किराना उपलब्ध नहीं है।</p>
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
                  {/* Visual Photo frame */}
                  <div className="h-40 w-full bg-[#FAF8F5] rounded-[20px] mb-4.5 flex items-center justify-center text-5xl relative overflow-hidden select-none">
                    <span className="relative z-10">{product.image || "📦"}</span>
                    <div className="absolute top-2.5 right-2.5 bg-white/95 border border-[#E6E2D8] px-2.5 py-0.5 rounded-full text-[9px] font-black uppercase tracking-wider text-[#10B981]">
                      {CATEGORY_TRANSLATIONS[product.category]?.split('|')[0] || product.category}
                    </div>
                  </div>

                  {/* Shop Owner Info Badges */}
                  <div 
                    onClick={() => onSelectShop(product.shopId)}
                    className="inline-flex items-center space-x-1 bg-[#EBF5EE] hover:bg-[#D5EAD8] px-2.5 py-1 rounded-xl text-[9px] font-black text-[#079967] border border-[#CDE5D4] mb-3 transition-colors cursor-pointer select-none"
                  >
                    <Store className="w-3 h-3" />
                    <span>{product.shopName}</span>
                  </div>

                  {/* Title & info description */}
                  <h3 className="text-base font-serif text-[#123C24] font-black line-clamp-1 mb-1">
                    {product.name}
                  </h3>
                  <p className="text-xs text-stone-500 line-clamp-2 mb-4 leading-relaxed">
                    {product.description}
                  </p>
                </div>

                {/* Price / Stock / Add To List actions */}
                <div className="pt-3 border-t-2 border-[#FAF8F5]">
                  <div className="flex items-baseline justify-between mb-3.5">
                    <span className="text-base font-black text-[#10B981]">
                      {formatINR(product.price)}
                    </span>
                    <span className={`text-[10px] font-bold uppercase tracking-wider ${product.stock > 0 ? "text-amber-600" : "text-stone-400"}`}>
                      {product.stock > 0 ? `बचा है: ${product.stock} पीस` : "सारा बिक गया"}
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
        )
      )}
    </div>
  );
}
