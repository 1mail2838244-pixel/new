import React from 'react';
import { X, Printer, Download } from 'lucide-react';
import { Sale } from '../types';

interface BillModalProps {
  sale: Sale;
  isOpen: boolean;
  onClose: () => void;
}

const BillModal: React.FC<BillModalProps> = ({ sale, isOpen, onClose }) => {
  if (!isOpen) return null;

  const handlePrint = () => {
    window.print();
  };

  const handleDownload = () => {
    const billContent = document.getElementById('bill-content')?.innerText || '';
    const blob = new Blob([billContent], { type: 'text/plain' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `Bill-${sale.id}.txt`;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
  };

  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
      <div className="bg-white rounded-xl shadow-2xl max-w-md w-full max-h-[90vh] overflow-y-auto">
        <div className="bg-gradient-to-r from-[#5C6DF8] to-[#7A2FF7] text-white p-4 rounded-t-xl">
          <div className="flex justify-between items-center">
            <h2 className="text-lg font-semibold">Bill / Invoice</h2>
            <button
              onClick={onClose}
              className="text-white/80 hover:text-white transition-colors"
            >
              <X className="w-5 h-5" />
            </button>
          </div>
        </div>
        
        <div className="p-6">
          <style jsx>{`
            @media print {
              body * {
                visibility: hidden;
                color: #000 !important;
                -webkit-print-color-adjust: exact;
                print-color-adjust: exact;
              }
              #bill-content, #bill-content * {
                visibility: visible;
                color: #000 !important;
                -webkit-print-color-adjust: exact;
                print-color-adjust: exact;
                font-weight: 500;
              }
              #bill-content {
                position: absolute;
                left: 0;
                top: 0;
                width: 100%;
                font-family: Arial, sans-serif;
                font-size: 12px;
                max-width: 300px;
                margin: 0;
                padding: 20px;
                color: #000 !important;
              }
              .header {
                text-align: center;
                border-bottom: 2px solid #000;
                padding-bottom: 10px;
                margin-bottom: 15px;
              }
              .logo {
                font-size: 18px;
                font-weight: bold;
                color: #000 !important;
              }
              .bill-info {
                margin-bottom: 15px;
                color: #000 !important;
              }
              .items {
                border-top: 1px solid #000;
                padding-top: 10px;
                color: #000 !important;
              }
              .totals {
                border-top: 2px solid #000;
                padding-top: 10px;
                margin-top: 10px;
                color: #000 !important;
              }
              .total-row {
                display: flex;
                justify-content: space-between;
                margin-bottom: 3px;
                color: #000 !important;
              }
              .final-total {
                font-weight: bold;
                font-size: 14px;
                color: #000 !important;
              }
              .footer {
                border-top: 1px solid #000;
                padding-top: 10px;
                margin-top: 15px;
                text-align: center;
                font-size: 10px;
                color: #000 !important;
              }
            }
          `}</style>
          <div id="bill-content" className="text-sm">
            <div className="header text-center border-b-2 border-black pb-4 mb-4">
              <div className="logo text-xl font-bold text-[#7A2FF7] mb-2">FUN BYTES</div>
              <p className="text-xs">KANUIYAN, POONCH CITY</p>
              <p className="text-xs">Phone: +91 9149505480</p>
              <p className="text-xs">GSTIN: 01IQWPS1275P1ZU</p>
              <p className="text-xs font-bold">Powered by : WWW.AUTOPILOTAI.IN</p>
            </div>
            
            <div className="bill-info mb-4 text-xs">
              <div className="flex justify-between mb-1">
                <span>Bill No:</span>
                <span className="font-bold">{sale.id}</span>
              </div>
              <div className="flex justify-between mb-1">
                <span>Table:</span>
                <span>{sale.tableNumber || 'Takeaway'}</span>
              </div>
              <div className="flex justify-between mb-1">
                <span>Date:</span>
                <span>{sale.date.toLocaleDateString()}</span>
              </div>
              <div className="flex justify-between mb-1">
                <span>Time:</span>
                <span>{sale.date.toLocaleTimeString()}</span>
              </div>
              <div className="flex justify-between">
                <span>Cashier:</span>
                <span>{sale.cashier}</span>
              </div>
            </div>
            
            <div className="items border-t border-black pt-3">
              <div className="text-xs font-bold mb-2 border-b border-black pb-1">
                <div className="flex">
                  <span className="w-8">No.</span>
                  <span className="flex-1">Item Name</span>
                  <span className="w-8 text-center">Qty</span>
                  <span className="w-16 text-right">Price</span>
                  <span className="w-16 text-right">Amount</span>
                </div>
              </div>
              {sale.items.map((item, index) => (
                <div key={index} className="mb-1">
                  <div className="flex text-xs">
                    <span className="w-8">{index + 1}</span>
                    <span className="flex-1">{item.menuItem.name}</span>
                    <span className="w-8 text-center">{item.quantity}</span>
                    <span className="w-16 text-right">{item.menuItem.price.toFixed(2)}</span>
                    <span className="w-16 text-right">{item.subtotal.toFixed(2)}</span>
                  </div>
                </div>
              ))}
            </div>
            
            <div className="totals border-t-2 border-black pt-3 mt-3">
              <div className="total-row text-xs">
                <span>Subtotal:</span>
                <span>₹{sale.subtotal.toFixed(2)}</span>
              </div>
              {sale.discount && (
                <div className="total-row text-xs text-green-600">
                  <span>
                    Discount {sale.discount.couponCode ? `(${sale.discount.couponCode})` : ''}:
                  </span>
                  <span>
                    -{sale.discount.type === 'percentage' ? `${sale.discount.value}%` : `₹${sale.discount.value}`}
                  </span>
                </div>
              )}
              <div className="total-row final-total border-t border-black pt-2 mt-2">
                <span>TOTAL:</span>
                <span>₹{sale.total.toFixed(2)}</span>
              </div>
              <div className="text-xs text-center mt-2 text-gray-600">
                Total price includes GST (5%)
              </div>
              <div className="total-row text-xs mt-2">
                <span>Payment Mode:</span>
                <span>{sale.paymentMode}</span>
              </div>
            </div>
            
            <div className="footer border-t border-black pt-3 mt-4 text-center text-xs">
              <p>Thank you for dining with us!</p>
              <p>Visit us again soon</p>
              <p className="mt-2">*** Customer Copy ***</p>
            </div>
          </div>
          
          <div className="flex space-x-3 mt-6">
            <button
              onClick={handleDownload}
              className="flex-1 flex items-center justify-center space-x-2 px-4 py-2 border border-gray-300 text-gray-700 rounded-lg hover:bg-gray-50 transition-colors"
            >
              <Download className="w-4 h-4" />
              <span>Download</span>
            </button>
            <button
              onClick={handlePrint}
              className="flex-1 flex items-center justify-center space-x-2 bg-gradient-to-r from-[#5C6DF8] to-[#7A2FF7] text-white px-4 py-2 rounded-lg hover:shadow-lg transition-all duration-200"
            >
              <Printer className="w-4 h-4" />
              <span>Print Bill</span>
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};

export default BillModal;