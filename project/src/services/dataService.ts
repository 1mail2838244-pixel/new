import { MenuItem, InventoryItem, Sale, CartItem, Table, Coupon, LiveOrder, KOT } from '../types';
import { DeletedOrder } from '../types';
import { mockInventory, mockSales, mockTables, mockCoupons } from '../data/mockData';
import { supabase } from './supabaseService';

const TABLE = 'menu_items';

function convertSupabaseMenuItem(dbItem: any): MenuItem {
  return {
    id: dbItem.id,
    name: dbItem.name || '',
    category_id: dbItem.category_id || '',
    category: dbItem.category?.name || '',
    price: Number(dbItem.price),
    description: dbItem.description || '',
    gst_applicable: dbItem.gst_applicable ?? true,
    is_active: dbItem.is_active ?? true,
  };
}

class DataService {
  private menuItems: MenuItem[] = [];
  private inventory: InventoryItem[] = [...mockInventory];
  private sales: Sale[] = [...mockSales];
  private tables: Table[] = [...mockTables];
  private coupons: Coupon[] = [...mockCoupons];
  private liveOrders: LiveOrder[] = [];
  private kots: KOT[] = [];
  private deletedOrders: DeletedOrder[] = [];
  private orderCounter: number = 100; // Start from 101
  private kotCounter: number = 1000; // Start from 1001
  private tableCounter: number = 0; // For auto-generating table labels

  // Menu Items - Supabase implementation
  async getMenuItems(): Promise<MenuItem[]> {
  const { data, error } = await supabase
    .from(TABLE)
    .select(`
      *,
      category:menu_categories!menu_items_category_id_fkey(name)
    `)
    .order('created_at', { ascending: true });

  if (error) throw error;
  this.menuItems = (data || []).map(convertSupabaseMenuItem);
  return [...this.menuItems];
}

  async addMenuItem(item: Omit<MenuItem, 'id' | 'category'> & { category_id: string }): Promise<MenuItem> {
  const { data, error } = await supabase
    .from(TABLE)
    .insert([{
      name: item.name,
      price: item.price,
      description: item.description,
      gst_applicable: item.gst_applicable,
      is_active: item.is_active,
      category_id: item.category_id
    }])
    .select(`
      *,
      category:menu_categories!menu_items_category_id_fkey(name)
    `)
    .single();

  if (error) throw error;
  const newItem = convertSupabaseMenuItem(data);
  this.menuItems.push(newItem);
  return newItem;
}


  async updateMenuItem(id: string, updates: Partial<MenuItem>): Promise<MenuItem | null> {
      const { data, error } = await supabase
  .from(TABLE)
  .update(updates)
  .eq('id', id)
  .select(`
    *,
    category:menu_categories!menu_items_category_id_fkey(name)
  `)
      .single();
    if (error) throw error;
    const updated = convertSupabaseMenuItem(data);
    const index = this.menuItems.findIndex(i => i.id === id);
    if (index !== -1) this.menuItems[index] = updated;
    return updated;
  }

  async deleteMenuItem(id: string): Promise<boolean> {
    const { error } = await supabase.from(TABLE).delete().eq('id', id);
    if (error) throw error;
    this.menuItems = this.menuItems.filter(i => i.id !== id);
    return true;
  }

  async getMenuItemsByCategory(category?: string): Promise<MenuItem[]> {
  const items = await this.getMenuItems();
  if (!category || category === 'All') return items;
  return items.filter(item => item.category === category);
}

  // Menu Categories
  async getMenuCategories(): Promise<{ id: string; name: string }[]> {
    const { data, error } = await supabase
      .from('menu_categories')
      .select('id, name')
      .order('name');
    
    if (error) throw error;
    return data || [];
  }

  async createMenuCategory(name: string): Promise<{ id: string; name: string }> {
    const { data, error } = await supabase
      .from('menu_categories')
      .insert({ name })
      .select('id, name')
      .single();
    
    if (error) throw error;
    return data;
  }

