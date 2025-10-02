import React, { useState } from 'react';
import { X, Plus, Minus } from 'lucide-react';
import { MenuItem, ItemVariation, ItemAddon } from '../types';

// Safe demo data to prevent crashes
const demoVariations: ItemVariation[] = [
  { id: "small", name: "Small", price: 0 },
  { id: "medium", name: "Medium", price: 50 },
  { id: "large", name: "Large", price: 100 }
];

const demoAddons: ItemAddon[] = [
  { id: "extra_cheese", name: "Extra Cheese", price: 30 },
  { id: "extra_sauce", name: "Extra Sauce", price: 20 },
  { id: "special_prep", name: "Special Preparation", price: 25 }
];

interface ItemCustomizationModalProps {
  item: MenuItem | null;
  isOpen: boolean;
  onClose: () => void;
  onAddToCart: (
    item: MenuItem,
    quantity: number,
    selectedVariation?: ItemVariation,
    selectedAddons?: ItemAddon[],
    modifiers?: string
  ) => void;
}

const ItemCustomizationModal: React.FC<ItemCustomizationModalProps> = ({
  item,
  isOpen,
  onClose,
  onAddToCart
}) => {
  // Safe fallbacks for variations and addons
  const safeVariations = (item?.variations && item.variations.length > 0) ? item.variations : demoVariations;
  const safeAddons = (item?.addons && item.addons.length > 0) ? item.addons : demoAddons;
  
  const [quantity, setQuantity] = useState(1);
  const [selectedVariation, setSelectedVariation] = useState<ItemVariation | undefined>(
    safeVariations[0]
  );
  const [selectedAddons, setSelectedAddons] = useState<ItemAddon[]>([]);
  const [modifiers, setModifiers] = useState('');

  if (!isOpen) return null;

  // Show fallback message if no item is provided
  if (!item) {
    return (
      <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
        <div className="bg-white rounded-xl shadow-2xl max-w-md w-full">
          <div className="bg-gradient-to-r from-[#5C6DF8] to-[#7A2FF7] text-white p-6 rounded-t-xl">
            <div className="flex justify-between items-center">
              <h2 className="text-xl font-semibold">No Item Selected</h2>
              <button
                onClick={onClose}
                className="text-white/80 hover:text-white transition-colors"
              >
                <X className="w-6 h-6" />
              </button>
            </div>
          </div>
          <div className="p-6 text-center">
            <p className="text-gray-600 mb-4">No item was selected for customization.</p>
            <button
              onClick={onClose}
              className="px-4 py-2 bg-gray-500 text-white rounded-lg hover:bg-gray-600 transition-colors"
            >
              Close
            </button>
          </div>
        </div>
      </div>
    );
  }

  const handleAddonToggle = (addon: ItemAddon) => {
    setSelectedAddons(prev => {
      const exists = prev.find(a => a.id === addon.id);
      if (exists) {
        return prev.filter(a => a.id !== addon.id);
      } else {
        return [...prev, addon];
      }
    });
  };

  const calculateTotalPrice = () => {
    let total = item?.price || 0;
    if (selectedVariation) {
      total += selectedVariation.price;
    }
    selectedAddons.forEach(addon => {
      total += addon.price;
    });
    return total * quantity;
  };

  const handleAddToCart = () => {
    if (!item) return;
    // For customization modal, we respect the selected quantity
    onAddToCart(item, quantity, selectedVariation, selectedAddons, modifiers);
    onClose();
    // Reset form
    setQuantity(1);
    setSelectedVariation(safeVariations[0]);
    setSelectedAddons([]);
    setModifiers('');
  };

  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
      <div className="bg-white rounded-xl shadow-2xl max-w-md w-full max-h-[90vh] overflow-y-auto">
        <div className="bg-gradient-to-r from-[#5C6DF8] to-[#7A2FF7] text-white p-6 rounded-t-xl">
          <div className="flex justify-between items-center">
            <div>
              <h2 className="text-xl font-semibold">{item?.name || 'Unknown Item'}</h2>
              <p className="text-white/80 text-sm mt-1">{item?.description || 'No description available'}</p>
            </div>
            <button
              onClick={onClose}
              className="text-white/80 hover:text-white transition-colors"
            >
              <X className="w-6 h-6" />
            </button>
          </div>
        </div>
        
        <div className="p-6 space-y-6">
          {/* Variations */}
          {safeVariations && safeVariations.length > 0 && (
            <div>
              <h3 className="font-semibold text-gray-900 mb-3">Size/Variation</h3>
              <div className="space-y-2">
                {safeVariations.map((variation) => (
                  <label key={variation.id} className="flex items-center space-x-3 cursor-pointer">
                    <input
                      type="radio"
                      name="variation"
                      checked={selectedVariation?.id === variation.id}
                      onChange={() => setSelectedVariation(variation)}
                      className="text-[#7A2FF7] focus:ring-[#7A2FF7]"
                    />
                    <span className="flex-1 text-gray-700">{variation.name}</span>
                    <span className="text-gray-600">
                      {variation.price > 0 ? `+₹${variation.price}` : 'Free'}
                    </span>
                  </label>
                ))}
              </div>
            </div>
          )}

          {/* Addons */}
          {safeAddons && safeAddons.length > 0 && (
            <div>
              <h3 className="font-semibold text-gray-900 mb-3">Add-ons</h3>
              <div className="space-y-2">
                {safeAddons.map((addon) => (
                  <label key={addon.id} className="flex items-center space-x-3 cursor-pointer">
                    <input
                      type="checkbox"
                      checked={selectedAddons.some(a => a.id === addon.id)}
                      onChange={() => handleAddonToggle(addon)}
                      className="text-[#7A2FF7] focus:ring-[#7A2FF7] rounded"
                    />
                    <span className="flex-1 text-gray-700">{addon.name}</span>
                    <span className="text-gray-600">+₹{addon.price}</span>
                  </label>
                ))}
              </div>
            </div>
          )}

          {/* Modifiers */}
          <div>
            <h3 className="font-semibold text-gray-900 mb-3">Special Instructions</h3>
            <textarea
              value={modifiers}
              onChange={(e) => setModifiers(e.target.value)}
              placeholder="Any special requests? (e.g., extra spicy, no onions)"
              className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-[#7A2FF7] focus:border-[#7A2FF7] resize-none"
              rows={3}
            />
          </div>

          {/* Quantity */}
          <div>
            <h3 className="font-semibold text-gray-900 mb-3">Quantity</h3>
            <div className="flex items-center space-x-4">
              <button
                onClick={() => setQuantity(Math.max(1, quantity - 1))}
                className="p-2 text-gray-400 hover:text-gray-600 hover:bg-gray-100 rounded-lg transition-colors"
              >
                <Minus className="w-4 h-4" />
              </button>
              <span className="text-xl font-semibold text-gray-900 min-w-[3rem] text-center">
                {quantity}
              </span>
              <button
                onClick={() => setQuantity(quantity + 1)}
                className="p-2 text-gray-400 hover:text-gray-600 hover:bg-gray-100 rounded-lg transition-colors"
              >
                <Plus className="w-4 h-4" />
              </button>
            </div>
          </div>

          {/* Price Summary */}
          <div className="bg-gray-50 rounded-lg p-4">
            <div className="space-y-2 text-sm">
              <div className="flex justify-between">
                <span>Base Price:</span>
                <span>₹{item?.price || 0}</span>
              </div>
              {selectedVariation && selectedVariation.price > 0 && (
                <div className="flex justify-between">
                  <span>{selectedVariation.name}:</span>
                  <span>+₹{selectedVariation.price}</span>
                </div>
              )}
              {selectedAddons.map(addon => (
                <div key={addon.id} className="flex justify-between">
                  <span>{addon.name}:</span>
                  <span>+₹{addon.price}</span>
                </div>
              ))}
              <div className="flex justify-between">
                <span>Quantity:</span>
                <span>×{quantity}</span>
              </div>
              <div className="flex justify-between font-semibold text-lg pt-2 border-t">
                <span>Total:</span>
                <span className="text-green-600">₹{calculateTotalPrice()}</span>
              </div>
            </div>
          </div>

          {/* Action Buttons */}
          <div className="flex space-x-4">
            <button
              onClick={onClose}
              className="flex-1 px-4 py-3 border border-gray-300 text-gray-700 rounded-lg hover:bg-gray-50 transition-colors font-medium"
            >
              Cancel
            </button>
            <button
              onClick={handleAddToCart}
              className="flex-1 bg-gradient-to-r from-[#5C6DF8] to-[#7A2FF7] text-white px-4 py-3 rounded-lg hover:shadow-lg transition-all duration-200 font-medium"
            >
              Add to Cart - ₹{calculateTotalPrice()}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};

export default ItemCustomizationModal;