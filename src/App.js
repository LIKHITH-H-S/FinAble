import React from 'react';
import { BrowserRouter as Router, Routes, Route } from 'react-router-dom';
import { ThemeProvider, createTheme } from '@mui/material/styles';
import CssBaseline from '@mui/material/CssBaseline';
import LandingPage from './pages/LandingPage';
import SignUp from './pages/SignUp';
import Login from './pages/Login';
import Dashboard from './pages/Dashboard';
import Profile from './pages/Profile';
import ElderlyAssistance from './pages/ElderlyAssistance';
import MobilityAssistance from './pages/MobilityAssistance';
import VisualAssistance from './pages/VisualAssistance';
import AccessibilityProvider from './contexts/AccessibilityContext';

const theme = createTheme({
  palette: {
    mode: 'dark',
    primary: { main: '#10b981' },
    secondary: { main: '#8b5cf6' },
    background: {
      default: '#0b1326',
      paper: 'rgba(255,255,255,0.08)'
    },
    text: {
      primary: '#ffffff',
      secondary: 'rgba(255,255,255,0.8)'
    },
    divider: 'rgba(255,255,255,0.15)'
  },
  typography: {
    fontFamily: '"Inter", "Roboto", "Helvetica", "Arial", sans-serif',
    fontSize: 16,
    h1: { fontSize: '3rem', fontWeight: 800, color: '#ffffff' },
    h2: { fontSize: '2.25rem', fontWeight: 700, color: '#ffffff' },
    h3: { fontSize: '1.875rem', fontWeight: 700, color: '#ffffff' },
    h4: { fontSize: '1.5rem', fontWeight: 700, color: '#ffffff' },
    h5: { fontSize: '1.25rem', fontWeight: 600, color: '#ffffff' },
    h6: { fontSize: '1.125rem', fontWeight: 600, color: 'rgba(255,255,255,0.9)' },
  },
  shape: {
    borderRadius: 16,
  },
  components: {
    MuiCssBaseline: { styleOverrides: {} },
    MuiButton: {
      styleOverrides: {
        root: {
          textTransform: 'none',
          fontWeight: 600,
          borderRadius: 12,
        },
      },
    },
    // Remove white component overrides; rely on CSS classes (.glass, .glass-card, .appbar-glass)
  },
});

function App() {
  return (
    <ThemeProvider theme={theme}>
      <CssBaseline />
      <AccessibilityProvider>
        <div className="app-glass-bg">
          <Router>
            <Routes>
              <Route path="/" element={<LandingPage />} />
              <Route path="/signup" element={<SignUp />} />
              <Route path="/login" element={<Login />} />
              <Route path="/dashboard" element={<Dashboard />} />
              <Route path="/profile" element={<Profile />} />
              <Route path="/elderly-assistance" element={<ElderlyAssistance />} />
              <Route path="/mobility-assistance" element={<MobilityAssistance />} />
              <Route path="/visual-assistance" element={<VisualAssistance />} />
            </Routes>
          </Router>
        </div>
      </AccessibilityProvider>
    </ThemeProvider>
  );
}

export default App;