  // Inventory
  getInventory(): Promise<InventoryItem[]> {
    return Promise.resolve([...this.inventory]);
  }

  updateInventoryQuantity(id: string, quantity: number): Promise<InventoryItem | null> {
    const index = this.inventory.findIndex(item => item.id === id);
    if (index === -1) return Promise.resolve(null);
    
    this.inventory[index].quantity = quantity;
    this.inventory[index].lastUpdated = new Date();
    this.saveToLocalStorage();
    return Promise.resolve(this.inventory[index]);
  }

  getLowStockItems(): Promise<InventoryItem[]> {
    const lowStock = this.inventory.filter(item => item.quantity <= item.threshold);
    return Promise.resolve(lowStock);
  }

  // Sales
  getSales(): Promise<Sale[]> {
    return Promise.resolve([...this.sales]);
  }

  processSale(cartItems: CartItem[], cashier: string): Promise<Sale> {
  }
  processSale(cartItems: CartItem[], cashier: string, saleData?: any): Promise<Sale> {
    const saleItems = cartItems.map(cartItem => ({
      menuItem: cartItem.menuItem,
      quantity: cartItem.quantity,
      subtotal: cartItem.menuItem.price * cartItem.quantity
    }));

    const subtotal = saleItems.reduce((sum, item) => sum + item.subtotal, 0);
    const tax = saleData?.tax || 0;
    const total = saleData?.total || subtotal;
    
    const sale: Sale = {
      id: Date.now().toString(),
      date: new Date(),
      items: saleItems,
      subtotal,
      tax,
      total,
      cashier,
      paymentMode: saleData?.paymentMode || 'Cash'
    };

    // Reduce inventory (mock logic - 1:1 ratio for demo)
    cartItems.forEach(cartItem => {
      const inventoryItem = this.inventory.find(inv => 
        inv.name.toLowerCase().includes(cartItem.menuItem.name.toLowerCase().split(' ')[0])
      );
      if (inventoryItem && inventoryItem.quantity >= cartItem.quantity) {
        inventoryItem.quantity -= cartItem.quantity;
        inventoryItem.lastUpdated = new Date();
      }
    });

    this.sales.push(sale);
    this.saveToLocalStorage();
    
    return Promise.resolve(sale);
  }

  // Orders - Supabase implementation
  async addOrder(orderData: {
    table_number?: string;
    items: any[];
    total_amount: number;
    gst_amount: number;
    payment_mode: string;
    status?: string;
    deleted_by?: string;
    deletion_reason?: string;
  }): Promise<any> {
    try {
      const { data, error } = await supabase
        .from('orders')
        .insert([{
          table_number: orderData.table_number,
          items: orderData.items,
          total_amount: orderData.total_amount,
          gst_amount: orderData.gst_amount,
          payment_mode: orderData.payment_mode,
          status: orderData.status || 'active',
          deleted_by: orderData.deleted_by,
          deletion_reason: orderData.deletion_reason
        }])
        .select()
        .single();

      if (error) {
        console.error('Error adding order to Supabase:', error);
        throw error;
      }

      return data;
    } catch (error) {
      console.error('Error in addOrder:', error);
      throw error;
    }
  }

  async getOrders(): Promise<any[]> {
    try {
      const { data, error } = await supabase
        .from('orders')
        .select('*')
        .order('created_at', { ascending: false });

      if (error) {
        console.error('Error fetching orders from Supabase:', error);
        throw error;
      }

      return data || [];
    } catch (error) {
      console.error('Error in getOrders:', error);
      return [];
    }
  }

  getDailySummary(date: Date): Promise<{ totalSales: number; totalRevenue: number }> {
    const dateStr = date.toDateString();
    const dailySales = this.sales.filter(sale => 
      sale.date.toDateString() === dateStr
    );
    
    const totalSales = dailySales.length;
    const totalRevenue = dailySales.reduce((sum, sale) => sum + sale.total, 0);
    
    return Promise.resolve({ totalSales, totalRevenue });
  }

