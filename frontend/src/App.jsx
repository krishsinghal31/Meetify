import React from 'react';
import { BrowserRouter as Router, Routes, Route, Navigate, useLocation } from 'react-router-dom';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { Toaster } from 'react-hot-toast';
import { useAuthStore } from '@/store/authStore';
import Header from '@/components/layout/Header';
import HomePage from '@/pages/HomePage';
import LoginPage from '@/pages/LoginPage';
import RegisterPage from '@/pages/RegisterPage';
import DashboardPage from '@/pages/DashboardPage';
import MeetingsPage from '@/pages/MeetingsPage';
import JoinMeetingPage from '@/pages/JoinMeetingPage';
import CreateMeetingPage from '@/pages/CreateMeetingPage';
import MeetingRoomPage from '@/pages/MeetingRoomPage';

// Create a client
const queryClient = new QueryClient({
  defaultOptions: {
    queries: {
      retry: 1,
      refetchOnWindowFocus: false,
    },
  },
});

// Protected Route Component
const ProtectedRoute = ({ children }) => {
  const { isAuthenticated } = useAuthStore();
  const location = useLocation();

  if (!isAuthenticated) {
    const redirect = encodeURIComponent(location.pathname + location.search);
    return <Navigate to={`/login?redirect=${redirect}`} replace />;
  }

  return <>{children}</>;
};

// Public Route Component (redirect if authenticated)
const PublicRoute = ({ children }) => {
  const { isAuthenticated } = useAuthStore();
  
  if (isAuthenticated) {
    return <Navigate to="/dashboard" replace />;
  }
  
  return <>{children}</>;
};

// Layout Component
const Layout = ({ children }) => {
  return (
    <div className="min-h-screen bg-slate-50 pt-16">
      <Header />
      <main>{children}</main>
    </div>
  );
};

function App() {
  return (
    <QueryClientProvider client={queryClient}>
      <Router future={{ v7_startTransition: true, v7_relativeSplatPath: true }}>
        <div className="App">
          <Routes>
            {/* Public Routes */}
            <Route path="/login" element={
              <PublicRoute>
                <LoginPage />
              </PublicRoute>
            } />
            
            <Route path="/register" element={
              <PublicRoute>
                <RegisterPage />
              </PublicRoute>
            } />
            
            {/* Homepage */}
            <Route path="/" element={
              <HomePage />
            } />
            
            {/* Protected Routes */}
            <Route path="/dashboard" element={
              <ProtectedRoute>
                <Layout>
                  <DashboardPage />
                </Layout>
              </ProtectedRoute>
            } />
            
            <Route path="/meetings" element={
              <ProtectedRoute>
                <Layout>
                  <MeetingsPage />
                </Layout>
              </ProtectedRoute>
            } />
            
            <Route path="/meetings/new" element={
              <ProtectedRoute>
                <Layout>
                  <CreateMeetingPage />
                </Layout>
              </ProtectedRoute>
            } />
            
            <Route path="/meetings/join" element={
              <ProtectedRoute>
                <JoinMeetingPage />
              </ProtectedRoute>
            } />
            
            <Route path="/meeting/:id" element={
              <ProtectedRoute>
                <MeetingRoomPage />
              </ProtectedRoute>
            } />
            
            {/* Catch all route */}
            <Route path="*" element={<Navigate to="/" replace />} />
          </Routes>
          
          {/* Toast Container */}
          <Toaster
            position="top-right"
            toastOptions={{
              duration: 4000,
              className: 'font-sans',
              style: {
                background: 'rgba(15, 23, 42, 0.92)',
                color: '#f8fafc',
                borderRadius: '14px',
                border: '1px solid rgba(148, 163, 184, 0.25)',
                boxShadow: '0 20px 40px rgba(0,0,0,0.35)',
              },
              success: {
                duration: 3000,
                iconTheme: {
                  primary: '#34d399',
                  secondary: '#0f172a',
                },
              },
              error: {
                duration: 5000,
                iconTheme: {
                  primary: '#f87171',
                  secondary: '#0f172a',
                },
              },
            }}
          />
        </div>
      </Router>
    </QueryClientProvider>
  );
}

export default App;
