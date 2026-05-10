import React from 'react';
import { BrowserRouter } from 'react-router-dom';
import { Toaster } from 'react-hot-toast';
import { AuthProvider } from './context/AuthContext';
import AppRoutes from './routes/AppRoutes';
import './styles/global.css';

const App = () => (
  <BrowserRouter>
    <AuthProvider>
      <AppRoutes />
      <Toaster
        position="top-right"
        toastOptions={{
          style: {
            background: '#1e2130',
            color: '#f0f0f5',
            border: '1px solid rgba(255,255,255,0.07)',
            fontSize: '14px',
            fontFamily: 'DM Sans, sans-serif',
          },
          success: { iconTheme: { primary: '#22c55e', secondary: '#1e2130' } },
          error:   { iconTheme: { primary: '#ef4444', secondary: '#1e2130' } },
        }}
      />
    </AuthProvider>
  </BrowserRouter>
);

export default App;
