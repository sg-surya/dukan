import React from 'react';
import { ShoppingCart, Store, User, LogOut, LayoutDashboard, Shield, ListOrdered, Sparkles } from 'lucide-react';
import { UserProfile } from '../types';

interface HeaderProps {
  currentProfile: UserProfile | null;
  activeView: string;
  onNavigate: (view: string) => void;
  cartCount: number;
  onLogout: () => void;
  onOpenAuth: () => void;
}

export default function Header({
  currentProfile,
  activeView,
  onNavigate,
  cartCount,
  onLogout,
  onOpenAuth
}: HeaderProps) {
  return (
    <header id="app-header" className="sticky top-0 z-50 bg-[#FDFBF7]/95 backdrop-blur-md border-b-4 border-[#FFAA00] shadow-sm font-sans">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex justify-between items-center h-22">
          
          {/* Logo - Natural Warm Playful Tones */}
          <div className="flex items-center space-x-3 cursor-pointer select-none group" onClick={() => onNavigate('marketplace')}>
            <div className="h-12 w-12 rounded-2xl bg-[#10B981] flex items-center justify-center text-white shadow-md group-hover:scale-105 transition-all duration-200">
              <span className="text-2xl font-serif font-bold">🌾</span>
            </div>
            <div>
              <h1 className="text-2xl font-serif font-extrabold text-[#123C24] tracking-tight flex items-baseline">
                DukaanHub
                <span className="text-[#10B981] text-xs font-bold font-sans ml-1 bg-emerald-50 px-2 py-0.5 rounded-md border border-emerald-100 hidden sm:inline-block">दुकानहब</span>
              </h1>
              <span className="text-[10px] text-amber-600 font-extrabold tracking-wide block">किराना और डेयरी | Village Kirana Market</span>
            </div>
          </div>

          {/* Navigation Items (Bilingual Header Buttons) */}
          <nav className="hidden md:flex items-center space-x-3">
            <button
              onClick={() => onNavigate('marketplace')}
              className={`px-4 py-2.5 rounded-2xl text-[11px] font-bold tracking-wider uppercase transition-all duration-200 flex items-center space-x-2 btn-playful cursor-pointer border ${
                activeView === 'marketplace' || activeView.startsWith('shop-')
                  ? 'bg-[#10B981] text-white border-[#10B981] shadow-sm'
                  : 'text-[#5C6E5E] border-transparent hover:border-[#10B981] hover:bg-[#EBF5EE]'
              }`}
            >
              <Store className="w-4 h-4" />
              <span>🛍️ बाज़ार | Market Bazaar</span>
            </button>

            {currentProfile && (
              <>
                {currentProfile.role === 'customer' && (
                  <button
                    onClick={() => onNavigate('my-orders')}
                    className={`px-4 py-2.5 rounded-2xl text-[11px] font-bold tracking-wider uppercase transition-all duration-200 flex items-center space-x-2 btn-playful cursor-pointer border ${
                      activeView === 'my-orders'
                        ? 'bg-[#10B981] text-white border-[#10B981] shadow-sm'
                        : 'text-[#5C6E5E] border-transparent hover:border-[#10B981] hover:bg-[#EBF5EE]'
                    }`}
                  >
                    <ListOrdered className="w-4 h-4" />
                    <span>📦 मेरे ऑर्डर | Deliveries</span>
                  </button>
                )}

                {currentProfile.role === 'seller' && (
                  <button
                    onClick={() => onNavigate('seller-dashboard')}
                    className={`px-4 py-2.5 rounded-2xl text-[11px] font-bold tracking-wider uppercase transition-all duration-200 flex items-center space-x-2 btn-playful cursor-pointer border ${
                      activeView === 'seller-dashboard'
                        ? 'bg-[#10B981] text-white border-[#10B981] shadow-sm'
                        : 'text-[#5C6E5E] border-transparent hover:border-[#10B981] hover:bg-[#EBF5EE]'
                    }`}
                  >
                    <LayoutDashboard className="w-4 h-4" />
                    <span>🏪 मेरी दुकान | My Dukaan</span>
                  </button>
                )}

                {currentProfile.role === 'admin' && (
                  <button
                    onClick={() => onNavigate('admin-dashboard')}
                    className={`px-4 py-2.5 rounded-2xl text-[11px] font-bold tracking-wider uppercase transition-all duration-200 flex items-center space-x-2 btn-playful cursor-pointer border ${
                      activeView === 'admin-dashboard'
                        ? 'bg-[#123C24] text-white border-[#123C24] shadow-sm'
                        : 'text-[#5C6E5E] border-transparent hover:border-[#123C24] hover:bg-amber-50'
                    }`}
                  >
                    <Shield className="w-4 h-4" />
                    <span>👑 एडमिन पैनल | Admin</span>
                  </button>
                )}
              </>
            )}
          </nav>

          {/* Right Action Controls */}
          <div className="flex items-center space-x-3.5">
            
            {/* Cart/Thaili Button */}
            <button
              onClick={() => onNavigate('cart')}
              className={`relative btn-playful p-3 rounded-2xl border-2 transition-all duration-200 cursor-pointer ${
                activeView === 'cart'
                  ? 'bg-[#FFAA00] text-stone-900 border-[#FFAA00] shadow-md'
                  : 'bg-white text-[#10B981] border-[#E6E2D8] hover:border-[#10B981] hover:bg-[#EBF5EE] shadow-3xs'
              }`}
              title="Shopping list"
            >
              <ShoppingCart className="w-5 h-5" />
              {cartCount > 0 ? (
                <span className="absolute -top-1.5 -right-1.5 bg-[#FF3344] text-white text-[10px] font-extrabold h-5 w-5 rounded-full flex items-center justify-center border-2 border-white shadow-xs">
                  {cartCount}
                </span>
              ) : null}
            </button>

            {/* Auth Block */}
            {currentProfile ? (
              <div className="flex items-center space-x-2.5 pl-3 border-l border-[#E6E2D8]">
                <div className="text-right hidden sm:block">
                  <p className="text-xs font-black text-[#123C24] flex items-center gap-1 justify-end">
                    <span>{currentProfile.fullName}</span>
                    {currentProfile.isSimulated && (
                      <span className="h-2 w-2 rounded-full bg-amber-400 animate-ping" title="Offline simulated profile"></span>
                    )}
                  </p>
                  
                  {/* Badge showing Simulated vs Real account */}
                  <div className="flex justify-end mt-0.5">
                    {currentProfile.isSimulated ? (
                      <span className="text-[8px] bg-amber-100 text-amber-800 font-extrabold px-1.5 py-0.5 rounded-md uppercase tracking-wider border border-amber-200">
                        ⚡ Simulated Guest
                      </span>
                    ) : (
                      <span className="text-[8px] bg-emerald-100 text-[#079967] font-extrabold px-1.5 py-0.5 rounded-md uppercase tracking-wider border border-emerald-200">
                        ✔️ Auth Profile
                      </span>
                    )}
                  </div>
                </div>

                {/* Circular Profile Avatar */}
                <div className="h-10 w-10 rounded-2xl bg-gradient-to-br from-[#10B981] to-teal-600 text-white font-extrabold flex items-center justify-center shadow-sm select-none border-2 border-white uppercase text-sm">
                  {currentProfile.fullName.charAt(0)}
                </div>

                {/* Logout Trigger */}
                <button
                  onClick={onLogout}
                  title="लॉगआउट | exit"
                  className="p-2 text-stone-400 hover:text-[#FF3344] hover:bg-[#FFF5F5] rounded-xl transition-colors cursor-pointer"
                >
                  <LogOut className="w-4.5 h-4.5" />
                </button>
              </div>
            ) : (
              <button
                onClick={onOpenAuth}
                className="px-5 py-2.5 bg-[#10B981] hover:bg-[#079967] text-white border-b-4 border-emerald-800 rounded-2xl text-xs font-black tracking-wider uppercase transition-all duration-200 flex items-center space-x-1.5 cursor-pointer btn-playful shadow-xs"
              >
                <User className="w-4 h-4" />
                <span>लॉगिन | Log In</span>
              </button>
            )}
          </div>
        </div>

        {/* Mobile Navigation Row - Sticky Bottom or just below header */}
        <div className="md:hidden flex items-center justify-around py-3.5 border-t border-[#F0EEE9] select-none">
          <button
            onClick={() => onNavigate('marketplace')}
            className={`flex flex-col items-center space-y-1 text-[10px] font-black uppercase tracking-wider ${
              activeView === 'marketplace' || activeView.startsWith('shop-') ? 'text-[#10B981]' : 'text-stone-400'
            }`}
          >
            <Store className="w-5 h-5" />
            <span>बाज़ार | Bazaar</span>
          </button>

          {currentProfile?.role === 'customer' && (
            <button
              onClick={() => onNavigate('my-orders')}
              className={`flex flex-col items-center space-y-1 text-[10px] font-black uppercase tracking-wider ${
                activeView === 'my-orders' ? 'text-[#10B981]' : 'text-stone-400'
              }`}
            >
              <ListOrdered className="w-5 h-5" />
              <span>ऑर्डर | Deliveries</span>
            </button>
          )}

          {currentProfile?.role === 'seller' && (
            <button
              onClick={() => onNavigate('seller-dashboard')}
              className={`flex flex-col items-center space-y-1 text-[10px] font-black uppercase tracking-wider ${
                activeView === 'seller-dashboard' ? 'text-[#10B981]' : 'text-stone-400'
              }`}
            >
              <LayoutDashboard className="w-5 h-5" />
              <span>मेरी दुकान | Dukaan</span>
            </button>
          )}

          {currentProfile?.role === 'admin' && (
            <button
              onClick={() => onNavigate('admin-dashboard')}
              className={`flex flex-col items-center space-y-1 text-[10px] font-black uppercase tracking-wider ${
                activeView === 'admin-dashboard' ? 'text-purple-600 font-extrabold' : 'text-stone-400'
              }`}
            >
              <Shield className="w-5 h-5" />
              <span>एडमिन | Admin</span>
            </button>
          )}
        </div>
      </div>
    </header>
  );
}
