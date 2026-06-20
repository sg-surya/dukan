import React, { useState, useMemo } from 'react';
import { 
  ShieldCheck, 
  Store, 
  Percent, 
  Check, 
  X, 
  AlertCircle, 
  Users,
  Settings,
  Coins
} from 'lucide-react';
import { Shop, Product, Order, UserProfile } from '../types';
import { formatINR, CATEGORY_TRANSLATIONS } from '../utils';

interface AdminDashboardProps {
  shops: Shop[];
  products: Product[];
  orders: Order[];
  users: UserProfile[];
  onApproveShop: (shopId: string) => Promise<void>;
  onRejectShop: (shopId: string) => Promise<void>;
}

export default function AdminDashboard({
  shops,
  products,
  orders,
  users,
  onApproveShop,
  onRejectShop
}: AdminDashboardProps) {
  const [commissionRate, setCommissionRate] = useState(10); // Standard 10% commission

  // Group pending shops
  const pendingShops = useMemo(() => {
    return shops.filter(shop => shop.status === 'pending');
  }, [shops]);

  // Group approved shops
  const approvedShops = useMemo(() => {
    return shops.filter(shop => shop.status === 'approved');
  }, [shops]);

  // Overall platform economics
  const stats = useMemo(() => {
    const completedOrdersValue = orders
      .filter(o => o.status === 'completed')
      .reduce((sum, o) => sum + o.total, 0);

    const accruedCommission = completedOrdersValue * (commissionRate / 100);

    return {
      totalRevenue: completedOrdersValue,
      totalCommission: accruedCommission,
      sellerCount: users.filter(u => u.role === 'seller').length,
      customerCount: users.filter(u => u.role === 'customer').length,
      activeShops: approvedShops.length,
      pendingShops: pendingShops.length,
      totalProductsCount: products.length,
      totalOrdersCount: orders.length
    };
  }, [orders, users, approvedShops, pendingShops, products, commissionRate]);

  return (
    <div className="space-y-6 pb-20 font-sans">
      
      {/* Metrics Row Grid - Highlighted Yellow and Green */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 select-none">
        
        {/* Total platform volume */}
        <div className="bg-white border-2 border-[#E6E2D8] rounded-[24px] p-5 shadow-3xs">
          <div className="flex justify-between items-center text-stone-500">
            <span className="text-[10px] font-black tracking-wider uppercase">राशन लेनदेन व्यापार | Platform Volume</span>
            <div className="p-2 bg-[#FFFCEE] text-[#FFAA00] rounded-xl border border-[#FFAA00]">
              <Coins className="w-4 h-4" />
            </div>
          </div>
          <p className="text-2xl font-serif font-black text-[#123C24] mt-2">{formatINR(stats.totalRevenue)}</p>
          <p className="text-[10px] text-stone-500 mt-1 font-bold">कुल डिलवर्ड राशन का मूल्य</p>
        </div>

        {/* Accrued Commission */}
        <div className="bg-white border-2 border-[#E6E2D8] rounded-[24px] p-5 shadow-3xs">
          <div className="flex justify-between items-center text-stone-400">
            <span className="text-[10px] font-black tracking-wider uppercase text-amber-600">प्लेटफ़ॉर्म कमीशन | Levy Commission</span>
            <div className="p-2 bg-emerald-50 text-[#10B981] rounded-xl border border-[#10B981]">
              <Percent className="w-4 h-4 font-bold" />
            </div>
          </div>
          <p className="text-2xl font-serif font-black text-[#10B981] mt-2">{formatINR(stats.totalCommission)}</p>
          <p className="text-[9px] text-[#079967] font-black uppercase tracking-wider mt-1.5 bg-[#EBF5EE] border border-emerald-200 px-2 py-0.5 rounded-md inline-block">
            सेवा दर: {commissionRate}% Service Rate
          </p>
        </div>

        {/* Active shops */}
        <div className="bg-white border-2 border-[#E6E2D8] rounded-[24px] p-5 shadow-3xs">
          <div className="flex justify-between items-center text-stone-500">
            <span className="text-[10px] font-black tracking-wider uppercase">चालू सत्यापित दुकानें | Verified Stores</span>
            <div className="p-2 bg-[#FAF8F5] text-[#10B981] rounded-xl border border-[#E6E2D8]">
              <Store className="w-4 h-4" />
            </div>
          </div>
          <p className="text-2xl font-serif font-black text-[#123C24] mt-2">{stats.activeShops}</p>
          <p className="text-[10px] text-amber-600 mt-1 font-bold">{stats.pendingShops} दुकानें मंजूरी की प्रतीक्षा में</p>
        </div>

        {/* User database metrics */}
        <div className="bg-white border-2 border-[#E6E2D8] rounded-[24px] p-5 shadow-3xs">
          <div className="flex justify-between items-center text-stone-500">
            <span className="text-[10px] font-black tracking-wider uppercase">कुल पंजीकृत लोग | Active Users</span>
            <div className="p-2 bg-[#FAF8F5] text-[#10B981] rounded-xl border border-[#E6E2D8]">
              <Users className="w-4 h-4" />
            </div>
          </div>
          <p className="text-2xl font-serif font-black text-[#123C24] mt-2">{users.length}</p>
          <p className="text-[10px] text-stone-500 mt-1 font-bold">{stats.sellerCount} दुकानदार, {stats.customerCount} ग्राहक</p>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        
        {/* MODERATION QUEUE (8 columns) */}
        <div className="lg:col-span-8 space-y-6">
          
          {/* Pending shop approvals lists */}
          <div className="bg-white border-2 border-[#E6E2D8] rounded-[28px] p-5 shadow-xs space-y-4">
            <h3 className="text-xs font-black uppercase tracking-wider text-stone-500 flex items-center gap-2 pb-2 border-b-2 border-[#FAF8F5] select-none">
              <ShieldCheck className="w-5 h-5 text-[#10B981]" />
              <span>मंजूरी के लिए रुकी दुकानें | Pending Store Verifications ({pendingShops.length})</span>
            </h3>

            {pendingShops.length === 0 ? (
              <div className="flex flex-col items-center justify-center py-16 text-center text-stone-400 space-y-3 font-medium">
                <Store className="w-12 h-12 text-[#FFAA00] stroke-1" />
                <div>
                  <p className="text-lg font-serif font-black text-[#123C24]">सभी किराना दुकानें मंजूर हैं!</p>
                  <p className="text-xs max-w-xs mx-auto mt-1">मंजूरी सूची खाली है, कोई भी नया विक्रेता पेंडिंग नहीं है।</p>
                </div>
              </div>
            ) : (
              <div className="divide-y-2 divide-[#FAF8F5]">
                {pendingShops.map((shop) => (
                  <div key={shop.id} className="py-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4 first:pt-0 last:pb-0">
                    <div className="flex items-start space-x-3.5">
                      <div className="h-12 w-12 rounded-[20px] bg-[#FFFCE8] border-2 border-[#FFAA00] flex items-center justify-center text-2xl shrink-0 select-none">
                        {shop.logo || "🌾"}
                      </div>
                      <div>
                        <h4 className="text-base font-serif text-[#123C24] font-black leading-tight">{shop.name}</h4>
                        <p className="text-xs text-stone-500 font-bold mt-1">
                          दुकानदार: {shop.ownerName} • केटेगरी: {CATEGORY_TRANSLATIONS[shop.category]?.split('|')[0] || shop.category}
                        </p>
                        <p className="text-xs text-[#079967] font-bold mt-2 italic leading-relaxed bg-[#EBF5EE] border border-emerald-100 px-3 py-1 rounded-xl">
                          "{shop.description}"
                        </p>
                      </div>
                    </div>

                    <div className="flex items-center space-x-2 shrink-0 select-none">
                      <button
                        onClick={() => onApproveShop(shop.id)}
                        className="px-4 py-2 bg-[#10B981] hover:bg-[#079967] text-white font-black uppercase tracking-wider text-[10px] rounded-xl flex items-center space-x-1.5 cursor-pointer shadow-3xs transition-all btn-playful border-b-4 border-emerald-800"
                      >
                        <Check className="w-3.5 h-3.5" />
                        <span>मंजूर करें | Approve</span>
                      </button>
                      <button
                        onClick={() => onRejectShop(shop.id)}
                        className="px-4 py-2 border-2 border-[#E6E2D8] text-stone-500 hover:bg-stone-50 font-black uppercase tracking-wider text-[10px] rounded-xl flex items-center space-x-1.5 cursor-pointer transition-all btn-playful"
                      >
                        <X className="w-3.5 h-3.5" />
                        <span>रद्द करें | Reject</span>
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>

          {/* Directory of all active stores */}
          <div className="bg-white border-2 border-[#E6E2D8] rounded-[28px] p-5 shadow-xs space-y-4">
            <h3 className="text-xs font-black uppercase tracking-wider text-stone-500 flex items-center gap-2 pb-2 border-b-2 border-[#FAF8F5] select-none">
              <Store className="w-5 h-5 text-[#10B981]" />
              <span>सत्यापित सक्रिय दुकानें सूची | Active Dukaans Directory ({approvedShops.length})</span>
            </h3>

            {approvedShops.length === 0 ? (
              <p className="text-xs text-stone-500 py-6 text-center font-bold">अभी कोई दुकान चालू नहीं की गयी है।</p>
            ) : (
              <div className="divide-y-2 divide-[#FAF8F5] max-h-[350px] overflow-y-auto pr-1">
                {approvedShops.map((shop) => (
                  <div key={shop.id} className="py-3.5 flex items-center justify-between text-xs font-medium">
                    <div>
                      <p className="font-serif text-base text-[#123C24] font-black">{shop.logo || "🌾"} {shop.name}</p>
                      <p className="text-stone-500 font-bold mt-1">दुकानदार: {shop.ownerName} • मुख्य केटेगरी: {CATEGORY_TRANSLATIONS[shop.category]?.split('|')[0] || shop.category}</p>
                    </div>
                    <button
                      onClick={() => onRejectShop(shop.id)}
                      className="px-3 py-1.5 text-stone-600 hover:bg-[#FFF5F5] border-2 border-[#E6E2D8] hover:border-red-200 hover:text-red-500 rounded-xl text-[9px] font-black uppercase tracking-wider transition-all cursor-pointer select-none"
                    >
                      दुकान निलंबित करें | Suspend Store
                    </button>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>

        {/* COMMISSION SYSTEM RANGE ADJUSTMENTS (4 columns) */}
        <div className="lg:col-span-4">
          <div className="bg-white border-2 border-[#E6E2D8] rounded-[28px] p-5 shadow-xs space-y-5">
            <h3 className="text-xs font-black uppercase text-stone-500 pb-2 border-b-2 border-[#FAF8F5] flex items-center gap-2 select-none">
              <Settings className="w-5 h-5 text-[#10B981]" />
              <span>ऑपरेटर सेटिंग्स | Operator Settings</span>
            </h3>

            <div className="space-y-4">
              
              <div className="space-y-1.5">
                <label className="text-[10px] font-black uppercase text-stone-500 flex justify-between items-center select-none">
                  <span>प्लेटफ़ॉर्म सेवा कमीशन:</span>
                  <span className="font-serif text-sm font-black text-[#10B981] bg-[#EBF5EE] border-2 border-emerald-200 px-2.5 py-0.5 rounded-full">{commissionRate}%</span>
                </label>
                
                <input
                  type="range"
                  min={1}
                  max={20}
                  step={1}
                  value={commissionRate}
                  onChange={(e) => setCommissionRate(Number(e.target.value))}
                  className="w-full h-1.5 bg-[#FAF8F5] rounded-lg appearance-none cursor-pointer accent-[#10B981] focus:outline-none"
                />
                <div className="flex justify-between text-[9px] font-black text-stone-400 select-none">
                  <span>1% न्यूनतम दर</span>
                  <span>20% अधिकतम दर</span>
                </div>
              </div>

              {/* Accrued system statistics info board */}
              <div className="p-4 bg-[#FAF8F5] border-2 border-[#E6E2D8] rounded-2xl space-y-3 text-xs text-stone-600 font-bold select-none">
                <div className="flex justify-between">
                  <span>कुल दर्ज आर्डर्स:</span>
                  <span className="font-serif font-black text-[#123C24]">{stats.totalOrdersCount} आर्डर</span>
                </div>
                <div className="flex justify-between">
                  <span>सूचीबद्ध राशन सामग्री:</span>
                  <span className="font-serif font-black text-[#123C24]">{stats.totalProductsCount} सामान</span>
                </div>
                <div className="flex justify-between pt-3 border-t-2 border-[#E6E2D8] text-[#123C24]">
                  <span className="uppercase text-[10px]">संचित कमीशन कमाई:</span>
                  <span className="text-base text-[#10B981] font-serif font-black">{formatINR(stats.totalCommission)}</span>
                </div>
              </div>

              <div className="bg-[#FFFCE8] border border-amber-200 rounded-xl p-3.5 flex gap-2 text-[10px] leading-relaxed text-stone-600 font-medium">
                <AlertCircle className="w-4.5 h-4.5 text-[#FFAA00] shrink-0 mt-0.5" />
                <span>
                  एडमिन कमीशन सिस्टम सफलतापूर्वक पूर्ण किए गए आर्डर्स से लिया जाने वाला सांकेतिक फ़ीस चार्ज है, जो इस प्लेटफ़ॉर्म के रखरखाव और निरंतरता के लिए उपयोग किया जाता है।
                </span>
              </div>
            </div>

          </div>
        </div>

      </div>
    </div>
  );
}
