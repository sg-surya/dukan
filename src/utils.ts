export const CATEGORIES = [
  "All Categories",
  "Grains & Pulses",
  "Dairy & Ghee",
  "Spices & Oils",
  "Snacks & Sweets",
  "Beverages & Tea",
  "Soaps & Household Care"
];

export const CATEGORY_TRANSLATIONS: Record<string, string> = {
  "All Categories": "🧺 सब सामान | All",
  "Grains & Pulses": "🌾 अनाज और दालें | Grains",
  "Dairy & Ghee": "🥛 दूध और शुद्ध घी | Dairy",
  "Spices & Oils": "🌶️ मसाले और तेल | Spices & Oil",
  "Snacks & Sweets": "🍬 नमकीन और मीठा | Snacks",
  "Beverages & Tea": "☕ चाय और कोल्ड-ड्रिंक | Tea & Colod",
  "Soaps & Household Care": "🧼 साबुन और सफाई | Cleaners"
};

export const SHOP_LOGOS = ["🌾", "🥛", "🌶️", "🍬", "🧼", "☕", "🌻", "🍎", "🧺", "🍪"];
export const PRODUCT_EMOJIS = [
  "🌾", "🍚", "🥛", "🧈", "🏺",
  "🌶️", "🧂", "🌻", "🍵", "☕",
  "🍫", "🍪", "🍬", "🥤", "🧼",
  "🧹", "🧽", "🧴", "🍎", "🥔",
  "🧅", "🧺"
];

export function formatINR(price: number): string {
  return new Intl.NumberFormat('en-IN', {
    style: 'currency',
    currency: 'INR',
    maximumFractionDigits: 0
  }).format(price);
}