  // Tables
  getTables(): Promise<Table[]> {
    return Promise.resolve([...this.tables]);
  }

  updateTableStatus(tableId: string, status: Table['status']): Promise<Table | null> {
    const index = this.tables.findIndex(table => table.id === tableId);
    if (index === -1) return Promise.resolve(null);
    
    this.tables[index].status = status;
    this.saveToLocalStorage();
    return Promise.resolve(this.tables[index]);
  }

  // Coupons
  getCoupons(): Promise<Coupon[]> {
    return Promise.resolve([...this.coupons]);
  }

  validateCoupon(code: string): Promise<Coupon | null> {
    const coupon = this.coupons.find(c => 
      c.code.toLowerCase() === code.toLowerCase() && 
      c.isActive &&
      (!c.expiryDate || c.expiryDate > new Date())
    );
    return Promise.resolve(coupon || null);
  }

  // Live Orders
  getLiveOrders(): Promise<LiveOrder[]> {
    return Promise.resolve([...(this.liveOrders || [])]);
  }

  createLiveOrder(
    cartItems: CartItem[],
    tableNumber?: number,
    customerName?: string,
    discount?: LiveOrder['discount']
  ): Promise<LiveOrder> {
    this.orderCounter++;
    this.kotCounter++;
    const orderNumber = `#${this.orderCounter}`;
    const kotNumber = `KOT-${this.kotCounter}`;
    
    // Generate display label based on priority: customerName > tableNumber > auto-generated table
    let displayLabel: string;
    if (customerName && customerName.trim()) {
      displayLabel = `Customer: ${customerName.trim()}`;
    } else if (tableNumber) {
      displayLabel = `Table-${tableNumber}`;
    } else {
      this.tableCounter++;
      displayLabel = `Table-${this.tableCounter}`;
    }
    
    const subtotal = cartItems.reduce((total, item) => {
      let price = item.menuItem.price;
      if (item.selectedVariation) price += item.selectedVariation.price;
      if (item.selectedAddons) {
        price += item.selectedAddons.reduce((sum, addon) => sum + addon.price, 0);
      }
      return total + (price * item.quantity);
    }, 0);

    let discountAmount = 0;
    if (discount) {
      if (discount.type === 'percentage') {
        discountAmount = (subtotal * discount.value) / 100;
      } else {
        discountAmount = discount.value;
      }
    }

    const discountedSubtotal = subtotal - discountAmount;
    const tax = 0; // No GST calculation
    const total = discountedSubtotal; // Total without adding GST

    // Create the first KOT
    const firstKOT: KOT = {
      id: Date.now().toString(),
      kotNumber,
      orderId: (Date.now() + 1).toString(), // Will be updated with actual order ID
      items: [...cartItems],
      subtotal,
      tax,
      total,
      createdAt: new Date().toISOString() as any,
      status: 'active',
      kotGenerated: true,
      kotGeneratedAt: new Date().toISOString() as any
    };

    const liveOrder: LiveOrder = {
      id: (Date.now() + 1).toString(),
      orderNumber,
      displayLabel,
      tableNumber,
      customerName,
      kots: [firstKOT] || [],
      discount,
      createdAt: new Date(),
      status: 'active',
      paymentMode: null
    };

    // Update KOT with correct order ID
    firstKOT.orderId = liveOrder.id;

    this.liveOrders.push(liveOrder);
    this.kots.push(firstKOT);
    this.saveToLocalStorage();
    return Promise.resolve(liveOrder);
  }

