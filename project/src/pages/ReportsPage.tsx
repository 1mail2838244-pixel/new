import React, { useState, useEffect } from 'react';
import { BarChart3, TrendingUp, DollarSign, Package, AlertTriangle, ChevronDown, ChevronUp, CreditCard, Banknote, Calendar, Award, Trash2, FileText } from 'lucide-react';
import { Sale, InventoryItem, DeletedOrder } from '../types';
import { dataService } from '../services/dataService';
import { supabase } from '../services/supabaseService';

// Safe mock demo data to prevent crashes
const mockDemoOrders = [
  {
    id: "ORD-001",
    date: new Date("2025-01-26"),
    items: [
      {
        menuItem: { id: "1", name: "Paneer Tikka", category: "Main Course", price: 250 },
        quantity: 2,
        subtotal: 500
      },
      {
        menuItem: { id: "2", name: "Butter Naan", category: "Bread", price: 50 },
        quantity: 4,
        subtotal: 200
      }
    ],
    subtotal: 700,
    tax: 126,
    total: 826,
    cashier: "Demo Cashier",
    paymentMode: "Cash" as const
  },
  {
    id: "ORD-002",
    date: new Date("2025-01-26"),
    items: [
      {
        menuItem: { id: "3", name: "Chicken Biryani", category: "Main Course", price: 350 },
        quantity: 1,
        subtotal: 350
      },
      {
        menuItem: { id: "4", name: "Raita", category: "Sides", price: 80 },
        quantity: 2,
        subtotal: 160
      }
    ],
    subtotal: 510,
    tax: 91.8,
    total: 601.8,
    cashier: "Demo Cashier",
    paymentMode: "UPI/Online" as const
  },
  {
    id: "ORD-003",
    date: new Date("2025-01-25"),
    items: [
      {
        menuItem: { id: "5", name: "Masala Dosa", category: "South Indian", price: 180 },
        quantity: 3,
        subtotal: 540
      }
    ],
    subtotal: 540,
    tax: 97.2,
    total: 637.2,
    cashier: "Demo Cashier",
    paymentMode: "Card" as const
  }
];

const mockLowStockItems = [
  {
    id: "1",
    name: "Paneer",
    quantity: 5,
    unit: "kg",
    threshold: 10,
    lastUpdated: new Date()
  },
  {
    id: "2",
    name: "Basmati Rice",
    quantity: 2,
    unit: "kg",
    threshold: 5,
    lastUpdated: new Date()
  }
];

