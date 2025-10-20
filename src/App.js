import React from 'react';
import { BrowserRouter as Router, Routes, Route } from 'react-router-dom';
import { ThemeProvider, createTheme } from '@mui/material/styles';
import CssBaseline from '@mui/material/CssBaseline';
import LandingPage from './pages/LandingPage';
import SignUp from './pages/SignUp';
import Login from './pages/Login';
import Dashboard from './pages/Dashboard';
import AccessibilityProvider from './contexts/AccessibilityContext';

const theme = createTheme({
  palette: {
    mode: 'light',
    primary: {
      main: '#ffffff', // Pure white
      light: '#f8f9fa',
      dark: '#e9ecef',
      contrastText: '#212529',
    },
    secondary: {
      main: '#f1f3f4', // Light gray
      light: '#ffffff',
      dark: '#dee2e6',
      contrastText: '#495057',
    },
    success: {
      main: '#ffffff', // White for success
      light: '#f8f9fa',
      dark: '#e9ecef',
    },
    warning: {
      main: '#ffffff', // White for warnings
      light: '#f8f9fa',
      dark: '#e9ecef',
    },
    error: {
      main: '#ffffff', // White for errors
      light: '#f8f9fa',
      dark: '#e9ecef',
    },
    info: {
      main: '#f8f9fa', // Very light gray
      light: '#ffffff',
      dark: '#e9ecef',
    },
    background: {
      default: 'linear-gradient(135deg, #ffffff 0%, #f8f9fa 50%, #e9ecef 100%)',
      paper: 'rgba(255, 255, 255, 0.95)',
    },
    text: {
      primary: 'rgba(33, 37, 41, 1)', // Darker for better contrast
      secondary: 'rgba(108, 117, 125, 1)', // Darker for better contrast
    },
    divider: 'rgba(222, 226, 230, 0.3)',
  },
  typography: {
    fontFamily: '"Inter", "Roboto", "Helvetica", "Arial", sans-serif',
    fontSize: 16,
    h1: {
      fontSize: '3rem',
      fontWeight: 700,
      color: '#1a1a1a', // Dark color for visibility
    },
    h2: {
      fontSize: '2.25rem',
      fontWeight: 600,
      color: '#2d3748', // Dark color for visibility
    },
    h3: {
      fontSize: '1.875rem',
      fontWeight: 600,
      color: '#4a5568', // Dark color for visibility
    },
    h4: {
      fontSize: '1.5rem',
      fontWeight: 600,
      color: '#2d3748', // Dark color for visibility
    },
    h5: {
      fontSize: '1.25rem',
      fontWeight: 500,
      color: '#4a5568', // Dark color for visibility
    },
    h6: {
      fontSize: '1.125rem',
      fontWeight: 500,
      color: '#718096', // Dark color for visibility
    },
  },
  shape: {
    borderRadius: 16,
  },
  components: {
    MuiCssBaseline: {
      styleOverrides: {
        body: {
          background: 'linear-gradient(135deg, #ffffff 0%, #f8f9fa 50%, #e9ecef 100%)',
          backgroundAttachment: 'fixed',
          minHeight: '100vh',
        },
      },
    },
    MuiCard: {
      styleOverrides: {
        root: {
          background: 'rgba(255, 255, 255, 0.9)',
          backdropFilter: 'blur(20px)',
          WebkitBackdropFilter: 'blur(20px)',
          border: '1px solid rgba(255, 255, 255, 0.3)',
          boxShadow: '0 8px 32px rgba(0, 0, 0, 0.08)',
          transition: 'all 0.3s cubic-bezier(0.4, 0, 0.2, 1)',
          '&:hover': {
            background: 'rgba(255, 255, 255, 0.95)',
            transform: 'translateY(-4px)',
            boxShadow: '0 20px 40px rgba(0, 0, 0, 0.12)',
            border: '1px solid rgba(255, 255, 255, 0.4)',
          },
        },
      },
    },
    MuiButton: {
      styleOverrides: {
        root: {
          borderRadius: 12,
          textTransform: 'none',
          fontWeight: 600,
          padding: '12px 24px',
          background: 'rgba(255, 255, 255, 0.2)',
          backdropFilter: 'blur(16px)',
          WebkitBackdropFilter: 'blur(16px)',
          border: '1px solid rgba(255, 255, 255, 0.2)',
          transition: 'all 0.3s ease',
          '&:hover': {
            background: 'rgba(255, 255, 255, 0.3)',
            transform: 'translateY(-2px)',
            boxShadow: '0 8px 25px rgba(0, 0, 0, 0.15)',
          },
        },
        contained: {
          background: 'linear-gradient(135deg, #ffffff 0%, #f8f9fa 50%, #e9ecef 100%)',
          color: '#1a1a1a', // Dark text for visibility
          boxShadow: '0 4px 15px rgba(255, 255, 255, 0.3)',
          '&:hover': {
            background: 'linear-gradient(135deg, #f8f9fa 0%, #ffffff 50%, #dee2e6 100%)',
            boxShadow: '0 8px 25px rgba(255, 255, 255, 0.4)',
            transform: 'translateY(-2px)',
          },
        },
        outlined: {
          borderColor: '#cbd5e0',
          color: '#2d3748', // Dark text for visibility
          '&:hover': {
            background: 'rgba(26, 26, 26, 0.05)',
            borderColor: '#4a5568',
            color: '#1a1a1a',
          },
        },
      },
    },
    MuiAppBar: {
      styleOverrides: {
        root: {
          background: 'rgba(255, 255, 255, 0.95)',
          backdropFilter: 'blur(20px)',
          WebkitBackdropFilter: 'blur(20px)',
          borderBottom: '1px solid rgba(255, 255, 255, 0.3)',
          boxShadow: '0 1px 3px rgba(0, 0, 0, 0.1)',
        },
      },
    },
    MuiTextField: {
      styleOverrides: {
        root: {
          '& .MuiOutlinedInput-root': {
            background: 'rgba(255, 255, 255, 0.7)',
            backdropFilter: 'blur(8px)',
            borderRadius: 12,
            '& fieldset': {
              borderColor: 'rgba(222, 226, 230, 0.5)',
            },
            '&:hover fieldset': {
              borderColor: 'rgba(248, 249, 250, 0.8)',
            },
            '&.Mui-focused fieldset': {
              borderColor: '#ffffff',
              borderWidth: 2,
            },
          },
        },
      },
    },
    MuiFab: {
      styleOverrides: {
        root: {
          background: 'linear-gradient(135deg, #ffffff 0%, #f8f9fa 100%)',
          backdropFilter: 'blur(16px)',
          WebkitBackdropFilter: 'blur(16px)',
          border: '1px solid rgba(255, 255, 255, 0.2)',
          boxShadow: '0 4px 16px rgba(255, 255, 255, 0.3)',
          '&:hover': {
            background: 'linear-gradient(135deg, #f8f9fa 0%, #ffffff 100%)',
            transform: 'scale(1.1)',
            boxShadow: '0 8px 25px rgba(255, 255, 255, 0.4)',
          },
        },
      },
    },
    MuiChip: {
      styleOverrides: {
        root: {
          background: 'linear-gradient(135deg, #f7fafc 0%, #edf2f7 100%)',
          color: '#2d3748', // Dark text for visibility
          fontWeight: 500,
        },
        colorPrimary: {
          background: 'linear-gradient(135deg, #ffffff 0%, #f7fafc 100%)',
          color: '#1a1a1a', // Dark text for visibility
        },
        colorSecondary: {
          background: 'linear-gradient(135deg, #f7fafc 0%, #e2e8f0 100%)',
          color: '#4a5568', // Dark text for visibility
        },
      },
    },
  },
});

function App() {
  return (
    <ThemeProvider theme={theme}>
      <CssBaseline />
      <AccessibilityProvider>
        <Router>
          <Routes>
            <Route path="/" element={<LandingPage />} />
            <Route path="/signup" element={<SignUp />} />
            <Route path="/login" element={<Login />} />
            <Route path="/dashboard" element={<Dashboard />} />
          </Routes>
        </Router>
      </AccessibilityProvider>
    </ThemeProvider>
  );
}

export default App;
