import React, { useState } from 'react';
import { ClipboardList, Clock, Truck, CheckCircle2, AlertCircle, Phone, MapPin } from 'lucide-react';
import { Order } from '../types';
import { formatINR } from '../utils';

interface CustomerOrdersViewProps {
  orders: Order[];
}

export default function CustomerOrdersView({ orders }: CustomerOrdersViewProps) {
  const [selectedOrderId, setSelectedOrderId] = useState<string | null>(orders[0]?.id || null);

  const selectedOrder = orders.find(o => o.id === selectedOrderId);

  function getStatusLabel(status: Order['status']) {
    switch (status) {
      case 'pending': return { text: 'जांच जारी है | Pending Checking', color: 'text-amber-800 bg-amber-50 border-amber-200' };
      case 'accepted': return { text: 'दुकानदार ने माना | Order Accepted', color: 'text-emerald-800 bg-emerald-50 border-emerald-200' };
      case 'shipped': return { text: 'रास्ते में है | Out for Delivery', color: 'text-blue-800 bg-blue-50 border-blue-200 animate-pulse' };
      case 'completed': return { text: 'सफलतापूर्वक मिल गया | Delivered!', color: 'text-white bg-[#10B981] border-[#10B981]' };
      case 'cancelled': return { text: 'रद्द हुआ | Cancelled', color: 'text-stone-700 bg-stone-100 border-stone-200' };
    }
  }

  function getStatusIcon(status: Order['status']) {
    switch (status) {
      case 'pending': return <Clock className="w-5 h-5 text-amber-500 animate-pulse" />;
      case 'accepted': return <ClipboardList className="w-5 h-5 text-[#10B981]" />;
      case 'shipped': return <Truck className="w-5 h-5 text-[#10B981]" />;
      case 'completed': return <CheckCircle2 className="w-5 h-5 text-white bg-[#10B981] rounded-full" />;
      case 'cancelled': return <AlertCircle className="w-5 h-5 text-stone-500" />;
    }
  }

  // Format date helper
  const formatDate = (timestamp: any) => {
    if (!timestamp) return 'अभी-अभी | Just now';
    if (timestamp.seconds) {
      return new Date(timestamp.seconds * 1000).toLocaleDateString('en-IN', {
        year: 'numeric',
        month: 'short',
        day: 'numeric',
        hour: '2-digit',
        minute: '2-digit'
      });
    }
    return new Date(timestamp).toLocaleDateString();
  };

  // Render empty orders panel
  if (orders.length === 0) {
    return (
      <div className="flex flex-col items-center justify-center py-20 text-center space-y-4 bg-white rounded-[32px] border-4 border-dashed border-[#E6E2D8] max-w-2xl mx-auto p-6 font-sans">
        <div className="h-20 w-20 rounded-full bg-[#FFFCEE] border-3 border-[#FFAA00] flex items-center justify-center text-[#FFAA00] shadow-xs">
          <ClipboardList className="w-10 h-10" />
        </div>
        <div>
          <h2 className="text-2xl font-serif font-black text-[#123C24]">कोई ऑर्डर नहीं मिला! | No Orders Placed</h2>
          <p className="text-sm text-stone-500 mt-2 max-w-sm mx-auto leading-relaxed font-medium">
            एक बार जब आप अपना किराना ऑर्डर बुक करेंगे, तो उसकी लाइव ट्रैकिंग (सामान कब पहुँचेगा) यहाँ दिखेगी!
          </p>
        </div>
      </div>
    );
  }

  return (
    <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 pb-16 font-sans">
      
      {/* Order Entry Sidebar List (5 columns) */}
      <div className="lg:col-span-5 space-y-5">
        <h2 className="text-2xl font-serif text-[#123C24] flex items-center gap-2 font-black">
          <ClipboardList className="w-6.5 h-6.5 text-[#10B981]" />
          <span>मेरे आर्डर्स | My Deliveries</span>
        </h2>

        <div className="space-y-4 max-h-[70vh] overflow-y-auto pr-1">
          {orders.map((order) => {
            const statusConfig = getStatusLabel(order.status);
            const isSelected = order.id === selectedOrderId;
            return (
              <div
                key={order.id}
                onClick={() => setSelectedOrderId(order.id)}
                className={`p-5 rounded-[24px] border-3 transition-all cursor-pointer btn-playful ${
                  isSelected 
                    ? 'bg-[#FFFDF3] border-[#FFAA00] shadow-sm'
                    : 'bg-white border-[#E6E2D8] hover:border-[#10B981]'
                }`}
              >
                <div className="flex justify-between items-start mb-3">
                  <div>
                    <p className="text-[10px] font-bold tracking-wider text-stone-400">आर्डर नंबर: #{order.id.slice(-6)}</p>
                    <h4 className="text-base font-serif text-[#123C24] font-black mt-1">{order.shopName}</h4>
                  </div>
                  <span className={`text-[9px] font-black uppercase tracking-wider px-2.5 py-1 rounded-xl border-2 ${statusConfig?.color}`}>
                    {statusConfig?.text}
                  </span>
                </div>

                <div className="flex justify-between items-end pt-2 border-t border-[#FAF8F5]">
                  <p className="text-stone-500 text-[11px] font-black">{formatDate(order.createdAt)}</p>
                  <p className="text-base font-black text-[#10B981]">{formatINR(order.total)}</p>
                </div>
              </div>
            );
          })}
        </div>
      </div>

      {/* Details Tracking Panel (7 columns) */}
      <div className="lg:col-span-7">
        {selectedOrder ? (
          <div className="bg-white border-2 border-[#E6E2D8] rounded-[32px] p-6 sm:p-8 shadow-xs space-y-6">
            
            {/* Header detail */}
            <div className="flex justify-between items-start pb-5 border-b-2 border-[#FAF8F5]">
              <div>
                <p className="text-[10px] font-bold text-stone-400">ऑर्डर आईडी reference: {selectedOrder.id}</p>
                <h3 className="text-xl font-serif text-[#123C24] font-black mt-1">दुकान: {selectedOrder.shopName}</h3>
                <p className="text-stone-500 font-bold text-xs mt-1">ऑर्डर का समय: {formatDate(selectedOrder.createdAt)}</p>
              </div>
              <div className="flex flex-col items-end shrink-0 select-none">
                <div className="flex items-center space-x-1 border-2 bg-[#FAF8F5] border-[#EBEBE0] px-3.5 py-1 rounded-xl">
                  {getStatusIcon(selectedOrder.status)}
                  <span className="text-[10px] font-black text-[#123C24] uppercase tracking-wider pl-1">
                    {selectedOrder.status === 'pending' ? 'CONFIRMATION' : selectedOrder.status}
                  </span>
                </div>
                <p className="text-[9px] text-[#079967] font-black uppercase tracking-widest bg-[#EBF5EE] border border-emerald-200 px-3 py-1 rounded-xl mt-1.5">
                  💵 कैश ऑन डिलीवरी
                </p>
              </div>
            </div>

            {/* Visual Progress Steps Map */}
            <div className="grid grid-cols-4 gap-2 relative text-center pt-2 select-none">
              {['pending', 'accepted', 'shipped', 'completed'].map((stage, i) => {
                const stages = ['pending', 'accepted', 'shipped', 'completed'];
                const currentIndex = stages.indexOf(selectedOrder.status);
                const isPastOrCurrent = currentIndex >= i && selectedOrder.status !== 'cancelled';
                const labels = ['भेजा गया | Ordered', 'मंजूर हुआ | Ready', 'रास्ते में | Shipped', 'मिल गया | Delivered'];
                return (
                  <div key={stage} className="space-y-2.5 relative">
                    <div className="flex items-center justify-center">
                      <div className={`h-10 w-10 rounded-full border-3 flex items-center justify-center font-bold text-xs relative z-10 transition-colors ${
                        isPastOrCurrent 
                          ? 'bg-[#10B981] border-[#079967] text-white shadow-xs' 
                          : 'bg-white border-[#E6E2D8] text-stone-400'
                      }`}>
                        {i + 1}
                      </div>
                    </div>
                    <p className={`text-[10px] font-black uppercase tracking-tight ${isPastOrCurrent ? 'text-[#123C24]' : 'text-stone-400'}`}>
                      {labels[i]}
                    </p>
                  </div>
                );
              })}
            </div>

            {/* Items List of the Order */}
            <div className="space-y-3.5 pt-4 border-t-2 border-[#FAF8F5]">
              <h4 className="text-xs font-black uppercase tracking-wider text-stone-500">खरीदा गया राशन का सामान | Itemized List</h4>
              <div className="divide-y-2 divide-[#FAF8F5] border-2 border-[#E6E2D8] rounded-2xl p-4 bg-[#FAF8F5]/30">
                {selectedOrder.items.map((item, idx) => (
                  <div key={idx} className="flex justify-between items-center py-3 first:pt-0 last:pb-0">
                    <div className="flex items-center space-x-3">
                      <div className="h-10 w-10 rounded-xl bg-white border border-[#E6E2D8] flex items-center justify-center text-xl shrink-0 select-none">
                        {item.image || "📦"}
                      </div>
                      <div>
                        <p className="text-sm font-serif text-[#123C24] font-black">{item.name}</p>
                        <p className="text-[10px] text-stone-500 font-bold">{formatINR(item.price)} प्रति पीस</p>
                      </div>
                    </div>
                    <p className="text-xs font-black text-[#10B981]">
                      {item.quantity} पीस = <span className="text-[#123C24]">{formatINR(item.price * item.quantity)}</span>
                    </p>
                  </div>
                ))}
              </div>
            </div>

            {/* Total summary board */}
            <div className="flex justify-between items-center bg-[#FFFCEE] border-2 border-[#FFAA00] rounded-2xl p-4 font-black text-stone-700 text-xs">
              <span className="flex items-center gap-1.5 uppercase tracking-wider font-extrabold text-[#123C24]">
                <Truck className="w-5 h-5 text-[#10B981]" />
                <span>कुल भुगतान जो घर आने पर देना है (COD)</span>
              </span>
              <span className="text-xl font-serif text-[#123C24] font-extrabold">{formatINR(selectedOrder.total)}</span>
            </div>

            {/* Shipping Address Location details */}
            <div className="space-y-3.5 pt-3">
              <h4 className="text-xs font-black uppercase tracking-wider text-stone-500">सामान पहुँचाने का पता | Delivery Location Details</h4>
              <div className="border-2 border-[#E6E2D8] rounded-2xl p-4.5 space-y-3 text-xs bg-[#FAF8F5]/20">
                <div className="flex items-center space-x-2">
                  <span className="font-extrabold text-stone-600 w-24 uppercase text-[10px]">पाने वाला | Name:</span>
                  <span className="text-[#123C24] font-black">{selectedOrder.deliveryAddress.fullName}</span>
                </div>
                
                <div className="flex items-center space-x-2">
                  <span className="font-extrabold text-stone-600 w-24 uppercase text-[10px] flex items-center gap-1">
                    <Phone className="w-3.5 h-3.5 text-stone-500" />
                    <span>फ़ोन | Mobile:</span>
                  </span>
                  <span className="text-[#123C24] font-bold">{selectedOrder.deliveryAddress.phone}</span>
                </div>

                <div className="flex items-start space-x-2">
                  <span className="font-extrabold text-[#123C24] w-24 uppercase text-[10px] flex items-center gap-1 shrink-0">
                    <MapPin className="w-3.5 h-3.5 text-stone-500" />
                    <span>पूरा पता | Address:</span>
                  </span>
                  <p className="leading-relaxed text-stone-700 font-bold">
                    {selectedOrder.deliveryAddress.addressLine}, {selectedOrder.deliveryAddress.city}, {selectedOrder.deliveryAddress.state} - <span className="font-mono font-black">{selectedOrder.deliveryAddress.zip}</span>
                  </p>
                </div>
              </div>
            </div>

          </div>
        ) : (
          <div className="min-h-[350px] border-4 border-dashed border-[#EBE8E0] rounded-[32px] flex flex-col items-center justify-center text-center p-8 text-stone-400 bg-white space-y-4">
            <ClipboardList className="w-12 h-12 text-[#FFAA00] stroke-1" />
            <p className="font-serif text-lg text-[#123C24] font-extrabold">कोई डिलीवरी नहीं चुनी गई!</p>
            <p className="text-xs max-w-xs leading-relaxed font-semibold">सामान की लाइव डिलीवरी और आर्डर स्टेटस देखने के लिए कृपया बाएं तरफ़ की सूची से कोई भी आर्डर चुनें।</p>
          </div>
        )}
      </div>

    </div>
  );
}
