import React, { useState } from 'react';
import { Users, Merge, Split, Check, X } from 'lucide-react';
import { Table } from '../types';

interface TableManagementProps {
  tables: Table[];
  onTableSelect: (tableNumber: number) => void;
  onMergeTables: (table1: number, table2: number) => void;
  onSplitBill: (tableNumber: number) => void;
  selectedTable?: number;
}

const TableManagement: React.FC<TableManagementProps> = ({
  tables,
  onTableSelect,
  onMergeTables,
  onSplitBill,
  selectedTable
}) => {
  const [mergeMode, setMergeMode] = useState(false);
  const [selectedForMerge, setSelectedForMerge] = useState<number[]>([]);

  const getTableStatusColor = (status: Table['status']) => {
    switch (status) {
      case 'available':
        return 'bg-green-100 text-green-800 border-green-200';
      case 'occupied':
        return 'bg-red-100 text-red-800 border-red-200';
      case 'reserved':
        return 'bg-yellow-100 text-yellow-800 border-yellow-200';
      default:
        return 'bg-gray-100 text-gray-800 border-gray-200';
    }
  };

  const handleTableClick = (table: Table) => {
    if (mergeMode) {
      if (selectedForMerge.includes(table.number)) {
        setSelectedForMerge(prev => prev.filter(t => t !== table.number));
      } else if (selectedForMerge.length < 2) {
        setSelectedForMerge(prev => [...prev, table.number]);
      }
    } else {
      onTableSelect(table.number);
    }
  };

  const handleMerge = () => {
    if (selectedForMerge.length === 2) {
      onMergeTables(selectedForMerge[0], selectedForMerge[1]);
      setSelectedForMerge([]);
      setMergeMode(false);
    }
  };

  const cancelMerge = () => {
    setSelectedForMerge([]);
    setMergeMode(false);
  };

  return (
    <div className="bg-white rounded-xl shadow-sm border border-gray-100 p-6">
      <div className="flex justify-between items-center mb-6">
        <h2 className="text-lg font-semibold text-gray-900">Table Management</h2>
        <div className="flex space-x-2">
          {!mergeMode ? (
            <>
              <button
                onClick={() => setMergeMode(true)}
                className="flex items-center space-x-2 px-3 py-2 bg-blue-100 text-blue-700 rounded-lg hover:bg-blue-200 transition-colors text-sm"
              >
                <Merge className="w-4 h-4" />
                <span>Merge Tables</span>
              </button>
              {selectedTable && (
                <button
                  onClick={() => onSplitBill(selectedTable)}
                  className="flex items-center space-x-2 px-3 py-2 bg-purple-100 text-purple-700 rounded-lg hover:bg-purple-200 transition-colors text-sm"
                >
                  <Split className="w-4 h-4" />
                  <span>Split Bill</span>
                </button>
              )}
            </>
          ) : (
            <div className="flex space-x-2">
              <button
                onClick={handleMerge}
                disabled={selectedForMerge.length !== 2}
                className="flex items-center space-x-2 px-3 py-2 bg-green-100 text-green-700 rounded-lg hover:bg-green-200 transition-colors text-sm disabled:opacity-50 disabled:cursor-not-allowed"
              >
                <Check className="w-4 h-4" />
                <span>Confirm Merge</span>
              </button>
              <button
                onClick={cancelMerge}
                className="flex items-center space-x-2 px-3 py-2 bg-gray-100 text-gray-700 rounded-lg hover:bg-gray-200 transition-colors text-sm"
              >
                <X className="w-4 h-4" />
                <span>Cancel</span>
              </button>
            </div>
          )}
        </div>
      </div>

      {mergeMode && (
        <div className="mb-4 p-3 bg-blue-50 rounded-lg border border-blue-200">
          <p className="text-sm text-blue-800">
            Select 2 tables to merge their bills. Selected: {selectedForMerge.length}/2
          </p>
        </div>
      )}

      <div className="grid grid-cols-4 gap-4">
        {tables.map((table) => (
          <button
            key={table.id}
            onClick={() => handleTableClick(table)}
            className={`
              relative p-4 rounded-lg border-2 transition-all duration-200 hover:shadow-md
              ${getTableStatusColor(table.status)}
              ${selectedTable === table.number ? 'ring-2 ring-[#7A2FF7] ring-offset-2' : ''}
              ${mergeMode && selectedForMerge.includes(table.number) ? 'ring-2 ring-blue-500 ring-offset-2' : ''}
            `}
          >
            <div className="flex flex-col items-center">
              <Users className="w-6 h-6 mb-2" />
              <span className="font-semibold">Table {table.number}</span>
              <span className="text-xs capitalize mt-1">{table.status}</span>
            </div>
            
            {mergeMode && selectedForMerge.includes(table.number) && (
              <div className="absolute -top-2 -right-2 w-6 h-6 bg-blue-500 text-white rounded-full flex items-center justify-center text-xs font-bold">
                {selectedForMerge.indexOf(table.number) + 1}
              </div>
            )}
          </button>
        ))}
      </div>

      <div className="mt-6 flex justify-center space-x-6 text-xs">
        <div className="flex items-center space-x-2">
          <div className="w-3 h-3 bg-green-200 rounded border border-green-300"></div>
          <span className="text-gray-600">Available</span>
        </div>
        <div className="flex items-center space-x-2">
          <div className="w-3 h-3 bg-red-200 rounded border border-red-300"></div>
          <span className="text-gray-600">Occupied</span>
        </div>
        <div className="flex items-center space-x-2">
          <div className="w-3 h-3 bg-yellow-200 rounded border border-yellow-300"></div>
          <span className="text-gray-600">Reserved</span>
        </div>
      </div>
    </div>
  );
};

export default TableManagement;