import { MenuItem, InventoryItem, Sale, User, Table, Coupon, ItemVariation, ItemAddon } from '../types';

export const mockUsers: User[] = [
  {
    id: '1',
    name: 'Admin User',
    role: 'admin',
    email: 'admin@autopilotai.com'
  },
  {
    id: '2',
    name: 'John Cashier',
    role: 'cashier',
    email: 'cashier@autopilotai.com'
  }
];

export const mockMenuItems: MenuItem[] = [
  {
    id: '1',
    name: 'Paneer Tikka Burger',
    category: 'Burgers',
    price: 120,
    description: 'Grilled paneer tikka with fresh vegetables and mint chutney',
    variations: [
      { id: 'v1', name: 'Regular', price: 0 },
      { id: 'v2', name: 'Large', price: 50 }
    ],
    addons: [
      { id: 'a1', name: 'Extra Cheese', price: 30 },
      { id: 'a2', name: 'Extra Paneer', price: 40 }
    ]
  },
  {
    id: '2',
    name: 'Margherita Pizza',
    category: 'Pizza',
    price: 150,
    description: 'Fresh mozzarella, tomato sauce, and basil',
    variations: [
      { id: 'v3', name: 'Small (8")', price: 0 },
      { id: 'v4', name: 'Medium (10")', price: 50 },
      { id: 'v5', name: 'Large (12")', price: 100 }
    ],
    addons: [
      { id: 'a3', name: 'Extra Cheese', price: 40 },
      { id: 'a4', name: 'Olives', price: 30 }
    ]
  },
  {
    id: '3',
    name: 'Nimbu Soda',
    category: 'Beverages',
    price: 40,
    description: 'Fresh lime soda with mint and spices',
    variations: [
      { id: 'v6', name: 'Sweet', price: 0 },
      { id: 'v7', name: 'Salted', price: 0 },
      { id: 'v8', name: 'Masala', price: 10 }
    ],
    addons: [
      { id: 'a5', name: 'Extra Mint', price: 10 },
      { id: 'a6', name: 'Ice Cubes', price: 5 }
    ]
  },
  {
    id: '4',
    name: 'French Fries',
    category: 'Sides',
    price: 80,
    description: 'Crispy golden potato fries',
    variations: [
      { id: 'v9', name: 'Regular', price: 0 },
      { id: 'v10', name: 'Large', price: 30 }
    ],
    addons: [
      { id: 'a7', name: 'Cheese Sauce', price: 25 },
      { id: 'a8', name: 'Mayo', price: 15 },
      { id: 'a9', name: 'Ketchup', price: 10 }
    ]
  },
  {
    id: '5',
    name: 'Veg Cheese Sandwich',
    category: 'Sandwiches',
    price: 100,
    description: 'Grilled sandwich with mixed vegetables and cheese',
    variations: [
      { id: 'v11', name: 'Large', price: 40 }
    ],
    addons: [
      { id: 'a10', name: 'Extra Cheese', price: 30 },
      { id: 'a11', name: 'Grilled', price: 20 },
      { id: 'a12', name: 'Extra Veggies', price: 25 }
    ]
  }
];

export const mockInventory: InventoryItem[] = [
  {
    id: '1',
    name: 'Junior Tikki',
    quantity: 50,
    unit: 'pieces',
    threshold: 10,
    lastUpdated: new Date()
  },
  {
    id: '2',
    name: 'Spring Rolls',
    quantity: 30,
    unit: 'pieces',
    threshold: 15,
    lastUpdated: new Date()
  },
  {
    id: '3',
    name: 'Lettuce',
    quantity: 8,
    unit: 'heads',
    threshold: 5,
    lastUpdated: new Date()
  },
  {
    id: '4',
    name: 'Cheese Slices',
    quantity: 25,
    unit: 'pieces',
    threshold: 10,
    lastUpdated: new Date()
  },
  {
    id: '5',
    name: 'Pizza Dough',
    quantity: 20,
    unit: 'balls',
    threshold: 5,
    lastUpdated: new Date()
  },
  {
    id: '6',
    name: 'Coca Cola',
    quantity: 48,
    unit: 'cans',
    threshold: 20,
    lastUpdated: new Date()
  }
];

export const mockSales: Sale[] = [
  {
    id: '1',
    date: new Date('2025-01-20'),
    items: [
      {
        menuItem: mockMenuItems[0],
        quantity: 2,
        subtotal: 598
      },
      {
        menuItem: mockMenuItems[4],
        quantity: 2,
        subtotal: 98
      }
    ],
    subtotal: 696,
    tax: 34.8, // 5% GST
    total: 730.8, // Updated for 5% GST
    cashier: 'John Cashier',
    paymentMode: 'Cash'
  }
];

export const mockTables: Table[] = [
  { id: '1', number: 1, status: 'available' },
  { id: '2', number: 2, status: 'available' },
  { id: '3', number: 3, status: 'occupied' },
  { id: '4', number: 4, status: 'available' },
  { id: '5', number: 5, status: 'reserved' },
  { id: '6', number: 6, status: 'available' },
  { id: '7', number: 7, status: 'available' },
  { id: '8', number: 8, status: 'available' }
];

export const mockCoupons: Coupon[] = [
  {
    id: '1',
    code: 'WELCOME10',
    type: 'percentage',
    value: 10,
    minOrderValue: 500,
    maxDiscount: 100,
    isActive: true
  },
  {
    id: '2',
    code: 'FLAT50',
    type: 'flat',
    value: 50,
    minOrderValue: 300,
    isActive: true
  },
  {
    id: '3',
    code: 'NEWUSER',
    type: 'percentage',
    value: 15,
    minOrderValue: 200,
    maxDiscount: 150,
    isActive: true
  }
];