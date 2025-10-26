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
  Accessibility
} from '@mui/icons-material';
import { useAccessibility } from '../contexts/AccessibilityContext';
import DashboardHearing from './DashboardHearing';

const DashboardMobility = () => {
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
        accessibilityMode: userData.accessibilityMode || 'mobility',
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
      accessibilityMode: 'mobility',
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
            {/* Elderly Assistance Button - Only for Cognitive Users */}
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
        {/* Mobility Assistance Status */}
        <Box sx={{ mb: 4, p: 4, bgcolor: 'rgba(139, 92, 246, 0.15)', borderRadius: 3, border: '2px solid #8b5cf6' }}>
          <Typography variant="h5" gutterBottom sx={{ color: 'secondary.main', fontSize: '1.8rem', fontWeight: 700 }}>
            ♿ Enhanced Mobility Interface
          </Typography>
          <Typography variant="h6" sx={{ mb: 2, fontSize: '1.4rem', lineHeight: 1.6 }}>
            Hi {user.name}, welcome to FinAble! This interface is optimized with extra-large buttons, generous spacing, and voice control for easier navigation.
          </Typography>
          <Box sx={{ display: 'flex', gap: 2, flexWrap: 'wrap', mt: 3 }}>
            <Chip
              label="Voice Commands Available"
              sx={{
                bgcolor: 'rgba(139, 92, 246, 0.2)',
                color: 'secondary.main',
                fontSize: '1rem',
                py: 1.5,
                px: 2,
                borderRadius: 2
              }}
            />
            <Chip
              label="Large Touch Targets"
              sx={{
                bgcolor: 'rgba(139, 92, 246, 0.2)',
                color: 'secondary.main',
                fontSize: '1rem',
                py: 1.5,
                px: 2,
                borderRadius: 2
              }}
            />
          </Box>
        </Box>

        {/* Quick Actions - Larger buttons for mobility */}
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

          <Grid container spacing={6} sx={{ mb: 6 }}>
            <Grid item xs={12} sm={6} md={4}>
              <Card
                className="glass-card"
                sx={{
                  height: '100%',
                  cursor: 'pointer',
                  position: 'relative',
                  overflow: 'hidden',
                  minHeight: 280,
                  p: 3,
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
                }}
              >
                <CardContent sx={{ textAlign: 'center', p: 4 }}>
                  <Box
                    sx={{
                      mb: 4,
                      p: 4,
                      borderRadius: '50%',
                      background: 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)',
                      color: 'white',
                      width: 120,
                      height: 120,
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
                    variant="h5"
                    gutterBottom
                    sx={{
                      fontSize: '1.8rem',
                      fontWeight: 700,
                      mb: 2
                    }}
                  >
                    Send Money
                  </Typography>
                  <Typography
                    variant="body1"
                    color="text.secondary"
                    sx={{
                      fontSize: '1.3rem',
                      lineHeight: 1.6,
                      mb: 3
                    }}
                  >
                    Transfer money via UPI with voice commands
                  </Typography>
                  <Box sx={{ display: 'flex', justifyContent: 'center', gap: 1 }}>
                    <Chip
                      label="Voice Enabled"
                      size="small"
                      sx={{
                        bgcolor: 'rgba(139, 92, 246, 0.2)',
                        color: 'secondary.main',
                        fontSize: '0.8rem'
                      }}
                    />
                    <Chip
                      label="Large Target"
                      size="small"
                      sx={{
                        bgcolor: 'rgba(139, 92, 246, 0.2)',
                        color: 'secondary.main',
                        fontSize: '0.8rem'
                      }}
                    />
                  </Box>
                </CardContent>
              </Card>
            </Grid>
          </Grid>
        </Box>

        {/* Recent Transactions Preview - Larger text */}
        <Card className="glass-card glass-fade-in">
          <CardContent>
            <Typography
              variant="h5"
              gutterBottom
              sx={{
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'space-between',
                fontSize: '1.8rem',
                fontWeight: 700,
                mb: 4
              }}
            >
              <Box sx={{ display: 'flex', alignItems: 'center' }}>
                <History sx={{ mr: 2, color: 'primary.main', fontSize: '2rem' }} />
                Recent Transactions
              </Box>
              <Button
                endIcon={<ArrowForward />}
                variant="outlined"
                className="glass-button"
                sx={{
                  borderRadius: 3,
                  fontSize: '1.2rem',
                  px: 4,
                  py: 2,
                  minHeight: 50,
                  border: '2px solid',
                  '&:hover': {
                    transform: 'translateY(-2px)',
                    boxShadow: '0 8px 20px rgba(0,0,0,0.15)'
                  }
                }}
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
                  py: 4,
                  px: 3,
                  mx: -3,
                  borderRadius: 3,
                  borderBottom: '2px solid',
                  borderColor: 'rgba(255, 255, 255, 0.15)',
                  '&:last-child': { borderBottom: 'none' },
                  '&:hover': {
                    background: 'rgba(255, 255, 255, 0.08)',
                    transform: 'translateX(6px)'
                  },
                  transition: 'all 0.3s ease',
                  minHeight: 80
                }}
              >
                <Box sx={{ flex: 1 }}>
                  <Typography variant="h6" sx={{ fontWeight: 600, fontSize: '1.3rem', mb: 1 }}>
                    {transaction.description}
                  </Typography>
                  <Typography variant="body1" color="text.secondary" sx={{ fontSize: '1.2rem' }}>
                    {transaction.date}
                  </Typography>
                </Box>
                <Box sx={{ textAlign: 'right', ml: 4 }}>
                  <Typography
                    variant="h6"
                    sx={{
                      color: transaction.amount > 0 ? 'success.main' : 'text.primary',
                      fontWeight: 'bold',
                      fontSize: '1.4rem',
                      mb: 1
                    }}
                  >
                    {transaction.amount > 0 ? '+' : ''}₹{Math.abs(transaction.amount)}
                  </Typography>
                  <Chip
                    label={transaction.type}
                    size="medium"
                    color={transaction.type === 'credit' ? 'success' : 'default'}
                    sx={{
                      fontSize: '0.9rem',
                      height: 32,
                      px: 2,
                      borderRadius: 2,
                      background: transaction.type === 'credit'
                        ? 'rgba(76, 175, 80, 0.15)'
                        : 'rgba(255, 255, 255, 0.15)'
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
            sx={{ fontSize: '1rem', px: 3, py: 1.5 }}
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
              px: 4,
              fontSize: '1rem',
              py: 1.5
            }}
          >
            {loading ? 'Sending...' : 'Send Money'}
          </Button>
        </DialogActions>
      </Dialog>
    </Box>
  );
};

export default DashboardMobility;
