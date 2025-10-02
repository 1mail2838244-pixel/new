import React, { useState } from 'react';
import { X, AlertTriangle, Lock, FileText } from 'lucide-react';
import { LiveOrder } from '../types';

interface OrderDeletionModalProps {
  order: LiveOrder;
  isOpen: boolean;
  onClose: () => void;
  onConfirmDelete: (password: string, reason: string) => void;
}

const OrderDeletionModal: React.FC<OrderDeletionModalProps> = ({
  order,
  isOpen,
  onClose,
  onConfirmDelete
}) => {
  const [password, setPassword] = useState('');
  const [reason, setReason] = useState('');
  const [showPassword, setShowPassword] = useState(false);

  if (!isOpen) return null;

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    
    if (!password.trim()) {
      alert('Please enter the manager password');
      return;
    }
    
    if (!reason.trim()) {
      alert('Please provide a reason for deletion');
      return;
    }

    // Simple password check (in real app, this would be more secure)
    if (password !== 'manager123') {
      alert('Invalid manager password');
      return;
    }

    onConfirmDelete(password, reason);
    setPassword('');
    setReason('');
  };

  const calculateOrderTotal = () => {
    return order.kots.reduce((sum, kot) => sum + kot.total, 0);
  };

  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
      <div className="bg-white rounded-xl shadow-2xl max-w-md w-full">
        <div className="bg-gradient-to-r from-red-500 to-red-600 text-white p-6 rounded-t-xl">
          <div className="flex justify-between items-center">
            <div className="flex items-center space-x-3">
              <AlertTriangle className="w-6 h-6" />
              <div>
                <h2 className="text-xl font-semibold">Delete Order</h2>
                <p className="text-white/80 text-sm mt-1">This action cannot be undone</p>
              </div>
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
          {/* Order Details */}
          <div className="bg-gray-50 rounded-lg p-4 mb-6">
            <h3 className="font-semibold text-gray-900 mb-2">Order Details</h3>
            <div className="space-y-1 text-sm text-gray-600">
              <p><span className="font-medium">Order:</span> {order.orderNumber}</p>
              <p><span className="font-medium">Label:</span> {order.displayLabel}</p>
              <p><span className="font-medium">KOTs:</span> {order.kots.length}</p>
              <p><span className="font-medium">Total Value:</span> ₹{calculateOrderTotal().toFixed(2)}</p>
              <p><span className="font-medium">Created:</span> {new Date(order.createdAt).toLocaleString()}</p>
            </div>
          </div>

          <form onSubmit={handleSubmit} className="space-y-4">
            {/* Manager Password */}
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                <Lock className="w-4 h-4 inline mr-1" />
                Manager Password
              </label>
              <div className="relative">
                <input
                  type={showPassword ? 'text' : 'password'}
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="Enter manager password"
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-red-500 focus:border-red-500"
                  required
                />
                <button
                  type="button"
                  onClick={() => setShowPassword(!showPassword)}
                  className="absolute inset-y-0 right-0 pr-3 flex items-center text-gray-400 hover:text-gray-600"
                >
                  {showPassword ? '👁️' : '👁️‍🗨️'}
                </button>
              </div>
              <p className="text-xs text-gray-500 mt-1">Demo password: manager123</p>
            </div>

            {/* Deletion Reason */}
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                <FileText className="w-4 h-4 inline mr-1" />
                Reason for Deletion
              </label>
              <textarea
                value={reason}
                onChange={(e) => setReason(e.target.value)}
                placeholder="Please provide a detailed reason for deleting this order..."
                className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-red-500 focus:border-red-500 resize-none"
                rows={3}
                required
              />
            </div>

            {/* Action Buttons */}
            <div className="flex space-x-3 pt-4">
              <button
                type="button"
                onClick={onClose}
                className="flex-1 px-4 py-2 border border-gray-300 text-gray-700 rounded-lg hover:bg-gray-50 transition-colors"
              >
                Cancel
              </button>
              <button
                type="submit"
                className="flex-1 bg-gradient-to-r from-red-500 to-red-600 text-white px-4 py-2 rounded-lg hover:from-red-600 hover:to-red-700 transition-all duration-200 font-medium"
              >
                Confirm Delete
              </button>
            </div>
          </form>
        </div>
      </div>
    </div>
  );
};

export default OrderDeletionModal;