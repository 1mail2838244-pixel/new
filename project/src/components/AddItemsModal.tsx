import React, { useState, useEffect } from 'react';
import { X, Plus, Search } from 'lucide-react';
import { MenuItem, LiveOrder, CartItem, ItemVariation, ItemAddon } from '../types';
import { dataService } from '../services/dataService';
import { getFoodIcon } from '../utils/iconMapping';
import ItemCustomizationModal from './ItemCustomizationModal';

interface AddItemsModalProps {
  order: LiveOrder;
  isOpen: boolean;
  onClose: () => void;
  onItemsAdded: () => void;
}

const AddItemsModal: React.FC<AddItemsModalProps> = ({
  order,
  isOpen,
  onClose,
  onItemsAdded
}) => {
  const [menuItems, setMenuItems] = useState<MenuItem[]>([]);
  const [filteredItems, setFilteredItems] = useState<MenuItem[]>([]);
  const [cart, setCart] = useState<CartItem[]>([]);
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedCategory, setSelectedCategory] = useState('All');
  const [loading, setLoading] = useState(true);
  const [showCustomizationModal, setShowCustomizationModal] = useState(false);
  const [selectedMenuItem, setSelectedMenuItem] = useState<MenuItem | null>(null);

  useEffect(() => {
    if (isOpen) {
      loadMenuItems();
    }
  }, [isOpen]);

  useEffect(() => {
    filterItems();
  }, [menuItems, searchTerm, selectedCategory]);

  const loadMenuItems = async () => {
    try {
      const items = await dataService.getMenuItems();
      setMenuItems(items);
    } catch (error) {
      console.error('Error loading menu items:', error);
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
      filtered = filtered.filter(item =>
        item.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
        item.category.toLowerCase().includes(searchTerm.toLowerCase())
      );
    }

    setFilteredItems(filtered);
  };

  const categories = ['All', ...Array.from(new Set(menuItems.map(item => item.category)))];

  const handleItemClick = (item: MenuItem) => {
    if ((item.variations && item.variations.length > 0) || (item.addons && item.addons.length > 0)) {
      setSelectedMenuItem(item);
      setShowCustomizationModal(true);
    } else {
      addToCart(item); // Use default quantity of 1
    }
  };

  const addToCart = (
    item: MenuItem,
    quantity: number = 1,
    selectedVariation?: ItemVariation,
    selectedAddons?: ItemAddon[],
    modifiers?: string
  ) => {
    const cartItem: CartItem = {
      id: Date.now().toString(),
      menuItem: item,
      quantity,
      selectedVariation,
      selectedAddons,
      modifiers,
      tableNumber: order.tableNumber
    };

    setCart(prevCart => {
      const existingItemIndex = prevCart.findIndex(cartItem => 
        cartItem.menuItem.id === item.id &&
        cartItem.selectedVariation?.id === selectedVariation?.id &&
        JSON.stringify(cartItem.selectedAddons) === JSON.stringify(selectedAddons) &&
        cartItem.modifiers === modifiers
      );

      if (existingItemIndex > -1) {
        const updatedCart = [...prevCart];
        updatedCart[existingItemIndex].quantity += quantity;
        return updatedCart;
      } else {
        return [...prevCart, cartItem];
      }
    });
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

  const calculateTotal = () => {
    return cart.reduce((total, item) => {
      return total + (calculateItemPrice(item) * item.quantity);
    }, 0);
  };

  const handleAddItemsToOrder = async () => {
    if (cart.length === 0) return;

    try {
      await dataService.addKOTToOrder(order.id, cart);
      setCart([]);
      onItemsAdded();
      onClose();
    } catch (error) {
      console.error('Error adding items to order:', error);
      alert('Error adding items to order');
    }
  };

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
      <div className="bg-white rounded-xl shadow-2xl max-w-4xl w-full max-h-[90vh] overflow-hidden">
        <div className="bg-gradient-to-r from-[#5C6DF8] to-[#7A2FF7] text-white p-6">
          <div className="flex justify-between items-center">
            <div>
              <h2 className="text-xl font-semibold">Add Items to Order</h2>
              <p className="text-white/80 text-sm mt-1">{order.orderNumber} - {order.displayLabel}</p>
            </div>
            <button
              onClick={onClose}
              className="text-white/80 hover:text-white transition-colors"
            >
              <X className="w-6 h-6" />
            </button>
          </div>
        </div>

        <div className="flex h-[600px]">
          {/* Menu Items */}
          <div className="flex-1 p-6 overflow-y-auto">
            <div className="flex flex-col md:flex-row gap-4 mb-6">
              <div className="flex-1">
                <div className="relative">
                  <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 w-5 h-5" />
                  <input
                    type="text"
                    placeholder="Search menu items..."
                    value={searchTerm}
                    onChange={(e) => setSearchTerm(e.target.value)}
                    className="w-full pl-10 pr-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-[#7A2FF7] focus:border-[#7A2FF7]"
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
                        ? 'bg-gradient-to-r from-[#5C6DF8] to-[#7A2FF7] text-white'
                        : 'bg-gray-100 text-gray-600 hover:bg-gray-200'
                    }`}
                  >
                    {category}
                  </button>
                ))}
              </div>
            </div>

            <div className="grid grid-cols-2 md:grid-cols-3 gap-4">
              {filteredItems.map((item) => (
                <button
                  key={item.id}
                  onClick={() => handleItemClick(item)}
                  className="bg-white border border-gray-200 rounded-xl p-4 hover:shadow-md hover:border-[#7A2FF7] transition-all duration-200 text-left group"
                >
                  <div className="text-2xl mb-2 group-hover:scale-110 transition-transform duration-200">
                    {getFoodIcon(item.name, item.category)}
                  </div>
                  <h3 className="font-semibold text-gray-900 text-sm mb-1 line-clamp-2">{item.name}</h3>
                  <p className="text-xs text-gray-500 mb-2">{item.category}</p>
                  <p className="text-lg font-bold text-[#7A2FF7]">₹{item.price}</p>
                </button>
              ))}
            </div>
          </div>

          {/* Cart */}
          <div className="w-80 bg-gray-50 p-6 border-l">
            <h3 className="text-lg font-semibold text-gray-900 mb-4">Items to Add</h3>
            
            <div className="space-y-3 max-h-64 overflow-y-auto mb-6">
              {cart.map((item) => (
                <div key={item.id} className="bg-white p-3 rounded-lg border">
                  <div className="flex justify-between items-start">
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
                      <p className="text-sm font-semibold text-[#7A2FF7]">₹{calculateItemPrice(item)} × {item.quantity}</p>
                    </div>
                    <button
                      onClick={() => setCart(cart.filter(c => c.id !== item.id))}
                      className="text-red-400 hover:text-red-600"
                    >
                      <X className="w-4 h-4" />
                    </button>
                  </div>
                </div>
              ))}
            </div>

            {cart.length === 0 && (
              <div className="text-center py-8">
                <Plus className="w-12 h-12 text-gray-400 mx-auto mb-3" />
                <p className="text-gray-500">No items selected</p>
              </div>
            )}

            {cart.length > 0 && (
              <div className="space-y-4">
                <div className="bg-white p-4 rounded-lg border">
                  <div className="flex justify-between text-lg font-bold">
                    <span>Total:</span>
                    <span className="text-[#7A2FF7]">₹{calculateTotal().toFixed(2)}</span>
                  </div>
                  <div className="text-xs text-gray-500 mt-1 text-center">
                    Total price includes GST (5%)
                  </div>
                </div>
                
                <button
                  onClick={handleAddItemsToOrder}
                  className="w-full bg-gradient-to-r from-[#5C6DF8] to-[#7A2FF7] text-white py-3 px-4 rounded-lg font-medium hover:shadow-lg transition-all duration-200"
                >
                  Add Items to Order
                </button>
              </div>
            )}
          </div>
        </div>
      </div>

      {/* Item Customization Modal */}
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

export { AddItemsModal };