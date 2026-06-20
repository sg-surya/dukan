import React, { useState, useEffect, useMemo } from 'react';
import { 
  collection, 
  onSnapshot, 
  doc, 
  setDoc, 
  getDoc, 
  addDoc,
  updateDoc, 
  deleteDoc, 
  query, 
  where,
  Timestamp,
  serverTimestamp
} from 'firebase/firestore';
import { 
  onAuthStateChanged, 
  signInWithEmailAndPassword, 
  createUserWithEmailAndPassword, 
  signOut 
} from 'firebase/auth';

import { db, auth, seedInitialDataIfEmpty, handleFirestoreError, OperationType } from './firebase';
import { UserProfile, Shop, Product, Order, CartItem, DeliveryAddress, UserRole } from './types';

// Importing Custom Views
import Header from './components/Header';
import HomeView from './components/HomeView';
import ShopDetailView from './components/ShopDetailView';
import CartView from './components/CartView';
import CustomerOrdersView from './components/CustomerOrdersView';
import SellerDashboard from './components/SellerDashboard';
import AdminDashboard from './components/AdminDashboard';
import AuthModal from './components/AuthModal';

import { Sparkles, ShoppingBag, Store, Shield } from 'lucide-react';
import { formatINR } from './utils';

export default function App() {
  // Navigation & Cart States
  const [activeView, setActiveView] = useState<string>('marketplace');
  const [cart, setCart] = useState<CartItem[]>([]);
  const [isAuthModalOpen, setIsAuthModalOpen] = useState(false);

  // Firestore Real-time Synchronized States
  const [currentUser, setCurrentUser] = useState<any>(null);
  const [currentProfile, setCurrentProfile] = useState<UserProfile | null>(null);
  const [shops, setShops] = useState<Shop[]>([]);
  const [products, setProducts] = useState<Product[]>([]);
  const [orders, setOrders] = useState<Order[]>([]);
  const [users, setUsers] = useState<UserProfile[]>([]);

  // 1. Setup Firebase Auth & Auto-Seeding on Mount
  useEffect(() => {
    // Run initial catalog auto-seed once on boot if empty
    seedInitialDataIfEmpty();

    const unsubscribeAuth = onAuthStateChanged(auth, async (user) => {
      if (user) {
        setCurrentUser(user);
        try {
          // Fetch matching profile doc in users collection
          const profileRef = doc(db, 'users', user.uid);
          const profileSnap = await getDoc(profileRef);
          
          if (profileSnap.exists()) {
            setCurrentProfile({ uid: user.uid, ...profileSnap.data() } as UserProfile);
          } else {
            // If google workspace or custom registers bypass, seed a customer role profiling doc
            const newProfile: Omit<UserProfile, 'uid'> = {
              email: user.email || '',
              role: 'customer',
              fullName: user.displayName || user.email?.split('@')[0] || 'User',
              createdAt: serverTimestamp()
            };
            await setDoc(profileRef, newProfile);
            setCurrentProfile({ uid: user.uid, ...newProfile } as UserProfile);
          }
        } catch (e) {
          handleFirestoreError(e, OperationType.WRITE, `users/${user.uid}`);
        }
      } else {
        setCurrentUser(null);
        setCurrentProfile((prev) => {
          if (prev?.isSimulated) return prev;
          return null;
        });
      }
    });

    return () => unsubscribeAuth();
  }, []);

  // 2. Real-time synchronizers listening to Cloud Firestore database collections
  useEffect(() => {
    // Listen to Shops
    const unsubscribeShops = onSnapshot(collection(db, 'shops'), (snapshot) => {
      const shopsList: Shop[] = [];
      snapshot.forEach(doc => {
        shopsList.push({ id: doc.id, ...doc.data() } as Shop);
      });
      setShops(shopsList);
    }, (error) => {
      handleFirestoreError(error, OperationType.GET, 'shops');
    });

    // Listen to Products
    const unsubscribeProducts = onSnapshot(collection(db, 'products'), (snapshot) => {
      const productsList: Product[] = [];
      snapshot.forEach(doc => {
        productsList.push({ id: doc.id, ...doc.data() } as Product);
      });
      setProducts(productsList);
    }, (error) => {
      handleFirestoreError(error, OperationType.GET, 'products');
    });

    // Listen to Orders
    const unsubscribeOrders = onSnapshot(collection(db, 'orders'), (snapshot) => {
      const ordersList: Order[] = [];
      snapshot.forEach(doc => {
        ordersList.push({ id: doc.id, ...doc.data() } as Order);
      });
      // Sort orders descending
      ordersList.sort((a, b) => b.createdAt?.seconds - a.createdAt?.seconds);
      setOrders(ordersList);
    }, (error) => {
      handleFirestoreError(error, OperationType.GET, 'orders');
    });

    // Listen to User Profile directories (for Admin overview list)
    const unsubscribeUsers = onSnapshot(collection(db, 'users'), (snapshot) => {
      const usersList: UserProfile[] = [];
      snapshot.forEach(doc => {
        usersList.push({ uid: doc.id, ...doc.data() } as UserProfile);
      });
      setUsers(usersList);
    }, (error) => {
      handleFirestoreError(error, OperationType.GET, 'users');
    });

    return () => {
      unsubscribeShops();
      unsubscribeProducts();
      unsubscribeOrders();
      unsubscribeUsers();
    };
  }, []);

  // Compute customer specific orders (if authenticated)
  const customerOrdersList = useMemo(() => {
    if (!currentProfile || currentProfile.role !== 'customer') return [];
    return orders.filter(o => o.customerId === currentProfile.uid);
  }, [orders, currentProfile]);

  // Compute seller shop (if seller authenticated)
  const sellerShop = useMemo(() => {
    if (!currentProfile || currentProfile.role !== 'seller') return null;
    return shops.find(s => s.ownerId === currentProfile.uid) || null;
  }, [shops, currentProfile]);

  // 3. User Authentication actions
  const handleLogin = async (email: string, pass: string) => {
    await signInWithEmailAndPassword(auth, email, pass);
  };

  const handleSimulateLogin = (email: string, name: string, role: UserRole) => {
    const mockUid = `sim_u_${role}_${Math.random().toString(36).substring(2, 7)}`;
    const mockProfile: UserProfile = {
      uid: mockUid,
      email,
      role,
      fullName: name,
      createdAt: Timestamp.now(),
      isSimulated: true
    };
    setCurrentProfile(mockProfile);
  };

  const handleSignup = async (email: string, pass: string, name: string, role: UserRole) => {
    const cred = await createUserWithEmailAndPassword(auth, email, pass);
    const profileRef = doc(db, 'users', cred.user.uid);
    const newProfile: Omit<UserProfile, 'uid'> = {
      email,
      role,
      fullName: name,
      createdAt: Timestamp.now()
    };
    try {
      await setDoc(profileRef, newProfile);
      setCurrentProfile({ uid: cred.user.uid, ...newProfile } as UserProfile);
    } catch (e) {
      handleFirestoreError(e, OperationType.WRITE, `users/${cred.user.uid}`);
    }
  };

  const handleLogout = async () => {
    if (currentProfile?.isSimulated) {
      setCurrentProfile(null);
    } else {
      await signOut(auth);
    }
    setCart([]);
    setActiveView('marketplace');
  };

  // 4. Products & Cart events
  const handleAddToCart = (product: Product) => {
    setCart((prev) => {
      const existing = prev.find((item) => item.product.id === product.id);
      if (existing) {
        if (existing.quantity >= product.stock) {
          alert(`Cannot choose more units. Only ${product.stock} items remaining in vendor stock.`);
          return prev;
        }
        return prev.map((item) =>
          item.product.id === product.id
            ? { ...item, quantity: item.quantity + 1 }
            : item
        );
      }
      return [...prev, { product, quantity: 1 }];
    });
  };

  const handleUpdateCartQty = (productId: string, quantity: number) => {
    if (quantity <= 0) {
      handleRemoveCartItem(productId);
      return;
    }
    setCart((prev) =>
      prev.map((item) =>
        item.product.id === productId ? { ...item, quantity } : item
      )
    );
  };

  const handleRemoveCartItem = (productId: string) => {
    setCart((prev) => prev.filter((item) => item.product.id !== productId));
  };

  // Split and place orders by Kirana Store
  const handleCheckout = async (address: DeliveryAddress) => {
    if (!currentProfile) return;

    // Group items by shopId
    const groupedItems: Record<string, { shopName: string; items: CartItem[] }> = {};
    cart.forEach(item => {
      const shopId = item.product.shopId;
      if (!groupedItems[shopId]) {
        groupedItems[shopId] = {
          shopName: item.product.shopName,
          items: []
        };
      }
      groupedItems[shopId].items.push(item);
    });

    try {
      // Loop through each shop and create a separate order
      for (const [shopId, group] of Object.entries(groupedItems)) {
        const docId = `order_${Math.random().toString(36).substring(2, 9)}`;
        const orderTotal = group.items.reduce((sum, item) => sum + (item.product.price * item.quantity), 0);

        const orderData: Order = {
          id: docId,
          customerId: currentProfile.uid,
          customerName: address.fullName || currentProfile.fullName,
          customerEmail: currentProfile.email,
          shopId,
          shopName: group.shopName,
          items: group.items.map(item => ({
            productId: item.product.id,
            name: item.product.name,
            price: item.product.price,
            quantity: item.quantity,
            image: item.product.image
          })),
          total: orderTotal,
          status: 'pending',
          deliveryAddress: address,
          paymentMethod: 'COD',
          paymentStatus: 'pending',
          createdAt: Timestamp.now()
        };

        // Complete order write in firestore
        await setDoc(doc(db, 'orders', docId), orderData);

        // Deduct inventory quantities concurrently
        for (const item of group.items) {
          const productRef = doc(db, 'products', item.product.id);
          const currentStock = products.find(p => p.id === item.product.id)?.stock || 10;
          await updateDoc(productRef, {
            stock: Math.max(0, currentStock - item.quantity)
          });
        }
      }

      setCart([]);
      alert("Order Successful! Placed cash on delivery requests with local Kirana stores.");
      setActiveView('my-orders');
    } catch (e) {
      console.error("Order processing error: ", e);
      handleFirestoreError(e, OperationType.WRITE, 'orders');
    }
  };

  // 5. Seller shop actions
  const handleCreateShop = async (name: string, description: string, logo: string, category: string) => {
    if (!currentProfile) return;
    const shopId = `shop_${currentProfile.uid}`;
    const newShop: Shop = {
      id: shopId,
      ownerId: currentProfile.uid,
      ownerName: currentProfile.fullName,
      name,
      description,
      logo,
      category,
      status: 'pending', // Requires admin endorsement
      createdAt: Timestamp.now()
    };
    try {
      await setDoc(doc(db, 'shops', shopId), newShop);
      alert("Dukaan listing sent for approval! Use admin switcher to approve.");
    } catch (e) {
      handleFirestoreError(e, OperationType.WRITE, `shops/${shopId}`);
    }
  };

  const handleAddProduct = async (
    name: string, 
    description: string, 
    price: number, 
    stock: number, 
    category: string, 
    image: string
  ) => {
    if (!currentProfile || !sellerShop) return;
    const id = `prod_${Math.random().toString(36).substring(2, 9)}`;
    const newProduct: Product = {
      id,
      shopId: sellerShop.id,
      shopName: sellerShop.name,
      name,
      description,
      price,
      stock,
      category,
      image,
      createdAt: Timestamp.now()
    };
    try {
      await setDoc(doc(db, 'products', id), newProduct);
      alert("Inventory item published live!");
    } catch (e) {
      handleFirestoreError(e, OperationType.WRITE, `products/${id}`);
    }
  };

  const handleDeleteProduct = async (productId: string) => {
    if (confirm("Are you sure you want to remove this product from your inventory?")) {
      try {
        await deleteDoc(doc(db, 'products', productId));
      } catch (e) {
        handleFirestoreError(e, OperationType.DELETE, `products/${productId}`);
      }
    }
  };

  const handleUpdateOrderStatus = async (orderId: string, status: Order['status']) => {
    try {
      await updateDoc(doc(db, 'orders', orderId), { status });
    } catch (e) {
      handleFirestoreError(e, OperationType.UPDATE, `orders/${orderId}`);
    }
  };

  // 6. Admin Actions
  const handleApproveShop = async (shopId: string) => {
    try {
      await updateDoc(doc(db, 'shops', shopId), { status: 'approved' });
      alert("Kirana Store approved and visible live on Dukaan Bazaar!");
    } catch (e) {
      handleFirestoreError(e, OperationType.UPDATE, `shops/${shopId}`);
    }
  };

  const handleRejectShop = async (shopId: string) => {
    try {
      await updateDoc(doc(db, 'shops', shopId), { status: 'rejected' });
      alert("Dukaan verification status revoked.");
    } catch (e) {
      handleFirestoreError(e, OperationType.UPDATE, `shops/${shopId}`);
    }
  };

  // Component Router Mapping
  const renderCoreView = () => {
    if (activeView === 'marketplace') {
      return (
        <HomeView
          shops={shops}
          products={products}
          onSelectShop={(id) => setActiveView(`shop-${id}`)}
          onAddToCart={handleAddToCart}
        />
      );
    }

    if (activeView.startsWith('shop-')) {
      const targetShopId = activeView.substring(5);
      const matchedShop = shops.find((s) => s.id === targetShopId);
      if (!matchedShop) {
        return <p className="text-sm font-semibold text-gray-400 py-12 text-center">Kirana store reference not found.</p>;
      }
      return (
        <ShopDetailView
          shop={matchedShop}
          products={products}
          onBack={() => setActiveView('marketplace')}
          onAddToCart={handleAddToCart}
        />
      );
    }

    if (activeView === 'cart') {
      return (
        <CartView
          cart={cart}
          currentProfile={currentProfile}
          onUpdateQty={handleUpdateCartQty}
          onRemoveItem={handleRemoveCartItem}
          onCheckout={handleCheckout}
          onOpenAuth={() => setIsAuthModalOpen(true)}
        />
      );
    }

    if (activeView === 'my-orders') {
      return <CustomerOrdersView orders={customerOrdersList} />;
    }

    if (activeView === 'seller-dashboard') {
      if (!currentProfile || currentProfile.role !== 'seller') {
        return <p className="text-xs text-red-500 py-10 font-bold uppercase text-center">Unauthorized profile access level.</p>;
      }
      return (
        <SellerDashboard
          currentProfile={currentProfile}
          sellerShop={sellerShop}
          products={products}
          orders={orders}
          onCreateShop={handleCreateShop}
          onAddProduct={handleAddProduct}
          onDeleteProduct={handleDeleteProduct}
          onUpdateOrderStatus={handleUpdateOrderStatus}
          onApproveShop={handleApproveShop}
        />
      );
    }

    if (activeView === 'admin-dashboard') {
      if (!currentProfile || currentProfile.role !== 'admin') {
        return <p className="text-xs text-red-500 py-10 font-bold uppercase text-center">Unauthorized profile access level.</p>;
      }
      return (
        <AdminDashboard
          shops={shops}
          products={products}
          orders={orders}
          users={users}
          onApproveShop={handleApproveShop}
          onRejectShop={handleRejectShop}
        />
      );
    }

    return null;
  };

  return (
    <div className="min-h-screen bg-gray-50 flex flex-col justify-between font-sans">
      <div className="flex-1 space-y-6">
        {/* Header Block */}
        <Header
          currentProfile={currentProfile}
          activeView={activeView}
          onNavigate={(view) => setActiveView(view)}
          cartCount={cart.reduce((sum, item) => sum + item.quantity, 0)}
          onLogout={handleLogout}
          onOpenAuth={() => setIsAuthModalOpen(true)}
        />

        {/* Primary Screen Area */}
        <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          {renderCoreView()}
        </main>
      </div>

      {/* Persistent Swapper / User helper indicator bar at bottom */}
      <footer className="bg-white border-t border-gray-150 py-3 text-center text-[10px] text-gray-400 font-mono">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 flex flex-col sm:flex-row items-center justify-between gap-2.5">
          <p>© 2026 DukaanHub. Crafted offline-first using Firebase & Tailwind.</p>
          <div className="flex items-center space-x-2.5">
            <span className="h-1.5 w-1.5 rounded-full bg-emerald-500"></span>
            <span>Local Database Active: <strong>gemini-nitro-chat-9c028</strong></span>
          </div>
        </div>
      </footer>

      {/* Auth Modal Container Popup */}
      {isAuthModalOpen && (
        <AuthModal
          onClose={() => setIsAuthModalOpen(false)}
          onLogin={handleLogin}
          onSignup={handleSignup}
          onSimulateLogin={handleSimulateLogin}
        />
      )}
    </div>
  );
}