  addKOTToOrder(
    orderId: string,
    cartItems: CartItem[]
  ): Promise<{ order: LiveOrder; kot: KOT } | null> {
    const orderIndex = this.liveOrders.findIndex(order => order.id === orderId);
    if (orderIndex === -1) return Promise.resolve(null);

    this.kotCounter++;
    const kotNumber = `KOT-${this.kotCounter}`;

    const subtotal = cartItems.reduce((total, item) => {
      let price = item.menuItem.price;
      if (item.selectedVariation) price += item.selectedVariation.price;
      if (item.selectedAddons) {
        price += item.selectedAddons.reduce((sum, addon) => sum + addon.price, 0);
      }
      return total + (price * item.quantity);
    }, 0);

    const tax = 0; // No GST calculation
    const total = subtotal; // Total without adding GST

    const newKOT: KOT = {
      id: Date.now().toString(),
      kotNumber,
      orderId,
      items: [...cartItems],
      subtotal,
      tax,
      total,
      createdAt: new Date().toISOString() as any,
      status: 'active',
      kotGenerated: true,
      kotGeneratedAt: new Date().toISOString() as any
    };

    this.liveOrders[orderIndex].kots.push(newKOT);
    this.kots.push(newKOT);
    this.saveToLocalStorage();
    
    return Promise.resolve({ 
      order: this.liveOrders[orderIndex], 
      kot: newKOT 
    });
  }

  getKOTsByOrderId(orderId: string): Promise<KOT[]> {
    const orderKOTs = this.kots.filter(kot => kot.orderId === orderId);
    return Promise.resolve(orderKOTs);
  }

  updateLiveOrder(orderId: string, updates: Partial<LiveOrder>): Promise<LiveOrder | null> {
    const index = this.liveOrders.findIndex(order => order.id === orderId);
    if (index === -1) return Promise.resolve(null);
    
    this.liveOrders[index] = { ...this.liveOrders[index], ...updates };
    this.saveToLocalStorage();
    return Promise.resolve(this.liveOrders[index]);
  }

  deleteLiveOrder(orderId: string): Promise<boolean> {
    const index = this.liveOrders.findIndex(order => order.id === orderId);
    if (index === -1) return Promise.resolve(false);
    
    this.liveOrders.splice(index, 1);
    this.saveToLocalStorage();
    return Promise.resolve(true);
  }

  deleteLiveOrderWithReason(orderId: string, deletedBy: string, reason: string): Promise<boolean> {
    const orderIndex = this.liveOrders.findIndex(order => order.id === orderId);
    if (orderIndex === -1) return Promise.resolve(false);
    
    const order = this.liveOrders[orderIndex];
    
    // Create deleted order record
    const deletedOrder: DeletedOrder = {
      id: Date.now().toString(),
      originalOrderId: order.id,
      orderNumber: order.orderNumber,
      displayLabel: order.displayLabel,
      items: order.kots.flatMap(kot => 
        kot.items.map(item => ({
          menuItem: item.menuItem,
          quantity: item.quantity,
          subtotal: (() => {
            let price = item.menuItem.price;
            if (item.selectedVariation) price += item.selectedVariation.price;
            if (item.selectedAddons) {
              price += item.selectedAddons.reduce((sum, addon) => sum + addon.price, 0);
            }
            return price * item.quantity;
          })(),
          selectedVariation: item.selectedVariation,
          selectedAddons: item.selectedAddons,
          modifiers: item.modifiers
        }))
      ),
      subtotal: order.kots.reduce((sum, kot) => sum + kot.subtotal, 0),
      tax: order.kots.reduce((sum, kot) => sum + kot.tax, 0),
      total: order.kots.reduce((sum, kot) => sum + kot.total, 0),
      paymentMode: order.paymentMode,
      deletedAt: new Date(),
      deletedBy,
      deletionReason: reason,
      tableNumber: order.tableNumber,
      customerName: order.customerName
    };
    
    this.deletedOrders.push(deletedOrder);
    this.liveOrders.splice(orderIndex, 1);
    this.saveToLocalStorage();
    return Promise.resolve(true);
  }

