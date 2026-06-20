import React, { useState, useMemo } from 'react';
import { ShoppingBag, Trash2, ArrowRight, Truck, ShieldCheck, ShoppingCart, User, MapPin, Phone, Minus, Plus } from 'lucide-react';
import { CartItem, DeliveryAddress, UserProfile } from '../types';
import { CATEGORY_TRANSLATIONS, formatINR } from '../utils';

interface CartViewProps {
  cart: CartItem[];
  currentProfile: UserProfile | null;
  onUpdateQty: (productId: string, quantity: number) => void;
  onRemoveItem: (productId: string) => void;
  onCheckout: (address: DeliveryAddress) => void;
  onOpenAuth: () => void;
}

export default function CartView({
  cart,
  currentProfile,
  onUpdateQty,
  onRemoveItem,
  onCheckout,
  onOpenAuth
}: CartViewProps) {
  // Address State
  const [fullName, setFullName] = useState(currentProfile?.fullName || '');
  const [phone, setPhone] = useState('');
  const [addressLine, setAddressLine] = useState('');
  const [city, setCity] = useState('');
  const [state, setState] = useState('');
  const [zip, setZip] = useState('');
  const [validationError, setValidationError] = useState('');

  // Group cart items by shopId
  const groupedCart = useMemo(() => {
    const groups: Record<string, { shopName: string; items: CartItem[]; shopTotal: number }> = {};
    cart.forEach(item => {
      if (!groups[item.product.shopId]) {
        groups[item.product.shopId] = {
          shopName: item.product.shopName,
          items: [],
          shopTotal: 0
        };
      }
      groups[item.product.shopId].items.push(item);
      groups[item.product.shopId].shopTotal += item.product.price * item.quantity;
    });
    return groups;
  }, [cart]);

  const grandTotal = useMemo(() => {
    return cart.reduce((sum, item) => sum + item.product.price * item.quantity, 0);
  }, [cart]);

  const handleSubmitCheckout = (e: React.FormEvent) => {
    e.preventDefault();
    if (!currentProfile) {
      onOpenAuth();
      return;
    }
    if (!fullName.trim() || !phone.trim() || !addressLine.trim() || !city.trim() || !state.trim() || !zip.trim()) {
      setValidationError("कृपया सभी जरूरी डिब्बे भरें! | Please fill out all fields.");
      return;
    }
    setValidationError('');

    const address: DeliveryAddress = {
      fullName,
      phone,
      addressLine,
      city,
      state,
      zip
    };

    onCheckout(address);
  };

  // Render empty cart screen
  if (cart.length === 0) {
    return (
      <div className="flex flex-col items-center justify-center py-20 text-center space-y-4 bg-white rounded-[32px] border-4 border-dashed border-[#E6E2D8] font-sans max-w-2xl mx-auto p-6">
        <div className="h-20 w-20 rounded-full bg-[#FFFCEE] border-3 border-[#FFAA00] flex items-center justify-center text-[#10B981] shadow-xs">
          <ShoppingCart className="w-10 h-10 text-[#FFAA00]" />
        </div>
        <div>
          <h2 className="text-2xl font-serif font-black text-[#123C24]">आपका थैला खाली है! | Basket is Empty</h2>
          <p className="text-sm text-stone-500 mt-2 max-w-sm mx-auto leading-relaxed font-medium">
            बाज़ार में जाकर ताज़ा आटा, घी, दाल, चाय पत्ती या मसालों को थैले में जोड़ें और डिलीवरी करवाएं!
          </p>
        </div>
      </div>
    );
  }

  return (
    <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 pb-16 font-sans">
      
      {/* Cart Items List Panel (7 columns on large screens) */}
      <div className="lg:col-span-7 space-y-6">
        <h2 className="text-2xl font-serif text-[#123C24] flex items-center gap-2 font-black">
          <ShoppingBag className="w-6.5 h-6.5 text-[#10B981]" />
          <span>चुना हुआ सामान | Your Shopping Basket</span>
        </h2>

        {/* Grouped Items List */}
        <div className="space-y-6">
          {(Object.entries(groupedCart) as [string, { shopName: string; items: CartItem[]; shopTotal: number }][]).map(([shopId, group]) => (
            <div key={shopId} className="bg-white border-2 border-[#E6E2D8] rounded-[28px] p-5 shadow-xs space-y-4">
              
              {/* Store Tag */}
              <div className="flex items-center justify-between pb-3.5 border-b-2 border-[#FAF8F5] select-none">
                <div className="flex items-center space-x-2">
                  <div className="h-8 w-8 bg-[#EBF5EE] border-2 border-[#10B981] rounded-xl flex items-center justify-center text-base">🏪</div>
                  <h3 className="font-serif text-base text-[#123C24] font-black">{group.shopName}</h3>
                </div>
                <span className="text-xs font-black text-[#079967] bg-[#EBF5EE] border border-[#CDE5D4] px-3 py-1 rounded-xl">
                  जोड़ | Total: {formatINR(group.shopTotal)}
                </span>
              </div>

              {/* Product items in this group */}
              <div className="divide-y-2 divide-[#FAF8F5]">
                {group.items.map((item) => (
                  <div key={item.product.id} className="flex justify-between items-center py-3.5 first:pt-0 last:pb-0">
                    <div className="flex items-center space-x-3.5">
                      {/* Emoji Icon of the product */}
                      <div className="h-14 w-14 bg-[#FAF8F5] border-2 border-[#E6E2D8] rounded-2xl flex items-center justify-center text-3xl shrink-0 select-none">
                        {item.product.image || "🌾"}
                      </div>
                      <div>
                        <h4 className="text-sm font-serif font-black text-[#123C24]">{item.product.name}</h4>
                        <p className="text-[11px] text-stone-500 font-bold mt-0.5">{formatINR(item.product.price)} प्रति पीस</p>
                        <p className="text-[10px] text-[#079967] font-black mt-1">
                          प्रकार: {CATEGORY_TRANSLATIONS[item.product.category]?.split('|')[0] || item.product.category}
                        </p>
                      </div>
                    </div>

                    <div className="flex items-center space-x-3">
                      {/* Playful Quantity Controls */}
                      <div className="flex items-center border-2 border-[#E6E2D8] rounded-xl overflow-hidden bg-[#FAF8F5]">
                        <button
                          type="button"
                          onClick={() => onUpdateQty(item.product.id, item.quantity - 1)}
                          className="px-2.5 py-1.5 text-[#10B981] hover:bg-[#EBEBE0] font-black transition-colors cursor-pointer select-none"
                        >
                          <Minus className="w-3.5 h-3.5" />
                        </button>
                        <span className="px-2.5 text-xs font-black text-[#123C24]">{item.quantity}</span>
                        <button
                          type="button"
                          onClick={() => onUpdateQty(item.product.id, item.quantity + 1)}
                          className="px-2.5 py-1.5 text-[#10B981] hover:bg-[#EBEBE0] font-black transition-colors cursor-pointer select-none"
                        >
                          <Plus className="w-3.5 h-3.5" />
                        </button>
                      </div>

                      {/* Remove item */}
                      <button
                        onClick={() => onRemoveItem(item.product.id)}
                        className="p-2 text-stone-400 hover:text-red-500 hover:bg-red-50 transition-colors cursor-pointer rounded-xl"
                        title="Remove"
                      >
                        <Trash2 className="w-4.5 h-4.5" />
                      </button>
                    </div>
                  </div>
                ))}
              </div>

            </div>
          ))}
        </div>
      </div>

      {/* Checkout sidebar layout form (5 columns) */}
      <div className="lg:col-span-5 lg:sticky lg:top-24 max-h-fit">
        <div className="bg-white border-2 border-[#E6E2D8] rounded-[28px] p-6 shadow-xs space-y-5">
          <h3 className="text-lg font-serif text-[#123C24] font-black">रसीद एवं पता | Delivery Summary</h3>

          {/* Secure local COD information badges */}
          <div className="space-y-3 pb-4 border-b-2 border-[#FAF8F5] select-none">
            <div className="flex items-center space-x-2.5">
              <div className="p-1.5 bg-[#EBF5EE] text-[#079967] rounded-lg">
                <Truck className="w-4 h-4" />
              </div>
              <span className="font-extrabold text-[#079967] tracking-wider text-[10px]">📍 फ्री होम डिलीवरी (मुफ़्त पहुँचाना)</span>
            </div>
            
            <div className="flex items-center space-x-2.5">
              <div className="p-1.5 bg-amber-50 text-amber-700 border border-amber-200 rounded-lg">
                <ShieldCheck className="w-4 h-4" />
              </div>
              <span className="font-extrabold text-amber-700 text-[10px] tracking-wider">💵 नकद भुगतान (COD - घर आने पर नकद दें)</span>
            </div>
          </div>

          {/* Pricing totals box */}
          <div className="flex justify-between items-center bg-[#FFFCEE] border-2 border-[#FFAA00] rounded-2xl p-4 font-sans select-none">
            <span className="text-xs font-black text-stone-600 uppercase">कुल भुगतान | Grand Total</span>
            <span className="text-2xl font-serif text-[#123C24] font-extrabold">{formatINR(grandTotal)}</span>
          </div>

          {!currentProfile ? (
            <div className="text-center p-5 bg-[#FAF8F5] border-2 border-dashed border-[#E6E2D8] rounded-2xl space-y-3">
              <p className="text-xs text-stone-500 font-medium leading-relaxed">ऑर्डर बुक करने के लिए आपको कस्टमर खाते में लॉगिन करना होगा।</p>
              <button
                type="button"
                onClick={onOpenAuth}
                className="w-full py-3 bg-[#10B981] hover:bg-[#079967] text-white font-extrabold uppercase tracking-wider text-[11px] rounded-xl cursor-pointer btn-playful shadow-xs border-b-4 border-emerald-800"
              >
                लॉगिन करें | Log In to Order
              </button>
            </div>
          ) : (
            <form onSubmit={handleSubmitCheckout} className="space-y-4">
              <h4 className="text-xs font-black uppercase text-stone-500 flex items-center gap-1.5 pb-1 select-none border-b border-[#FAF8F5]">
                <MapPin className="w-4 h-4 text-[#10B981]" />
                <span>सामान कहाँ पहुँचाना है? | Address</span>
              </h4>

              <div className="space-y-3">
                
                {/* Full Name Input */}
                <div className="space-y-1">
                  <label className="text-[10px] font-black uppercase text-stone-500">पाने वाले का नाम | Receiver</label>
                  <div className="relative">
                    <User className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-stone-400" />
                    <input
                      type="text"
                      placeholder="पूरा नाम दर्ज करें (Receiver Name)"
                      value={fullName}
                      onChange={(e) => setFullName(e.target.value)}
                      className={`w-full pl-9 pr-3 py-2.5 text-xs bg-[#FAF8F5] border-2 ${
                        validationError && !fullName.trim() ? "border-red-400" : "border-[#E6E2D8]"
                      } rounded-xl focus:outline-none focus:border-[#10B981] font-bold`}
                      required
                    />
                  </div>
                </div>

                {/* Telephone Mobile number */}
                <div className="space-y-1">
                  <label className="text-[10px] font-black uppercase text-stone-500">अहम मोबाइल नंबर | Phone</label>
                  <div className="relative">
                    <Phone className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-stone-400" />
                    <input
                      type="tel"
                      placeholder="चालू 10-अंकों का नंबर (Mobile Number)"
                      value={phone}
                      onChange={(e) => setPhone(e.target.value)}
                      className={`w-full pl-9 pr-3 py-2.5 text-xs bg-[#FAF8F5] border-2 ${
                        validationError && !phone.trim() ? "border-red-400" : "border-[#E6E2D8]"
                      } rounded-xl focus:outline-none focus:border-[#10B981] font-bold`}
                      required
                    />
                  </div>
                </div>

                {/* Address Line (House, Street, Landmark) */}
                <div className="space-y-1">
                  <label className="text-[10px] font-black uppercase text-stone-500">गली, मकान नंबर और लैंडमार्क | Street, House</label>
                  <input
                    type="text"
                    placeholder="मकान नंबर, पास का मंदिर/दुकान या लैंडमार्क"
                    value={addressLine}
                    onChange={(e) => setAddressLine(e.target.value)}
                    className={`w-full px-3 py-2.5 text-xs bg-[#FAF8F5] border-2 ${
                      validationError && !addressLine.trim() ? "border-red-400" : "border-[#E6E2D8]"
                    } rounded-xl focus:outline-none focus:border-[#10B981] font-bold`}
                    required
                  />
                </div>

                {/* City, State, ZIP code block */}
                <div className="grid grid-cols-3 gap-2">
                  <div>
                    <label className="text-[9px] font-black uppercase text-stone-500">शहर | City</label>
                    <input
                      type="text"
                      placeholder="गाँव / शहर"
                      value={city}
                      onChange={(e) => setCity(e.target.value)}
                      className="w-full px-2.5 py-2.5 text-xs bg-[#FAF8F5] rounded-xl border-2 border-[#E6E2D8] focus:border-[#10B981] focus:outline-none font-bold"
                      required
                    />
                  </div>
                  <div>
                    <label className="text-[9px] font-black uppercase text-stone-500">राज्य | State</label>
                    <input
                      type="text"
                      placeholder="राज्य / State"
                      value={state}
                      onChange={(e) => setState(e.target.value)}
                      className="w-full px-2.5 py-2.5 text-xs bg-[#FAF8F5] rounded-xl border-2 border-[#E6E2D8] focus:border-[#10B981] focus:outline-none font-bold"
                      required
                    />
                  </div>
                  <div>
                    <label className="text-[9px] font-black uppercase text-stone-500">पिनकोड | Pin</label>
                    <input
                      type="text"
                      placeholder="Pincode"
                      value={zip}
                      onChange={(e) => setZip(e.target.value)}
                      className="w-full px-2.5 py-2.5 text-xs bg-[#FAF8F5] rounded-xl border-2 border-[#E6E2D8] focus:border-[#10B981] focus:outline-none font-bold"
                      required
                    />
                  </div>
                </div>

              </div>

              {validationError && (
                <p className="text-[11px] text-red-600 font-extrabold tracking-tight mt-1">{validationError}</p>
              )}

              {/* Grand Checkout Trigger Button */}
              <button
                type="submit"
                className="w-full mt-4 py-3.5 bg-[#10B981] hover:bg-[#079967] text-white font-black uppercase tracking-wider text-xs rounded-xl flex items-center justify-center space-x-1.5 transition-all shadow-sm border-b-4 border-emerald-800 btn-playful cursor-pointer"
              >
                <span>🛒 ऑर्डर पक्का करें | Place COD Order</span>
                <ArrowRight className="w-4 h-4" />
              </button>
            </form>
          )}

        </div>
      </div>

    </div>
  );
}
