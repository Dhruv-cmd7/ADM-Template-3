import React from 'react';
import { AppProvider, useApp } from './context/AppContext';
import LoginPage from './pages/LoginPage';
import DashboardPage from './pages/DashboardPage';
import ToastContainer from './components/ToastContainer';
import ErrorBoundary from './components/common/ErrorBoundary';

function MainRouter() {
  const { isAuthenticated } = useApp();

  return (
    <>
      {isAuthenticated ? <DashboardPage /> : <LoginPage />}
      {isAuthenticated && <ToastContainer />}
    </>
  );
}

function AppContent() {
  const { isAuthenticated } = useApp();

  return (
    <div
      className={`w-full min-h-screen overflow-hidden font-sans ${
        isAuthenticated ? 'bg-[#f8f9fa] dark:bg-[#0c0d12] text-[#111111] dark:text-zinc-100' : 'bg-[#18191E] text-zinc-100'
      }`}
    >
      <ErrorBoundary>
        <MainRouter />
      </ErrorBoundary>
    </div>
  );
}

export default function App() {
  return (
    <AppProvider>
      <AppContent />
    </AppProvider>
  );
}
