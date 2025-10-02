import React from 'react';
import { X, Printer, Download } from 'lucide-react';
import { Sale } from '../types';

interface KOTModalProps {
  sale: Sale;
  isOpen: boolean;
  onClose: () => void;
  isLiveOrder?: boolean;
}

const KOTModal: React.FC<KOTModalProps> = ({ sale, isOpen, onClose, isLiveOrder = false }) => {
  if (!isOpen) return null;

  const handlePrint = () => {
    window.print();
  };

  const handleDownload = () => {
    const kotContent = document.getElementById('kot-content')?.innerText || '';
    const blob = new Blob([kotContent], { type: 'text/plain' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `KOT-${sale.id}.txt`;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
  };

  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
      <div className="bg-white rounded-xl shadow-2xl max-w-md w-full">
        <div className="bg-gradient-to-r from-[#5C6DF8] to-[#7A2FF7] text-white p-4 rounded-t-xl">
          <div className="flex justify-between items-center">
            <h2 className="text-lg font-semibold">Kitchen Order Ticket</h2>
            <button
              onClick={onClose}
              className="text-white/80 hover:text-white transition-colors"
            >
              <X className="w-5 h-5" />
            </button>
          </div>
        </div>
        
        <div className="p-6">
          <div id="kot-content" className="font-mono text-sm">
            <div className="header text-center border-b-2 border-black pb-3 mb-4">
              <h1 className="text-lg font-bold">FUN BYTES</h1>
              <p>KITCHEN ORDER TICKET</p>
            </div>
            
            <div className="order-info mb-4">
              <div className="flex justify-between mb-1">
                <span>Order ID:</span>
                <span className="font-bold">{sale.orderNumber || sale.id}</span>
              </div>
              {(sale as any).displayLabel && (
                <div className="flex justify-between mb-1">
                  <span>Label:</span>
                  <span className="font-bold">{(sale as any).displayLabel}</span>
                </div>
              )}
              <div className="flex justify-between mb-1">
                <span>Table:</span>
                <span className="font-bold">
                  {(sale as any).customerName 
                    ? `Customer: ${(sale as any).customerName}` 
                    : sale.tableNumber 
                      ? `Table ${sale.tableNumber}` 
                      : 'Takeaway'
                  }
                </span>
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
              <h3 className="font-bold mb-3">ITEMS TO PREPARE:</h3>
              {sale.items.map((item, index) => (
                <div key={index} className="item mb-3">
                  <div className="flex justify-between">
                    <span className="item-name font-bold">{item.quantity}x {item.menuItem.name}</span>
                  </div>
                  <div className="modifiers ml-4 text-gray-600 text-xs">
                    {(item as any).selectedVariation && (
                      <div>• Size: {(item as any).selectedVariation.name}</div>
                    )}
                    {(item as any).selectedAddons && (item as any).selectedAddons.length > 0 && (
                      <div>• Add-ons: {(item as any).selectedAddons.map((addon: any) => addon.name).join(', ')}</div>
                    )}
                    {(item as any).modifiers && (
                      <div>• Special: {(item as any).modifiers}</div>
                    )}
                    {!(item as any).selectedVariation && !(item as any).selectedAddons?.length && !(item as any).modifiers && (
                      <div>Standard preparation</div>
                    )}
                  </div>
                </div>
              ))}
            </div>
            
            <div className="footer border-t border-black pt-3 mt-4 text-center">
              <p>*** {isLiveOrder ? 'LIVE ORDER - KITCHEN COPY' : 'KITCHEN COPY'} ***</p>
              <p>Please prepare items as per order</p>
              {isLiveOrder && (
                <p className="mt-1 text-xs">
                  {(sale as any).isAdditionalKOT ? 'Additional KOT - Added to existing order' : 'Order saved to Live Orders - Invoice pending'}
                </p>
              )}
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
              <span>Print KOT</span>
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};

export default KOTModal;