  getDeletedOrders(): Promise<DeletedOrder[]> {
    return Promise.resolve([...this.deletedOrders]);
  }

  settleLiveOrder(orderId: string, cashier: string, paymentMode: 'Cash' | 'Card' | 'UPI/Online'): Promise<Sale | null> {
    const liveOrder = this.liveOrders.find(order => order.id === orderId);
    if (!liveOrder) return Promise.resolve(null);

    // Combine all items from all KOTs
    const allItems: CartItem[] = [];
    liveOrder.kots.forEach(kot => {
      allItems.push(...kot.items);
    });

    const saleItems = allItems.map(cartItem => ({
      menuItem: cartItem.menuItem,
      quantity: cartItem.quantity,
      subtotal: (() => {
        let price = cartItem.menuItem.price;
        if (cartItem.selectedVariation) price += cartItem.selectedVariation.price;
        if (cartItem.selectedAddons) {
          price += cartItem.selectedAddons.reduce((sum, addon) => sum + addon.price, 0);
        }
        return price * cartItem.quantity;
      })()
    }));

    // Calculate totals from all KOTs
    const subtotal = liveOrder.kots.reduce((sum, kot) => sum + kot.subtotal, 0);
    let discountAmount = 0;
    if (liveOrder.discount) {
      if (liveOrder.discount.type === 'percentage') {
        discountAmount = (subtotal * liveOrder.discount.value) / 100;
      } else {
        discountAmount = liveOrder.discount.value;
      }
    }
    const discountedSubtotal = subtotal - discountAmount;
    const tax = 0; // No GST calculation
    const total = discountedSubtotal; // Total without adding GST

    const sale: Sale = {
      id: Date.now().toString(),
      orderNumber: liveOrder.orderNumber,
      date: new Date(),
      items: saleItems,
      subtotal,
      tax,
      total,
      cashier,
      paymentMode,
      tableNumber: liveOrder.tableNumber,
      discount: liveOrder.discount
    };

    // Reduce inventory
    allItems.forEach(cartItem => {
      const inventoryItem = this.inventory.find(inv => 
        inv.name.toLowerCase().includes(cartItem.menuItem.name.toLowerCase().split(' ')[0])
      );
      if (inventoryItem && inventoryItem.quantity >= cartItem.quantity) {
        inventoryItem.quantity -= cartItem.quantity;
        inventoryItem.lastUpdated = new Date();
      }
    });

    this.sales.push(sale);
    
    // Mark order and all KOTs as settled
    const orderIndex = this.liveOrders.findIndex(order => order.id === orderId);
    if (orderIndex !== -1) {
      this.liveOrders[orderIndex].status = 'settled';
      this.liveOrders[orderIndex].paymentMode = paymentMode;
      this.liveOrders[orderIndex].settledAt = new Date();
      
      // Mark all KOTs as settled
      this.liveOrders[orderIndex].kots.forEach(kot => kot.status = 'settled');
    }
    
    this.saveToLocalStorage();
    return Promise.resolve(sale);
  }
  // Orders - Supabase implementation
  async addOrder(orderData: {
    table_number?: string;
    items: any[];
    total_amount: number;
    gst_amount: number;
    payment_mode: string;
    status?: string;
    deleted_by?: string;
    deletion_reason?: string;
  }): Promise<any> {
    try {
      const { data, error } = await supabase
        .from('orders')
        .insert([{
          table_number: orderData.table_number,
          items: orderData.items,
          total_amount: orderData.total_amount,
          gst_amount: orderData.gst_amount,
          payment_mode: orderData.payment_mode,
          status: orderData.status || 'active',
          deleted_by: orderData.deleted_by,
          deletion_reason: orderData.deletion_reason
        }])
        .select()
        .single();

      if (error) {
        console.error('Error adding order to Supabase:', error);
        throw error;
      }

      return data;
    } catch (error) {
      console.error('Error in addOrder:', error);
      throw error;
    }
  }

