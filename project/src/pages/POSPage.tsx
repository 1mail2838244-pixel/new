import React, { useState, useEffect } from 'react';
import { 
  ShoppingCart, 
  Plus, 
  Minus, 
  Trash2, 
  Search, 
  Users, 
  CreditCard, 
  Banknote, 
  Smartphone,
  Receipt,
  Clock,
  ChefHat,
  X,
  Tag,
  User,
  Table,
  FileText,
  Settings,
  Eye,
  EyeOff,
} from 'lucide-react';
import { MenuItem, CartItem, Sale, Table as TableType, Coupon, LiveOrder, KOT } from '../types';
import { dataService } from '../services/dataService';
import { authService } from '../services/authService';
import { getFoodIcon } from '../utils/iconMapping';
import BillModal from '../components/BillModal';
import KOTModal from '../components/KOTModal';
import ItemCustomizationModal from '../components/ItemCustomizationModal';

const POSPage: React.FC = () => {
  const [menuItems, setMenuItems] = useState<MenuItem[]>([]);
  const [filteredItems, setFilteredItems] = useState<MenuItem[]>([]);
  const [cart, setCart] = useState<CartItem[]>([]);
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedCategory, setSelectedCategory] = useState('All');
  const [tables, setTables] = useState<TableType[]>([]);
  const [selectedTable, setSelectedTable] = useState<number | null>(null);
  const [customerName, setCustomerName] = useState('');
  const [showBillModal, setShowBillModal] = useState(false);
  const [showKOTModal, setShowKOTModal] = useState(false);
  const [currentSale, setCurrentSale] = useState<Sale | null>(null);
  const [currentKOT, setCurrentKOT] = useState<Sale | null>(null);
  const [loading, setLoading] = useState(true);
  const [couponCode, setCouponCode] = useState('');
  const [appliedCoupon, setAppliedCoupon] = useState<Coupon | null>(null);
  const [showCustomizationModal, setShowCustomizationModal] = useState(false);
  const [selectedMenuItem, setSelectedMenuItem] = useState<MenuItem | null>(null);

  const user = authService.getCurrentUser();

  useEffect(() => {
    loadData();
  }, []);

  useEffect(() => {
    filterItems();
  }, [menuItems, searchTerm, selectedCategory]);

  const loadData = async () => {
    try {
      const [items, tablesData] = await Promise.all([
        dataService.getMenuItems(),
        dataService.getTables()
      ]);
      setMenuItems(items);
      setTables(tablesData);
    } catch (error) {
      console.error('Error loading data:', error);
      alert('Error loading menu data. Please check your connection.');
    } finally {
      setLoading(false);
    }
  };

  const filterItems = () => {
    let filtered = menuItems;

    if (selectedCategory !== 'All') {
      filtered = filtered.filter(item => item.category === selectedCategory);
    }

    if (searchTerm) {
  const lowerSearch = searchTerm.toLowerCase();
  filtered = filtered.filter(item =>
    (item.name ?? '').toLowerCase().includes(lowerSearch) ||
    (item.category ?? '').toLowerCase().includes(lowerSearch)
  );
}

    setFilteredItems(filtered);
  };

  const categories = ['All', ...Array.from(new Set(menuItems.map(item => item.category)))];

  const handleItemClick = (item: MenuItem) => {
    // Check if item has variations or addons
    if ((item.variations && item.variations.length > 0) || (item.addons && item.addons.length > 0)) {
      setSelectedMenuItem(item);
      setShowCustomizationModal(true);
    } else {
      // Add directly to cart with default values
      addToCartSafely(item);
    }
  };

  const addToCartSafely = (
    item: MenuItem, 
    quantity: number = 1, 
    selectedVariation?: any, 
    selectedAddons?: any[], 
    modifiers?: string
  ) => {
    // Debounce protection - prevent double-taps within 200ms
    const now = Date.now();
    const lastTapKey = `${item.id}-${selectedVariation?.id || 'none'}-${JSON.stringify(selectedAddons) || 'none'}-${modifiers || 'none'}`;
    
    if (!window.lastMenuTap) window.lastMenuTap = {};
    if (window.lastMenuTap[lastTapKey] && (now - window.lastMenuTap[lastTapKey]) < 200) {
      return; // Ignore rapid double-taps
    }
    window.lastMenuTap[lastTapKey] = now;

    setCart(prevCart => {
      // Find existing item with exact same configuration
      const existingItemIndex = prevCart.findIndex(cartItem => 
        cartItem.menuItem.id === item.id &&
        cartItem.selectedVariation?.id === (selectedVariation?.id || undefined) &&
        JSON.stringify(cartItem.selectedAddons || []) === JSON.stringify(selectedAddons || []) &&
        (cartItem.modifiers || '') === (modifiers || '')
      );

      if (existingItemIndex > -1) {
        // Item exists - increment quantity by exactly 1
        const updatedCart = [...prevCart];
        updatedCart[existingItemIndex] = {
          ...updatedCart[existingItemIndex],
          quantity: updatedCart[existingItemIndex].quantity + 1
        };
        return updatedCart;
      } else {
        // Item doesn't exist - add new item with quantity 1
        const newCartItem: CartItem = {
          id: Date.now().toString() + Math.random().toString(36).substr(2, 9), // Ensure unique ID
          menuItem: item,
          quantity: 1, // Always start with 1, ignore passed quantity for new items
          selectedVariation,
          selectedAddons,
          modifiers,
          tableNumber: selectedTable || undefined
        };
        return [...prevCart, newCartItem];
      }
    });
  };

  // Legacy function for backward compatibility - now calls the safe version
  const addToCart = (
    item: MenuItem, 
    quantity: number = 1, 
    selectedVariation?: any, 
    selectedAddons?: any[], 
    modifiers?: string
  ) => {
    addToCartSafely(item, quantity, selectedVariation, selectedAddons, modifiers);
  };

  const updateCartItemQuantity = (id: string, newQuantity: number) => {
    if (newQuantity <= 0) {
      removeFromCart(id);
    } else {
      setCart(prevCart =>
        prevCart.map(item =>
          item.id === id ? { ...item, quantity: newQuantity } : item
        )
      );
    }
  };

  const removeFromCart = (id: string) => {
    setCart(prevCart => prevCart.filter(item => item.id !== id));
  };

  const calculateItemPrice = (cartItem: CartItem) => {
    let price = cartItem.menuItem.price;
    if (cartItem.selectedVariation) {
      price += cartItem.selectedVariation.price;
    }
    if (cartItem.selectedAddons) {
      price += cartItem.selectedAddons.reduce((sum, addon) => sum + addon.price, 0);
    }
    return price;
  };

  const calculateSubtotal = () => {
    return cart.reduce((total, item) => {
      return total + (calculateItemPrice(item) * item.quantity);
    }, 0);
  };

  const calculateDiscount = () => {
    if (!appliedCoupon) return 0;
    
    const subtotal = calculateSubtotal();
    if (appliedCoupon.type === 'percentage') {
      const discount = (subtotal * appliedCoupon.value) / 100;
      return appliedCoupon.maxDiscount ? Math.min(discount, appliedCoupon.maxDiscount) : discount;
    } else {
      return appliedCoupon.value;
    }
  };

  const calculateTax = () => {
    const subtotal = calculateSubtotal();
    const discount = calculateDiscount();
    const discountedSubtotal = subtotal - discount;
    return 0; // No GST calculation
  };

  const calculateTotal = () => {
    const subtotal = calculateSubtotal();
    const discount = calculateDiscount();
    return subtotal - discount; // Total without adding GST
  };

  const applyCoupon = async () => {
    if (!couponCode.trim()) return;
    
    try {
      const coupon = await dataService.validateCoupon(couponCode);
      if (coupon) {
        const subtotal = calculateSubtotal();
        if (coupon.minOrderValue && subtotal < coupon.minOrderValue) {
          alert(`Minimum order value of ₹${coupon.minOrderValue} required for this coupon`);
          return;
        }
        setAppliedCoupon(coupon);
        setCouponCode('');
      } else {
        alert('Invalid or expired coupon code');
      }
    } catch (error) {
      console.error('Error applying coupon:', error);
      alert('Error applying coupon');
    }
  };

  const removeCoupon = () => {
    setAppliedCoupon(null);
    setCouponCode('');
  };

  const processPayment = async (paymentMode: 'Cash' | 'Card' | 'UPI/Online') => {
    if (cart.length === 0) return;

    try {
      // Calculate totals
      const subtotal = calculateSubtotal();
      const discount = calculateDiscount();
      const tax = calculateTax();
      const total = calculateTotal();

      // Prepare order data for Supabase
      const orderData = {
        table_number: selectedTable?.toString(),
        items: cart.map(cartItem => ({
          id: cartItem.id,
          name: cartItem.menuItem.name,
          category: cartItem.menuItem.category,
          price: cartItem.menuItem.price,
          quantity: cartItem.quantity,
          subtotal: calculateItemPrice(cartItem) * cartItem.quantity,
          selectedVariation: cartItem.selectedVariation,
          selectedAddons: cartItem.selectedAddons,
          modifiers: cartItem.modifiers
        })),
        total_amount: total,
        gst_amount: tax,
        payment_mode: paymentMode,
        status: 'active'
      };

      // Save to Supabase orders table
      try {
        await dataService.addOrder(orderData);
      } catch (supabaseError) {
        console.error('Failed to save order to Supabase:', supabaseError);
        // Continue with local processing even if Supabase fails
      }

      // Continue with existing local processing
      const saleData = {
        subtotal,
        tax,
        total,
        paymentMode,
        tableNumber: selectedTable,
        discount: appliedCoupon ? {
          type: appliedCoupon.type,
          value: appliedCoupon.value,
          couponCode: appliedCoupon.code
        } : undefined
      };

      const sale = await dataService.processSale(cart, user?.name || 'Unknown', saleData);
      setCurrentSale(sale);
      setShowBillModal(true);
      
      // Clear cart and reset form
      setCart([]);
      setSelectedTable(null);
      setCustomerName('');
      setAppliedCoupon(null);
      setCouponCode('');
      
      // Reload data
      loadData();
    } catch (error) {
      console.error('Error processing payment:', error);
      alert('Error processing payment');
    }
  };

  const generateKOT = async () => {
    if (cart.length === 0) return;

    try {
      const liveOrder = await dataService.createLiveOrder(
        cart,
        selectedTable || undefined,
        customerName || undefined,
        appliedCoupon ? {
          type: appliedCoupon.type,
          value: appliedCoupon.value,
          couponCode: appliedCoupon.code
        } : undefined
      );

      // Create a mock Sale object for KOT display
      const kotSale: Sale = {
        id: liveOrder.id,
        orderNumber: liveOrder.orderNumber,
        date: new Date(),
        items: cart.map(cartItem => ({
          menuItem: cartItem.menuItem,
          quantity: cartItem.quantity,
          subtotal: calculateItemPrice(cartItem) * cartItem.quantity
        })),
        subtotal: calculateSubtotal(),
        tax: calculateTax(),
        total: calculateTotal(),
        cashier: user?.name || 'Unknown',
        paymentMode: 'Cash', // Placeholder
        tableNumber: selectedTable || undefined,
        discount: appliedCoupon ? {
          type: appliedCoupon.type,
          value: appliedCoupon.value,
          couponCode: appliedCoupon.code
        } : undefined
      };

      // Add customer name and display label to the sale object for KOT
      (kotSale as any).customerName = customerName;
      (kotSale as any).displayLabel = liveOrder.displayLabel;

      setCurrentKOT(kotSale);
      setShowKOTModal(true);
      
      // Clear cart and reset form
      setCart([]);
      setSelectedTable(null);
      setCustomerName('');
      setAppliedCoupon(null);
      setCouponCode('');
      
      // Reload data
      loadData();
    } catch (error) {
      console.error('Error generating KOT:', error);
      alert('Error generating KOT');
    }
  };

  const addKOTToExistingOrder = async (orderId: string) => {
    if (cart.length === 0) return;

    try {
      const result = await dataService.addKOTToOrder(orderId, cart);
      if (result) {
        // Create a mock Sale object for KOT display
        const kotSale: Sale = {
          id: result.kot.id,
          orderNumber: result.order.orderNumber,
          date: new Date(),
          items: cart.map(cartItem => ({
            menuItem: cartItem.menuItem,
            quantity: cartItem.quantity,
            subtotal: calculateItemPrice(cartItem) * cartItem.quantity
          })),
          subtotal: calculateSubtotal(),
          tax: calculateTax(),
          total: calculateTotal(),
          cashier: user?.name || 'Unknown',
          paymentMode: 'Cash', // Placeholder
          tableNumber: result.order.tableNumber || undefined
        };

        // Add additional properties for KOT display
        (kotSale as any).customerName = result.order.customerName;
        (kotSale as any).displayLabel = result.order.displayLabel;
        (kotSale as any).isAdditionalKOT = true;

        setCurrentKOT(kotSale);
        setShowKOTModal(true);
        
        // Clear cart and reset form
        setCart([]);
        setSelectedTable(null);
        setCustomerName('');
        setAppliedCoupon(null);
        setCouponCode('');
        
        // Reload data
        loadData();
      }
    } catch (error) {
      console.error('Error adding KOT to order:', error);
      alert('Error adding KOT to order');
    }
  };

  if (loading) {
    return (
      <div className="p-8">
        <div className="animate-pulse">
          <div className="h-8 bg-gray-200 rounded w-1/4 mb-8"></div>
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
            <div className="lg:col-span-2">
              <div className="h-96 bg-gray-200 rounded-xl"></div>
            </div>
            <div className="h-96 bg-gray-200 rounded-xl"></div>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="p-8">
      <div className="flex justify-between items-center mb-8">
        <div>
          <h1 className="text-3xl font-bold text-gray-900 mb-2">POS Billing System</h1>
          <p className="text-gray-600">Process orders and manage billing</p>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        {/* Menu Items */}
        <div className="lg:col-span-2">
          <div className="bg-white rounded-xl shadow-sm border border-gray-100 p-6">
            <div className="flex flex-col md:flex-row gap-4 mb-6">
              <div className="flex-1">
                <div className="relative">
                  <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 w-5 h-5" />
                  <input
                    type="text"
                    placeholder="Search menu items..."
                    value={searchTerm}
                    onChange={(e) => setSearchTerm(e.target.value)}
                    className="w-full pl-10 pr-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-purple-500 focus:border-purple-500"
                  />
                </div>
              </div>
              <div className="flex space-x-2 overflow-x-auto">
                {categories.map((category) => (
                  <button
                    key={category}
                    onClick={() => setSelectedCategory(category)}
                    className={`px-4 py-2 rounded-lg font-medium whitespace-nowrap transition-colors ${
                      selectedCategory === category
                        ? 'bg-gradient-to-r from-purple-500 to-pink-600 text-white'
                        : 'bg-gray-100 text-gray-600 hover:bg-gray-200'
                    }`}
                  >
                    {category}
                  </button>
                ))}
              </div>
            </div>

            <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4 max-h-[600px] overflow-y-auto">
              {filteredItems.map((item) => (
                <button
                  key={item.id}
                  onClick={() => handleItemClick(item)}
                  className="bg-white border border-gray-200 rounded-xl p-4 hover:shadow-md hover:border-purple-300 transition-all duration-200 text-left group"
                >
                  <div className="text-2xl mb-2 group-hover:scale-110 transition-transform duration-200">
                    {getFoodIcon(item.name, item.category)}
                  </div>
                  <h3 className="font-semibold text-gray-900 text-sm mb-1 line-clamp-2">{item.name}</h3>
                  <p className="text-xs text-gray-500 mb-2">{item.category}</p>
                  <p className="text-lg font-bold text-purple-600">₹{item.price}</p>
                </button>
              ))}
            </div>

            {filteredItems.length === 0 && (
              <div className="text-center py-12">
                <p className="text-gray-500 text-lg">No items found</p>
                <p className="text-gray-400 text-sm mt-1">Try adjusting your search or filters</p>
              </div>
            )}
          </div>
        </div>

        {/* Cart and Order Management */}
        <div className="space-y-6">
          {/* Order Details */}
          <div className="bg-white rounded-xl shadow-sm border border-gray-100 p-6">
            <h2 className="text-lg font-semibold text-gray-900 mb-4">Order Details</h2>
            
            <div className="space-y-4 mb-6">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  <User className="w-4 h-4 inline mr-1" />
                  Customer Name (Optional)
                </label>
                <input
                  type="text"
                  value={customerName}
                  onChange={(e) => setCustomerName(e.target.value)}
                  placeholder="Enter customer name"
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-purple-500 focus:border-purple-500"
                />
              </div>
              
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  <Table className="w-4 h-4 inline mr-1" />
                  Table Number (Optional)
                </label>
                <input
                  type="number"
                  value={selectedTable || ''}
                  onChange={(e) => setSelectedTable(e.target.value ? parseInt(e.target.value) : null)}
                  placeholder="Enter table number"
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-purple-500 focus:border-purple-500"
                />
              </div>
            </div>
          </div>

          {/* Cart */}
          <div className="bg-white rounded-xl shadow-sm border border-gray-100 p-6">
            <div className="flex items-center justify-between mb-4">
              <h2 className="text-lg font-semibold text-gray-900">Cart</h2>
              <span className="bg-purple-100 text-purple-800 px-2 py-1 rounded-full text-sm font-medium">
                {cart.length} items
              </span>
            </div>

            <div className="space-y-3 max-h-64 overflow-y-auto mb-6">
              {cart.map((item) => (
                <div key={item.id} className="flex items-center justify-between p-3 bg-gray-50 rounded-lg">
                  <div className="flex-1">
                    <h4 className="font-medium text-gray-900 text-sm">{item.menuItem.name}</h4>
                    {item.selectedVariation && (
                      <p className="text-xs text-gray-600">Size: {item.selectedVariation.name}</p>
                    )}
                    {item.selectedAddons && item.selectedAddons.length > 0 && (
                      <p className="text-xs text-gray-600">
                        Add-ons: {item.selectedAddons.map(addon => addon.name).join(', ')}
                      </p>
                    )}
                    {item.modifiers && (
                      <p className="text-xs text-gray-600">Note: {item.modifiers}</p>
                    )}
                    <p className="text-sm font-semibold text-purple-600">₹{calculateItemPrice(item)}</p>
                  </div>
                  <div className="flex items-center space-x-2">
                    <button
                      onClick={() => updateCartItemQuantity(item.id, item.quantity - 1)}
                      className="p-1 text-gray-400 hover:text-gray-600 hover:bg-gray-200 rounded"
                    >
                      <Minus className="w-4 h-4" />
                    </button>
                    <span className="font-medium text-gray-900 min-w-[2rem] text-center">{item.quantity}</span>
                    <button
                      onClick={() => updateCartItemQuantity(item.id, item.quantity + 1)}
                      className="p-1 text-gray-400 hover:text-gray-600 hover:bg-gray-200 rounded"
                    >
                      <Plus className="w-4 h-4" />
                    </button>
                    <button
                      onClick={() => removeFromCart(item.id)}
                      className="p-1 text-red-400 hover:text-red-600 hover:bg-red-50 rounded ml-2"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>
                </div>
              ))}
            </div>

            {cart.length === 0 && (
              <div className="text-center py-8">
                <ShoppingCart className="w-12 h-12 text-gray-400 mx-auto mb-3" />
                <p className="text-gray-500">Cart is empty</p>
                <p className="text-gray-400 text-sm">Add items from the menu</p>
              </div>
            )}

            {/* Coupon Section */}
            {cart.length > 0 && (
              <div className="border-t pt-4 mb-4">
                <div className="flex items-center space-x-2 mb-2">
                  <Tag className="w-4 h-4 text-gray-500" />
                  <span className="text-sm font-medium text-gray-700">Coupon Code</span>
                </div>
                {!appliedCoupon ? (
                  <div className="flex space-x-2">
                    <input
                      type="text"
                      value={couponCode}
                      onChange={(e) => setCouponCode(e.target.value)}
                      placeholder="Enter coupon code"
                      className="flex-1 px-3 py-2 text-sm border border-gray-300 rounded-lg focus:ring-2 focus:ring-purple-500 focus:border-purple-500"
                    />
                    <button
                      onClick={applyCoupon}
                      className="px-4 py-2 bg-purple-600 text-white text-sm rounded-lg hover:bg-purple-700 transition-colors"
                    >
                      Apply
                    </button>
                  </div>
                ) : (
                  <div className="flex items-center justify-between p-2 bg-green-50 rounded-lg border border-green-200">
                    <div>
                      <span className="text-sm font-medium text-green-800">{appliedCoupon.code}</span>
                      <p className="text-xs text-green-600">
                        {appliedCoupon.type === 'percentage' 
                          ? `${appliedCoupon.value}% off` 
                          : `₹${appliedCoupon.value} off`
                        }
                      </p>
                    </div>
                    <button
                      onClick={removeCoupon}
                      className="text-green-600 hover:text-green-800"
                    >
                      <X className="w-4 h-4" />
                    </button>
                  </div>
                )}
              </div>
            )}

            {/* Order Summary */}
            {cart.length > 0 && (
              <div className="border-t pt-4 space-y-2">
                <div className="flex justify-between text-sm">
                  <span>Subtotal:</span>
                  <span>₹{calculateSubtotal().toFixed(2)}</span>
                </div>
                {appliedCoupon && (
                  <div className="flex justify-between text-sm text-green-600">
                    <span>Discount ({appliedCoupon.code}):</span>
                    <span>-₹{calculateDiscount().toFixed(2)}</span>
                  </div>
                )}
                <div className="flex justify-between text-lg font-bold border-t pt-2">
                  <span>Total:</span>
                  <span className="text-purple-600">₹{calculateTotal().toFixed(2)}</span>
                </div>
                <div className="text-xs text-gray-500 mt-1 text-center">
                  Total price includes GST (5%)
                </div>
              </div>
            )}

            {/* Action Buttons */}
            {cart.length > 0 && (
              <div className="mt-6 space-y-3">
                <button
                  onClick={generateKOT}
                  className="w-full flex items-center justify-center space-x-2 bg-gradient-to-r from-orange-500 to-red-600 hover:from-orange-600 hover:to-red-700 text-white py-3 px-4 rounded-lg font-medium transition-all duration-200 shadow-lg hover:shadow-xl"
                >
                  <ChefHat className="w-5 h-5" />
                  <span>Generate KOT</span>
                </button>
                
                <div className="grid grid-cols-3 gap-2">
                  <button
                    onClick={() => processPayment('Cash')}
                    className="flex flex-col items-center justify-center space-y-1 bg-green-600 hover:bg-green-700 text-white py-3 px-2 rounded-lg font-medium transition-colors text-sm"
                  >
                    <Banknote className="w-5 h-5" />
                    <span>Cash</span>
                  </button>
                  <button
                    onClick={() => processPayment('Card')}
                    className="flex flex-col items-center justify-center space-y-1 bg-blue-600 hover:bg-blue-700 text-white py-3 px-2 rounded-lg font-medium transition-colors text-sm"
                  >
                    <CreditCard className="w-5 h-5" />
                    <span>Card</span>
                  </button>
                  <button
                    onClick={() => processPayment('UPI/Online')}
                    className="flex flex-col items-center justify-center space-y-1 bg-purple-600 hover:bg-purple-700 text-white py-3 px-2 rounded-lg font-medium transition-colors text-sm"
                  >
                    <Smartphone className="w-5 h-5" />
                    <span>UPI</span>
                  </button>
                </div>
              </div>
            )}
          </div>
        </div>
      </div>

      {/* Modals */}
      {showBillModal && currentSale && (
        <BillModal
          sale={currentSale}
          isOpen={showBillModal}
          onClose={() => {
            setShowBillModal(false);
            setCurrentSale(null);
          }}
        />
      )}

      {showKOTModal && currentKOT && (
        <KOTModal
          sale={currentKOT}
          isOpen={showKOTModal}
          onClose={() => {
            setShowKOTModal(false);
            setCurrentKOT(null);
          }}
          isLiveOrder={true}
        />
      )}

      {showCustomizationModal && (
        <ItemCustomizationModal
          item={selectedMenuItem}
          isOpen={showCustomizationModal}
          onClose={() => {
            setShowCustomizationModal(false);
            setSelectedMenuItem(null);
          }}
          onAddToCart={addToCart}
        />
      )}
    </div>
  );
};

export default POSPage;