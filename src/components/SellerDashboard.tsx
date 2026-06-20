import React, { useState, useMemo } from 'react';
import { 
  Building, 
  Plus, 
  Trash2, 
  ShoppingBag, 
  ListOrdered, 
  TrendingUp,
  Clock, 
  Check, 
  X, 
  Phone, 
  MapPin, 
  Truck,
  CheckCircle2,
  AlertCircle,
  FileCheck,
  Coins,
  ShoppingBasket
} from 'lucide-react';
import { Shop, Product, Order, UserProfile } from '../types';
import { formatINR, SHOP_LOGOS, PRODUCT_EMOJIS, CATEGORY_TRANSLATIONS } from '../utils';

function getStatusLabel(status: Order['status']) {
  switch (status) {
    case 'pending': return { text: 'जांच जारी है | Pending Checking', color: 'text-amber-800 bg-amber-50 border-orange-200' };
    case 'accepted': return { text: 'दुकानदार ने माना | Ready', color: 'text-emerald-800 bg-emerald-50 border-emerald-200' };
    case 'shipped': return { text: 'रास्ते में है | Shipped', color: 'text-blue-800 bg-blue-50 border-blue-200 animate-pulse' };
    case 'completed': return { text: 'डिलिवर हुआ | Delivered', color: 'text-white bg-[#10B981] border-[#10B981]' };
    case 'cancelled': return { text: 'रद्द हुआ | Cancelled', color: 'text-stone-700 bg-stone-100 border-stone-200' };
  }
}

interface SellerDashboardProps {
  currentProfile: UserProfile;
  sellerShop: Shop | null;
  products: Product[];
  orders: Order[];
  onCreateShop: (name: string, description: string, logo: string, category: string) => Promise<void>;
  onAddProduct: (name: string, description: string, price: number, stock: number, category: string, image: string) => Promise<void>;
  onDeleteProduct: (productId: string) => Promise<void>;
  onUpdateOrderStatus: (orderId: string, status: Order['status']) => Promise<void>;
  onApproveShop?: (shopId: string) => Promise<void>;
}