  async getOrders(): Promise<any[]> {
    try {
      const { data, error } = await supabase
        .from('orders')
        .select('*')
        .order('created_at', { ascending: false });

      if (error) {
        console.error('Error fetching orders from Supabase:', error);
        throw error;
      }

      return data || [];
    } catch (error) {
      console.error('Error in getOrders:', error);
      return [];
    }
  }

  // Offline support
  private saveToLocalStorage(): void {
    localStorage.setItem('pos_menu_items', JSON.stringify(this.menuItems));
    localStorage.setItem('pos_inventory', JSON.stringify(this.inventory));
    localStorage.setItem('pos_sales', JSON.stringify(this.sales));
    localStorage.setItem('pos_tables', JSON.stringify(this.tables));
    localStorage.setItem('pos_coupons', JSON.stringify(this.coupons));
    localStorage.setItem('pos_live_orders', JSON.stringify(this.liveOrders));
    localStorage.setItem('pos_kots', JSON.stringify(this.kots));
    localStorage.setItem('pos_deleted_orders', JSON.stringify(this.deletedOrders));
    localStorage.setItem('pos_order_counter', JSON.stringify(this.orderCounter));
    localStorage.setItem('pos_kot_counter', JSON.stringify(this.kotCounter));
    localStorage.setItem('pos_table_counter', JSON.stringify(this.tableCounter));
  }

  loadFromLocalStorage(): void {
    const menuItems = localStorage.getItem('pos_menu_items');
    const inventory = localStorage.getItem('pos_inventory');
    const sales = localStorage.getItem('pos_sales');
    const tables = localStorage.getItem('pos_tables');
    const coupons = localStorage.getItem('pos_coupons');
    const liveOrders = localStorage.getItem('pos_live_orders');
    const kots = localStorage.getItem('pos_kots');
    const deletedOrders = localStorage.getItem('pos_deleted_orders');
    const orderCounter = localStorage.getItem('pos_order_counter');
    const kotCounter = localStorage.getItem('pos_kot_counter');
    const tableCounter = localStorage.getItem('pos_table_counter');
    
    if (menuItems) this.menuItems = JSON.parse(menuItems);
    if (inventory) this.inventory = JSON.parse(inventory).map((item: any) => ({
      ...item,
      lastUpdated: new Date(item.lastUpdated)
    }));
    if (sales) this.sales = JSON.parse(sales).map((sale: any) => ({
      ...sale,
      date: new Date(sale.date)
    }));
    if (tables) this.tables = JSON.parse(tables);
    if (coupons) this.coupons = JSON.parse(coupons);
    if (liveOrders) this.liveOrders = JSON.parse(liveOrders).map((order: any) => ({
      ...order,
      createdAt: new Date(order.createdAt)
    }));
    if (kots) this.kots = JSON.parse(kots).map((kot: any) => ({
      ...kot,
      createdAt: kot.createdAt,
      kotGeneratedAt: kot.kotGeneratedAt
    }));
    if (deletedOrders) this.deletedOrders = JSON.parse(deletedOrders).map((order: any) => ({
      ...order,
      deletedAt: new Date(order.deletedAt)
    }));
    
    // Ensure liveOrders is always an array
    if (!Array.isArray(this.liveOrders)) {
      this.liveOrders = [];
    }
    
    // Ensure each live order has required properties
    this.liveOrders = this.liveOrders.map(order => ({
      ...order,
      kots: Array.isArray(order.kots) ? order.kots : [],
      items: Array.isArray(order.items) ? order.items : [],
      status: order.status || 'active',
      paymentMode: order.paymentMode || null
    }));
    if (orderCounter) this.orderCounter = JSON.parse(orderCounter);
    if (kotCounter) this.kotCounter = JSON.parse(kotCounter);
    if (tableCounter) this.tableCounter = JSON.parse(tableCounter);
  }
}

export const dataService = new DataService();