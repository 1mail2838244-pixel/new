export interface User {
  id: string;
  name: string;
  role: 'admin' | 'cashier';
  email: string;
}

export interface MenuItem {
  id: string;
  name: string;
  category_id: string;   // UUID from menu_categories.id
  category: string;      // Display name from menu_categories.name
  price: number;
  description?: string;
  image?: string;
  variations?: ItemVariation[];
  addons?: ItemAddon[];
  gst_applicable?: boolean;
  is_active?: boolean;
}


export interface ItemVariation {
  id: string;
  name: string;
  price: number;
}

export interface ItemAddon {
  id: string;
  name: string;
  price: number;
}

export interface InventoryItem {
  id: string;
  name: string;
  quantity: number;
  unit: string;
  threshold: number;
  lastUpdated: Date;
}

export interface CartItem {
  id: string;
  menuItem: MenuItem;
  quantity: number;
  selectedVariation?: ItemVariation;
  selectedAddons?: ItemAddon[];
  modifiers?: string;
  tableNumber?: number;
}

export interface Sale {
  id: string;
  orderNumber?: string;
  date: Date;
  items: Array<{
    menuItem: MenuItem;
    quantity: number;
    subtotal: number;
  }>;
  subtotal: number;
  tax: number;
  total: number;
  cashier: string;
  paymentMode: 'Cash' | 'Card' | 'UPI/Online';
  tableNumber?: number;
  discount?: {
    type: 'percentage' | 'flat';
    value: number;
    couponCode?: string;
  };
  kotGenerated?: boolean;
  billGenerated?: boolean;
}

export interface DailySummary {
  date: string;
  totalSales: number;
  totalRevenue: number;
  topItems: Array<{
    name: string;
    quantity: number;
  }>;
}

export interface Table {
  id: string;
  number: number;
  status: 'available' | 'occupied' | 'reserved';
  currentOrder?: Sale;
}

export interface Coupon {
  id: string;
  code: string;
  type: 'percentage' | 'flat';
  value: number;
  minOrderValue?: number;
  maxDiscount?: number;
  isActive: boolean;
  expiryDate?: Date;
}

export interface LiveOrder {
  id: string;
  orderNumber: string;
  displayLabel: string;
  tableNumber?: number;
  customerName?: string;
  kots: KOT[];
  discount?: {
    type: 'percentage' | 'flat';
    value: number;
    couponCode?: string;
  };
  createdAt: Date;
  status: 'active' | 'settled' | 'cancelled';
  paymentMode?: 'Cash' | 'Card' | 'UPI/Online';
  settledAt?: Date;
}

export interface KOT {
  id: string;
  kotNumber: string;
  orderId: string;
  items: CartItem[];
  subtotal: number;
  tax: number;
  total: number;
  createdAt: Date;
  status: 'active' | 'settled';
  kotGenerated: boolean;
  kotGeneratedAt?: Date;
}

export interface DeletedOrder {
  id: string;
  originalOrderId: string;
  orderNumber: string;
  displayLabel: string;
  items: Array<{
    menuItem: MenuItem;
    quantity: number;
    subtotal: number;
    selectedVariation?: ItemVariation;
    selectedAddons?: ItemAddon[];
    modifiers?: string;
  }>;
  subtotal: number;
  tax: number;
  total: number;
  paymentMode?: 'Cash' | 'Card' | 'UPI/Online';
  deletedAt: Date;
  deletedBy: string;
  deletionReason: string;
  tableNumber?: number;
  customerName?: string;
}