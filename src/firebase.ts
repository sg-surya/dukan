import { initializeApp } from "firebase/app";
import { 
  initializeFirestore, 
  collection, 
  getDocs, 
  getDoc,
  doc, 
  setDoc, 
  addDoc, 
  updateDoc, 
  query, 
  where, 
  orderBy, 
  Timestamp,
  serverTimestamp
} from "firebase/firestore";
import { 
  getAuth, 
  signInWithEmailAndPassword, 
  createUserWithEmailAndPassword, 
  signOut, 
  onAuthStateChanged,
  User as FirebaseUser
} from "firebase/auth";

const firebaseConfig = {
  projectId: "gemini-nitro-chat-9c028",
  appId: "1:428152822491:web:98b7081549788384138afe",
  apiKey: "AIzaSyCWWim7h-lAipkQ9kKsjijwv3A4kXeeRX4",
  authDomain: "gemini-nitro-chat-9c028.firebaseapp.com",
  firestoreDatabaseId: "ai-studio-dae4f497-63ff-4846-a636-bd732ed38d7e",
  storageBucket: "gemini-nitro-chat-9c028.firebasestorage.app",
  messagingSenderId: "428152822491"
};

// Initialize Firebase
const app = initializeApp(firebaseConfig);

// Initialize Firestore with specific database ID
export const db = initializeFirestore(app, {}, "ai-studio-dae4f497-63ff-4846-a636-bd732ed38d7e");

// Initialize Auth
export const auth = getAuth(app);

// Error Handling utility as specified in Firebase Integration Skill
export enum OperationType {
  CREATE = 'create',
  UPDATE = 'update',
  DELETE = 'delete',
  LIST = 'list',
  GET = 'get',
  WRITE = 'write',
}

export interface FirestoreErrorInfo {
  error: string;
  operationType: OperationType;
  path: string | null;
  authInfo: {
    userId?: string | null;
    email?: string | null;
    emailVerified?: boolean | null;
    isAnonymous?: boolean | null;
    tenantId?: string | null;
    providerInfo?: {
      providerId?: string | null;
      email?: string | null;
    }[];
  };
}

export function handleFirestoreError(error: unknown, operationType: OperationType, path: string | null): never {
  const errInfo: FirestoreErrorInfo = {
    error: error instanceof Error ? error.message : String(error),
    authInfo: {
      userId: auth.currentUser?.uid || null,
      email: auth.currentUser?.email || null,
      emailVerified: auth.currentUser?.emailVerified || null,
      isAnonymous: auth.currentUser?.isAnonymous || null,
      tenantId: auth.currentUser?.tenantId || null,
      providerInfo: auth.currentUser?.providerData?.map(provider => ({
        providerId: provider.providerId,
        email: provider.email,
      })) || []
    },
    operationType,
    path
  };
  console.error('Firestore Error: ', JSON.stringify(errInfo));
  throw new Error(JSON.stringify(errInfo));
}

// Helper to seed standard mock data
export async function seedInitialDataIfEmpty() {
  try {
    const shopsSnapshot = await getDocs(collection(db, "shops"));
    if (!shopsSnapshot.empty) {
      console.log("Database already has data. Skipping auto-seed.");
      return;
    }

    console.log("Seeding default shops and products...");

    // 1. Create a default approved shop
    const shop1Id = "shop_balaji_kirana";
    await setDoc(doc(db, "shops", shop1Id), {
      id: shop1Id,
      ownerId: "mock_seller_1",
      ownerName: "Sumit Kumar",
      name: "Shree Balaji Kirana & Provisions",
      logo: "🌾",
      description: "High-quality whole wheat flour, premium aged basmati rice, lentils, and fresh everyday kitchen pulses.",
      category: "Grains & Pulses",
      status: "approved",
      createdAt: Timestamp.now()
    });

    const shop2Id = "shop_krishna_dairy";
    await setDoc(doc(db, "shops", shop2Id), {
      id: shop2Id,
      ownerId: "mock_seller_2",
      ownerName: "Priya Sharma",
      name: "Krishna Dairy & Fresh",
      logo: "🥛",
      description: "Farm-fresh dairy milk, traditional danedar pure buffalo ghee, butter, and organic curd.",
      category: "Dairy & Ghee",
      status: "approved",
      createdAt: Timestamp.now()
    });

    const shop3Id = "shop_organic_condiments";
    await setDoc(doc(db, "shops", shop3Id), {
      id: shop3Id,
      ownerId: "mock_seller_3",
      ownerName: "Amit Patel",
      name: "Dev Organic Spices & Oils",
      logo: "🌶️",
      description: "Hand-pounded premium masalas, turmeric powders, pure cold-pressed mustard oil, and dry ginger.",
      category: "Spices & Oils",
      status: "pending", // Pending shop for testing admin approval
      createdAt: Timestamp.now()
    });

    // 2. Add products for shop 1
    const p1Id = "prod_sharbati_atta";
    await setDoc(doc(db, "products", p1Id), {
      id: p1Id,
      shopId: shop1Id,
      shopName: "Shree Balaji Kirana & Provisions",
      name: "Premium Sharbati Whole Wheat Atta",
      description: "100% stone-ground premium MP Sharbati wheat flour. Yields incredibly soft and high-fibre rotis.",
      image: "🌾",
      price: 280,
      stock: 80,
      category: "Grains & Pulses",
      createdAt: Timestamp.now()
    });

    const p2Id = "prod_basmati_rice";
    await setDoc(doc(db, "products", p2Id), {
      id: p2Id,
      shopId: shop1Id,
      shopName: "Shree Balaji Kirana & Provisions",
      name: "Aged Royal Basmati Rice (Classic Long Grain)",
      description: "Perfectly aged for 2 years for signature rich aroma, delicate non-sticky fluffiness. Great for daily pulao & special table feasts.",
      image: "🍚",
      price: 140,
      stock: 150,
      category: "Grains & Pulses",
      createdAt: Timestamp.now()
    });

    // Add products for shop 2
    const p3Id = "prod_pure_ghee";
    await setDoc(doc(db, "products", p3Id), {
      id: p3Id,
      shopId: shop2Id,
      shopName: "Krishna Dairy & Fresh",
      name: "Danedar Vedic Buffalo Ghee",
      description: "Traditional slow-cooked clarified butter with a wonderful golden grain texture. Packed with rich aroma & immunity-boosting fats.",
      image: "🏺",
      price: 670,
      stock: 35,
      category: "Dairy & Ghee",
      createdAt: Timestamp.now()
    });

    const p4Id = "prod_assam_tea";
    await setDoc(doc(db, "products", p4Id), {
      id: p4Id,
      shopId: shop2Id,
      shopName: "Krishna Dairy & Fresh",
      name: "Royal Cardamom Assam CTC Tea",
      description: "Strong, robust Assam CTC granular black tea mixed with aromatic hand-crushed green cardamom pods. Rich color and traditional kadak flavor.",
      image: "🍵",
      price: 180,
      stock: 120,
      category: "Beverages & Tea",
      createdAt: Timestamp.now()
    });

    console.log("Seeding complete!");
  } catch (error) {
    handleFirestoreError(error, OperationType.WRITE, "seedInitialData");
  }
}
