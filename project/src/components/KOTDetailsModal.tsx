import React from 'react';
import { X, ChefHat, Clock, User, Table as TableIcon } from 'lucide-react';
import { LiveOrder, KOT } from '../types';

interface KOTDetailsModalProps {
  order: LiveOrder;
  isOpen: boolean;
  onClose: () => void;
}

const KOTDetailsModal: React.FC<KOTDetailsModalProps> = ({
  order,
  isOpen,
  onClose
}) => {
  if (!isOpen) return null;

  const calculateKOTItemPrice = (item: any) => {
    let price = item.menuItem.price;
    if (item.selectedVariation) {
      price += item.selectedVariation.price;
    }
    if (item.selectedAddons) {
      price += item.selectedAddons.reduce((sum: number, addon: any) => sum + addon.price, 0);
    }
    return price;
  };

  const calculateOrderTotal = () => {
    return order.kots.reduce((sum, kot) => sum + kot.total, 0);
  };

  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
      <div className="bg-white rounded-xl shadow-2xl max-w-2xl w-full max-h-[90vh] overflow-y-auto">
        <div className="bg-gradient-to-r from-[#5C6DF8] to-[#7A2FF7] text-white p-6 rounded-t-xl">
          <div className="flex justify-between items-center">
            <div>
              <h2 className="text-xl font-semibold">Order Details</h2>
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
        
        <div className="p-6">
          {/* Order Summary */}
          <div className="bg-gray-50 rounded-lg p-4 mb-6">
            <div className="grid grid-cols-2 gap-4 text-sm">
              <div className="flex items-center">
                <Clock className="w-4 h-4 mr-2 text-gray-500" />
                <span>Created: {new Date(order.createdAt).toLocaleString()}</span>
              </div>
              {order.tableNumber && (
                <div className="flex items-center">
                  <TableIcon className="w-4 h-4 mr-2 text-gray-500" />
                  <span>Table: {order.tableNumber}</span>
                </div>
              )}
              {order.customerName && (
                <div className="flex items-center">
                  <User className="w-4 h-4 mr-2 text-gray-500" />
                  <span>Customer: {order.customerName}</span>
                </div>
              )}
              <div className="flex items-center">
                <ChefHat className="w-4 h-4 mr-2 text-gray-500" />
                <span>KOTs: {order.kots.length}</span>
              </div>
            </div>
          </div>

          {/* KOTs */}
          <div className="space-y-6">
            {order.kots.map((kot, kotIndex) => (
              <div key={kot.id} className="border border-gray-200 rounded-lg overflow-hidden">
                <div className="bg-gradient-to-r from-orange-100 to-red-100 p-4 border-b">
                  <div className="flex justify-between items-center">
                    <div>
                      <h3 className="font-semibold text-gray-900">{kot.kotNumber}</h3>
                      <p className="text-sm text-gray-600">
                        Generated: {kot.createdAt ? new Date(kot.createdAt).toLocaleString() : 'Unknown'}
                      </p>
                    </div>
                    <div className="text-right">
                      <p className="text-lg font-bold text-orange-600">₹{kot.total.toFixed(2)}</p>
                      <span className={`inline-block px-2 py-1 rounded-full text-xs font-medium ${
                        kot.status === 'active' 
                          ? 'bg-green-100 text-green-800' 
                          : 'bg-gray-100 text-gray-800'
                      }`}>
                        {kot.status}
                      </span>
                    </div>
                  </div>
                </div>

                <div className="p-4">
                  <h4 className="font-medium text-gray-900 mb-3">Items:</h4>
                  <div className="space-y-3">
                    {kot.items.map((item, itemIndex) => (
                      <div key={itemIndex} className="bg-gray-50 rounded-lg p-3">
                        <div className="flex justify-between items-start">
                          <div className="flex-1">
                            <h5 className="font-medium text-gray-900">{item.menuItem.name}</h5>
                            <p className="text-sm text-gray-600">{item.menuItem.category}</p>
                            
                            {/* Variations */}
                            {item.selectedVariation && (
                              <div className="mt-1">
                                <span className="inline-block bg-blue-100 text-blue-800 px-2 py-1 rounded-full text-xs font-medium">
                                  Size: {item.selectedVariation.name}
                                  {item.selectedVariation.price > 0 && ` (+₹${item.selectedVariation.price})`}
                                </span>
                              </div>
                            )}
                            
                            {/* Add-ons */}
                            {item.selectedAddons && item.selectedAddons.length > 0 && (
                              <div className="mt-1 space-x-1">
                                {item.selectedAddons.map((addon, addonIndex) => (
                                  <span key={addonIndex} className="inline-block bg-green-100 text-green-800 px-2 py-1 rounded-full text-xs font-medium">
                                    {addon.name} (+₹{addon.price})
                                  </span>
                                ))}
                              </div>
                            )}
                            
                            {/* Modifiers */}
                            {item.modifiers && (
                              <div className="mt-1">
                                <span className="inline-block bg-yellow-100 text-yellow-800 px-2 py-1 rounded-full text-xs font-medium">
                                  Note: {item.modifiers}
                                </span>
                              </div>
                            )}
                            
                            <div className="mt-2 text-sm text-gray-600">
                              <span>Base Price: ₹{item.menuItem.price}</span>
                              <span className="mx-2">•</span>
                              <span>Final Price: ₹{calculateKOTItemPrice(item)}</span>
                            </div>
                          </div>
                          
                          <div className="text-right ml-4">
                            <p className="text-lg font-bold text-gray-900">×{item.quantity}</p>
                            <p className="text-sm font-semibold text-[#7A2FF7]">
                              ₹{(calculateKOTItemPrice(item) * item.quantity).toFixed(2)}
                            </p>
                          </div>
                        </div>
                      </div>
                    ))}
                  </div>

                  {/* KOT Totals */}
                  <div className="mt-4 pt-3 border-t border-gray-200">
                    <div className="space-y-1 text-sm">
                      <div className="flex justify-between">
                        <span>Subtotal:</span>
                        <span>₹{kot.subtotal.toFixed(2)}</span>
                      </div>
                      <div className="flex justify-between font-semibold text-base border-t pt-1">
                        <span>KOT Total:</span>
                        <span className="text-[#7A2FF7]">₹{kot.total.toFixed(2)}</span>
                      </div>
                      <div className="text-xs text-gray-500 mt-1 text-center">
                        Total price includes GST (5%)
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            ))}
          </div>

          {/* Order Total */}
          <div className="mt-6 bg-gradient-to-r from-[#5C6DF8] to-[#7A2FF7] text-white p-4 rounded-lg">
            <div className="flex justify-between items-center">
              <span className="text-lg font-semibold">Order Total:</span>
              <span className="text-2xl font-bold">₹{calculateOrderTotal().toFixed(2)}</span>
            </div>
            {order.discount && (
              <div className="mt-2 text-white/80 text-sm">
                Discount Applied: {order.discount.couponCode || 'Manual'} - 
                {order.discount.type === 'percentage' ? `${order.discount.value}%` : `₹${order.discount.value}`}
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};

export default KOTDetailsModal;