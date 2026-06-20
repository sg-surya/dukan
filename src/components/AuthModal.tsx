import React, { useState } from 'react';
import { X, Mail, Lock, User, Eye, EyeOff, ShieldAlert, Sparkles, AlertCircle, PlayCircle, HelpCircle } from 'lucide-react';
import { UserRole } from '../types';

interface AuthModalProps {
  onClose: () => void;
  onLogin: (email: string, pass: string) => Promise<void>;
  onSignup: (email: string, pass: string, name: string, role: UserRole) => Promise<void>;
  onSimulateLogin?: (email: string, name: string, role: UserRole) => void;
}

export default function AuthModal({
  onClose,
  onLogin,
  onSignup,
  onSimulateLogin
}: AuthModalProps) {
  const [isRegister, setIsRegister] = useState(false);
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [fullName, setFullName] = useState('');
  const [role, setRole] = useState<UserRole>('customer');
  const [showPassword, setShowPassword] = useState(false);
  const [errorMsg, setErrorMsg] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [hasOperationNotAllowedError, setHasOperationNotAllowedError] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg('');
    setIsLoading(true);

    try {
      if (isRegister) {
        if (!fullName.trim()) throw new Error("Full name is required");
        await onSignup(email, password, fullName, role);
      } else {
        await onLogin(email, password);
      }
      onClose();
    } catch (e: any) {
      console.error(e);
      if (e.code === 'auth/operation-not-allowed' || e.message?.includes('operation-not-allowed')) {
        setHasOperationNotAllowedError(true);
        setErrorMsg("🔑 Firebase: Email/Password log-in is disabled in Firebase Console.");
      } else {
        setErrorMsg(e.message || "Authentication attempt failed. Check credentials.");
      }
    } finally {
      setIsLoading(false);
    }
  };

  const handleQuickLogin = async (roleType: 'customer' | 'seller' | 'admin') => {
    setErrorMsg('');
    setIsLoading(true);
    let quickEmail = '';
    let quickPass = 'password';
    let quickName = '';

    if (roleType === 'customer') {
      quickEmail = 'customer_amit@dukaanhub.com';
      quickName = 'Amit Patel (कस्टमर)';
    } else if (roleType === 'seller') {
      quickEmail = 'seller_priya@dukaanhub.com';
      quickName = 'Priya Sharma (दुकानदार)';
    } else {
      quickEmail = 'admin_raj@dukaanhub.com';
      quickName = 'Raj Admin (एडमिन)';
    }

    try {
      try {
        await onLogin(quickEmail, quickPass);
      } catch (authError: any) {
        if (authError.code === 'auth/operation-not-allowed' || authError.message?.includes('operation-not-allowed')) {
          // Operation not allowed - trigger simulation bypass instantly!
          if (onSimulateLogin) {
            onSimulateLogin(quickEmail, quickName, roleType);
            onClose();
            return;
          }
        }
        // Try signup fallback
        await onSignup(quickEmail, quickPass, quickName, roleType);
      }
      onClose();
    } catch (e: any) {
      if (e.code === 'auth/operation-not-allowed' || e.message?.includes('operation-not-allowed')) {
        if (onSimulateLogin) {
          onSimulateLogin(quickEmail, quickName, roleType);
          onClose();
          return;
        }
        setHasOperationNotAllowedError(true);
        setErrorMsg("🔑 Firebase: Email/Password log-in is disabled in Firebase Console.");
      } else {
        setErrorMsg(e.message || "Failed to establish quick user session.");
      }
    } finally {
      setIsLoading(false);
    }
  };

  const triggerSimulatedGuest = () => {
    if (onSimulateLogin) {
      const randomId = Math.random().toString(36).substring(2, 6);
      if (isRegister) {
        onSimulateLogin(
          email || 'guest_user@dukaanhub.com', 
          fullName || 'Guest User (मेहमान ग्राहक)', 
          role
        );
      } else {
        onSimulateLogin(
          'guest_buyer@dukaanhub.com', 
          'Guest Buyer (मेहमान ग्राहक)', 
          'customer'
        );
      }
      onClose();
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-stone-900/60 backdrop-blur-xs font-sans">
      <div className="bg-white rounded-[32px] max-w-md w-full border-4 border-[#FFAA00] p-6 sm:p-8 shadow-2xl relative overflow-hidden space-y-6">
        
        {/* Playful Yellow Header Accent Stripe */}
        <div className="absolute top-0 left-0 right-0 h-2 bg-gradient-to-r from-[#FFAA00] via-[#10B981] to-[#FFAA00]"></div>

        {/* Close Button */}
        <button
          onClick={onClose}
          className="absolute top-5 right-5 p-2 bg-[#FAF8F2] border border-[#EBE8E0] hover:bg-[#EBF5EE] hover:border-[#10B981] rounded-full text-[#7C786E] hover:text-[#10B981] transition-colors cursor-pointer"
        >
          <X className="w-4 h-4" />
        </button>

        {/* Header Title with Playful Descriptors */}
        <div className="text-center space-y-1">
          <div className="text-4xl">🌾</div>
          <h3 className="text-2xl font-serif text-[#123C24] font-bold leading-tight">
            {isRegister ? "नया खाता बनाएं | Register" : "स्वागत है! | User Login"}
          </h3>
          <p className="text-[11px] text-stone-500 font-medium">
            {isRegister 
              ? "ताज़ा अनाज और डेयरी सामान सीधा दुकानदार से ऑर्डर करने के लिए" 
              : "नीचे दिए बटनों से किसी भी रोल में तुरंत लॉगिन करें!"}
          </p>
        </div>

        {/* CRITICAL OPERATION-NOT-ALLOWED EXPLAINER INTERFACE */}
        {hasOperationNotAllowedError && (
          <div className="p-4 bg-amber-50 border-2 border-dashed border-amber-300 rounded-2xl space-y-3 animate-fade-in text-stone-700">
            <div className="flex gap-2 items-start text-amber-800 font-bold text-xs">
              <AlertCircle className="w-5 h-5 text-amber-600 shrink-0 mt-0.5" />
              <div>
                <p>🔑 ईमेल/पासवर्ड सेटिंग बंद है! (Action Required)</p>
                <p className="text-[10px] text-amber-700 font-normal mt-0.5">Firebase needs 'Email/Password' provider activated in your Console.</p>
              </div>
            </div>
            
            <div className="text-[11px] bg-white p-2.5 rounded-lg border border-amber-200 leading-relaxed font-mono space-y-1 text-stone-600">
              <p className="font-bold text-[#10B981]">🔧 कैसे चालू करें (How to enable):</p>
              <p>1. Open <a href="https://console.firebase.google.com/" target="_blank" rel="noopener noreferrer" className="text-[#10B981] underline">Firebase Console</a></p>
              <p>2. Select Auth ➔ Sign-in method</p>
              <p>3. Activate "Email/Password" and Save!</p>
            </div>

            <div className="space-y-1.5 pt-1">
              <p className="text-[11px] text-center font-bold text-[#123C24]">या फिर, बिना किसी झंझट 'Simulated Mode' चालू करें:</p>
              <button
                type="button"
                onClick={triggerSimulatedGuest}
                className="w-full py-2.5 bg-gradient-to-r from-[#FFAA00] to-amber-500 text-stone-900 font-bold uppercase tracking-wider text-[11px] rounded-xl flex items-center justify-center gap-1.5 shadow-sm hover:scale-103 transition-transform cursor-pointer"
              >
                <PlayCircle className="w-4 h-4" />
                <span>⚡ Simulated Guest Mode चलाएं (Bypass Auth)</span>
              </button>
            </div>
          </div>
        )}

        {errorMsg && !hasOperationNotAllowedError && (
          <div className="p-4 bg-red-50 border border-red-100 rounded-2xl flex gap-2.5 text-xs text-red-700 font-semibold leading-relaxed">
            <ShieldAlert className="w-4.5 h-4.5 shrink-0 mt-0.5" />
            <span>{errorMsg}</span>
          </div>
        )}

        {/* Core Auth Form */}
        <form onSubmit={handleSubmit} className="space-y-4">
          {isRegister && (
            <div className="space-y-1">
              <label className="text-[11px] font-bold uppercase tracking-wider text-[#7C786E]">आपका नाम | Your Name</label>
              <div className="relative">
                <User className="absolute left-4 top-1/2 -translate-y-1/2 w-4 h-4 text-stone-400" />
                <input
                  type="text"
                  value={fullName}
                  onChange={(e) => setFullName(e.target.value)}
                  placeholder="e.g. Sumit Kumar"
                  className="w-full pl-10 pr-4 py-2.5 text-xs bg-[#FAF8F2] border border-[#EBE8E0] rounded-xl focus:outline-none focus:ring-1 focus:ring-[#10B981]"
                  required
                />
              </div>
            </div>
          )}

          <div className="space-y-1">
            <label className="text-[11px] font-bold uppercase tracking-wider text-[#7C786E]">ईमेल एड्रेस | Email</label>
            <div className="relative">
              <Mail className="absolute left-4 top-1/2 -translate-y-1/2 w-4 h-4 text-stone-400" />
              <input
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="you@domain.com"
                className="w-full pl-10 pr-4 py-2.5 text-xs bg-[#FAF8F2] border border-[#EBE8E0] rounded-xl focus:outline-none focus:ring-1 focus:ring-[#10B981]"
                required
              />
            </div>
          </div>

          <div className="space-y-1">
            <label className="text-[11px] font-bold uppercase tracking-wider text-[#7C786E]">पासवर्ड | Password</label>
            <div className="relative">
              <Lock className="absolute left-4 top-1/2 -translate-y-1/2 w-4 h-4 text-stone-400" />
              <input
                type={showPassword ? "text" : "password"}
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="••••••••"
                className="w-full pl-10 pr-10 py-2.5 text-xs bg-[#FAF8F2] border border-[#EBE8E0] rounded-xl focus:outline-none focus:ring-1 focus:ring-[#10B981]"
                required
              />
              <button
                type="button"
                onClick={() => setShowPassword(!showPassword)}
                className="absolute right-3.5 top-1/2 -translate-y-1/2 text-stone-400 hover:text-[#10B981] cursor-pointer"
              >
                {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
              </button>
            </div>
          </div>

          {isRegister && (
            <div className="space-y-2">
              <label className="text-[11px] font-bold uppercase tracking-wider text-[#7C786E]">खाता का प्रकार | Account Type</label>
              <div className="grid grid-cols-2 gap-3">
                <button
                  type="button"
                  onClick={() => setRole('customer')}
                  className={`py-2.5 px-3 text-xs font-bold rounded-xl border flex flex-col items-center gap-1 cursor-pointer transition-all ${
                    role === 'customer' 
                      ? 'bg-[#10B981] border-[#10B981] text-white shadow-xs' 
                      : 'bg-white border-[#EBE8E0] text-[#7C786E] hover:bg-[#FAF8F2]'
                  }`}
                >
                  <span className="text-base">🛒 कस्टमर / Buyer</span>
                  <span className={`text-[9px] font-medium ${role === 'customer' ? 'text-emerald-100' : 'text-[#8E8A81]'}`}>सामान खरीदें</span>
                </button>

                <button
                  type="button"
                  onClick={() => setRole('seller')}
                  className={`py-2.5 px-3 text-xs font-bold rounded-xl border flex flex-col items-center gap-1 cursor-pointer transition-all ${
                    role === 'seller' 
                      ? 'bg-[#10B981] border-[#10B981] text-white shadow-xs' 
                      : 'bg-white border-[#EBE8E0] text-[#7C786E] hover:bg-[#FAF8F2]'
                  }`}
                >
                  <span className="text-base">🏪 दुकानदार / Seller</span>
                  <span className={`text-[9px] font-medium ${role === 'seller' ? 'text-emerald-100' : 'text-[#8E8A81]'}`}>सामान बेचें</span>
                </button>
              </div>
            </div>
          )}

          <div className="flex gap-2">
            <button
              type="submit"
              disabled={isLoading}
              className="flex-1 py-3 bg-[#10B981] hover:bg-[#079967] text-white font-bold uppercase tracking-wider text-xs rounded-2xl transition-all shadow-sm cursor-pointer btn-playful"
            >
              {isLoading ? "कृपया रुकें..." : isRegister ? "नया एकाउंट बनाएं" : "लॉगिन करें"}
            </button>
            
            <button
              type="button"
              onClick={triggerSimulatedGuest}
              className="px-4 py-3 bg-[#FAF8F2] hover:bg-[#EBF5EE] text-[#10B981] border border-[#CDE5D4] font-bold text-xs rounded-2xl transition-all cursor-pointer"
              title="Skip login with virtual session"
            >
              गेस्ट / Guest Mode
            </button>
          </div>
        </form>

        {/* Toggle Signup/Login links */}
        <p className="text-xs text-center text-stone-500">
          {isRegister ? "पहिले से ही खाता है?" : "खाता नहीं है?"}{" "}
          <button
            onClick={() => { setIsRegister(!isRegister); setErrorMsg(''); setHasOperationNotAllowedError(false); }}
            className="text-[#10B981] hover:text-[#079967] font-bold underline cursor-pointer"
          >
            {isRegister ? "यहाँ लॉगिन करें" : "नया खाता बनाएं"}
          </button>
        </p>

        {/* QUICK ACCESS ACCOUNTS */}
        <div className="pt-4 border-t border-[#FAF8F2] space-y-3 bg-[#FDFBF7] p-3 rounded-2xl border border-[#EBE8E0]">
          <div className="flex items-center justify-between text-[10px] font-bold text-stone-500 uppercase tracking-wider">
            <span className="flex items-center gap-1 text-[#10B981]">
              <Sparkles className="w-3.5 h-3.5 text-[#FFAA00]" />
              <span>⚡ झटपट लॉगिन / Quick Demo login</span>
            </span>
            <span className="text-stone-400">एक क्लिक में शुरू</span>
          </div>

          <div className="grid grid-cols-3 gap-2">
            <button
              onClick={() => handleQuickLogin('customer')}
              className="py-2.5 bg-white hover:bg-[#EBF5EE] hover:border-[#10B981] border border-[#EBE8E0] rounded-xl flex flex-col items-center gap-1 cursor-pointer transition-all shadow-3xs"
            >
              <span className="text-lg select-none">👨‍🌾</span>
              <span className="text-[11px] font-serif font-extrabold text-[#123C24] leading-none">अमित</span>
              <span className="text-[9px] font-medium text-stone-500">ग्राहक (Buyer)</span>
            </button>

            <button
              onClick={() => handleQuickLogin('seller')}
              className="py-2.5 bg-white hover:bg-[#EBF5EE] hover:border-[#10B981] border border-[#EBE8E0] rounded-xl flex flex-col items-center gap-1 cursor-pointer transition-all shadow-3xs"
            >
              <span className="text-lg select-none">👩‍🍳</span>
              <span className="text-[11px] font-serif font-extrabold text-[#123C24] leading-none">प्रिया</span>
              <span className="text-[9px] font-medium text-stone-500">सेलर (Seller)</span>
            </button>

            <button
              onClick={() => handleQuickLogin('admin')}
              className="py-2.5 bg-white hover:bg-[#EBF5EE] hover:border-[#10B981] border border-[#EBE8E0] rounded-xl flex flex-col items-center gap-1 cursor-pointer transition-all shadow-3xs"
            >
              <span className="text-lg select-none">👑</span>
              <span className="text-[11px] font-serif font-extrabold text-[#123C24] leading-none">राज</span>
              <span className="text-[9px] font-medium text-stone-500">एडमिन Admin</span>
            </button>
          </div>
        </div>

      </div>
    </div>
  );
}
