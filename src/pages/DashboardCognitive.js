import React, { useState, useEffect, useCallback } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  Box,
  Container,
  Typography,
  Card,
  CardContent,
  Grid,
  Button,
  Avatar,
  Chip,
  Fab,
  AppBar,
  Toolbar,
  IconButton,
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
  TextField,
  LinearProgress,
  Menu,
  MenuItem
} from '@mui/material';
import {
  AccountBalance,
  Payment,
  GetApp,
  History,
  Settings,
  Logout,
  ArrowForward,
  Person,
  AccountCircle,
  Schedule,
  Notifications,
  Refresh,
  Mic,
  People,
  Accessibility
} from '@mui/icons-material';
import { useAccessibility } from '../contexts/AccessibilityContext';
import DashboardHearing from './DashboardHearing';

const DashboardCognitive = () => {
  const navigate = useNavigate();
  const { preferences, updatePreference } = useAccessibility();

  // Initialize balance and transactions from localStorage or default
  const [balance, setBalance] = useState(() => {
    const savedBalance = localStorage.getItem('userBalance');
    if (savedBalance) {
      return parseFloat(savedBalance);
    }

    // Calculate initial balance from default transactions
    const initialTransactions = [
      { amount: 5000.00, type: 'credit' },
      { amount: 25000.00, type: 'credit' },
      { amount: -1200.00, type: 'debit' }
    ];
    return initialTransactions.reduce((total, trans) => total + trans.amount, 0);
  });

  const [transactions, setTransactions] = useState(() => {
    const savedTransactions = localStorage.getItem('userTransactions');
    return savedTransactions ? JSON.parse(savedTransactions) : [
      {
        id: 1,
        description: 'Initial account setup',
        amount: 5000.00,
        date: new Date().toLocaleDateString(),
        type: 'credit',
        timestamp: new Date().toISOString()
      },
      {
        id: 2,
        description: 'Salary deposit',
        amount: 25000.00,
        date: new Date(Date.now() - 86400000).toLocaleDateString(), // Yesterday
        type: 'credit',
        timestamp: new Date(Date.now() - 86400000).toISOString()
      },
      {
        id: 3,
        description: 'Grocery shopping',
        amount: -1200.00,
        date: new Date(Date.now() - 172800000).toLocaleDateString(), // 2 days ago
        type: 'debit',
        timestamp: new Date(Date.now() - 172800000).toISOString()
      }
    ];
  });

  const [user] = useState(() => {
    const savedUser = localStorage.getItem('user');
    if (savedUser) {
      const userData = JSON.parse(savedUser);
      return {
        name: userData.name || 'User',
        email: userData.email || 'user@example.com',
        phoneNumber: userData.phoneNumber || '9876543210',
        upiId: userData.upiId || `${userData.name ? userData.name.toLowerCase().replace(/\s+/g, '') : userData.email.split('@')[0]}@finable`,
        accountType: 'Savings',
        accessibilityMode: userData.accessibilityMode || 'cognitive',
        accountNumber: 'FIN' + Math.floor(Math.random() * 1000000000),
        memberSince: new Date().toLocaleDateString()
      };
    }
    return {
      name: 'User',
      email: 'user@example.com',
      phoneNumber: '9876543210',
      upiId: 'user@finable',
      accountType: 'Savings',
      accessibilityMode: 'cognitive',
      accountNumber: 'FIN' + Math.floor(Math.random() * 1000000000),
      memberSince: new Date().toLocaleDateString()
    };
  });

  const [quickActionsOpen, setQuickActionsOpen] = useState(false);
  const [sendMoneyAmount, setSendMoneyAmount] = useState('');
  const [sendMoneyRecipient, setSendMoneyRecipient] = useState('');
  const [loading, setLoading] = useState(false);
  const [profileMenuAnchor, setProfileMenuAnchor] = useState(null);

  const handleSendMoney = async () => {
    if (sendMoneyAmount && sendMoneyRecipient) {
      const amount = parseFloat(sendMoneyAmount);
      if (amount > balance) {
        return;
      }

      setLoading(true);

      // Update balance and add transaction
      setBalance(prevBalance => prevBalance - amount);
      const newTransaction = {
        id: Date.now(),
        description: `Sent ₹${amount} to ${sendMoneyRecipient}`,
        amount: -amount,
        date: new Date().toLocaleDateString(),
        type: 'debit',
        timestamp: new Date().toISOString()
      };
      setTransactions(prevTransactions => [newTransaction, ...prevTransactions]);

      // Mock API delay
      setTimeout(() => {
        setQuickActionsOpen(false);
        setSendMoneyAmount('');
        setSendMoneyRecipient('');
        setLoading(false);
      }, 2000);
    }
  };

  const handleProfileMenuOpen = (event) => {
    setProfileMenuAnchor(event.currentTarget);
  };

  const handleProfileMenuClose = () => {
    setProfileMenuAnchor(null);
  };

  const handleMyProfile = () => {
    setProfileMenuAnchor(null);
    navigate('/profile');
  };

  const handleLogoutClick = () => {
    handleProfileMenuClose();
    try {
      // Clear all user-related data for clean logout
      localStorage.removeItem('currentUserEmail');
      localStorage.removeItem('user');
      localStorage.removeItem('userBalance');
      localStorage.removeItem('userTransactions');
      localStorage.removeItem('plannedPayments');
      localStorage.removeItem('billReminders');
      localStorage.removeItem('token');
      // Clear UPI PIN as well
      const userEmail = user?.email || '';
      if (userEmail) {
        localStorage.removeItem(`upiPin:${userEmail}`);
        localStorage.removeItem(`user:${userEmail}`);
      }
    } catch {}
    navigate('/');
  };

  const toggleTTS = () => {};

  return (
    <Box sx={{ minHeight: '100vh', position: 'relative', overflow: 'hidden' }}>
      {/* Animated background elements */}
      <Box
        sx={{
          position: 'absolute',
          top: 0,
          left: 0,
          right: 0,
          bottom: 0,
          zIndex: -1,
          opacity: 0.2
        }}
      >
        <Box
          className="floating-element"
          sx={{
            position: 'absolute',
            top: '15%',
            right: '8%',
            width: 120,
            height: 120,
            borderRadius: '50%',
            background: 'linear-gradient(135deg, rgba(99, 102, 241, 0.15), rgba(139, 92, 246, 0.15))',
            filter: 'blur(50px)'
          }}
        />
        <Box
          className="floating-element"
          sx={{
            position: 'absolute',
            bottom: '25%',
            left: '12%',
            width: 90,
            height: 90,
            borderRadius: '50%',
            background: 'linear-gradient(135deg, rgba(16, 185, 129, 0.15), rgba(59, 130, 246, 0.15))',
            filter: 'blur(40px)',
            animationDelay: '3s'
          }}
        />
      </Box>

      {/* App Bar */}
      <AppBar position="static" elevation={0} className="appbar-glass" sx={{
        borderRadius: 0,
        '& .MuiIconButton-root:hover': {
          backgroundColor: 'transparent'
        }
      }}>
        <Toolbar>
          <Typography
            variant="h6"
            sx={{
              flexGrow: 1,
              fontWeight: 700,
              color: '#ffffff'
            }}
          >
            FinAble
          </Typography>
          <Box sx={{ display: 'flex', gap: 1 }}>
            {/* Elderly Assistance Button - Only for Cognitive Users (this is the cognitive dashboard) */}
            {user.accessibilityMode === 'cognitive' && (
              <IconButton
                className="glass-accessibility-toggle"
                onClick={() => navigate('/elderly-assistance')}
                aria-label="Elderly Assistance"
                sx={{
                  borderRadius: 0,
                  '&:hover': {
                    backgroundColor: 'transparent'
                  }
                }}
              >
                <Accessibility />
              </IconButton>
            )}
            <IconButton
              className="glass-accessibility-toggle"
              onClick={handleProfileMenuOpen}
              aria-label="User profile"
              sx={{
                borderRadius: 0,
                '&:hover': {
                  backgroundColor: 'transparent'
                }
              }}
            >
              <AccountCircle />
            </IconButton>
          </Box>
        </Toolbar>
      </AppBar>

      {/* Profile Menu */}
      <Menu
        anchorEl={profileMenuAnchor}
        open={Boolean(profileMenuAnchor)}
        onClose={handleProfileMenuClose}
        PaperProps={{
          sx: {
            background: '#ffffff',
            backdropFilter: 'none',
            border: '1px solid rgba(0, 0, 0, 0.1)',
            borderRadius: 2,
            mt: 1
          }
        }}
      >
        <MenuItem onClick={handleMyProfile} sx={{ color: '#111827' }}>
          <Person sx={{ mr: 1, color: '#111827' }} />
          My Profile
        </MenuItem>
        <MenuItem onClick={handleLogoutClick} sx={{ color: '#111827' }}>
          <Logout sx={{ mr: 1, color: '#111827' }} />
          Logout
        </MenuItem>
      </Menu>

      <Container maxWidth="lg" sx={{ mt: 4, pb: 8 }}>
        {/* Cognitive Assistance Status */}
        <Box sx={{ mb: 4, p: 4, bgcolor: 'rgba(245, 158, 11, 0.15)', borderRadius: 3, border: '2px solid #f59e0b' }}>
          <Typography variant="h4" gutterBottom sx={{ color: '#f59e0b', fontSize: '2rem', fontWeight: 800 }}>
            🧠 Easy-to-Use Interface
          </Typography>
          <Typography variant="h6" sx={{ mb: 3, fontSize: '1.4rem', lineHeight: 1.6, color: '#1f2937' }}>
            Hi {user.name}, welcome to FinAble! This interface is designed to be simple and easy to understand.
          </Typography>

          <Box sx={{ display: 'flex', gap: 3, flexWrap: 'wrap', mb: 3 }}>
            <Chip
              label="📋 Step-by-Step Guidance"
              sx={{
                bgcolor: 'rgba(245, 158, 11, 0.2)',
                color: '#f59e0b',
                fontSize: '1rem',
                py: 1.5,
                px: 2,
                borderRadius: 2,
                fontWeight: 600
              }}
            />
            <Chip
              label="✅ Clear Instructions"
              sx={{
                bgcolor: 'rgba(245, 158, 11, 0.2)',
                color: '#f59e0b',
                fontSize: '1rem',
                py: 1.5,
                px: 2,
                borderRadius: 2,
                fontWeight: 600
              }}
            />
            <Chip
              label="🎯 Simple Design"
              sx={{
                bgcolor: 'rgba(245, 158, 11, 0.2)',
                color: '#f59e0b',
                fontSize: '1rem',
                py: 1.5,
                px: 2,
                borderRadius: 2,
                fontWeight: 600
              }}
            />
          </Box>

          <Box sx={{
            p: 3,
            bgcolor: 'rgba(254, 240, 138, 0.4)',
            borderRadius: 2,
            border: '1px solid #fbbf24'
          }}>
            <Typography variant="body1" sx={{ color: '#92400e', fontSize: '1.1rem', fontWeight: 600 }}>
              💡 Take your time. Each step has clear instructions. Click on any button to see what it does.
            </Typography>
          </Box>
        </Box>

        {/* Cognitive Assistance Features */}
        <Box className="glass-fade-in" sx={{ mb: 6 }}>
          <Typography
            variant="h5"
            gutterBottom
            sx={{
              fontSize: '2rem',
              fontWeight: 600,
              mb: 3,
              color: '#f59e0b'
            }}
          >
            🧠 Cognitive Assistance
          </Typography>

          <Grid container spacing={4}>
            <Grid item xs={12} sm={6} md={3}>
              <Card
                className="glass-card"
                sx={{
                  height: '100%',
                  cursor: 'pointer',
                  position: 'relative',
                  overflow: 'hidden',
                  minHeight: 200,
                  '&::before': {
                    content: '""',
                    position: 'absolute',
                    top: 0,
                    left: 0,
                    right: 0,
                    height: 6,
                    background: 'linear-gradient(135deg, #10b981 0%, #059669 100%)'
                  },
                  '&:hover': {
                    transform: 'translateY(-8px)',
                    boxShadow: '0 20px 40px rgba(0, 0, 0, 0.15)'
                  }
                }}
              >
                <CardContent sx={{ textAlign: 'center', p: 3 }}>
                  <Box
                    sx={{
                      mb: 3,
                      p: 2,
                      borderRadius: '50%',
                      background: 'linear-gradient(135deg, #10b981 0%, #059669 100%)',
                      color: 'white',
                      width: 70,
                      height: 70,
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'center',
                      mx: 'auto',
                      boxShadow: '0 8px 25px rgba(0,0,0,0.2)',
                      transform: 'scale(1)',
                      transition: 'transform 0.3s ease',
                      '&:hover': {
                        transform: 'scale(1.15) rotate(5deg)'
                      }
                    }}
                  >
                    <Schedule fontSize="large" sx={{ fontSize: '2rem' }} />
                  </Box>
                  <Typography
                    variant="h6"
                    gutterBottom
                    sx={{
                      fontSize: '1.3rem',
                      fontWeight: 700,
                      mb: 2
                    }}
                  >
                    📅 Plan Payments
                  </Typography>
                  <Typography
                    variant="body2"
                    color="text.secondary"
                    sx={{
                      fontSize: '1rem',
                      lineHeight: 1.6
                    }}
                  >
                    Schedule your payments in advance and never miss a due date
                  </Typography>
                </CardContent>
              </Card>
            </Grid>

            <Grid item xs={12} sm={6} md={3}>
              <Card
                className="glass-card"
                sx={{
                  height: '100%',
                  cursor: 'pointer',
                  position: 'relative',
                  overflow: 'hidden',
                  minHeight: 200,
                  '&::before': {
                    content: '""',
                    position: 'absolute',
                    top: 0,
                    left: 0,
                    right: 0,
                    height: 6,
                    background: 'linear-gradient(135deg, #f59e0b 0%, #d97706 100%)'
                  },
                  '&:hover': {
                    transform: 'translateY(-8px)',
                    boxShadow: '0 20px 40px rgba(0, 0, 0, 0.15)'
                  }
                }}
              >
                <CardContent sx={{ textAlign: 'center', p: 3 }}>
                  <Box
                    sx={{
                      mb: 3,
                      p: 2,
                      borderRadius: '50%',
                      background: 'linear-gradient(135deg, #f59e0b 0%, #d97706 100%)',
                      color: 'white',
                      width: 70,
                      height: 70,
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'center',
                      mx: 'auto',
                      boxShadow: '0 8px 25px rgba(0,0,0,0.2)',
                      transform: 'scale(1)',
                      transition: 'transform 0.3s ease',
                      '&:hover': {
                        transform: 'scale(1.15) rotate(5deg)'
                      }
                    }}
                  >
                    <Notifications fontSize="large" sx={{ fontSize: '2rem' }} />
                  </Box>
                  <Typography
                    variant="h6"
                    gutterBottom
                    sx={{
                      fontSize: '1.3rem',
                      fontWeight: 700,
                      mb: 2
                    }}
                  >
                    🔔 Bill Reminders
                  </Typography>
                  <Typography
                    variant="body2"
                    color="text.secondary"
                    sx={{
                      fontSize: '1rem',
                      lineHeight: 1.6
                    }}
                  >
                    Get notified about upcoming bills and payment deadlines
                  </Typography>
                </CardContent>
              </Card>
            </Grid>

            <Grid item xs={12} sm={6} md={3}>
              <Card
                className="glass-card"
                sx={{
                  height: '100%',
                  cursor: 'pointer',
                  position: 'relative',
                  overflow: 'hidden',
                  minHeight: 200,
                  '&::before': {
                    content: '""',
                    position: 'absolute',
                    top: 0,
                    left: 0,
                    right: 0,
                    height: 6,
                    background: 'linear-gradient(135deg, #8b5cf6 0%, #7c3aed 100%)'
                  },
                  '&:hover': {
                    transform: 'translateY(-8px)',
                    boxShadow: '0 20px 40px rgba(0, 0, 0, 0.15)'
                  }
                }}
              >
                <CardContent sx={{ textAlign: 'center', p: 3 }}>
                  <Box
                    sx={{
                      mb: 3,
                      p: 2,
                      borderRadius: '50%',
                      background: 'linear-gradient(135deg, #8b5cf6 0%, #7c3aed 100%)',
                      color: 'white',
                      width: 70,
                      height: 70,
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'center',
                      mx: 'auto',
                      boxShadow: '0 8px 25px rgba(0,0,0,0.2)',
                      transform: 'scale(1)',
                      transition: 'transform 0.3s ease',
                      '&:hover': {
                        transform: 'scale(1.15) rotate(5deg)'
                      }
                    }}
                  >
                    <Refresh fontSize="large" sx={{ fontSize: '2rem' }} />
                  </Box>
                  <Typography
                    variant="h6"
                    gutterBottom
                    sx={{
                      fontSize: '1.3rem',
                      fontWeight: 700,
                      mb: 2
                    }}
                  >
                    🔄 Repeat Transaction
                  </Typography>
                  <Typography
                    variant="body2"
                    color="text.secondary"
                    sx={{
                      fontSize: '1rem',
                      lineHeight: 1.6
                    }}
                  >
                    Quickly repeat your last successful transaction
                  </Typography>
                </CardContent>
              </Card>
            </Grid>

            <Grid item xs={12} sm={6} md={3}>
              <Card
                className="glass-card"
                sx={{
                  height: '100%',
                  cursor: 'pointer',
                  position: 'relative',
                  overflow: 'hidden',
                  minHeight: 200,
                  '&::before': {
                    content: '""',
                    position: 'absolute',
                    top: 0,
                    left: 0,
                    right: 0,
                    height: 6,
                    background: 'linear-gradient(135deg, #06b6d4 0%, #0891b2 100%)'
                  },
                  '&:hover': {
                    transform: 'translateY(-8px)',
                    boxShadow: '0 20px 40px rgba(0, 0, 0, 0.15)'
                  }
                }}
              >
                <CardContent sx={{ textAlign: 'center', p: 3 }}>
                  <Box
                    sx={{
                      mb: 3,
                      p: 2,
                      borderRadius: '50%',
                      background: 'linear-gradient(135deg, #06b6d4 0%, #0891b2 100%)',
                      color: 'white',
                      width: 70,
                      height: 70,
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'center',
                      mx: 'auto',
                      boxShadow: '0 8px 25px rgba(0,0,0,0.2)',
                      transform: 'scale(1)',
                      transition: 'transform 0.3s ease',
                      '&:hover': {
                        transform: 'scale(1.15) rotate(5deg)'
                      }
                    }}
                  >
                    <People fontSize="large" sx={{ fontSize: '2rem' }} />
                  </Box>
                  <Typography
                    variant="h6"
                    gutterBottom
                    sx={{
                      fontSize: '1.3rem',
                      fontWeight: 700,
                      mb: 2
                    }}
                  >
                    👥 Trusted Contact
                  </Typography>
                  <Typography
                    variant="body2"
                    color="text.secondary"
                    sx={{
                      fontSize: '1rem',
                      lineHeight: 1.6
                    }}
                  >
                    Set up trusted contacts for additional security and support
                  </Typography>
                </CardContent>
              </Card>
            </Grid>
            <Grid item xs={12} sm={6} md={3}>
              <Card
                className="glass-card"
                sx={{
                  height: '100%',
                  cursor: 'pointer',
                  position: 'relative',
                  overflow: 'hidden',
                  minHeight: 200,
                  '&::before': {
                    content: '""',
                    position: 'absolute',
                    top: 0,
                    left: 0,
                    right: 0,
                    height: 6,
                    background: 'linear-gradient(135deg, #6366f1 0%, #4f46e5 100%)'
                  },
                  '&:hover': {
                    transform: 'translateY(-8px)',
                    boxShadow: '0 20px 40px rgba(0, 0, 0, 0.15)'
                  }
                }}
              >
                <CardContent sx={{ textAlign: 'center', p: 3 }}>
                  <Box
                    sx={{
                      mb: 3,
                      p: 2,
                      borderRadius: '50%',
                      background: 'linear-gradient(135deg, #6366f1 0%, #4f46e5 100%)',
                      color: 'white',
                      width: 70,
                      height: 70,
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'center',
                      mx: 'auto',
                      boxShadow: '0 8px 25px rgba(0,0,0,0.2)',
                      transform: 'scale(1)',
                      transition: 'transform 0.3s ease',
                      '&:hover': {
                        transform: 'scale(1.15) rotate(5deg)'
                      }
                    }}
                  >
                    <Mic fontSize="large" sx={{ fontSize: '2rem' }} />
                  </Box>
                  <Typography
                    variant="h6"
                    gutterBottom
                    sx={{
                      fontSize: '1.3rem',
                      fontWeight: 700,
                      mb: 2
                    }}
                  >
                    📅 Plan Payments
                  </Typography>
                  <Typography
                    variant="body2"
                    color="text.secondary"
                    sx={{
                      fontSize: '1rem',
                      lineHeight: 1.6
                    }}
                  >
                    Schedule your payments in advance and never miss a due date
                  </Typography>
                </CardContent>
              </Card>
            </Grid>
            <Grid item xs={12} sm={6} md={3}>
              <Card
                className="glass-card"
                sx={{
                  height: '100%',
                  cursor: 'pointer',
                  position: 'relative',
                  overflow: 'hidden',
                  minHeight: 200,
                  '&::before': {
                    content: '""',
                    position: 'absolute',
                    top: 0,
                    left: 0,
                    right: 0,
                    height: 6,
                    background: 'linear-gradient(135deg, #6366f1 0%, #4f46e5 100%)'
                  },
                  '&:hover': {
                    transform: 'translateY(-8px)',
                    boxShadow: '0 20px 40px rgba(0, 0, 0, 0.15)'
                  }
                }}
              >
                <CardContent sx={{ textAlign: 'center', p: 3 }}>
                  <Box
                    sx={{
                      mb: 3,
                      p: 2,
                      borderRadius: '50%',
                      background: 'linear-gradient(135deg, #6366f1 0%, #4f46e5 100%)',
                      color: 'white',
                      width: 70,
                      height: 70,
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'center',
                      mx: 'auto',
                      boxShadow: '0 8px 25px rgba(0,0,0,0.2)',
                      transform: 'scale(1)',
                      transition: 'transform 0.3s ease',
                      '&:hover': {
                        transform: 'scale(1.15) rotate(5deg)'
                      }
                    }}
                  >
                    <Mic fontSize="large" sx={{ fontSize: '2rem' }} />
                  </Box>
                  <Typography
                    variant="h6"
                    gutterBottom
                    sx={{
                      fontSize: '1.3rem',
                      fontWeight: 700,
                      mb: 2
                    }}
                  >
                    🔔 Bill Reminders
                  </Typography>
                  <Typography
                    variant="body2"
                    color="text.secondary"
                    sx={{
                      fontSize: '1rem',
                      lineHeight: 1.6
                    }}
                  >
                    Get notified about upcoming bills and payment deadlines
                  </Typography>
                </CardContent>
              </Card>
            </Grid>
            <Grid item xs={12} sm={6} md={3}>
              <Card
                className="glass-card"
                sx={{
                  height: '100%',
                  cursor: 'pointer',
                  position: 'relative',
                  overflow: 'hidden',
                  minHeight: 200,
                  '&::before': {
                    content: '""',
                    position: 'absolute',
                    top: 0,
                    left: 0,
                    right: 0,
                    height: 6,
                    background: 'linear-gradient(135deg, #6366f1 0%, #4f46e5 100%)'
                  },
                  '&:hover': {
                    transform: 'translateY(-8px)',
                    boxShadow: '0 20px 40px rgba(0, 0, 0, 0.15)'
                  }
                }}
              >
                <CardContent sx={{ textAlign: 'center', p: 3 }}>
                  <Box
                    sx={{
                      mb: 3,
                      p: 2,
                      borderRadius: '50%',
                      background: 'linear-gradient(135deg, #6366f1 0%, #4f46e5 100%)',
                      color: 'white',
                      width: 70,
                      height: 70,
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'center',
                      mx: 'auto',
                      boxShadow: '0 8px 25px rgba(0,0,0,0.2)',
                      transform: 'scale(1)',
                      transition: 'transform 0.3s ease',
                      '&:hover': {
                        transform: 'scale(1.15) rotate(5deg)'
                      }
                    }}
                  >
                    <Mic fontSize="large" sx={{ fontSize: '2rem' }} />
                  </Box>
                  <Typography
                    variant="h6"
                    gutterBottom
                    sx={{
                      fontSize: '1.3rem',
                      fontWeight: 700,
                      mb: 2
                    }}
                  >
                    🔄 Repeat Transaction
                  </Typography>
                  <Typography
                    variant="body2"
                    color="text.secondary"
                    sx={{
                      fontSize: '1rem',
                      lineHeight: 1.6
                    }}
                  >
                    Quickly repeat your last successful transaction
                  </Typography>
                </CardContent>
              </Card>
            </Grid>
            <Grid item xs={12} sm={6} md={3}>
              <Card
                className="glass-card"
                sx={{
                  height: '100%',
                  cursor: 'pointer',
                  position: 'relative',
                  overflow: 'hidden',
                  minHeight: 200,
                  '&::before': {
                    content: '""',
                    position: 'absolute',
                    top: 0,
                    left: 0,
                    right: 0,
                    height: 6,
                    background: 'linear-gradient(135deg, #6366f1 0%, #4f46e5 100%)'
                  },
                  '&:hover': {
                    transform: 'translateY(-8px)',
                    boxShadow: '0 20px 40px rgba(0, 0, 0, 0.15)'
                  }
                }}
              >
                <CardContent sx={{ textAlign: 'center', p: 3 }}>
                  <Box
                    sx={{
                      mb: 3,
                      p: 2,
                      borderRadius: '50%',
                      background: 'linear-gradient(135deg, #6366f1 0%, #4f46e5 100%)',
                      color: 'white',
                      width: 70,
                      height: 70,
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'center',
                      mx: 'auto',
                      boxShadow: '0 8px 25px rgba(0,0,0,0.2)',
                      transform: 'scale(1)',
                      transition: 'transform 0.3s ease',
                      '&:hover': {
                        transform: 'scale(1.15) rotate(5deg)'
                      }
                    }}
                  >
                    <Mic fontSize="large" sx={{ fontSize: '2rem' }} />
                  </Box>
                  <Typography
                    variant="h6"
                    gutterBottom
                    sx={{
                      fontSize: '1.3rem',
                      fontWeight: 700,
                      mb: 2
                    }}
                  >
                    👥 Trusted Contact
                  </Typography>
                  <Typography
                    variant="body2"
                    color="text.secondary"
                    sx={{
                      fontSize: '1rem',
                      lineHeight: 1.6
                    }}
                  >
                    Set up trusted contacts for additional security and support
                  </Typography>
                </CardContent>
              </Card>
            </Grid>
          </Grid>
        </Box>

        {/* Quick Actions */}
        <Box className="glass-fade-in">
          <Typography
            variant="h5"
            gutterBottom
            sx={{
              fontSize: '2rem',
              fontWeight: 600,
              mb: 3
            }}
          >
            ⚡ Quick Actions
          </Typography>

          <Grid container spacing={4} sx={{ mb: 6 }}>
            <Grid item xs={12} sm={6} md={3}>
              <Card
                className="glass-card"
                sx={{
                  height: '100%',
                  cursor: 'pointer',
                  position: 'relative',
                  overflow: 'hidden',
                  minHeight: 280,
                  '&::before': {
                    content: '""',
                    position: 'absolute',
                    top: 0,
                    left: 0,
                    right: 0,
                    height: 6,
                    background: 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)'
                  },
                  '&:hover': {
                    transform: 'translateY(-8px)',
                    boxShadow: '0 20px 40px rgba(0, 0, 0, 0.15)'
                  }
                }}
                onClick={() => {
                  setQuickActionsOpen(true);
                  // Visual feedback for cognitive users
                }}
              >
                <CardContent sx={{ textAlign: 'center', p: 4 }}>
                  <Box
                    sx={{
                      mb: 4,
                      p: 3,
                      borderRadius: '50%',
                      background: 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)',
                      color: 'white',
                      width: 100,
                      height: 100,
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'center',
                      mx: 'auto',
                      boxShadow: '0 12px 40px rgba(0,0,0,0.2)',
                      transform: 'scale(1)',
                      transition: 'transform 0.3s ease',
                      '&:hover': {
                        transform: 'scale(1.15) rotate(5deg)'
                      }
                    }}
                  >
                    <Payment fontSize="large" sx={{ fontSize: '3rem' }} />
                  </Box>
                  <Typography
                    variant="h4"
                    gutterBottom
                    sx={{
                      fontSize: '1.6rem',
                      fontWeight: 700,
                      mb: 2
                    }}
                  >
                    💸 Send Money
                  </Typography>
                  <Typography
                    variant="body1"
                    color="text.secondary"
                    sx={{
                      fontSize: '1.2rem',
                      lineHeight: 1.6,
                      mb: 3
                    }}
                  >
                    Step 1: Click here<br />
                    Step 2: Enter recipient's UPI ID<br />
                    Step 3: Enter amount<br />
                    Step 4: Confirm and send
                  </Typography>
                  <Box sx={{ display: 'flex', justifyContent: 'center', gap: 1 }}>
                    <Chip
                      label="📋 Step-by-Step"
                      size="small"
                      sx={{
                        bgcolor: 'rgba(245, 158, 11, 0.2)',
                        color: '#f59e0b',
                        fontSize: '0.8rem'
                      }}
                    />
                    <Chip
                      label="✅ Easy Process"
                      size="small"
                      sx={{
                        bgcolor: 'rgba(245, 158, 11, 0.2)',
                        color: '#f59e0b',
                        fontSize: '0.8rem'
                      }}
                    />
                  </Box>
                </CardContent>
              </Card>
            </Grid>
          </Grid>
        </Box>

        {/* Recent Transactions Preview */}
        <Card className="glass-card glass-fade-in">
          <CardContent>
            <Typography
              variant="h6"
              gutterBottom
              sx={{
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'space-between',
                fontSize: '1.5rem'
              }}
            >
              <Box sx={{ display: 'flex', alignItems: 'center' }}>
                <History sx={{ mr: 1, color: 'primary.main' }} />
                Recent Transactions
              </Box>
              <Button
                endIcon={<ArrowForward />}
                variant="outlined"
                className="glass-button"
                sx={{ borderRadius: 2 }}
              >
                View All
              </Button>
            </Typography>

            {/* Dynamic transaction items */}
            {transactions.slice(0, 5).map((transaction) => (
              <Box
                key={transaction.id}
                sx={{
                  display: 'flex',
                  justifyContent: 'space-between',
                  alignItems: 'center',
                  py: 3,
                  px: 2,
                  mx: -2,
                  borderRadius: 2,
                  borderBottom: '1px solid',
                  borderColor: 'rgba(255, 255, 255, 0.1)',
                  '&:last-child': { borderBottom: 'none' },
                  '&:hover': {
                    background: 'rgba(255, 255, 255, 0.05)',
                    transform: 'translateX(4px)'
                  },
                  transition: 'all 0.3s ease'
                }}
              >
                <Box>
                  <Typography variant="body1" sx={{ fontWeight: 500 }}>
                    {transaction.description}
                  </Typography>
                  <Typography variant="body2" color="text.secondary">
                    {transaction.date}
                  </Typography>
                </Box>
                <Box sx={{ textAlign: 'right' }}>
                  <Typography
                    variant="body1"
                    sx={{
                      color: transaction.amount > 0 ? 'success.main' : 'text.primary',
                      fontWeight: 'bold',
                      fontSize: '1.2rem'
                    }}
                  >
                    {transaction.amount > 0 ? '+' : ''}₹{Math.abs(transaction.amount)}
                  </Typography>
                  <Chip
                    label={transaction.type}
                    size="small"
                    color={transaction.type === 'credit' ? 'success' : 'default'}
                    sx={{
                      fontSize: '0.7rem',
                      height: 20,
                      background: transaction.type === 'credit'
                        ? 'rgba(76, 175, 80, 0.1)'
                        : 'rgba(255, 255, 255, 0.1)'
                    }}
                  />
                </Box>
              </Box>
            ))}
          </CardContent>
        </Card>
      </Container>

      {/* Send Money Dialog */}
      <Dialog
        open={quickActionsOpen}
        onClose={() => setQuickActionsOpen(false)}
        maxWidth="sm"
        fullWidth
        PaperProps={{
          sx: {
            background: 'rgba(255, 255, 255, 0.9)',
            backdropFilter: 'blur(16px)',
            borderRadius: 4,
            border: '1px solid rgba(255, 255, 255, 0.2)'
          }
        }}
      >
        <DialogTitle sx={{ pb: 1 }}>
          <Typography variant="h6" sx={{ fontWeight: 600 }}>
            💸 Send Money
          </Typography>
        </DialogTitle>
        <DialogContent>
          <TextField
            fullWidth
            label="Recipient UPI ID or Phone Number"
            value={sendMoneyRecipient}
            onChange={(e) => setSendMoneyRecipient(e.target.value)}
            sx={{ mb: 3 }}
            className="glass-input"
          />
          <TextField
            fullWidth
            label="Amount (₹)"
            type="number"
            value={sendMoneyAmount}
            onChange={(e) => setSendMoneyAmount(e.target.value)}
            className="glass-input"
          />
          {loading && (
            <Box sx={{ mt: 2 }}>
              <LinearProgress sx={{ borderRadius: 2 }} />
              <Typography variant="body2" color="text.secondary" sx={{ mt: 1 }}>
                Processing payment...
              </Typography>
            </Box>
          )}
        </DialogContent>
        <DialogActions sx={{ p: 3, pt: 1 }}>
          <Button
            onClick={() => setQuickActionsOpen(false)}
            variant="outlined"
            className="glass-button"
          >
            Cancel
          </Button>
          <Button
            variant="contained"
            onClick={handleSendMoney}
            disabled={!sendMoneyAmount || !sendMoneyRecipient || loading}
            sx={{
              background: 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)',
              borderRadius: 2,
              px: 4
            }}
          >
            {loading ? 'Sending...' : 'Send Money'}
          </Button>
        </DialogActions>
      </Dialog>
    </Box>
  );
};

export default DashboardHearing;