const ReportsPage: React.FC = () => {
  const [sales, setSales] = useState<Sale[]>([]);
  const [lowStockItems, setLowStockItems] = useState<InventoryItem[]>([]);
  const [deletedOrders, setDeletedOrders] = useState<DeletedOrder[]>([]);
  const [supabaseOrders, setSupabaseOrders] = useState<any[]>([]);
  const [supabaseDeletedOrders, setSupabaseDeletedOrders] = useState<any[]>([]);
  const [filteredOrders, setFilteredOrders] = useState<any[]>([]);
  const [expandedOrders, setExpandedOrders] = useState<Set<string>>(new Set());
  const [loading, setLoading] = useState(true);
  const [dataLoaded, setDataLoaded] = useState(false);

  useEffect(() => {
    loadReportData();
    
    // Fetch initial orders from Supabase orders table using dataService
    const fetchSupabaseOrders = async () => {
      try {
        const orders = await dataService.getOrders();
        
        if (orders && orders.length > 0) {
          // Filter orders to last 3 months
          const threeMonthsAgo = new Date();
          threeMonthsAgo.setMonth(threeMonthsAgo.getMonth() - 3);
          const recentOrders = orders.filter(o => new Date(o.created_at) >= threeMonthsAgo);
          
          const activeOrders = recentOrders.filter(order => order.status !== 'deleted');
          const deletedOrders = recentOrders.filter(order => order.status === 'deleted');
          
          setSupabaseOrders(activeOrders);
          setSupabaseDeletedOrders(deletedOrders);
          setFilteredOrders(recentOrders);
        }
      } catch (error) {
        console.log('Error fetching orders:', error);
        // This is expected if the table doesn't exist yet - no action needed
      }
    };
    
    fetchSupabaseOrders();
    
    // Subscribe to realtime changes (safe - won't crash if table doesn't exist)
    const channel = supabase
      .channel('orders-changes')
      .on('postgres_changes', {
        event: '*',
        schema: 'public',
        table: 'orders'
      }, (payload) => {
        console.log('Order change detected:', payload);
        
        if (payload.eventType === 'INSERT') {
          if (payload.new.status === 'deleted') {
            setSupabaseDeletedOrders(prev => [payload.new, ...prev]);
          } else {
            setSupabaseOrders(prev => [payload.new, ...prev]);
          }
          // Update filtered orders
          const threeMonthsAgo = new Date();
          threeMonthsAgo.setMonth(threeMonthsAgo.getMonth() - 3);
          if (new Date(payload.new.created_at) >= threeMonthsAgo) {
            setFilteredOrders(prev => [payload.new, ...prev]);
          }
        } else if (payload.eventType === 'UPDATE') {
          if (payload.new.status === 'deleted') {
            setSupabaseOrders(prev => prev.filter(order => order.id !== payload.new.id));
            setSupabaseDeletedOrders(prev => [payload.new, ...prev]);
          } else {
            setSupabaseOrders(prev => prev.map(order => 
              order.id === payload.new.id ? payload.new : order
            ));
          }
          // Update filtered orders
          const threeMonthsAgo = new Date();
          threeMonthsAgo.setMonth(threeMonthsAgo.getMonth() - 3);
          if (new Date(payload.new.created_at) >= threeMonthsAgo) {
            setFilteredOrders(prev => prev.map(order => 
              order.id === payload.new.id ? payload.new : order
            ));
          }
        } else if (payload.eventType === 'DELETE') {
          setSupabaseOrders(prev => prev.filter(order => order.id !== payload.old.id));
          setSupabaseDeletedOrders(prev => prev.filter(order => order.id !== payload.old.id));
          setFilteredOrders(prev => prev.filter(order => order.id !== payload.old.id));
        }
      })
      .subscribe();
    
    // Cleanup subscription on unmount
    return () => {
      supabase.removeChannel(channel);
    };
  }, []);

  const loadReportData = async () => {
    try {
      const [salesData, lowStock, deletedOrdersData] = await Promise.all([
        dataService.getSales(),
        dataService.getLowStockItems(),
        dataService.getDeletedOrders()
      ]);

      // Use real data if available, otherwise fall back to mock data
      if (salesData && salesData.length > 0) {
        setSales(salesData);
        setDataLoaded(true);
      } else {
        setSales(mockDemoOrders);
        setDataLoaded(false);
      }

      if (lowStock && lowStock.length > 0) {
        setLowStockItems(lowStock);
      } else {
        setLowStockItems(mockLowStockItems);
      }

      setDeletedOrders(deletedOrdersData || []);
    } catch (error) {
      console.error('Error loading report data:', error);
      // Fallback to mock data on error
      setSales(mockDemoOrders);
      setLowStockItems(mockLowStockItems);
      setDeletedOrders([]);
      setDataLoaded(false);
    } finally {
      setLoading(false);
    }
  };

  const toggleOrderExpansion = (orderId: string) => {
    const newExpanded = new Set(expandedOrders);
    if (newExpanded.has(orderId)) {
      newExpanded.delete(orderId);
    } else {
      newExpanded.add(orderId);
    }
    setExpandedOrders(newExpanded);
  };

  // Safe revenue calculations by payment mode
  const getRevenueByPaymentMode = () => {
    // Use filtered Supabase orders if available, otherwise fall back to sales data
    const safeOrders = filteredOrders.length > 0 ? filteredOrders : (sales || []);
    
    const cashRevenue = safeOrders
      .filter(order => order?.payment_mode === 'Cash' || order?.paymentMode === 'Cash')
      .reduce((sum, order) => sum + (order?.total_amount || order?.total || 0), 0);
    
    const onlineRevenue = safeOrders
      .filter(order => order?.payment_mode === 'Card' || order?.payment_mode === 'UPI/Online' || 
                      order?.paymentMode === 'Card' || order?.paymentMode === 'UPI/Online')
      .reduce((sum, order) => sum + (order?.total_amount || order?.total || 0), 0);
    
    const totalRevenue = cashRevenue + onlineRevenue;
    
    return { cashRevenue, onlineRevenue, totalRevenue };
  };

  // Safe most popular item calculation
  const getMostPopularItem = () => {
    const safeOrders = filteredOrders.length > 0 ? filteredOrders : (sales || []);
    const itemSales: { [key: string]: { name: string; quantity: number; revenue: number } } = {};
    
    safeOrders.forEach(sale => {
      // Handle both Supabase orders format and existing sales format
      const items = sale?.items || [];
      if (Array.isArray(items)) {
        items.forEach(item => {
          const itemId = item?.menuItem?.id || item?.id;
          const itemName = item?.menuItem?.name || item?.name;
          const quantity = item?.quantity || 0;
          const subtotal = item?.subtotal || (item?.price * quantity) || 0;
          
          if (itemId && itemName) {
            if (itemSales[itemId]) {
              itemSales[itemId].quantity += quantity;
              itemSales[itemId].revenue += subtotal;
            } else {
              itemSales[itemId] = {
                name: itemName,
                quantity: quantity,
                revenue: subtotal
              };
            }
          }
        });
      }
    });

    const sortedItems = Object.values(itemSales).sort((a, b) => b.quantity - a.quantity);
    return sortedItems[0] || { name: "Paneer Tikka", quantity: 6, revenue: 1500 };
  };

  const { cashRevenue, onlineRevenue, totalRevenue } = getRevenueByPaymentMode();
  const mostPopularItem = getMostPopularItem();
  // Combine Supabase deleted orders with existing deleted orders for display
  const allDeletedOrders = [...deletedOrders, ...supabaseDeletedOrders];

  if (loading) {
    return (
      <div className="p-8">
        <div className="animate-pulse">
          <div className="h-8 bg-gray-200 rounded w-1/4 mb-8"></div>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-8">
            {[...Array(3)].map((_, i) => (
              <div key={i} className="h-32 bg-gray-200 rounded-xl"></div>
            ))}
          </div>
          <div className="h-96 bg-gray-200 rounded-xl mb-8"></div>
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
            <div className="h-96 bg-gray-200 rounded-xl"></div>
            <div className="h-96 bg-gray-200 rounded-xl"></div>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="p-8">
      <div className="mb-8">
        <div className="bg-gradient-to-r from-[#5C6DF8] to-[#7A2FF7] text-white p-6 rounded-xl shadow-lg">
          <h1 className="text-3xl font-bold mb-2">Reports & Analytics</h1>
          <p className="text-white/90">Track your business performance and inventory insights</p>
          {!dataLoaded && (
            <p className="text-white/70 text-sm mt-2">📊 Showing demo data - Connect to see real analytics</p>
          )}
        </div>
      </div>

      {/* Deleted Orders Section */}
      <div className="bg-white rounded-xl shadow-sm border border-gray-100 mb-8">
        <div className="bg-gradient-to-r from-red-500 to-red-600 text-white p-6 rounded-t-xl">
          <div className="flex items-center justify-between">
            <h2 className="text-xl font-semibold">Deleted Orders</h2>
            <div className="flex items-center space-x-2">
              <Trash2 className="w-5 h-5" />
              <span className="text-sm bg-white/20 px-3 py-1 rounded-full backdrop-blur-sm">
                {allDeletedOrders.length} deleted
              </span>
            </div>
          </div>
        </div>
        
        {allDeletedOrders.length === 0 ? (
          <div className="text-center py-12">
            <div className="w-12 h-12 bg-green-100 rounded-full flex items-center justify-center mx-auto mb-4">
              <Package className="w-6 h-6 text-green-600" />
            </div>
            <p className="text-gray-600 font-medium">No deleted orders</p>
            <p className="text-gray-400 text-sm mt-1">All orders are properly managed</p>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full">
              <thead className="bg-gray-50 border-b border-gray-200">
                <tr>
                  <th className="px-6 py-4 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                    Order Details
                  </th>
                  <th className="px-6 py-4 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                    Original Value
                  </th>
                  <th className="px-6 py-4 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                    Deleted By
                  </th>
                  <th className="px-6 py-4 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                    Deletion Time
                  </th>
                  <th className="px-6 py-4 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                    Reason
                  </th>
                  <th className="px-6 py-4 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                    Actions
                  </th>
                </tr>
              </thead>
              <tbody className="bg-white divide-y divide-gray-200">
                {allDeletedOrders.slice().reverse().map((deletedOrder) => (
                  <React.Fragment key={deletedOrder.id}>
                    <tr className="hover:bg-gray-50 transition-colors">
                      <td className="px-6 py-4">
                        <div>
                          <p className="text-sm font-semibold text-gray-900">{deletedOrder.orderNumber || deletedOrder.id}</p>
                          <p className="text-sm text-gray-600">{deletedOrder.displayLabel || `Table ${deletedOrder.table_number || 'N/A'}`}</p>
                          <p className="text-xs text-gray-500">{(deletedOrder.items || []).length} items</p>
                        </div>
                      </td>
                      <td className="px-6 py-4">
                        <div>
                          <p className="text-lg font-bold text-red-600">₹{(deletedOrder.total_amount || deletedOrder.total || 0).toFixed(2)}</p>
                          <p className="text-xs text-gray-500">
                            Total price includes GST (5%)
                          </p>
                        </div>
                      </td>
                      <td className="px-6 py-4">
                        <div className="text-sm text-gray-600">
                          <p className="font-medium">{deletedOrder.deletedBy}</p>
                          {(deletedOrder.paymentMode || deletedOrder.payment_mode) && (
                            <p className="text-xs text-gray-500">Payment: {deletedOrder.paymentMode || deletedOrder.payment_mode}</p>
                          )}
                        </div>
                      </td>
                      <td className="px-6 py-4">
                        <div className="flex items-center text-sm text-gray-600">
                          <Calendar className="w-4 h-4 mr-2" />
                          <div>
                            <p>{(deletedOrder.deletedAt || deletedOrder.created_at) ? new Date(deletedOrder.deletedAt || deletedOrder.created_at).toLocaleDateString() : 'N/A'}</p>
                            <p className="text-xs text-gray-500">
                              {(deletedOrder.deletedAt || deletedOrder.created_at) ? new Date(deletedOrder.deletedAt || deletedOrder.created_at).toLocaleTimeString() : 'N/A'}
                            </p>
                          </div>
                        </div>
                      </td>
                      <td className="px-6 py-4">
                        <div className="max-w-xs">
                          <p className="text-sm text-gray-900 truncate" title={deletedOrder.deletionReason || deletedOrder.deletion_reason}>
                            {deletedOrder.deletionReason || deletedOrder.deletion_reason || 'No reason provided'}
                          </p>
                        </div>
                      </td>
                      <td className="px-6 py-4">
                        <button
                          onClick={() => toggleOrderExpansion(deletedOrder.id)}
                          className="flex items-center space-x-1 text-red-600 hover:text-red-800 transition-colors"
                        >
                          {expandedOrders.has(deletedOrder.id) ? (
                            <>
                              <ChevronUp className="w-4 h-4" />
                              <span className="text-sm font-medium">Hide Items</span>
                            </>
                          ) : (
                            <>
                              <ChevronDown className="w-4 h-4" />
                              <span className="text-sm font-medium">View Items</span>
                            </>
                          )}
                        </button>
                      </td>
                    </tr>
                    
                    {/* Expandable Deleted Order Items */}
                    {expandedOrders.has(deletedOrder.id) && (
                      <tr>
                        <td colSpan={6} className="px-6 py-4 bg-red-50">
                          <div className="space-y-3">
                            <h4 className="font-medium text-gray-900 mb-3 flex items-center">
                              <FileText className="w-4 h-4 mr-2" />
                              Deleted Order Items:
                            </h4>
                            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-3">
                              {(deletedOrder.items || []).map((item, index) => (
                                <div key={index} className="bg-white rounded-lg p-4 border border-red-200">
                                  <div className="flex justify-between items-start">
                                    <div className="flex-1">
                                      <p className="font-medium text-gray-900">{item.menuItem?.name || item.name || 'Unknown Item'}</p>
                                      <p className="text-sm text-gray-600">{item.menuItem?.category || item.category || 'Unknown Category'}</p>
                                      
                                      {/* Show variations and addons */}
                                      {item.selectedVariation && (
                                        <p className="text-xs text-blue-600 mt-1">
                                          Size: {item.selectedVariation.name}
                                          {item.selectedVariation.price > 0 && ` (+₹${item.selectedVariation.price})`}
                                        </p>
                                      )}
                                      
                                      {item.selectedAddons && item.selectedAddons.length > 0 && (
                                        <p className="text-xs text-green-600 mt-1">
                                          Add-ons: {item.selectedAddons.map(addon => 
                                            `${addon.name} (+₹${addon.price})`
                                          ).join(', ')}
                                        </p>
                                      )}
                                      
                                      {item.modifiers && (
                                        <p className="text-xs text-yellow-600 mt-1">
                                          Note: {item.modifiers}
                                        </p>
                                      )}
                                      
                                      <p className="text-xs text-gray-500 mt-1">
                                        ₹{item.menuItem?.price || item.price || 0} × {item.quantity || 0}
                                      </p>
                                    </div>
                                    <div className="text-right">
                                      <p className="font-semibold text-red-600">₹{(item.subtotal || (item.price * item.quantity) || 0).toFixed(2)}</p>
                                      <span className="inline-block px-2 py-1 bg-red-100 text-red-700 text-xs rounded-full mt-1">
                                        Qty: {item.quantity || 0}
                                      </span>
                                    </div>
                                  </div>
                                </div>
                              ))}
                            </div>
                            <div className="mt-4 p-3 bg-white rounded-lg border border-red-200">
                              <p className="text-sm text-gray-700">
                                <span className="font-medium">Full Deletion Reason:</span> {deletedOrder.deletionReason || deletedOrder.deletion_reason || 'No reason provided'}
                              </p>
                            </div>
                          </div>
                        </td>
                      </tr>
                    )}
                  </React.Fragment>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {/* Revenue Summary Cards */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-6 mb-8">
        <div className="bg-white rounded-xl shadow-sm border border-gray-100 p-6">
          <div className="flex items-center">
            <div className="p-3 bg-green-100 rounded-lg mr-4">
              <Banknote className="w-6 h-6 text-green-600" />
            </div>
            <div>
              <p className="text-sm font-medium text-gray-600">Cash Revenue</p>
              <p className="text-2xl font-bold text-green-600">₹{cashRevenue.toFixed(2)}</p>
            </div>
          </div>
        </div>

        <div className="bg-white rounded-xl shadow-sm border border-gray-100 p-6">
          <div className="flex items-center">
            <div className="p-3 bg-blue-100 rounded-lg mr-4">
              <CreditCard className="w-6 h-6 text-blue-600" />
            </div>
            <div>
              <p className="text-sm font-medium text-gray-600">Online Revenue</p>
              <p className="text-2xl font-bold text-blue-600">₹{onlineRevenue.toFixed(2)}</p>
            </div>
          </div>
        </div>

        <div className="bg-gradient-to-r from-[#5C6DF8] to-[#7A2FF7] text-white rounded-xl shadow-lg p-6">
          <div className="flex items-center">
            <div className="p-3 bg-white/20 rounded-lg mr-4 backdrop-blur-sm">
              <DollarSign className="w-6 h-6 text-white" />
            </div>
            <div>
              <p className="text-sm font-medium text-white/90">Total Revenue</p>
              <p className="text-2xl font-bold text-white">₹{totalRevenue.toFixed(2)}</p>
            </div>
          </div>
        </div>

        <div className="bg-white rounded-xl shadow-sm border border-gray-100 p-6">
          <div className="flex items-center">
            <div className="p-3 bg-purple-100 rounded-lg mr-4">
              <Award className="w-6 h-6 text-purple-600" />
            </div>
            <div>
              <p className="text-sm font-medium text-gray-600">Most Popular</p>
              <p className="text-lg font-bold text-purple-600 truncate">
                {mostPopularItem?.name || 'No data'}
              </p>
              {mostPopularItem && (
                <p className="text-xs text-gray-500">{mostPopularItem.quantity} sold</p>
              )}
            </div>
          </div>
        </div>
      </div>

      {/* Detailed Orders Table */}
      {/* Use realtime orders if available, otherwise fall back to sales */}
      <div className="bg-white rounded-xl shadow-sm border border-gray-100 mb-8">
        <div className="bg-gradient-to-r from-[#5C6DF8] to-[#7A2FF7] text-white p-6 rounded-t-xl">
          <div className="flex items-center justify-between">
            <h2 className="text-xl font-semibold">Order Details</h2>
            <div className="flex items-center space-x-2">
              <BarChart3 className="w-5 h-5" />
              <span className="text-sm bg-white/20 px-3 py-1 rounded-full backdrop-blur-sm">
                {filteredOrders.length > 0 ? filteredOrders.length : sales.length} orders
              </span>
            </div>
          </div>
        </div>
        
        {/* Show filtered orders from Supabase if available, otherwise show sales */}
        {(filteredOrders.length === 0 && sales.length === 0) ? (
          <div className="text-center py-12">
            <BarChart3 className="w-12 h-12 text-gray-400 mx-auto mb-4" />
            <p className="text-gray-500 text-lg">No orders recorded yet</p>
            <p className="text-gray-400 text-sm mt-1">Start making sales to see detailed reports</p>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full">
              <thead className="bg-gray-50 border-b border-gray-200">
                <tr>
                  <th className="px-6 py-4 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                    Order Details
                  </th>
                  <th className="px-6 py-4 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                    Payment Mode
                  </th>
                  <th className="px-6 py-4 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                    Total Amount
                  </th>
                  <th className="px-6 py-4 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                    Date & Time
                  </th>
                  <th className="px-6 py-4 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                    Actions
                  </th>
                </tr>
              </thead>
              <tbody className="bg-white divide-y divide-gray-200">
                {/* Use filtered Supabase orders if available, otherwise use sales */}
                {(filteredOrders.length > 0 ? filteredOrders : sales).slice().reverse().map((sale) => (
                  <React.Fragment key={sale?.id || Math.random()}>
                    <tr className="hover:bg-gray-50 transition-colors">
                      <td className="px-6 py-4">
                        <div>
                          <p className="text-sm font-semibold text-gray-900">Order #{sale?.id || 'N/A'}</p>
                          <p className="text-sm text-gray-600">
                            {Array.isArray(sale?.items) ? sale.items.length : 0} items
                          </p>
                          <p className="text-xs text-gray-500">Cashier: {sale?.cashier || 'Unknown'}</p>
                        </div>
                      </td>
                      <td className="px-6 py-4">
                        <div className="flex items-center">
                          {(sale?.paymentMode === 'Cash' || sale?.payment_mode === 'Cash') ? (
                            <Banknote className="w-4 h-4 text-green-600 mr-2" />
                          ) : (
                            <CreditCard className="w-4 h-4 text-blue-600 mr-2" />
                          )}
                          <span className={`px-2 py-1 text-xs font-medium rounded-full ${
                            (sale?.paymentMode === 'Cash' || sale?.payment_mode === 'Cash') 
                              ? 'bg-green-100 text-green-800' 
                              : 'bg-blue-100 text-blue-800'
                          }`}>
                            {sale?.paymentMode || sale?.payment_mode || 'Unknown'}
                          </span>
                        </div>
                      </td>
                      <td className="px-6 py-4">
                        <div>
                          <p className="text-lg font-bold text-green-600">₹{(sale?.total_amount || sale?.total || 0).toFixed(2)}</p>
                          <p className="text-xs text-gray-500">
                            Subtotal: ₹{((sale?.total_amount || sale?.total || 0) - (sale?.gst_amount || sale?.tax || 0)).toFixed(2)} + GST: ₹{(sale?.gst_amount || sale?.tax || 0).toFixed(2)}
                          </p>
                        </div>
                      </td>
                      <td className="px-6 py-4">
                        <div className="flex items-center text-sm text-gray-600">
                          <Calendar className="w-4 h-4 mr-2" />
                          <div>
                            <p>{sale?.date ? new Date(sale.date).toLocaleDateString() : sale?.created_at ? new Date(sale.created_at).toLocaleDateString() : 'N/A'}</p>
                            <p className="text-xs text-gray-500">
                              {sale?.date ? new Date(sale.date).toLocaleTimeString() : sale?.created_at ? new Date(sale.created_at).toLocaleTimeString() : 'N/A'}
                            </p>
                          </div>
                        </div>
                      </td>
                      <td className="px-6 py-4">
                        <button
                          onClick={() => toggleOrderExpansion(sale?.id || '')}
                          className="flex items-center space-x-1 text-[#7A2FF7] hover:text-[#5C6DF8] transition-colors"
                        >
                          {expandedOrders.has(sale?.id || '') ? (
                            <>
                              <ChevronUp className="w-4 h-4" />
                              <span className="text-sm font-medium">Hide Items</span>
                            </>
                          ) : (
                            <>
                              <ChevronDown className="w-4 h-4" />
                              <span className="text-sm font-medium">View Items</span>
                            </>
                          )}
                        </button>
                      </td>
                    </tr>
                    
                    {/* Expandable Order Items */}
                    {expandedOrders.has(sale?.id || '') && (
                      <tr>
                        <td colSpan={5} className="px-6 py-4 bg-gray-50">
                          <div className="space-y-3">
                            <h4 className="font-medium text-gray-900 mb-3">Order Items:</h4>
                            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-3">
                              {Array.isArray(sale?.items) ? sale.items.map((item, index) => (
                                <div key={index} className="bg-white rounded-lg p-4 border border-gray-200">
                                  <div className="flex justify-between items-start">
                                    <div className="flex-1">
                                      <p className="font-medium text-gray-900">{item?.menuItem?.name || item?.name || 'Unknown Item'}</p>
                                      <p className="text-sm text-gray-600">{item?.menuItem?.category || item?.category || 'Unknown Category'}</p>
                                      <p className="text-xs text-gray-500 mt-1">
                                        ₹{(item?.menuItem?.price || item?.price || 0).toFixed(2)} × {item?.quantity || 0}
                                      </p>
                                    </div>
                                    <div className="text-right">
                                      <p className="font-semibold text-green-600">₹{(item?.subtotal || (item?.price * item?.quantity) || 0).toFixed(2)}</p>
                                      <span className="inline-block px-2 py-1 bg-gray-100 text-gray-700 text-xs rounded-full mt-1">
                                        Qty: {item?.quantity || 0}
                                      </span>
                                    </div>
                                  </div>
                                </div>
                              )) : <p className="text-gray-500">No items found</p>}
                            </div>
                          </div>
                        </td>
                      </tr>
                    )}
                  </React.Fragment>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {/* Analytics Section */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-8 mb-8">
        {/* Sales Trends Placeholder */}
        <div className="bg-white rounded-xl shadow-sm border border-gray-100 p-6">
          <div className="flex items-center justify-between mb-6">
            <h2 className="text-lg font-semibold text-gray-900">Sales Trends</h2>
            <TrendingUp className="w-5 h-5 text-gray-400" />
          </div>
          
          <div className="text-center py-12 border-2 border-dashed border-gray-200 rounded-lg bg-gray-50">
            <BarChart3 className="w-12 h-12 text-gray-400 mx-auto mb-4" />
            <p className="text-gray-500 font-medium">Chart Placeholder</p>
            <p className="text-gray-400 text-sm mt-1">Daily/Weekly/Monthly trends will be displayed here</p>
            <div className="mt-4 flex justify-center space-x-2">
              <span className="px-3 py-1 bg-gray-100 text-gray-600 text-xs rounded-full">Daily</span>
              <span className="px-3 py-1 bg-gray-100 text-gray-600 text-xs rounded-full">Weekly</span>
              <span className="px-3 py-1 bg-gray-100 text-gray-600 text-xs rounded-full">Monthly</span>
            </div>
          </div>
        </div>

        {/* Payment Mode Distribution */}
        <div className="bg-white rounded-xl shadow-sm border border-gray-100 p-6">
          <div className="flex items-center justify-between mb-6">
            <h2 className="text-lg font-semibold text-gray-900">Payment Distribution</h2>
            <CreditCard className="w-5 h-5 text-gray-400" />
          </div>
          
          <div className="space-y-4">
            <div className="flex items-center justify-between p-4 bg-green-50 rounded-lg">
              <div className="flex items-center">
                <Banknote className="w-5 h-5 text-green-600 mr-3" />
                <div>
                  <p className="font-medium text-gray-900">Cash Payments</p>
                  <p className="text-sm text-gray-600">
                    {(supabaseOrders.length > 0 ? supabaseOrders : sales).filter(s => s?.paymentMode === 'Cash' || s?.payment_mode === 'Cash').length} transactions
                  </p>
                </div>
              </div>
              <p className="text-lg font-bold text-green-600">₹{cashRevenue.toFixed(2)}</p>
            </div>
            
            <div className="flex items-center justify-between p-4 bg-blue-50 rounded-lg">
              <div className="flex items-center">
                <CreditCard className="w-5 h-5 text-blue-600 mr-3" />
                <div>
                  <p className="font-medium text-gray-900">Online Payments</p>
                  <p className="text-sm text-gray-600">
                    {(filteredOrders.length > 0 ? filteredOrders : sales).filter(s => s?.paymentMode === 'Card' || s?.paymentMode === 'UPI/Online' || s?.payment_mode === 'Card' || s?.payment_mode === 'UPI/Online').length} transactions
                  </p>
                </div>
              </div>
              <p className="text-lg font-bold text-blue-600">₹{onlineRevenue.toFixed(2)}</p>
            </div>
          </div>
        </div>
      </div>

      {/* Low Stock Alert */}
      <div className="bg-white rounded-xl shadow-sm border border-gray-100 p-6">
        <div className="flex items-center justify-between mb-6">
          <h2 className="text-lg font-semibold text-gray-900">Inventory Alerts</h2>
          <AlertTriangle className={`w-5 h-5 ${(lowStockItems || []).length > 0 ? 'text-orange-500' : 'text-gray-400'}`} />
        </div>
        
        {(lowStockItems || []).length === 0 ? (
          <div className="text-center py-8">
            <div className="w-12 h-12 bg-green-100 rounded-full flex items-center justify-center mx-auto mb-4">
              <Package className="w-6 h-6 text-green-600" />
            </div>
            <p className="text-gray-600 font-medium">All inventory items are well stocked!</p>
            <p className="text-gray-400 text-sm mt-1">No immediate restocking required</p>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            {(lowStockItems || []).map((item) => (
              <div key={item?.id || Math.random()} className="flex items-center justify-between p-4 bg-orange-50 rounded-lg border border-orange-200">
                <div>
                  <p className="font-medium text-gray-900">{item?.name || 'Unknown Item'}</p>
                  <p className="text-sm text-gray-600">{item?.quantity || 0} {item?.unit || 'units'} remaining</p>
                  <p className="text-xs text-gray-500">Threshold: {item?.threshold || 0} {item?.unit || 'units'}</p>
                </div>
                <span className="px-2 py-1 bg-orange-100 text-orange-800 text-xs font-medium rounded-full">
                  Low Stock
                </span>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
};

export default ReportsPage;