export default function SellerDashboard({
  currentProfile,
  sellerShop,
  products,
  orders,
  onCreateShop,
  onAddProduct,
  onDeleteProduct,
  onUpdateOrderStatus,
  onApproveShop
}: SellerDashboardProps) {
  // Filter products for this shop
  const shopProducts = useMemo(() => {
    if (!sellerShop) return [];
    return products.filter(p => p.shopId === sellerShop.id);
  }, [products, sellerShop]);

  // Navigation Tabs: 'onboarding' | 'overview' | 'products' | 'orders'
  const [activeTab, setActiveTab] = useState<'onboarding' | 'overview' | 'products' | 'orders'>(() => {
    // If the vendor has no products in their store, let's start the onboarding flow by default to guide them
    return shopProducts.length === 0 ? 'onboarding' : 'overview';
  });

  // Shop Creation Form State
  const [shopName, setShopName] = useState('');
  const [shopDesc, setShopDesc] = useState('');
  const [shopLogo, setShopLogo] = useState('🌾');
  const [shopCategory, setShopCategory] = useState("Grains & Pulses");
  const [isCreatingShop, setIsCreatingShop] = useState(false);

  // New Product Form State
  const [prodName, setProdName] = useState('');
  const [prodDesc, setProdDesc] = useState('');
  const [prodPrice, setProdPrice] = useState('');
  const [prodStock, setProdStock] = useState('');
  const [prodCategory, setProdCategory] = useState("Grains & Pulses");
  const [prodEmoji, setProdEmoji] = useState('🌾');
  const [isAddingProd, setIsAddingProd] = useState(false);
  const [isAddingDemo, setIsAddingDemo] = useState(false);

  // Quick 1-click seeder to add 5 basic grocery products to the store
  const handleAddDemoItems = async () => {
    if (!sellerShop) return;
    setIsAddingDemo(true);
    try {
      const demos = [
        { name: "आशीर्वाद शुद्ध चक्की आटा 5kg", desc: "100% शुद्ध और फाइबर से भरपूर गेहूं का आटा।", price: 245, stock: 35, category: "Grains & Pulses", emoji: "🌾" },
        { name: "अमूल शुद्ध देसी घी 1L", desc: "शुद्ध और दानेदार खुशबूदार गाय का घी।", price: 690, stock: 12, category: "Dairy & Ghee", emoji: "🥛" },
        { name: "फॉर्च्यून रिफाइंड सोयाबीन तेल 1L", desc: "सेहतमंद खाना पकाने के लिए सबसे उत्तम हल्का तेल।", price: 140, stock: 20, category: "Spices & Oils", emoji: "🌶️" },
        { name: "टाटा नमक आयोडीन युक्त 1kg", desc: "दानेदार शुद्ध और सेहतमंद सफेद नमक।", price: 28, stock: 50, category: "Spices & Oils", emoji: "🧂" },
        { name: "ताज महल स्पेशल चायपत्ती 250g", desc: "कड़क स्वाद और बेमिसाल खुशबू वाली प्रीमियम चायपत्ती।", price: 195, stock: 15, category: "Beverages & Tea", emoji: "☕" }
      ];
      for (const item of demos) {
        await onAddProduct(item.name, item.desc, item.price, item.stock, item.category, item.emoji);
      }
      alert("बधाई हो! आपकी दुकान में 5 दैनिक राशन मुख्य सामग्रियां सफलतापूर्वक लोड की जा चुकी हैं। अब आप दुकान का बहीखाता (Dashboard) चला सकते हैं!");
      setActiveTab('overview');
    } catch (err) {
      console.error(err);
      alert("कुछ गड़बड़ हुई। कृपया पुनः प्रयास करें। | Failed adding items");
    } finally {
      setIsAddingDemo(false);
    }
  };

  // Filter orders for this shop
  const shopOrders = useMemo(() => {
    if (!sellerShop) return [];
    return orders.filter(o => o.shopId === sellerShop.id);
  }, [orders, sellerShop]);

  // Sales calculations
  const metrics = useMemo(() => {
    const completedOrders = shopOrders.filter(o => o.status === 'completed');
    const totalEarnings = completedOrders.reduce((sum, o) => sum + o.total, 0);
    const activeOrders = shopOrders.filter(o => ['pending', 'accepted', 'shipped'].includes(o.status));
    return {
      revenue: totalEarnings,
      completedCount: completedOrders.length,
      activeCount: activeOrders.length,
      totalCount: shopOrders.length
    };
  }, [shopOrders]);

  const handleCreateShopSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!shopName.trim() || !shopDesc.trim()) {
      return alert("कृपया दुकान का नाम और विवरण भरें! | Complete shop details!");
    }
    try {
      setIsCreatingShop(true);
      await onCreateShop(shopName, shopDesc, shopLogo, shopCategory);
      setShopName('');
      setShopDesc('');
    } catch (err) {
      console.error(err);
    } finally {
      setIsCreatingShop(false);
    }
  };

  const handleAddProductSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    const price = parseFloat(prodPrice);
    const stock = parseInt(prodStock);
    if (!prodName.trim() || isNaN(price) || isNaN(stock)) {
      return alert("कृपया सही मूल्य, मात्रा और आर्डर संख्या दर्ज करें। | Fill valid price/stock!");
    }

    try {
      setIsAddingProd(true);
      await onAddProduct(prodName, prodDesc, price, stock, prodCategory, prodEmoji);
      setProdName('');
      setProdDesc('');
      setProdPrice('');
      setProdStock('');
    } catch (err) {
      console.error(err);
    } finally {
      setIsAddingProd(false);
    }
  };

  const formatTimestamp = (timestamp: any) => {
    if (!timestamp) return 'अभी-अभी | Just now';
    if (timestamp.seconds) {
      return new Date(timestamp.seconds * 1000).toLocaleDateString('en-IN');
    }
    return new Date(timestamp).toLocaleDateString();
  };

  // Render shop registration form if seller doesn't own any shop yet
  if (!sellerShop) {
    return (
      <div className="max-w-2xl mx-auto py-8 px-4 font-sans select-none">
        <div className="bg-[#FFFDF5] border-4 border-[#FFAA00] rounded-[36px] p-6 sm:p-8 shadow-sm space-y-6">
          
          <div className="space-y-2 text-center">
            <div className="h-16 w-16 rounded-[24px] bg-[#EBF5EE] border-3 border-[#10B981] text-[#10B981] mx-auto flex items-center justify-center text-4xl shadow-xs">
              🏪
            </div>
            <h2 className="text-2xl sm:text-3xl font-serif font-black text-[#123C24]">अपनी किराना दुकान शुरू करें!</h2>
            <p className="text-xs text-stone-500 font-medium leading-relaxed max-w-sm mx-auto">
              पंजीकरण करने के बाद आप आटा, दाल, तेल, दूध-घी आदि सामान जोड़कर सीधे मुहल्ले के कस्टमर्स से कैश-ऑन-डिलीवरी आर्डर ले सकते हैं।
            </p>
          </div>

          <form onSubmit={handleCreateShopSubmit} className="space-y-4">
            
            {/* Shop Name */}
            <div className="space-y-1">
              <label className="text-[11px] font-black uppercase text-stone-500">दुकान / स्टोर का नाम | Kirana Store Name</label>
              <input
                type="text"
                value={shopName}
                onChange={(e) => setShopName(e.target.value)}
                placeholder="उदा. गुप्ता किराना एंड जनरल स्टोर"
                className="w-full px-4 py-2.5 bg-white text-xs border-2 border-[#E6E2D8] rounded-xl focus:border-[#10B981] focus:outline-none font-bold"
                required
              />
            </div>

            {/* Shop Category Selection */}
            <div className="space-y-1">
              <label className="text-[11px] font-black uppercase text-stone-500">दुकान की मुख्य केटेगरी | Category</label>
              <select
                value={shopCategory}
                onChange={(e) => setShopCategory(e.target.value)}
                className="w-full px-4 py-2.5 bg-white text-xs border-2 border-[#E6E2D8] rounded-xl focus:border-[#10B981] focus:outline-none font-bold cursor-pointer"
              >
                <option value="Grains & Pulses">🌾 अनाज और दालें (Grains & Pulses)</option>
                <option value="Dairy & Ghee">🥛 दूध और शुद्ध घी (Dairy & Ghee)</option>
                <option value="Spices & Oils">🌶️ मसाले और तेल (Spices & Oils)</option>
                <option value="Snacks & Sweets">🍬 नमकीन और मीठा (Snacks & Sweets)</option>
                <option value="Beverages & Tea">☕ चाय और पेय रस (Beverages & Tea)</option>
                <option value="Soaps & Household Care">🧼 साबुन और क्लीनर (Household Care)</option>
              </select>
            </div>

            {/* Pick Logo Badge */}
            <div className="space-y-1">
              <label className="text-[11px] font-black uppercase text-stone-500 block mb-1">दुकान का मुख्य लोगो चुनें | Logo Icon</label>
              <div className="flex items-center space-x-2.5 overflow-x-auto pb-1.5 scrollbar-none">
                {SHOP_LOGOS.map((emoji) => (
                  <button
                    type="button"
                    key={emoji}
                    onClick={() => setShopLogo(emoji)}
                    className={`h-11 w-11 text-2xl rounded-xl border-2 flex items-center justify-center transition-all cursor-pointer btn-playful ${
                      shopLogo === emoji 
                        ? 'bg-[#10B981] border-[#079967] text-white scale-110 shadow-xs' 
                        : 'bg-white border-[#E6E2D8] hover:border-[#10B981]'
                    }`}
                  >
                    {emoji}
                  </button>
                ))}
              </div>
            </div>

            {/* Shop Description Details */}
            <div className="space-y-1">
              <label className="text-[11px] font-black uppercase text-stone-500">दुकान का विवरण और पता | Story & Address</label>
              <textarea
                value={shopDesc}
                onChange={(e) => setShopDesc(e.target.value)}
                placeholder="आपकी दुकान कहाँ पर है? (उदा. शिव मंदिर के पास, गली नं. ३) और आप क्या-क्या शुद्ध सामग्री बेचते हैं..."
                rows={3}
                className="w-full px-4 py-2.5 bg-white text-xs border-2 border-[#E6E2D8] rounded-xl focus:border-[#10B981] focus:outline-none font-medium text-stone-700"
                required
              ></textarea>
            </div>

            {/* Activate Trigger */}
            <button
              type="submit"
              disabled={isCreatingShop}
              className="w-full py-3.5 bg-[#10B981] hover:bg-[#079967] text-white border-b-4 border-emerald-800 font-black uppercase tracking-wider text-xs rounded-xl transition-all shadow-sm btn-playful cursor-pointer"
            >
              {isCreatingShop ? "दुकान चालू की जा रही है..." : "🏪 दुकान का पंजीकरण दर्ज करें | Activate Store"}
            </button>
          </form>
        </div>
      </div>
    );
  }

  // Seller already owns a registered shop profile. Render main controls dashboard:
  return (
    <div className="space-y-6 pb-20 font-sans">
      
      {/* Brand Header Banner */}
      <div className="bg-white border-2 border-[#E6E2D8] rounded-[28px] p-5 shadow-xs flex flex-col md:flex-row items-center md:items-start justify-between gap-4">
        
        <div className="flex items-center space-x-3.5">
          <div className="h-16 w-16 bg-[#FFFCEE] border-2 border-[#FFAA00] rounded-[22px] flex items-center justify-center text-3xl shrink-0 select-none">
            {sellerShop.logo || "🏪"}
          </div>
          <div className="text-center md:text-left">
            <h2 className="text-xl sm:text-2xl font-serif text-[#123C24] font-black flex flex-wrap items-center justify-center md:justify-start gap-2">
              <span>{sellerShop.name}</span>
              <span className="text-[9px] font-black uppercase tracking-wider px-2.5 py-0.5 rounded-xl border border-emerald-100 bg-[#EBF5EE] text-[#079967] select-none">
                {CATEGORY_TRANSLATIONS[sellerShop.category]?.split('|')[0] || sellerShop.category}
              </span>
            </h2>
            <div className="flex items-center justify-center md:justify-start gap-2 mt-1.5 select-none">
              <p className="text-[9px] font-mono tracking-wider font-bold text-stone-400">Dukaan Ref: {sellerShop.id.slice(-6).toUpperCase()}</p>
              <span className={`h-2.5 w-2.5 rounded-full ${sellerShop.status === 'approved' ? 'bg-[#10B981] animate-ping' : 'bg-amber-400 animate-pulse'}`}></span>
              <span className={`text-[10px] font-black uppercase ${sellerShop.status === 'approved' ? 'text-[#079967]' : 'text-amber-600'}`}>
                {sellerShop.status === 'approved' ? 'Live & Active (चालू है)' : 'Awaiting Approval (स्वीकृति की प्रतीक्षा)'}
              </span>
            </div>
          </div>
        </div>

        {/* Playful Category Route Tabs */}
        <div className="flex bg-[#FAF8F5] p-1.5 rounded-xl border-2 border-[#E6E2D8] self-center md:self-auto text-xs font-black shrink-0 overflow-x-auto max-w-full select-none scrollbar-none">
          <button
            onClick={() => setActiveTab('onboarding')}
            className={`px-4 py-2 rounded-lg transition-all cursor-pointer btn-playful whitespace-nowrap ${
              activeTab === 'onboarding' ? 'bg-[#FFAA00] text-stone-900 shadow-xs' : 'text-stone-500 hover:text-[#FFAA00]'
            }`}
          >
            🚀 शुरुआती गाइड | Onboarding {shopProducts.length === 0 ? "⏳" : "✅"}
          </button>

          <button
            onClick={() => setActiveTab('overview')}
            className={`px-4 py-2 rounded-lg transition-all cursor-pointer btn-playful whitespace-nowrap ${
              activeTab === 'overview' ? 'bg-[#10B981] text-white shadow-xs' : 'text-stone-500 hover:text-[#10B981]'
            }`}
          >
            📊 बहीखाता | Overview
          </button>
          
          <button
            onClick={() => setActiveTab('products')}
            className={`px-4 py-2 rounded-lg transition-all cursor-pointer btn-playful whitespace-nowrap ${
              activeTab === 'products' ? 'bg-[#10B981] text-white shadow-xs' : 'text-stone-500 hover:text-[#10B981]'
            }`}
          >
            🌾 सामान लिस्ट | Items ({shopProducts.length})
          </button>

          <button
            onClick={() => setActiveTab('orders')}
            className={`px-4 py-2 rounded-lg transition-all cursor-pointer btn-playful whitespace-nowrap ${
              activeTab === 'orders' ? 'bg-[#10B981] text-white shadow-xs' : 'text-stone-500 hover:text-[#10B981]'
            }`}
          >
            📦 आर्डर्स सूची | Orders ({shopOrders.length})
          </button>
        </div>
      </div>

      {/* Helpful Hint banner to tell them how they can approve their store if pending */}
      {sellerShop.status !== 'approved' && (
        <div className="bg-[#FFFDEC] border-2 border-[#FFAA00] rounded-2xl p-4 flex gap-3 text-[#123C24]">
          <Clock className="w-5 h-5 text-[#FFAA00] shrink-0 mt-0.5 animate-bounce" />
          <div className="text-xs">
            <h4 className="font-black text-[#123C24]">दुकान की स्वीकृति होना बाकी है! | Activation Pending</h4>
            <p className="leading-relaxed mt-1 text-stone-600">
              आपकी दुकान सफलतापूर्वक रजिस्टर हो गयी है। टेस्टिंग को तुरंत पूरा करने के लिए आप ऊपर **"🚀 शुरुआती गाइड | Onboarding"** टैब पर जाकर सीधे एक बटन दबाकर इसे तुरंत मंजूरी दिला सकते हैं! या एडमिन पैनल पर जाकर अप्रूव कर सकते हैं।
            </p>
          </div>
        </div>
      )}

      {/* INTERACTIVE ONBOARDING TAB */}
      {activeTab === 'onboarding' && (
        <div className="bg-white border-2 border-[#E6E2D8] rounded-[28px] p-6 sm:p-8 shadow-xs space-y-6 max-w-4xl mx-auto">
          <div className="text-center space-y-2">
            <span className="text-4xl animate-bounce inline-block">🚀</span>
            <h3 className="text-2xl sm:text-3xl font-serif font-black text-[#123C24]">दुकान ऑनबोर्डिंग और शुरुआती गाइड</h3>
            <p className="text-xs text-stone-500 max-w-xl mx-auto leading-relaxed font-bold">
              बधाई हो! आपकी दुकान **"{sellerShop.name}"** बन चुकी है। इस छोटी सी इंटरेक्टिव गाइड के सहयोग से अपनी दुकान सेटअप करें और तुरंत राशन बेचना शुरू करें।
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-6 pt-2">
            
            {/* Steps checklists card */}
            <div className="space-y-4">
              <h4 className="text-xs font-black uppercase tracking-wider text-stone-500 border-b pb-2 select-none">चेकलिस्ट प्रोग्रेस (Onboarding Steps)</h4>
              
              {/* Step 1 */}
              <div className="flex items-start gap-3 p-3.5 bg-emerald-50/50 border-2 border-emerald-100 rounded-2xl">
                <span className="h-6 w-6 rounded-full bg-[#10B981] text-white flex items-center justify-center text-xs font-black shrink-0 mt-0.5 select-none">✓</span>
                <div className="text-xs">
                  <p className="font-black text-[#123C24]">चरण १: दुकान का पंजीकरण (Register Store)</p>
                  <p className="text-stone-500 mt-0.5">पूर्ण हुआ! आपकी दुकान की डीटेल्स डेटाबेस में सेव हो चुकी हैं।</p>
                </div>
              </div>

              {/* Step 2 */}
              <div className={`flex items-start gap-3 p-3.5 border-2 rounded-2xl ${
                sellerShop.status === 'approved' 
                  ? 'bg-emerald-50/50 border-emerald-100' 
                  : 'bg-amber-50/60 border-amber-200'
              }`}>
                {sellerShop.status === 'approved' ? (
                  <span className="h-6 w-6 rounded-full bg-[#10B981] text-white flex items-center justify-center text-xs font-black shrink-0 mt-0.5 select-none">✓</span>
                ) : (
                  <span className="h-6 w-6 rounded-full bg-[#FFAA00] text-stone-900 flex items-center justify-center text-xs font-black shrink-0 mt-0.5 font-bold select-none">२</span>
                )}
                <div className="text-xs space-y-2 flex-1">
                  <p className="font-black text-[#123C24]">चरण २: दुकान की मंजूरी दर्जा (Shop Activation)</p>
                  <p className="text-stone-500 leading-relaxed">
                    दुकान को एक्टिव / ग्राहकों के लिए विजिबल होना जरुरी है। 
                    {sellerShop.status === 'approved' ? ' (सफलतापूर्वक स्वीकृत - Live है)' : ' (स्वीकृति लंबित है)'}
                  </p>
                  
                  {sellerShop.status !== 'approved' && (
                    <div className="space-y-2 pt-1 select-none">
                      {onApproveShop ? (
                        <button
                          onClick={() => onApproveShop(sellerShop.id)}
                          className="px-4 py-2 bg-[#10B981] hover:bg-[#079967] text-white text-[10px] uppercase font-black tracking-wider rounded-xl border-b-3 border-emerald-800 transition-all btn-playful cursor-pointer shadow-3xs"
                        >
                          ⚡ तुरंत स्वीकृत करें (Quick Auto-Approve)
                        </button>
                      ) : (
                        <p className="text-[10px] text-amber-700 font-extrabold bg-amber-100/60 p-2 rounded-lg">
                          सलाह: आप ऊपर रोल बदलकर **एडमिन पैनल** से अप्रूव कर सकते हैं।
                        </p>
                      )}
                    </div>
                  )}
                </div>
              </div>

              {/* Step 3 */}
              <div className={`flex items-start gap-3 p-3.5 border-2 rounded-2xl ${
                shopProducts.length > 0 
                  ? 'bg-emerald-50/50 border-emerald-100' 
                  : 'bg-amber-50/60 border-amber-200'
              }`}>
                {shopProducts.length > 0 ? (
                  <span className="h-6 w-6 rounded-full bg-[#10B981] text-white flex items-center justify-center text-xs font-black shrink-0 mt-0.5 select-none">✓</span>
                ) : (
                  <span className="h-6 w-6 rounded-full bg-[#FFAA00] text-stone-900 flex items-center justify-center text-xs font-black shrink-0 mt-0.5 font-bold select-none">३</span>
                )}
                <div className="text-xs space-y-2 flex-1">
                  <p className="font-black text-[#123C24]">चरण ३: दुकान का स्टॉक जोड़ें (Add Grocery Items)</p>
                  <p className="text-stone-500 leading-relaxed">
                    दुकान खाली है। ग्राहकों को बेचने के लिए आटा, घी, नमक आदि सामग्री की सूचि जोड़ें।
                  </p>
                  {shopProducts.length === 0 ? (
                    <div className="pt-1 select-none">
                      <button
                        onClick={handleAddDemoItems}
                        disabled={isAddingDemo}
                        className="px-4 py-2.5 bg-[#FFAA00] hover:bg-amber-500 text-stone-900 text-[10px] uppercase font-black tracking-wider rounded-xl border-b-3 border-amber-700 transition-all btn-playful cursor-pointer shadow-3xs flex items-center gap-1.5"
                      >
                        {isAddingDemo ? "लोड हो रहा है..." : "🌾 1-क्लिक में 5 मुख्य दैनिक राशन लोड करें"}
                      </button>
                    </div>
                  ) : (
                    <div className="pt-1">
                      <p className="text-[10px] text-emerald-800 font-black bg-emerald-100/60 px-2.5 py-1 rounded-lg inline-block">
                        ✓ {shopProducts.length} राशन सामग्रियां दुकान में लाइव स्टॉक्ड हैं!
                      </p>
                    </div>
                  )}
                </div>
              </div>

              {/* Step 4 */}
              <div className={`flex items-start gap-3 p-3.5 border-2 rounded-2xl ${
                shopOrders.length > 0 
                  ? 'bg-emerald-50/50 border-emerald-100' 
                  : 'bg-amber-50/60 border-amber-300 border-dashed'
              }`}>
                {shopOrders.length > 0 ? (
                  <span className="h-6 w-6 rounded-full bg-[#10B981] text-white flex items-center justify-center text-xs font-black shrink-0 mt-0.5 select-none">✓</span>
                ) : (
                  <span className="h-6 w-6 rounded-full bg-stone-300 text-stone-700 flex items-center justify-center text-xs font-black shrink-0 mt-0.5 font-bold select-none">४</span>
                )}
                <div className="text-xs space-y-1">
                  <p className="font-black text-[#123C24]">चरण ४: पहला ग्राहक आर्डर स्वीकारना (Order Delivery)</p>
                  <p className="text-stone-500 leading-relaxed">
                    जैसे ही कोई ग्राहक राशन आर्डर करेगा, आपको **"आर्डर्स सूची"** केटेगरी में आर्डर मिल जायेगा।
                  </p>
                  {shopOrders.length > 0 ? (
                    <span className="text-[10px] text-emerald-800 font-black bg-emerald-100/60 px-2.5 py-1 rounded-lg inline-block mt-1">
                      ✓ पहला आर्डर प्राप्त हो गया है!
                    </span>
                  ) : (
                    <p className="text-[10px] text-stone-500 font-bold italic mt-1 bg-stone-100 p-2 rounded-lg leading-relaxed">
                      सुझाव: सामान भरने के बाद, ऊपर हेडर में अपना रोल बदलकर **"ग्राहक व्यू (Customer)"** पर जाएं और कस्टूमर बनकर इस दुकान से सामान ऑर्डर करें। फिर से दुकानदार बनकर यहाँ आर्डर रिसीव करें!
                    </p>
                  )}
                </div>
              </div>

            </div>

            {/* Simulated educational visual guide card */}
            <div className="bg-[#FFFDF5] border-2 border-[#E6E2D8] rounded-[28px] p-5 flex flex-col justify-between space-y-4">
              <div className="space-y-3.5">
                <h4 className="text-xs font-black uppercase text-stone-500 flex items-center gap-2 border-b pb-2 select-none">
                  <ShoppingBasket className="w-4 h-4 text-[#FFAA00]" />
                  <span>राशन दुकान बहीखाता मार्गदर्शिका</span>
                </h4>
                
                <div className="space-y-3 text-xs leading-relaxed text-stone-600 font-bold">
                  <div className="flex items-start gap-2">
                    <span className="text-base text-[#10B981] shrink-0">📊</span>
                    <p>**बहीखाता डैशबोर्ड**: कुल दैनिक बिक्री, सकल आय और नगद COD कलेक्शन का प्रबंधन करता है।</p>
                  </div>
                  <div className="flex items-start gap-2">
                    <span className="text-base text-[#10B981] shrink-0">📝</span>
                    <p>**सामान प्रबंधन**: सामान का दाम तथा स्टॉक कम/ज्यादा करना और तुरंत नया सामान जोड़ना।</p>
                  </div>
                  <div className="flex items-start gap-2">
                    <span className="text-base text-[#10B981] shrink-0">🚚</span>
                    <p>**आर्डर बंडल**: प्राप्त आर्डर को "Accept", "Dispatch" और "Delivered (COD cash collected)" में मार्क करना।</p>
                  </div>
                </div>
              </div>

              <div className="pt-4 border-t-2 border-[#E6E2D8]/50 space-y-2 select-none">
                <button
                  onClick={() => setActiveTab('overview')}
                  className="w-full py-3 bg-[#10B981] hover:bg-[#079967] text-white border-b-4 border-emerald-800 font-black uppercase tracking-wider text-xs rounded-xl transition-all shadow-xs btn-playful cursor-pointer inline-flex items-center justify-center gap-1.5"
                >
                  <span>📊 सीधे बहीखाता पर जाएँ | Open Dashboard</span>
                </button>
                <p className="text-[10px] text-stone-400 font-bold text-center">आप कभी भी ऊपर के टैब दबाकर सामान या आर्डर बदल सकते हैं।</p>
              </div>
            </div>

          </div>
        </div>
      )}

      {/* OVERVIEW TABLE */}
      {activeTab === 'overview' && (
        <div className="space-y-6">
          {/* Sales metrics grids */}
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 select-none">
            
            <div className="bg-white border-2 border-[#E6E2D8] rounded-2xl p-5 shadow-3xs">
              <div className="flex justify-between items-center text-stone-400">
                <span className="text-[10px] font-black tracking-wider uppercase text-stone-500">कुल कमाई | Total Sales (COD)</span>
                <div className="p-1.5 bg-[#FFFCEE] text-[#FFAA00] rounded-lg border border-[#FFAA00]">
                  <Coins className="w-4 h-4" />
                </div>
              </div>
              <p className="text-2xl font-serif text-[#123C24] font-black mt-2">{formatINR(metrics.revenue)}</p>
              <div className="flex items-center text-[9px] text-[#079967] font-black mt-1.5 gap-1 uppercase tracking-wider">
                <TrendingUp className="w-3.5 h-3.5" />
                <span>नकद भुगतान (Cash Sales)</span>
              </div>
            </div>

            <div className="bg-white border-2 border-[#E6E2D8] rounded-2xl p-5 shadow-3xs">
              <div className="flex justify-between items-center text-stone-400">
                <span className="text-[10px] font-black tracking-wider uppercase text-stone-500">कुल आर्डर्स | Handled Orders</span>
                <div className="p-1.5 bg-[#FAF8F5] text-[#10B981] rounded-lg border border-[#E6E2D8]">
                  <ListOrdered className="w-4 h-4" />
                </div>
              </div>
              <p className="text-2xl font-serif text-[#123C24] font-black mt-2">{metrics.totalCount}</p>
              <p className="text-[9px] text-stone-500 mt-1.5 uppercase font-black">{metrics.completedCount} पहुँचाए गए, {metrics.activeCount} जारी</p>
            </div>

            <div className="bg-white border-2 border-[#E6E2D8] rounded-2xl p-5 shadow-3xs">
              <div className="flex justify-between items-center text-stone-400">
                <span className="text-[10px] font-black tracking-wider uppercase text-stone-500">जारी डिलीवरी | Active Deliveries</span>
                <div className="p-1.5 bg-[#FAF8F5] text-[#10B981] rounded-lg border border-[#E6E2D8]">
                  <Truck className="w-4 h-4" />
                </div>
              </div>
              <p className="text-2xl font-serif text-[#123C24] font-black mt-2">{metrics.activeCount}</p>
              <p className="text-[9px] text-stone-500 mt-1.5 uppercase font-black">रास्ते में या स्वीकार किए गए</p>
            </div>

            <div className="bg-white border-2 border-[#E6E2D8] rounded-2xl p-5 shadow-3xs">
              <div className="flex justify-between items-center text-stone-400">
                <span className="text-[10px] font-black tracking-wider uppercase text-stone-500">दुकान का सामान | Listed Staples</span>
                <div className="p-1.5 bg-[#FAF8F5] text-[#10B981] rounded-lg border border-[#E6E2D8]">
                  <ShoppingBag className="w-4 h-4" />
                </div>
              </div>
              <p className="text-2xl font-serif text-[#123C24] font-black mt-2">{shopProducts.length}</p>
              <p className="text-[9px] text-stone-500 mt-1.5 uppercase font-black">स्टॉक में मौजूद कुल चीजें</p>
            </div>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            
            {/* Recent Incoming Orders queue summary list */}
            <div className="bg-white border-2 border-[#E6E2D8] rounded-[28px] p-5 shadow-3xs space-y-4">
              <h3 className="text-xs font-black uppercase text-stone-500 flex items-center gap-2 select-none border-b-2 border-[#FAF8F5] pb-2">
                <ListOrdered className="w-4.5 h-4.5 text-[#10B981]" />
                <span>हाल ही में आए आर्डर | New Incoming Requests</span>
              </h3>

              {shopOrders.length === 0 ? (
                <p className="text-xs text-stone-400 py-8 text-center leading-relaxed font-semibold">दुकान पर अभी तक कोई आर्डर नहीं आया है।</p>
              ) : (
                <div className="divide-y-2 divide-[#FAF8F5]">
                  {shopOrders.slice(0, 4).map((order) => (
                    <div key={order.id} className="py-3 flex justify-between items-center text-xs first:pt-0 last:pb-0 font-medium">
                      <div>
                        <p className="font-black text-[#123C24] font-mono">ID: #{order.id.slice(-6).toUpperCase()}</p>
                        <p className="text-stone-500 text-[11px] mt-0.5">{order.customerName} • {order.items.length} सामान</p>
                      </div>
                      <div className="text-right">
                        <p className="font-extrabold text-[#10B981] text-sm">{formatINR(order.total)}</p>
                        <span className="text-[8px] font-black uppercase tracking-wider bg-amber-50 text-amber-600 border border-amber-200 px-2.5 py-0.5 rounded-md mt-0.5 inline-block">
                          {order.status}
                        </span>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>

            {/* Quick guide board for normal rural shopkeeper */}
            <div className="bg-[#FFFDF5] border-2 border-[#FFAA00] rounded-[28px] p-5 shadow-3xs flex flex-col justify-between">
              <div className="space-y-3">
                <h3 className="text-xs font-black uppercase text-stone-500 flex items-center gap-2 select-none border-b-2 border-[#FAF8F5] pb-2">
                  <FileCheck className="w-4.5 h-4.5 text-[#FFAA00]" />
                  <span>दुकानदार बहीखाता मार्गदर्शिका | Store Guide</span>
                </h3>
                <ul className="text-xs text-stone-600 space-y-2.5 leading-relaxed font-bold">
                  <li>• ऊपर <strong className="text-[#10B981]">सामान लिस्ट</strong> टैब पर जाकर अपना आटा, चायपत्ती या घी का नया स्टॉक जोड़ें।</li>
                  <li>• जैसे ही मुहल्ले का कस्टमर कोई आर्डर खरीदेगा, आपको तुरंत सूचना मिल जाएगी।</li>
                  <li>• आर्डर्स को स्वीकार करके <strong className="text-stone-700">"डिलीवरी के लिए भेजें"</strong> बटन दबाएं।</li>
                  <li>• कस्टमर के द्वार पर सामान पहुँचाकर सीधे अपने हाथ में नकद राशि प्राप्त करें!</li>
                </ul>
              </div>
              
              <button
                onClick={() => setActiveTab('products')}
                className="w-full mt-4 py-2.5 bg-[#FAF8F5] hover:bg-[#EBF5EE] border-2 border-[#E6E2D8] hover:border-[#10B981] text-[#10B981] text-xs font-black uppercase tracking-wider rounded-xl transition-all flex items-center justify-center space-x-1.5 cursor-pointer btn-playful"
              >
                <Plus className="w-3.5 h-3.5 text-[#10B981]" />
                <span>नया सामान लिस्ट करें | Publish Stock</span>
              </button>
            </div>

          </div>
        </div>
      )}

      {/* PRODUCTS MANAGEMENT STAPLES CATALOG TAB */}
      {activeTab === 'products' && (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
          
          {/* UPLOAD FORM (4 columns on large screens) */}
          <div className="lg:col-span-4">
            <div className="bg-[#FFFDF5] border-3 border-[#FFAA00] rounded-[28px] p-5 shadow-xs space-y-4">
              <h3 className="text-xs font-black uppercase text-stone-500 pb-2 border-b-2 border-[#FAF8F5] flex items-center gap-2 select-none">
                <Plus className="w-4.5 h-4.5 text-[#10B981]" />
                <span>नया सामान जोड़ें | Add Staples Item</span>
              </h3>

              <form onSubmit={handleAddProductSubmit} className="space-y-4">
                
                {/* Item title */}
                <div className="space-y-1">
                  <label className="text-[10px] font-black uppercase text-stone-500">सामान का नाम | Item Title</label>
                  <input
                    type="text"
                    value={prodName}
                    onChange={(e) => setProdName(e.target.value)}
                    placeholder="उदा. आशीर्वाद शुद्ध चक्की आटा 5kg"
                    className="w-full px-3 py-2 text-xs bg-white border-2 border-[#E6E2D8] rounded-xl focus:border-[#10B981] focus:outline-none font-bold"
                    required
                  />
                </div>

                {/* Price and Stock quantities */}
                <div className="grid grid-cols-2 gap-3">
                  <div className="space-y-1">
                    <label className="text-[10px] font-black uppercase text-stone-500">मूल्य (₹ Price)</label>
                    <input
                      type="number"
                      value={prodPrice}
                      onChange={(e) => setProdPrice(e.target.value)}
                      placeholder="e.g. 250"
                      className="w-full px-3 py-2 text-xs bg-white border-2 border-[#E6E2D8] rounded-xl focus:border-[#10B981] focus:outline-none font-extrabold"
                      required
                    />
                  </div>
                  <div className="space-y-1">
                    <label className="text-[10px] font-black uppercase text-stone-500">कुल स्टॉक मात्रा (Qty)</label>
                    <input
                      type="number"
                      value={prodStock}
                      onChange={(e) => setProdStock(e.target.value)}
                      placeholder="e.g. 24"
                      className="w-full px-3 py-2 text-xs bg-white border-2 border-[#E6E2D8] rounded-xl focus:border-[#10B981] focus:outline-none font-extrabold"
                      required
                    />
                  </div>
                </div>

                {/* Item category */}
                <div className="space-y-1">
                  <label className="text-[10px] font-black uppercase text-stone-500">सामान की श्रेणी | Category</label>
                  <select
                    value={prodCategory}
                    onChange={(e) => setProdCategory(e.target.value)}
                    className="w-full px-3 py-2 text-xs bg-white border-2 border-[#E6E2D8] rounded-xl focus:border-[#10B981] focus:outline-none font-bold cursor-pointer"
                  >
                    <option value="Grains & Pulses">🌾 अनाज और दालें (Grains & Pulses)</option>
                    <option value="Dairy & Ghee">🥛 दूध और शुद्ध घी (Dairy & Ghee)</option>
                    <option value="Spices & Oils">🌶️ मसाले और तेल (Spices & Oils)</option>
                    <option value="Snacks & Sweets">🍬 नमकीन और मीठा (Snacks & Sweets)</option>
                    <option value="Beverages & Tea">☕ चाय और पेय रस (Beverages & Tea)</option>
                    <option value="Soaps & Household Care">🧼 साबुन और क्लीनर (Household Care)</option>
                  </select>
                </div>

                {/* Pick graphic icon emoji */}
                <div className="space-y-1">
                  <label className="text-[10px] font-black uppercase text-stone-500 block mb-1">सामान का फोटो/लोगो | Product Icon</label>
                  <div className="flex items-center space-x-2 overflow-x-auto pb-1 scrollbar-none">
                    {PRODUCT_EMOJIS.map((emoji) => (
                      <button
                        type="button"
                        key={emoji}
                        onClick={() => setProdEmoji(emoji)}
                        className={`h-9 w-9 text-lg rounded-xl border-2 flex items-center justify-center transition-all cursor-pointer btn-playful ${
                          prodEmoji === emoji ? 'bg-[#10B981] border-[#079967] text-white scale-115 shadow-xs' : 'bg-white border-[#E6E2D8] hover:border-[#10B981]'
                        }`}
                      >
                        {emoji}
                      </button>
                    ))}
                  </div>
                </div>

                {/* Simple brief item description */}
                <div className="space-y-1">
                  <label className="text-[10px] font-black uppercase text-stone-500">सामान का विवरण | Description</label>
                  <textarea
                    value={prodDesc}
                    onChange={(e) => setProdDesc(e.target.value)}
                    placeholder="सामान की विशेषता, वजन या एक्सपायरी तारीख की जानकारी दर्ज करें..."
                    rows={2.5}
                    className="w-full px-3 py-2 text-xs bg-white border-2 border-[#E6E2D8] rounded-xl focus:border-[#10B981] focus:outline-none font-bold text-stone-700"
                    required
                  ></textarea>
                </div>

                {/* Add Stock trigger */}
                <button
                  type="submit"
                  disabled={isAddingProd}
                  className="w-full py-3 bg-[#10B981] hover:bg-[#079967] text-white border-b-4 border-emerald-800 font-extrabold uppercase tracking-wider text-[11px] rounded-xl transition-all shadow-xs cursor-pointer btn-playful"
                >
                  {isAddingProd ? "शामिल किया जा रहा है..." : "🌾 सामान स्टॉक में जोड़ें | Publish Stock"}
                </button>
              </form>
            </div>
          </div>

          {/* ACTIVE INVENTORY LIST TABLE (8 columns on large screens) */}
          <div className="lg:col-span-8">
            <div className="bg-white border-2 border-[#E6E2D8] rounded-[28px] p-5 shadow-xs space-y-4">
              <h3 className="text-xs font-black uppercase text-stone-500 flex items-center gap-2 select-none border-b-2 border-[#FAF8F5] pb-2">
                <ShoppingBag className="w-4.5 h-4.5 text-[#10B981]" />
                <span>दुकान में लिस्टेड कुल सामान | Store Inventory ({shopProducts.length})</span>
              </h3>

              {shopProducts.length === 0 ? (
                <div className="flex flex-col items-center justify-center py-20 text-center text-stone-400 space-y-4">
                  <ShoppingBag className="w-14 h-14 text-[#FFAA00]" />
                  <div>
                    <p className="font-serif text-lg font-black text-[#123C24]">दुकान में कोई सामान लिस्टेड नहीं है!</p>
                    <p className="text-xs mt-1">बाएं तरफ़ के फॉर्म का उपयोग करके नया अनाज, तेल या घी दुकान में लिस्ट करें।</p>
                  </div>
                </div>
              ) : (
                <div className="divide-y-2 divide-[#FAF8F5]">
                  {shopProducts.map((p) => (
                    <div key={p.id} className="py-4 flex items-center justify-between gap-4 first:pt-0 last:pb-0 font-medium text-xs">
                      <div className="flex items-center space-x-3.5">
                        <div className="h-12 w-12 rounded-xl bg-[#FAF8F5] border-2 border-[#E6E2D8] flex items-center justify-center text-2xl shrink-0 select-none">
                          {p.image || "📦"}
                        </div>
                        <div>
                          <h4 className="text-sm font-serif font-black text-[#123C24]">{p.name}</h4>
                          <p className="text-stone-500 text-[11px] line-clamp-1 mt-0.5">{p.description}</p>
                          <div className="flex items-center gap-2 mt-1.5 select-none">
                            <span className="text-[9px] font-black uppercase bg-[#EBF5EE] border border-emerald-100 text-[#079967] px-2.5 py-0.5 rounded-full">
                              {CATEGORY_TRANSLATIONS[p.category]?.split('|')[0] || p.category}
                            </span>
                          </div>
                        </div>
                      </div>

                      {/* Math & actions delete */}
                      <div className="flex items-center space-x-6 text-right shrink-0">
                        <div>
                          <p className="text-base font-black text-[#10B981]">{formatINR(p.price)}</p>
                          <p className="text-[10px] font-extrabold text-amber-600 mt-0.5">मात्रा (Stock): {p.stock} पीस</p>
                        </div>
                        <button
                          onClick={() => onDeleteProduct(p.id)}
                          className="p-2 text-stone-400 hover:text-red-600 hover:bg-red-50 rounded-xl transition-all cursor-pointer"
                          title="हटाएं | Delete"
                        >
                          <Trash2 className="w-4.5 h-4.5" />
                        </button>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>

        </div>
      )}

      {/* ORDERS DETAILS DATABASE LIST */}
      {activeTab === 'orders' && (
        <div className="bg-white border-2 border-[#E6E2D8] rounded-[28px] p-5 shadow-xs space-y-4">
          <h3 className="text-xs font-black uppercase text-stone-500 flex items-center gap-2 pb-2 border-b-2 border-[#FAF8F5] select-none">
            <ListOrdered className="w-4.5 h-4.5 text-[#10B981]" />
            <span>सामान डिलीवरी प्रबंधन बहीखाता | Handle Delivery Orders ({shopOrders.length})</span>
          </h3>

          {shopOrders.length === 0 ? (
            <div className="flex flex-col items-center justify-center py-20 text-center text-stone-400 space-y-4 font-sans">
              <ListOrdered className="w-14 h-14 text-[#FFAA00]" />
              <div>
                <p className="font-serif text-lg font-black text-[#123C24]">अभी तक कोई ऑर्डर नहीं आया है!</p>
                <p className="text-xs mt-1">जैसे ही मुहल्ले के ग्राहक ऑर्डर दर्ज करेंगे, उनकी सूची पूरा विवरण यहाँ दिखने लगेगी।</p>
              </div>
            </div>
          ) : (
            <div className="divide-y-2 divide-[#FAF8F5]">
              {shopOrders.map((order) => {
                const orderStatusConfig = getStatusLabel(order.status);
                return (
                  <div key={order.id} className="py-6 flex flex-col lg:flex-row lg:items-start justify-between gap-6 first:pt-0 last:pb-0">
                    
                    {/* Customer identity / address */}
                    <div className="space-y-3.5 lg:max-w-md">
                      <div>
                        <p className="text-[10px] font-mono font-bold text-stone-400 uppercase">आर्डर reference ID: #{order.id.slice(-6).toUpperCase()}</p>
                        <h4 className="text-base font-serif font-black text-[#123C24] mt-1">ग्राहक | Customer: {order.customerName}</h4>
                        <p className="text-[11px] text-stone-500 font-bold mt-0.5">समय: {formatTimestamp(order.createdAt)} • Email: {order.customerEmail}</p>
                      </div>

                      {/* Phone Address Card metadata */}
                      <div className="p-3.5 bg-[#FAF8F5] rounded-xl border-2 border-[#E6E2D8] space-y-2 text-xs text-stone-600 font-bold leading-relaxed">
                        <p className="flex items-center gap-1 text-[#123C24]">
                          <Phone className="w-3.5 h-3.5 text-[#10B981]" />
                          <span className="font-mono">कॉल करें: {order.deliveryAddress.phone}</span>
                        </p>
                        <p className="flex items-start gap-1 text-stone-600">
                          <MapPin className="w-3.5 h-3.5 text-stone-500 shrink-0 mt-0.5" />
                          <span>पहुँचाने का पता: {order.deliveryAddress.addressLine}, {order.deliveryAddress.city}, {order.deliveryAddress.state} - {order.deliveryAddress.zip}</span>
                        </p>
                      </div>
                    </div>

                    {/* Ordered Items listed details box (center) */}
                    <div className="flex-1 max-w-lg border-2 border-[#E6E2D8] rounded-2xl bg-[#FAF8F5]/30 p-4 space-y-3 font-medium text-xs">
                      <p className="text-[10px] font-black uppercase text-stone-500 tracking-wider">मंगाया गया किराने का सामान | Ordered Items</p>
                      <div className="space-y-2.5 divide-y divide-[#FAF8F5]">
                        {order.items.map((item, idx) => (
                          <div key={idx} className="flex justify-between items-center py-2 first:pt-0">
                            <span className="text-[#123C24] font-black">{item.image || "📦"} {item.name} <span className="text-stone-500 font-mono">x{item.quantity}</span></span>
                            <span className="font-black text-[#10B981]">{formatINR(item.price * item.quantity)}</span>
                          </div>
                        ))}
                      </div>
                      
                      <div className="pt-2.5 border-t-2 border-[#E6E2D8] flex justify-between items-center font-black text-[#123C24]">
                        <span className="uppercase text-[10px]">ग्राहक से कुल प्राप्त करने योग्य नकद (COD):</span>
                        <span className="text-base text-[#10B981] font-serif">{formatINR(order.total)}</span>
                      </div>
                    </div>

                    {/* Order updates interactive timelines buttons (right) */}
                    <div className="lg:w-56 flex flex-col justify-between items-end gap-3 shrink-0">
                      <div className="text-right select-none font-bold">
                        <span className={`inline-flex items-center gap-1 text-[9px] uppercase tracking-wider px-3 py-1 rounded-xl border-2 font-black ${
                          order.status === 'completed' ? 'text-white bg-[#10B981] border-[#10B981]' :
                          order.status === 'cancelled' ? 'text-stone-700 bg-stone-100 border-stone-200' :
                          'text-amber-800 bg-amber-50 border-amber-200 animate-pulse'
                        }`}>
                          {order.status === 'pending' ? <Clock className="w-3 h-3 text-amber-500" /> : 
                           order.status === 'completed' ? <CheckCircle2 className="w-3 h-3 text-white" /> :
                           <Truck className="w-3 h-3 text-blue-500" />}
                          <span>स्टेटस: {orderStatusConfig?.text?.split('|')[0] || order.status}</span>
                        </span>
                      </div>

                      {/* Process state timeline buttons */}
                      <div className="w-full space-y-2 font-black text-xs select-none">
                        {order.status === 'pending' && (
                          <button
                            onClick={() => onUpdateOrderStatus(order.id, 'accepted')}
                            className="w-full py-2.5 bg-[#10B981] hover:bg-[#079967] text-white rounded-xl border-b-4 border-emerald-800 transition-all flex items-center justify-center space-x-1 cursor-pointer btn-playful"
                          >
                            <Check className="w-4 h-4 font-bold" />
                            <span>ऑर्डर स्वीकार करें | Confirm</span>
                          </button>
                        )}

                        {order.status === 'accepted' && (
                          <button
                            onClick={() => onUpdateOrderStatus(order.id, 'shipped')}
                            className="w-full py-2.5 bg-[#10B981] hover:bg-[#079967] text-white rounded-xl border-b-4 border-emerald-800 transition-all flex items-center justify-center space-x-1 cursor-pointer btn-playful"
                          >
                            <Truck className="w-4 h-4" />
                            <span>भेज दिया | Out for Delivery</span>
                          </button>
                        )}

                        {order.status === 'shipped' && (
                          <button
                            onClick={() => onUpdateOrderStatus(order.id, 'completed')}
                            className="w-full py-2.5 bg-[#FFAA00] text-stone-900 rounded-xl border-b-4 border-amber-700 transition-all flex items-center justify-center space-x-1 cursor-pointer btn-playful"
                          >
                            <CheckCircle2 className="w-4 h-4" />
                            <span>पहुँच गया (नकद प्राप्त) | Deliver COD</span>
                          </button>
                        )}

                        {order.status !== 'completed' && order.status !== 'cancelled' && (
                          <button
                            onClick={() => onUpdateOrderStatus(order.id, 'cancelled')}
                            className="w-full py-2 border-2 border-[#E6E2D8] text-stone-500 hover:bg-stone-50 rounded-xl transition-all flex items-center justify-center space-x-1 cursor-pointer"
                          >
                            <X className="w-3.5 h-3.5" />
                            <span>आर्डर रद्द करें | Cancel Order</span>
                          </button>
                        )}
                      </div>

                    </div>

                  </div>
                );
              })}
            </div>
          )}
        </div>
      )}

    </div>
  );
}
