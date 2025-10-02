import React, { useEffect } from 'react';
import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom';
import Layout from './components/Layout';
import ProtectedRoute from './components/ProtectedRoute';
import LoginPage from './pages/LoginPage';
import DashboardPage from './pages/DashboardPage';
import MenuPage from './pages/MenuPage';
import InventoryPage from './pages/InventoryPage';
import POSPage from './pages/POSPage';
import LiveOrdersPage from './pages/LiveOrdersPage';
import ReportsPage from './pages/ReportsPage';
import { authService } from './services/authService';
import { dataService } from './services/dataService';

function App() {
  useEffect(() => {
    // Load data from localStorage on app start
    dataService.loadFromLocalStorage();
    
    // Pre-load menu items from Supabase
    dataService.getMenuItems().catch(error => {
      console.error('Failed to pre-load menu items:', error);
    });
  }, []);

  return (
    <Router>
      <div className="min-h-screen bg-gray-50">
        <Routes>
          <Route path="/login" element={<LoginPage />} />
          <Route path="/" element={
            <ProtectedRoute>
              <Layout />
            </ProtectedRoute>
          }>
            <Route index element={<Navigate to="/dashboard" replace />} />
            <Route path="dashboard" element={<DashboardPage />} />
            <Route path="menu" element={<MenuPage />} />
            <Route path="inventory" element={<InventoryPage />} />
            <Route path="pos" element={<POSPage />} />
            <Route path="live-orders" element={<LiveOrdersPage />} />
            <Route path="reports" element={<ReportsPage />} />
          </Route>
          <Route path="*" element={<Navigate to="/dashboard" replace />} />
        </Routes>
      </div>
    </Router>
  );
}

export default App;