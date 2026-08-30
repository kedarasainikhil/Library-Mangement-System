import React from 'react';
import { Routes, Route, Navigate } from 'react-router-dom';
import { useAuth } from './context/AuthContext';

// Layouts
import { AdminLayout } from './components/layout/AdminLayout';
import { MemberLayout } from './components/layout/MemberLayout';

// Auth Pages
import { LoginPage } from './pages/auth/LoginPage';
import { RegisterPage } from './pages/auth/RegisterPage';

// Admin Pages
import { AdminDashboard } from './pages/admin/AdminDashboard';
import { BookManagement } from './pages/admin/BookManagement';
import { MemberManagement } from './pages/admin/MemberManagement';
import { IssueBookPage } from './pages/admin/IssueBookPage';
import { ReturnBookPage } from './pages/admin/ReturnBookPage';
import { TransactionsPage } from './pages/admin/TransactionsPage';
import { ReportsPage } from './pages/admin/ReportsPage';
import { AdminProfilePage } from './pages/admin/AdminProfilePage';

// Member Pages
import { MemberDashboard } from './pages/member/MemberDashboard';
import { BookCatalogPage } from './pages/member/BookCatalogPage';
import { MyIssuedBooksPage } from './pages/member/MyIssuedBooksPage';
import { MyHistoryPage } from './pages/member/MyHistoryPage';
import { MyFinesPage } from './pages/member/MyFinesPage';
import { MemberProfilePage } from './pages/member/MemberProfilePage';

import { LoadingSpinner } from './components/common/LoadingSpinner';

// Route Guards
const AdminRoute = ({ children }) => {
  const { isAuthenticated, role, loading } = useAuth();
  if (loading) return <LoadingSpinner fullScreen />;
  if (!isAuthenticated) return <Navigate to="/login" replace />;
  if (role !== 'admin') return <Navigate to="/member/dashboard" replace />;
  return children;
};

const MemberRoute = ({ children }) => {
  const { isAuthenticated, role, loading } = useAuth();
  if (loading) return <LoadingSpinner fullScreen />;
  if (!isAuthenticated) return <Navigate to="/login" replace />;
  if (role !== 'member') return <Navigate to="/admin/dashboard" replace />;
  return children;
};

const PublicRoute = ({ children }) => {
  const { isAuthenticated, role, loading } = useAuth();
  if (loading) return <LoadingSpinner fullScreen />;
  if (isAuthenticated) {
    return <Navigate to={role === 'admin' ? '/admin/dashboard' : '/member/dashboard'} replace />;
  }
  return children;
};

export default function App() {
  return (
    <Routes>
      {/* Root redirect */}
      <Route
        path="/"
        element={
          <PublicRoute>
            <Navigate to="/login" replace />
          </PublicRoute>
        }
      />

      {/* Public Auth Routes */}
      <Route
        path="/login"
        element={
          <PublicRoute>
            <LoginPage />
          </PublicRoute>
        }
      />
      <Route
        path="/register"
        element={
          <PublicRoute>
            <RegisterPage />
          </PublicRoute>
        }
      />

      {/* Admin Portal Routes */}
      <Route
        path="/admin"
        element={
          <AdminRoute>
            <AdminLayout />
          </AdminRoute>
        }
      >
        <Route index element={<Navigate to="/admin/dashboard" replace />} />
        <Route path="dashboard" element={<AdminDashboard />} />
        <Route path="books" element={<BookManagement />} />
        <Route path="members" element={<MemberManagement />} />
        <Route path="issues" element={<IssueBookPage />} />
        <Route path="returns" element={<ReturnBookPage />} />
        <Route path="transactions" element={<TransactionsPage />} />
        <Route path="reports" element={<ReportsPage />} />
        <Route path="profile" element={<AdminProfilePage />} />
      </Route>

      {/* Member Portal Routes */}
      <Route
        path="/member"
        element={
          <MemberRoute>
            <MemberLayout />
          </MemberRoute>
        }
      >
        <Route index element={<Navigate to="/member/dashboard" replace />} />
        <Route path="dashboard" element={<MemberDashboard />} />
        <Route path="books" element={<BookCatalogPage />} />
        <Route path="my-books" element={<MyIssuedBooksPage />} />
        <Route path="history" element={<MyHistoryPage />} />
        <Route path="fines" element={<MyFinesPage />} />
        <Route path="profile" element={<MemberProfilePage />} />
      </Route>

      {/* 404 Catch All */}
      <Route path="*" element={<Navigate to="/login" replace />} />
    </Routes>
  );
}
