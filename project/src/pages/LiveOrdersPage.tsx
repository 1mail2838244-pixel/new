import React, { useState, useEffect } from 'react';
import { 
  Clock, 
  Plus, 
  Receipt, 
  X, 
  CreditCard, 
  Banknote, 
  Smartphone,
  ChefHat,
  User,
  Table as TableIcon,
  Calendar,
  Eye,
  Trash2
} from 'lucide-react';
import { LiveOrder } from '../types';
import { dataService } from '../services/dataService';
import { authService } from '../services/authService';
import BillModal from '../components/BillModal';
import { AddItemsModal } from '../components/AddItemsModal';
import OrderDeletionModal from '../components/OrderDeletionModal';
import KOTDetailsModal from '../components/KOTDetailsModal';
import { Sale } from '../types';

const LiveOrdersPage: React.FC = () => {
  const [liveOrders, setLiveOrders] = useState<LiveOrder[]>([]);
  const [selectedLiveOrder, setSelectedLiveOrder] = useState<LiveOrder | null>(null);
  const [showBillModal, setShowBillModal] = useState(false);
  const [currentSale, setCurrentSale] = useState<Sale | null>(null);
  const [showAddItemsModal, setShowAddItemsModal] = useState(false);
  const [showDeletionModal, setShowDeletionModal] = useState(false);
  const [showDetailsModal, setShowDetailsModal] = useState(false);
  const [selectedOrderForAction, setSelectedOrderForAction] = useState<LiveOrder | null>(null);
  const [loading, setLoading] = useState(true);

  const user = authService.getCurrentUser();

  useEffect(() => {
    loadLiveOrders();
  }, []);

  const loadLiveOrders = async () => {
    try {
      const orders = await dataService.getLiveOrders();
      setLiveOrders(orders);
    } catch (error) {
      console.error('Error loading live orders:', error);
    } finally {
      setLoading(false);
    }
  };

  const addKOTToExistingOrder = async (orderId: string) => {
    const order = liveOrders.find(o => o.id === orderId);
    if (order) {
      setSelectedOrderForAction(order);
      setShowAddItemsModal(true);
    }
  };

  const settleOrder = async (orderId: string, paymentMode: 'Cash' | 'Card' | 'UPI/Online') => {
    try {
      const sale = await dataService.settleLiveOrder(orderId, user?.name || 'Unknown', paymentMode);
      if (sale) {
        setCurrentSale(sale);
        setShowBillModal(true);
        setSelectedLiveOrder(null);
        loadLiveOrders();
      }
    } catch (error) {
      console.error('Error settling order:', error);
      alert('Error settling order');
    }
  };

  const deleteOrder = async (orderId: string) => {
    const order = liveOrders.find(o => o.id === orderId);
    if (order) {
      setSelectedOrderForAction(order);
      setShowDeletionModal(true);
    }
  };

  const handleConfirmDelete = async (password: string, reason: string) => {
    if (!selectedOrderForAction) return;
    
    try {
      await dataService.deleteLiveOrderWithReason(
        selectedOrderForAction.id,
        user?.name || 'Unknown',
        reason
      );
      setShowDeletionModal(false);
      setSelectedOrderForAction(null);
      setSelectedLiveOrder(null);
      loadLiveOrders();
    } catch (error) {
      console.error('Error deleting order:', error);
      alert('Error deleting order');
    }
  };

  const handleViewDetails = (order: LiveOrder) => {
    setSelectedOrderForAction(order);
    setShowDetailsModal(true);
  };

  const handleItemsAdded = () => {
    loadLiveOrders();
    setShowAddItemsModal(false);
    setSelectedOrderForAction(null);
  };

  const activeOrders = liveOrders.filter(order => order.status === 'active');

  if (loading) {
    return (
      <div className="p-8">
        <div className="animate-pulse">
          <div className="h-8 bg-gray-200 rounded w-1/4 mb-8"></div>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {[...Array(6)].map((_, i) => (
              <div key={i} className="h-48 bg-gray-200 rounded-xl"></div>
            ))}
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="p-8">
      <div className="mb-8">
        <div className="bg-gradient-to-r from-orange-500 to-red-600 text-white p-6 rounded-xl shadow-lg">
          <h1 className="text-3xl font-bold mb-2">Live Orders</h1>
          <p className="text-white/90">Monitor and manage active orders</p>
          <div className="mt-4 flex items-center space-x-4">
            <div className="flex items-center space-x-2">
              <Clock className="w-5 h-5" />
              <span className="text-sm">Active Orders: {activeOrders.length}</span>
            </div>
            <div className="flex items-center space-x-2">
              <ChefHat className="w-5 h-5" />
              <span className="text-sm">Kitchen Orders</span>
            </div>
          </div>
        </div>
      </div>

      {activeOrders.length === 0 ? (
        <div className="bg-white rounded-xl shadow-sm border border-gray-100 p-12">
          <div className="text-center">
            <Clock className="w-16 h-16 text-gray-400 mx-auto mb-6" />
            <h2 className="text-2xl font-semibold text-gray-900 mb-2">No Active Orders</h2>
            <p className="text-gray-600 mb-6">
              All orders have been completed or no new orders have been placed yet.
            </p>
            <div className="flex justify-center">
              <a
                href="/pos"
                className="inline-flex items-center space-x-2 bg-gradient-to-r from-orange-500 to-red-600 hover:from-orange-600 hover:to-red-700 text-white px-6 py-3 rounded-lg transition-all duration-200 shadow-lg hover:shadow-xl"
              >
                <Plus className="w-5 h-5" />
                <span>Create New Order</span>
              </a>
            </div>
          </div>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {activeOrders.map((order) => (
            <div key={order.id} className="bg-white rounded-xl shadow-sm border border-gray-100 p-6 hover:shadow-md transition-shadow">
              <div className="flex items-center justify-between mb-4">
                <div>
                  <h3 className="font-semibold text-gray-900">{order.orderNumber}</h3>
                  <p className="text-sm text-gray-600">{order.displayLabel}</p>
                </div>
                <span className="bg-green-100 text-green-800 px-2 py-1 rounded-full text-xs font-medium">
                  Active
                </span>
              </div>

              <div className="space-y-2 mb-4">
                <div className="flex justify-between text-sm">
                  <span className="flex items-center">
                    <ChefHat className="w-4 h-4 mr-1" />
                    KOTs:
                  </span>
                  <span className="font-medium">{order.kots?.length || 0}</span>
                </div>
                <div className="flex justify-between text-sm">
                  <span className="flex items-center">
                    <Calendar className="w-4 h-4 mr-1" />
                    Created:
                  </span>
                  <span>{order.createdAt ? new Date(order.createdAt).toLocaleTimeString() : "--:--"}</span>
                </div>
                {order.tableNumber && (
                  <div className="flex justify-between text-sm">
                    <span className="flex items-center">
                      <TableIcon className="w-4 h-4 mr-1" />
                      Table:
                    </span>
                    <span>{order.tableNumber}</span>
                  </div>
                )}
                {order.customerName && (
                  <div className="flex justify-between text-sm">
                    <span className="flex items-center">
                      <User className="w-4 h-4 mr-1" />
                      Customer:
                    </span>
                    <span>{order.customerName}</span>
                  </div>
                )}
              </div>

              {/* KOT List */}
              {order.kots && order.kots.length > 0 && (
                <div className="mb-4">
                  <h4 className="text-sm font-medium text-gray-700 mb-2">KOTs:</h4>
                  <div className="space-y-1">
                    {order.kots.map((kot) => (
                      <div key={kot.id} className="flex justify-between items-center text-xs bg-gray-50 p-2 rounded">
                        <span className="font-medium">{kot.kotNumber}</span>
                        <span className="text-gray-500">
                          {kot.createdAt ? new Date(kot.createdAt).toLocaleTimeString() : "--:--"}
                        </span>
                      </div>
                    ))}
                  </div>
                </div>
              )}

              <div className="flex space-x-2">
                <button
                  onClick={() => handleViewDetails(order)}
                  className="flex items-center justify-center space-x-1 bg-blue-100 text-blue-700 py-2 px-3 rounded-lg hover:bg-blue-200 transition-colors text-sm"
                >
                  <Eye className="w-4 h-4" />
                  <span>Details</span>
                </button>
                <button
                  onClick={() => addKOTToExistingOrder(order.id)}
                  className="flex items-center justify-center space-x-1 bg-orange-100 text-orange-700 py-2 px-3 rounded-lg hover:bg-orange-200 transition-colors text-sm"
                >
                  <Plus className="w-4 h-4" />
                  <span>Add Items</span>
                </button>
              </div>
              
              <div className="flex space-x-2 mt-2">
                <button
                  onClick={() => setSelectedLiveOrder(order)}
                  className="flex-1 flex items-center justify-center space-x-1 bg-green-100 text-green-700 py-2 px-3 rounded-lg hover:bg-green-200 transition-colors text-sm"
                >
                  <Receipt className="w-4 h-4" />
                  <span>Settle Order</span>
                </button>
                <button
                  onClick={() => deleteOrder(order.id)}
                  className="flex items-center justify-center space-x-1 bg-red-100 text-red-700 py-2 px-3 rounded-lg hover:bg-red-200 transition-colors text-sm"
                >
                  <Trash2 className="w-4 h-4" />
                  <span>Delete</span>
                </button>
              </div>
            </div>
          ))}
        </div>
      )}

      {/* Live Order Settlement Modal */}
      {selectedLiveOrder && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-xl shadow-2xl max-w-md w-full">
            <div className="bg-gradient-to-r from-orange-500 to-red-600 text-white p-6 rounded-t-xl">
              <div className="flex justify-between items-center">
                <div>
                  <h2 className="text-xl font-semibold">Settle Order</h2>
                  <p className="text-white/80 text-sm mt-1">{selectedLiveOrder.orderNumber}</p>
                </div>
                <button
                  onClick={() => setSelectedLiveOrder(null)}
                  className="text-white/80 hover:text-white transition-colors"
                >
                  <X className="w-6 h-6" />
                </button>
              </div>
            </div>
            
            <div className="p-6">
              <div className="mb-6">
                <h3 className="font-semibold text-gray-900 mb-2">{selectedLiveOrder.displayLabel}</h3>
                <div className="space-y-1 text-sm text-gray-600">
                  <p>Order: {selectedLiveOrder.orderNumber}</p>
                  <p>KOTs: {selectedLiveOrder.kots?.length || 0}</p>
                  <p>Created: {selectedLiveOrder.createdAt ? new Date(selectedLiveOrder.createdAt).toLocaleString() : "Unknown"}</p>
                </div>
              </div>

              <div className="mb-6">
                <h4 className="font-medium text-gray-900 mb-3">Choose Payment Method:</h4>
                <div className="grid grid-cols-3 gap-3">
                  <button
                    onClick={() => settleOrder(selectedLiveOrder.id, 'Cash')}
                    className="flex flex-col items-center justify-center space-y-2 bg-green-100 hover:bg-green-200 text-green-700 py-4 px-3 rounded-lg font-medium transition-colors"
                  >
                    <Banknote className="w-6 h-6" />
                    <span className="text-sm">Cash</span>
                  </button>
                  <button
                    onClick={() => settleOrder(selectedLiveOrder.id, 'Card')}
                    className="flex flex-col items-center justify-center space-y-2 bg-blue-100 hover:bg-blue-200 text-blue-700 py-4 px-3 rounded-lg font-medium transition-colors"
                  >
                    <CreditCard className="w-6 h-6" />
                    <span className="text-sm">Card</span>
                  </button>
                  <button
                    onClick={() => settleOrder(selectedLiveOrder.id, 'UPI/Online')}
                    className="flex flex-col items-center justify-center space-y-2 bg-purple-100 hover:bg-purple-200 text-purple-700 py-4 px-3 rounded-lg font-medium transition-colors"
                  >
                    <Smartphone className="w-6 h-6" />
                    <span className="text-sm">UPI</span>
                  </button>
                </div>
              </div>

              <div className="flex space-x-3">
                <button
                  onClick={() => setSelectedLiveOrder(null)}
                  className="flex-1 px-4 py-2 border border-gray-300 text-gray-700 rounded-lg hover:bg-gray-50 transition-colors"
                >
                  Cancel
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Bill Modal */}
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

      {/* Add Items Modal */}
      {showAddItemsModal && selectedOrderForAction && (
        <AddItemsModal
          order={selectedOrderForAction}
          isOpen={showAddItemsModal}
          onClose={() => {
            setShowAddItemsModal(false);
            setSelectedOrderForAction(null);
          }}
          onItemsAdded={handleItemsAdded}
        />
      )}

      {/* Order Deletion Modal */}
      {showDeletionModal && selectedOrderForAction && (
        <OrderDeletionModal
          order={selectedOrderForAction}
          isOpen={showDeletionModal}
          onClose={() => {
            setShowDeletionModal(false);
            setSelectedOrderForAction(null);
          }}
          onConfirmDelete={handleConfirmDelete}
        />
      )}

      {/* KOT Details Modal */}
      {showDetailsModal && selectedOrderForAction && (
        <KOTDetailsModal
          order={selectedOrderForAction}
          isOpen={showDetailsModal}
          onClose={() => {
            setShowDetailsModal(false);
            setSelectedOrderForAction(null);
          }}
        />
      )}
    </div>
  );
};

export default LiveOrdersPage;