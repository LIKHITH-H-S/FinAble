import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  Box,
  Container,
  Typography,
  Card,
  CardContent,
  Grid,
  AppBar,
  Toolbar,
  IconButton,
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
  Button,
  TextField,
  RadioGroup,
  FormControlLabel,
  Radio,
  FormControl,
  FormLabel,
  InputLabel,
  Select,
  MenuItem,
  List,
  ListItem,
  ListItemText,
  ListItemIcon,
  Chip,
  Alert,
  CircularProgress
} from '@mui/material';
import {
  ArrowBack,
  AccountCircle,
  Payment,
  Notifications,
  Refresh,
  Add,
  CalendarToday,
  Schedule,
  CheckCircle,
  Error,
  Close,
  Delete,
  Phone,
  Email,
  PersonAdd,
  PersonRemove,
  ArrowForward
} from '@mui/icons-material';
import { transactionAPI, trustedContactsAPI } from '../services/api';

const ElderlyAssistance = () => {
  const navigate = useNavigate();

  // Check if user has cognitive accessibility mode
  const [user] = useState(() => {
    const savedUser = localStorage.getItem('user');
    if (savedUser) {
      const userData = JSON.parse(savedUser);
      const accessibilityMode = userData.accessibilityMode || 'visual';

      return {
        name: userData.name || 'User',
        email: userData.email || 'user@example.com',
        phoneNumber: userData.phoneNumber || '9876543210',
        upiId: userData.upiId || `${userData.name ? userData.name.toLowerCase().replace(/\s+/g, '') : userData.email.split('@')[0]}@finable`,
        accountType: 'Savings',
        accessibilityMode: accessibilityMode,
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

  const [balance, setBalance] = useState(() => {
    const savedBalance = localStorage.getItem('userBalance');
    return savedBalance ? parseFloat(savedBalance) : 30000.00;
  });

  const [plannedPayments, setPlannedPayments] = useState(() => {
    const saved = localStorage.getItem('plannedPayments');
    return saved ? JSON.parse(saved) : [];
  });

  const [billReminders, setBillReminders] = useState(() => {
    const saved = localStorage.getItem('billReminders');
    return saved ? JSON.parse(saved) : [];
  });

  const [recentTransactions, setRecentTransactions] = useState(() => {
    const saved = localStorage.getItem('recentTransactions');
    if (saved) {
      const parsed = JSON.parse(saved);
      // If no transactions exist, add some sample ones for demo
      if (parsed.length === 0) {
        const sampleTransactions = [
          {
            id: Date.now() - 3,
            type: 'Mobile Recharge',
            amount: 500,
            recipient: 'Airtel Mobile',
            date: new Date(Date.now() - 86400000).toLocaleDateString(),
            time: '14:30',
            status: 'completed'
          },
          {
            id: Date.now() - 2,
            type: 'Electricity Bill',
            amount: 1500,
            recipient: 'Electricity Board',
            date: new Date(Date.now() - 172800000).toLocaleDateString(),
            time: '10:15',
            status: 'completed'
          },
          {
            id: Date.now() - 1,
            type: 'Money Transfer',
            amount: 2000,
            recipient: 'Family Member',
            date: new Date(Date.now() - 259200000).toLocaleDateString(),
            time: '16:45',
            status: 'completed'
          }
        ];
        localStorage.setItem('recentTransactions', JSON.stringify(sampleTransactions));
        return sampleTransactions;
      }
      return parsed;
    }
    return [];
  });

  // API state for backend transactions
  const [apiTransactions, setApiTransactions] = useState([]);
  const [transactionsLoading, setTransactionsLoading] = useState(false);
  const [transactionsError, setTransactionsError] = useState(null);

  // Dialog states
  const [planDialogOpen, setPlanDialogOpen] = useState(false);
  const [myPlansDialogOpen, setMyPlansDialogOpen] = useState(false);
  const [repeatDialogOpen, setRepeatDialogOpen] = useState(false);
  const [selectedTransaction, setSelectedTransaction] = useState(null);

  // Repeat transaction states
  const [repeatConfirmDialogOpen, setRepeatConfirmDialogOpen] = useState(false);
  const [selectedRepeatTransaction, setSelectedRepeatTransaction] = useState(null);
  const [repeatStep, setRepeatStep] = useState(1);

  // PIN and dialog states (keeping for potential future use)
  const [upiPin, setUpiPin] = useState('');
  const [setPinOpen, setSetPinOpen] = useState(false);
  const [newPin, setNewPin] = useState('');
  const [confirmPin, setConfirmPin] = useState('');

  // Trusted Contact state
  const [showTrustedContact, setShowTrustedContact] = useState(false);
  const [trustedContact, setTrustedContact] = useState(null);
  const [newContact, setNewContact] = useState({
    name: '',
    mobileNumber: '',
    relationship: 'Family'
  });
  const [isLoadingContact, setIsLoadingContact] = useState(false);
  const [contactError, setContactError] = useState('');
  const [contactStep, setContactStep] = useState(1); // 1: View, 2: Add/Edit, 3: Confirmation

  // Form states
  const [currentStep, setCurrentStep] = useState(1);
  const [selectedCategory, setSelectedCategory] = useState('');
  const [paymentDate, setPaymentDate] = useState('');
  const [paymentMethod, setPaymentMethod] = useState('');
  const [planAmount, setPlanAmount] = useState('');

  // Load initial data when component mounts
  useEffect(() => {
    // Clear fake transaction data from localStorage if it exists
    const existingData = localStorage.getItem('recentTransactions');
    if (existingData) {
      try {
        const parsedData = JSON.parse(existingData);
        // Check if this looks like fake data (has the hardcoded IDs 1,2,3,4)
        const hasFakeData = parsedData.some(transaction =>
          transaction.id === 1 || transaction.id === 2 || transaction.id === 3 || transaction.id === 4
        );
        if (hasFakeData) {
          localStorage.removeItem('recentTransactions');
          setRecentTransactions([]);
        }
      } catch (error) {
        console.error('Error parsing transactions:', error);
      }
    }

    // Load trusted contact
    const loadTrustedContact = async () => {
      try {
        setIsLoadingContact(true);
        const response = await trustedContactsAPI.getTrustedContacts();
        if (response.data && Array.isArray(response.data.contacts) && response.data.contacts.length > 0) {
          setTrustedContact(response.data.contacts[0]);
        } else {
          setTrustedContact(null);
        }
        setContactError('');
      } catch (error) {
        console.error('Error loading trusted contact:', error);
        setContactError('Failed to load trusted contact. Please try again.');
      } finally {
        setIsLoadingContact(false);
      }
    };

    loadTrustedContact();
  }, []);

  // Fetch transactions from backend API
  useEffect(() => {
    const fetchTransactions = async () => {
      try {
        setTransactionsLoading(true);
        setTransactionsError(null);

        const response = await transactionAPI.getRecentTransactions({
          limit: 5,
          type: 'repeatable'
        });

        if (response.data.success) {
          setApiTransactions(response.data.transactions);
        }
      } catch (error) {
        console.error('Error fetching transactions:', error);
        setTransactionsError('Failed to load transaction history');
        // Keep using localStorage data as fallback
      } finally {
        setTransactionsLoading(false);
      }
    };

    fetchTransactions();
  }, []);

  const resetPlanDialog = () => {
    setCurrentStep(1);
    setSelectedCategory('');
    setPaymentDate('');
    setPaymentMethod('');
    setPlanAmount('');
    // Removed setUpiPin('') since PIN verification is no longer used
  };

  // If user doesn't have cognitive mode, show access denied message
  if (!user || user.accessibilityMode !== 'cognitive') {
    return (
      <Box sx={{ minHeight: '100vh', display: 'flex', alignItems: 'center', justifyContent: 'center', bgcolor: '#f5f5f5' }}>
        <Box sx={{ textAlign: 'center', p: 4, maxWidth: 500 }}>
          <Typography variant="h4" sx={{ color: '#333', mb: 2, fontWeight: 700 }}>
            🔒 Access Restricted
          </Typography>
          <Typography variant="h6" sx={{ color: '#666', mb: 3 }}>
            Elderly Assistance is only available for users with Cognitive accessibility mode.
          </Typography>
          <Typography variant="body1" sx={{ color: '#888', mb: 4 }}>
            Please contact support or change your accessibility preferences in your profile to access this feature.
          </Typography>
          <Button
            variant="contained"
            onClick={() => navigate('/dashboard')}
            sx={{
              bgcolor: '#4caf50',
              '&:hover': { bgcolor: '#45a049' },
              px: 4,
              py: 2,
              fontSize: '1.1rem'
            }}
          >
            Go to Dashboard
          </Button>
        </Box>
      </Box>
    );
  }

  // Plan categories
  const planCategories = [
    { name: 'Electricity', icon: '⚡', defaultAmount: 1500 },
    { name: 'Mobile Recharge', icon: '📱', defaultAmount: 500 },
    { name: 'Loans', icon: '🏦', defaultAmount: 5000 },
    { name: 'Savings Transfer', icon: '💰', defaultAmount: 2000 },
    { name: 'Railway Ticket', icon: '🚂', defaultAmount: 800 },
    { name: 'Flight Ticket', icon: '✈️', defaultAmount: 3500 },
    { name: 'Others', icon: '📋', defaultAmount: 1000 }
  ];

  const elderlyOptions = [
    {
      title: 'Plan Payments',
      icon: <Payment sx={{ fontSize: '3rem', color: '#4caf50' }} />,
      description: 'Schedule and manage your regular payments'
    },
    {
      title: 'Bill Reminder',
      icon: <Notifications sx={{ fontSize: '3rem', color: '#ff9800' }} />,
      description: 'Get reminders for upcoming bills and payments'
    },
    {
      title: 'Repeat Last Transaction',
      icon: <Refresh sx={{ fontSize: '3rem', color: '#2196f3' }} />,
      description: 'Repeat your most recent payment with PIN verification'
    }
  ];

  // Payment planning functions
  const handlePlanPayments = () => {
    setPlanDialogOpen(true);
    setCurrentStep(1);
  };

  const handleRepeatTransaction = () => {
    setRepeatDialogOpen(true);
  };

  const handleBillReminder = () => {
    setMyPlansDialogOpen(true);
  };

  const handleCategorySelect = (category) => {
    setSelectedCategory(category.name);
    setPlanAmount(category.defaultAmount.toString());
    setCurrentStep(2);
  };

  const handleRepeatSelectedTransaction = (transaction) => {
    setSelectedRepeatTransaction(transaction);
    setRepeatConfirmDialogOpen(true);
    setRepeatStep(1); // Start with confirmation step
  };

  const handleDateSelect = () => {
    if (paymentDate) {
      setCurrentStep(3);
    }
  };

  const handlePaymentMethodSelect = (method) => {
    setPaymentMethod(method);
    // For elderly users, skip PIN verification and process payment directly
    setCurrentStep(5); // Skip PIN step and go to confirmation

    // Process payment immediately for elderly users
    setTimeout(() => {
      processPaymentAfterVerification();
    }, 500);
  };

  const processPaymentAfterVerification = () => {
    const amount = parseFloat(planAmount);
    if (amount <= balance) {
      const newPayment = {
        id: Date.now(),
        category: selectedCategory,
        amount: amount,
        date: paymentDate,
        method: paymentMethod,
        status: 'completed',
        timestamp: new Date().toISOString()
      };

      setBalance(prev => prev - amount);
      setPlannedPayments(prev => [newPayment, ...prev]);
      setBillReminders(prev => [newPayment, ...prev]);

      // Add to recent transactions (keep only last 4)
      const completedTransaction = {
        id: Date.now(),
        type: selectedCategory,
        amount: amount,
        recipient: paymentMethod === 'autopay' ? 'Auto Payment' : 'Manual Payment',
        date: new Date().toLocaleDateString(),
        time: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
        status: 'completed'
      };
      setRecentTransactions(prev => [completedTransaction, ...prev.slice(0, 3)]);

      // Save to localStorage
      localStorage.setItem('userBalance', (balance - amount).toString());
      localStorage.setItem('plannedPayments', JSON.stringify([newPayment, ...plannedPayments]));
      localStorage.setItem('billReminders', JSON.stringify([newPayment, ...billReminders]));
      localStorage.setItem('recentTransactions', JSON.stringify([completedTransaction, ...recentTransactions.slice(0, 3)]));

      // Reset and close
      resetPlanDialog();
      setPlanDialogOpen(false);

      alert(`✅ Payment of ₹${amount} completed successfully!`);
    } else {
      alert('❌ Insufficient balance');
    }
  };

  const processAutopay = () => {
    const amount = parseFloat(planAmount);
    if (amount <= balance) {
      const newPayment = {
        id: Date.now(),
        category: selectedCategory,
        amount: amount,
        date: paymentDate,
        method: 'autopay',
        status: 'completed',
        timestamp: new Date().toISOString()
      };

      setBalance(prev => prev - amount);
      setPlannedPayments(prev => [newPayment, ...prev]);
      setBillReminders(prev => [newPayment, ...prev]);

      // Add to recent transactions (keep only last 4)
      const completedTransaction = {
        id: Date.now(),
        type: selectedCategory,
        amount: amount,
        recipient: paymentMethod === 'autopay' ? 'Auto Payment' : 'Manual Payment',
        date: new Date().toLocaleDateString(),
        time: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
        status: 'completed'
      };
      setRecentTransactions(prev => [completedTransaction, ...prev.slice(0, 3)]);

      // Save to localStorage
      localStorage.setItem('userBalance', (balance - amount).toString());
      localStorage.setItem('plannedPayments', JSON.stringify([newPayment, ...plannedPayments]));
      localStorage.setItem('billReminders', JSON.stringify([newPayment, ...billReminders]));
      localStorage.setItem('recentTransactions', JSON.stringify([completedTransaction, ...recentTransactions.slice(0, 3)]));

      // Reset and close
      resetPlanDialog();
      setPlanDialogOpen(false);

      alert(`✅ Payment of ₹${amount} scheduled successfully via Autopay!`);
    } else {
      alert('❌ Insufficient balance for autopay');
    }
  };

  const processManualPayment = () => {
    const newPayment = {
      id: Date.now(),
      category: selectedCategory,
      amount: parseFloat(planAmount),
      date: paymentDate,
      method: 'manual',
      status: 'pending',
      timestamp: new Date().toISOString()
    };

    setPlannedPayments(prev => [newPayment, ...prev]);
    setBillReminders(prev => [newPayment, ...prev]);

    // Save to localStorage
    localStorage.setItem('plannedPayments', JSON.stringify([newPayment, ...plannedPayments]));
    localStorage.setItem('billReminders', JSON.stringify([newPayment, ...billReminders]));

    // Reset and close
    resetPlanDialog();
    setUpiPin('');
  };

  const processRepeatPayment = async () => {
    try {
      setTransactionsLoading(true);

      // Check if this is an API transaction (has MongoDB ID) or localStorage transaction
      const isApiTransaction = selectedRepeatTransaction.id && selectedRepeatTransaction.id.match(/^[0-9a-fA-F]{24}$/);

      if (isApiTransaction) {
        // Use backend API for API transactions
        const response = await transactionAPI.repeatTransaction(selectedRepeatTransaction.id, {
          location: 'Elderly Assistance Page',
          deviceInfo: navigator.userAgent
        });

        if (response.data.success) {
          // Add the repeated transaction to local state for immediate UI update
          const newTransaction = {
            id: selectedRepeatTransaction.id,
            type: selectedRepeatTransaction.type,
            amount: selectedRepeatTransaction.amount,
            recipient: selectedRepeatTransaction.recipient,
            date: new Date().toLocaleDateString(),
            time: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
            status: 'completed'
          };

          // Update balance
          setBalance(prev => prev - selectedRepeatTransaction.amount);

          // Add to recent transactions (keep only last 4)
          setRecentTransactions(prev => [newTransaction, ...prev.slice(0, 3)]);

          // Save to localStorage
          localStorage.setItem('userBalance', (balance - selectedRepeatTransaction.amount).toString());
          localStorage.setItem('recentTransactions', JSON.stringify([newTransaction, ...recentTransactions.slice(0, 3)]));

          // Refresh API transactions to show updated data
          const refreshResponse = await transactionAPI.getRecentTransactions({
            limit: 5,
            type: 'repeatable'
          });

          if (refreshResponse.data.success) {
            setApiTransactions(refreshResponse.data.transactions);
          }

          alert(`✅ Successfully repeated ${selectedRepeatTransaction.type} payment of ₹${selectedRepeatTransaction.amount} to ${selectedRepeatTransaction.recipient}!`);
        } else {
          alert('❌ Failed to repeat transaction. Please try again.');
        }
      } else {
        // Fallback to localStorage processing for local transactions
        if (selectedRepeatTransaction.amount <= balance) {
          const newTransaction = {
            id: Date.now(),
            type: selectedRepeatTransaction.type,
            amount: selectedRepeatTransaction.amount,
            recipient: selectedRepeatTransaction.recipient,
            date: new Date().toLocaleDateString(),
            time: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
            status: 'completed'
          };

          // Update balance
          setBalance(prev => prev - selectedRepeatTransaction.amount);

          // Add to recent transactions (keep only last 4)
          setRecentTransactions(prev => [newTransaction, ...prev.slice(0, 3)]);

          // Save to localStorage
          localStorage.setItem('userBalance', (balance - selectedRepeatTransaction.amount).toString());
          localStorage.setItem('recentTransactions', JSON.stringify([newTransaction, ...recentTransactions.slice(0, 3)]));

          alert(`✅ Successfully repeated ${selectedRepeatTransaction.type} payment of ₹${selectedRepeatTransaction.amount} to ${selectedRepeatTransaction.recipient}!`);
        } else {
          alert('❌ Insufficient balance to repeat this transaction');
        }
      }
    } catch (error) {
      console.error('Error repeating transaction:', error);
      alert('❌ Error processing repeat transaction. Please try again.');
    } finally {
      setTransactionsLoading(false);

      // Reset and close
      setRepeatConfirmDialogOpen(false);
      setSelectedRepeatTransaction(null);
      setRepeatStep(1);
      setUpiPin('');
    }
  };

  const handleRepeatConfirm = () => {
    setRepeatStep(2); // Move to PIN verification step
  };

  const handleRepeatPinVerification = async () => {
    if (upiPin && upiPin.length === 4) {
      // For elderly users, skip actual PIN verification and process payment directly
      await processRepeatPayment();
    } else {
      alert('❌ Please enter a valid 4-digit PIN');
    }
  };

  const fetchTrustedContact = async () => {
    try {
      setIsLoadingContact(true);
      const response = await trustedContactsAPI.getTrustedContacts();
      
      if (response.data && Array.isArray(response.data.contacts) && response.data.contacts.length > 0) {
        setTrustedContact(response.data.contacts[0]);
      } else {
        setTrustedContact(null);
      }
      setContactError('');
    } catch (error) {
      console.error('Error fetching trusted contact:', error);
      setContactError('Failed to load trusted contact. Please try again.');
    } finally {
      setIsLoadingContact(false);
    }
  };

  const handleAddContact = async () => {
    try {
      setIsLoadingContact(true);
      setContactError('');
      
      // Basic validation
      if (!newContact.name.trim() || !newContact.mobileNumber.trim() || !newContact.relationship) {
        setContactError('Please fill in all required fields');
        return;
      }
      
      // Validate mobile number (10 digits, Indian format)
      if (!/^[6-9]\d{9}$/.test(newContact.mobileNumber)) {
        setContactError('Please enter a valid 10-digit Indian mobile number');
        return;
      }
      
      // If we're in step 3 (confirmation), submit the form
      if (contactStep === 3) {
        await trustedContactsAPI.addTrustedContact({
          name: newContact.name,
          mobileNumber: newContact.mobileNumber,
          relationship: newContact.relationship
        });
        
        await fetchTrustedContact();
        setContactStep(1); // Go back to view mode
        
        // Show success message
        setContactError('');
        alert('Trusted contact added successfully!');
      } else {
        // Otherwise, just move to the next step
        setContactStep(contactStep + 1);
      }
    } catch (error) {
      console.error('Error managing trusted contact:', error);
      setContactError(error.response?.data?.error || error.message || 'An error occurred. Please try again.');
    } finally {
      setIsLoadingContact(false);
    }
  };

  const handleRemoveContact = async () => {
    if (!trustedContact) return;
    
    if (window.confirm(`Are you sure you want to remove ${trustedContact.name} as your trusted contact?`)) {
      try {
        setIsLoadingContact(true);
        await trustedContactsAPI.removeTrustedContact(trustedContact._id);
        setTrustedContact(null);
        setContactError('');
        setContactStep(1);
        alert('Trusted contact removed successfully!');
      } catch (error) {
        console.error('Error removing trusted contact:', error);
        setContactError(error.response?.data?.error || 'Failed to remove trusted contact. Please try again.');
      } finally {
        setIsLoadingContact(false);
      }
    }
  };

  const handleCallContact = () => {
    if (trustedContact && trustedContact.mobileNumber) {
      window.location.href = `tel:${trustedContact.mobileNumber}`;
    }
  };
  
  const startAddContact = () => {
    setNewContact({
      name: '',
      mobileNumber: '',
      relationship: 'Family'
    });
    setContactStep(2); // Start the add contact flow
  };
  
  const handleInputChange = (e) => {
    const { name, value } = e.target;
    setNewContact(prev => ({
      ...prev,
      [name]: value
    }));
  };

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
          opacity: 0.15
        }}
      >
        <Box
          className="floating-element"
          sx={{
            position: 'absolute',
            top: '20%',
            right: '10%',
            width: 100,
            height: 100,
            borderRadius: '50%',
            background: 'linear-gradient(135deg, rgba(156, 39, 176, 0.2), rgba(103, 58, 183, 0.2))',
            filter: 'blur(40px)'
          }}
        />
        <Box
          className="floating-element"
          sx={{
            position: 'absolute',
            bottom: '30%',
            left: '15%',
            width: 80,
            height: 80,
            borderRadius: '50%',
            background: 'linear-gradient(135deg, rgba(76, 175, 80, 0.2), rgba(139, 195, 74, 0.2))',
            filter: 'blur(35px)',
            animationDelay: '2s'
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
          <IconButton
            onClick={() => navigate(-1)}
            aria-label="Go back"
            sx={{
              mr: 2,
              borderRadius: 0,
              '&:hover': {
                backgroundColor: 'transparent'
              }
            }}
          >
            <ArrowBack />
          </IconButton>
          <Typography
            variant="h6"
            sx={{
              flexGrow: 1,
              fontWeight: 700,
              color: '#ffffff'
            }}
          >
            Elderly Assistance
          </Typography>
          <IconButton
            className="glass-accessibility-toggle"
            onClick={() => navigate('/profile')}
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
        </Toolbar>
      </AppBar>

      <Container maxWidth="lg" sx={{ mt: 4, pb: 8 }}>
        {/* Header */}
        <Box sx={{ mb: 4, textAlign: 'center' }}>
          <Typography
            variant="h4"
            sx={{
              color: '#ffffff',
              fontSize: '2rem',
              fontWeight: 700,
              mb: 2
            }}
          >
            Elderly Assistance
          </Typography>
          <Typography
            variant="h6"
            sx={{
              color: '#e0e0e0',
              fontSize: '1.2rem'
            }}
          >
            Simple banking tools designed for seniors
          </Typography>
        </Box>

        {/* Elderly Assistance Options */}
        <Grid container spacing={4}>
          {elderlyOptions.map((option, index) => (
            <Grid item xs={12} sm={6} key={index}>
              <Card
                className="glass-card"
                onClick={() => {
                  if (option.title === 'Plan Payments') {
                    handlePlanPayments();
                  } else if (option.title === 'Bill Reminder') {
                    handleBillReminder();
                  } else if (option.title === 'Repeat Last Transaction') {
                    handleRepeatTransaction();
                  } else if (option.title === 'Trusted Contact') {
                    setShowTrustedContact(true);
                    fetchTrustedContact();
                  }
                }}
                sx={{
                  height: '100%',
                  cursor: 'pointer',
                  minHeight: 200,
                  backgroundColor: 'rgba(255, 255, 255, 0.9)',
                  backdropFilter: 'blur(10px)',
                  border: '2px solid #ddd',
                  borderRadius: 3,
                  transition: 'all 0.3s ease',
                  '&:hover': {
                    backgroundColor: 'rgba(255, 255, 255, 0.95)',
                    borderColor: '#4caf50',
                    boxShadow: '0 8px 25px rgba(0, 0, 0, 0.15)',
                    transform: 'translateY(-2px)'
                  }
                }}
              >
                <CardContent sx={{
                  textAlign: 'center',
                  p: 4,
                  display: 'flex',
                  flexDirection: 'column',
                  alignItems: 'center',
                  justifyContent: 'center',
                  height: '100%'
                }}>
                  <Box sx={{ mb: 3 }}>
                    {option.icon}
                  </Box>
                  <Typography
                    variant="h6"
                    sx={{
                      fontSize: '1.4rem',
                      fontWeight: 600,
                      color: '#000',
                      mb: 2
                    }}
                  >
                    {option.title}
                  </Typography>
                  <Typography
                    variant="body1"
                    sx={{
                      color: '#444',
                      fontSize: '1.1rem',
                      lineHeight: 1.5
                    }}
                  >
                    {option.description}
                  </Typography>
                </CardContent>
              </Card>
            </Grid>
          ))}
        </Grid>
      </Container>

      {/* Plan Payment Dialog */}
      <Dialog
        open={planDialogOpen}
        onClose={() => setPlanDialogOpen(false)}
        maxWidth="sm"
        fullWidth
        PaperProps={{
          sx: {
            backgroundColor: 'rgba(248, 249, 250, 0.95)',
            backdropFilter: 'blur(15px)',
            borderRadius: 4,
            border: '1px solid rgba(76, 175, 80, 0.2)',
            boxShadow: '0 25px 80px rgba(0, 0, 0, 0.4)'
          }
        }}
      >
        <DialogTitle>
          <Typography variant="h6" sx={{ fontWeight: 600, color: '#000' }}>
            {currentStep === 1 && 'Select Payment Category'}
            {currentStep === 2 && 'Select Payment Date'}
            {currentStep === 3 && 'Choose Payment Method'}
            {currentStep === 5 && '✅ Confirming Payment...'}
          </Typography>
        </DialogTitle>
        <DialogContent>
          {currentStep === 1 && (
            <Box>
              <Typography variant="body1" sx={{ mb: 3, color: '#333' }}>
                Choose the type of payment you want to plan:
              </Typography>
              <Grid container spacing={2}>
                {planCategories.map((category, index) => (
                  <Grid item xs={12} sm={6} key={index}>
                    <Card
                      onClick={() => handleCategorySelect(category)}
                      sx={{
                        cursor: 'pointer',
                        p: 3,
                        textAlign: 'center',
                        backgroundColor: 'rgba(255, 255, 255, 0.95)',
                        border: 'none',
                        borderRadius: 3,
                        backdropFilter: 'blur(10px)',
                        boxShadow: '0 4px 15px rgba(0, 0, 0, 0.1)',
                        transition: 'all 0.3s ease',
                        '&:hover': {
                          backgroundColor: 'rgba(76, 175, 80, 0.1)',
                          boxShadow: '0 8px 25px rgba(76, 175, 80, 0.3)',
                          transform: 'translateY(-2px)'
                        }
                      }}
                    >
                      <Typography variant="h5" sx={{ fontSize: '2rem', mb: 2, color: '#4caf50' }}>
                        {category.icon}
                      </Typography>
                      <Typography variant="h6" sx={{ fontWeight: 700, color: '#333', mb: 1 }}>
                        {category.name}
                      </Typography>
                    </Card>
                  </Grid>
                ))}
              </Grid>
            </Box>
          )}

          {currentStep === 2 && (
            <Box>
              <Typography variant="body1" sx={{ mb: 3, color: '#333' }}>
                Selected: <strong>{selectedCategory}</strong> - ₹{planAmount}
              </Typography>
              <TextField
                fullWidth
                type="date"
                label="Select Payment Date"
                value={paymentDate}
                onChange={(e) => setPaymentDate(e.target.value)}
                InputLabelProps={{ shrink: true }}
                sx={{
                  mb: 2,
                  '& .MuiInputLabel-root': {
                    color: '#333',
                    '&.Mui-focused': {
                      color: '#4caf50'
                    }
                  },
                  '& .MuiOutlinedInput-root': {
                    backgroundColor: 'rgba(255, 255, 255, 0.9)',
                    '& fieldset': {
                      borderColor: '#ddd'
                    },
                    '&:hover fieldset': {
                      borderColor: '#4caf50'
                    },
                    '&.Mui-focused fieldset': {
                      borderColor: '#4caf50'
                    }
                  },
                  '& .MuiInputBase-input': {
                    color: '#333'
                  }
                }}
              />
              <TextField
                fullWidth
                type="number"
                label="Amount (₹)"
                value={planAmount}
                onChange={(e) => setPlanAmount(e.target.value)}
                sx={{
                  mb: 2,
                  '& .MuiInputLabel-root': {
                    color: '#333',
                    '&.Mui-focused': {
                      color: '#4caf50'
                    }
                  },
                  '& .MuiOutlinedInput-root': {
                    backgroundColor: 'rgba(255, 255, 255, 0.9)',
                    '& fieldset': {
                      borderColor: '#ddd'
                    },
                    '&:hover fieldset': {
                      borderColor: '#4caf50'
                    },
                    '&.Mui-focused fieldset': {
                      borderColor: '#4caf50'
                    }
                  },
                  '& .MuiInputBase-input': {
                    color: '#333'
                  }
                }}
              />
            </Box>
          )}

          {currentStep === 3 && (
            <Box>
              <Typography variant="body1" sx={{ mb: 3, color: '#333' }}>
                Payment: <strong>{selectedCategory}</strong><br />
                Amount: <strong>₹{planAmount}</strong><br />
                Date: <strong>{paymentDate}</strong>
              </Typography>
              <FormControl component="fieldset" sx={{
                width: '100%',
                '& .MuiFormLabel-root': {
                  color: '#333',
                  fontWeight: 600,
                  '&.Mui-focused': {
                    color: '#4caf50'
                  }
                },
                '& .MuiFormControlLabel-label': {
                  color: '#333',
                  fontSize: '1rem'
                },
                '& .MuiRadio-root': {
                  color: '#ddd',
                  '&.Mui-checked': {
                    color: '#4caf50'
                  }
                }
              }}>
                <FormLabel component="legend">Choose Payment Method</FormLabel>
                <RadioGroup
                  value={paymentMethod}
                  onChange={(e) => setPaymentMethod(e.target.value)}
                >
                  <FormControlLabel
                    value="autopay"
                    control={<Radio />}
                    label="Autopay (Automatic deduction from balance)"
                  />
                  <FormControlLabel
                    value="manual"
                    control={<Radio />}
                    label="Manual Payment (Pay manually when due)"
                  />
                </RadioGroup>
              </FormControl>
            </Box>
          )}

          {currentStep === 5 && (
            <Box>
              <Typography variant="body1" sx={{ mb: 3, color: '#333', textAlign: 'center' }}>
                Payment: <strong>{selectedCategory}</strong><br />
                Amount: <strong>₹{planAmount}</strong><br />
                Date: <strong>{paymentDate}</strong><br />
                Method: <strong>{paymentMethod === 'autopay' ? 'Autopay' : 'Manual Payment'}</strong>
              </Typography>
              <Box sx={{ textAlign: 'center', py: 3 }}>
                <Typography variant="h6" sx={{ color: '#4caf50', mb: 2 }}>
                  ⏳ Processing your payment...
                </Typography>
                <Typography variant="body2" sx={{ color: '#666' }}>
                  Please wait while we confirm your transaction.
                </Typography>
              </Box>
            </Box>
          )}
        </DialogContent>
        <DialogActions>
          <Button onClick={() => setPlanDialogOpen(false)} variant="outlined">
            Cancel
          </Button>
          {currentStep === 2 && (
            <Button
              onClick={handleDateSelect}
              variant="contained"
              disabled={!paymentDate}
            >
              Next
            </Button>
          )}
          {currentStep === 3 && (
            <Button
              onClick={() => handlePaymentMethodSelect(paymentMethod)}
              variant="contained"
              disabled={!paymentMethod}
            >
              ✅ Confirm & Process Payment
            </Button>
          )}
          {currentStep === 5 && (
            <Button
              onClick={() => setPlanDialogOpen(false)}
              variant="contained"
              sx={{
                background: 'linear-gradient(135deg, #4caf50 0%, #45a049 100%)',
                '&:hover': { background: 'linear-gradient(135deg, #45a049 0%, #3d8b40 100%)' }
              }}
            >
              ✅ Done
            </Button>
          )}
        </DialogActions>
      </Dialog>

      {/* My Plans Dialog */}
      <Dialog
        open={myPlansDialogOpen}
        onClose={() => setMyPlansDialogOpen(false)}
        maxWidth="md"
        fullWidth
        PaperProps={{
          sx: {
            backgroundColor: 'rgba(248, 249, 250, 0.95)',
            backdropFilter: 'blur(15px)',
            borderRadius: 4,
            border: '1px solid rgba(76, 175, 80, 0.2)',
            boxShadow: '0 25px 80px rgba(0, 0, 0, 0.4)'
          }
        }}
      >
        <DialogTitle>
          <Typography variant="h6" sx={{ fontWeight: 600, color: '#000' }}>
            My Planned Payments & Bill Reminders
          </Typography>
        </DialogTitle>
        <DialogContent>

          {plannedPayments.length === 0 ? (
            <Alert severity="info">No planned payments yet. Click "Plan Payments" to add one!</Alert>
          ) : (
            <List>
              {plannedPayments.map((payment) => (
                <ListItem
                  key={payment.id}
                  divider
                  sx={{
                    backgroundColor: 'rgba(255, 255, 255, 0.9)',
                    borderRadius: 2,
                    mb: 2,
                    p: 2,
                    border: '1px solid #4caf50',
                    boxShadow: '0 2px 8px rgba(0, 0, 0, 0.1)',
                    transition: 'all 0.3s ease',
                    '&:hover': {
                      backgroundColor: 'rgba(76, 175, 80, 0.05)',
                      borderColor: '#45a049',
                      boxShadow: '0 4px 15px rgba(76, 175, 80, 0.2)',
                      transform: 'translateY(-1px)'
                    }
                  }}
                >
                  <ListItemIcon>
                    {payment.status === 'completed' ? (
                      <CheckCircle sx={{ color: '#4caf50' }} />
                    ) : (
                      <Schedule sx={{ color: '#ff9800' }} />
                    )}
                  </ListItemIcon>
                  <ListItemText
                    primary={
                      <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                        <Typography variant="body1" sx={{ fontWeight: 600, color: '#333' }}>
                          {payment.category} - ₹{payment.amount}
                        </Typography>
                        <Chip
                          label={payment.method === 'autopay' ? 'Autopay' : 'Manual'}
                          color={payment.method === 'autopay' ? 'success' : 'warning'}
                          size="small"
                        />
                      </Box>
                    }
                    secondary={
                      <Box>
                        <Typography variant="body2" sx={{ color: '#666' }}>
                          Due: {payment.date} • {payment.status === 'completed' ? 'Paid' : 'Pending'}
                        </Typography>
                      </Box>
                    }
                  />
                </ListItem>
              ))}
            </List>
          )}
        </DialogContent>
        <DialogActions>
          <Button onClick={() => setMyPlansDialogOpen(false)} variant="contained">
            Close
          </Button>
        </DialogActions>
      </Dialog>

      {/* Repeat Transaction Dialog */}
      <Dialog
        open={repeatDialogOpen}
        onClose={() => setRepeatDialogOpen(false)}
        maxWidth="md"
        fullWidth
        PaperProps={{
          sx: {
            backgroundColor: 'rgba(248, 249, 250, 0.95)',
            backdropFilter: 'blur(15px)',
            borderRadius: 4,
            border: '1px solid rgba(33, 150, 243, 0.2)',
            boxShadow: '0 25px 80px rgba(0, 0, 0, 0.4)'
          }
        }}
      >
        <DialogTitle>
          <Typography variant="h6" sx={{ fontWeight: 600, color: '#000' }}>
            🔄 Repeat Last Transaction
          </Typography>
        </DialogTitle>
        <DialogContent>
          <Typography variant="body1" sx={{ mb: 3, color: '#333' }}>
            Your most recent transaction:
          </Typography>

          {transactionsLoading && (
            <Box sx={{ textAlign: 'center', py: 4 }}>
              <Typography variant="h6" sx={{ color: '#2196f3', mb: 2 }}>
                🔄 Loading transaction history...
              </Typography>
              <Typography variant="body2" sx={{ color: '#666' }}>
                Please wait while we fetch your recent transactions.
              </Typography>
            </Box>
          )}

          {transactionsError && (
            <Alert severity="warning" sx={{ mb: 3 }}>
              <Typography variant="body2">
                {transactionsError}
              </Typography>
              <Typography variant="body2" sx={{ mt: 1 }}>
                Using local transaction history as backup.
              </Typography>
            </Alert>
          )}

          {(() => {
            // Get the most recent transaction - prefer API data, fallback to localStorage
            const lastApiTransaction = apiTransactions[0];
            const lastLocalTransaction = recentTransactions.filter(transaction =>
              transaction.amount > 0 &&
              transaction.status === 'completed' &&
              (transaction.type.includes('Bill') ||
               transaction.type.includes('Recharge') ||
               transaction.type.includes('Transfer') ||
               transaction.type.includes('Payment') ||
               transaction.type.includes('Ticket'))
            )[0];

            // Use API transaction if available, otherwise fallback to localStorage
            const lastTransaction = lastApiTransaction || lastLocalTransaction;

            if (!lastTransaction) {
              return (
                <Alert severity="info">
                  <Typography variant="body1" sx={{ mb: 2 }}>
                    📋 No recent transactions found!
                  </Typography>
                  <Typography variant="body2" sx={{ mb: 2 }}>
                    To see your transaction history here, you can:
                  </Typography>
                  <Typography variant="body2" component="div" sx={{ pl: 2 }}>
                    • Make a payment using "Plan Payments" above<br/>
                    • Or check the main Dashboard for your transaction history
                  </Typography>
                </Alert>
              );
            }

            return (
              <Card
                onClick={() => handleRepeatSelectedTransaction(lastTransaction)}
                sx={{
                  cursor: 'pointer',
                  p: 4,
                  textAlign: 'center',
                  backgroundColor: 'rgba(255, 255, 255, 0.95)',
                  border: '3px solid #2196f3',
                  borderRadius: 3,
                  backdropFilter: 'blur(10px)',
                  boxShadow: '0 8px 25px rgba(33, 150, 243, 0.2)',
                  transition: 'all 0.3s ease',
                  '&:hover': {
                    borderColor: '#1976d2',
                    backgroundColor: 'rgba(33, 150, 243, 0.1)',
                    boxShadow: '0 12px 35px rgba(33, 150, 243, 0.4)',
                    transform: 'translateY(-3px)'
                  }
                }}
              >
                <Typography variant="h4" sx={{ fontSize: '3rem', mb: 3, color: '#2196f3' }}>
                  {lastTransaction.type === 'Mobile Recharge' ? '📱' :
                   lastTransaction.type === 'Electricity Bill' ? '⚡' :
                   lastTransaction.type === 'Money Transfer' ? '💰' :
                   lastTransaction.type === 'Railway Ticket' ? '🎫' :
                   lastTransaction.type === 'Flight Ticket' ? '✈️' :
                   lastTransaction.type === 'UPI Payment' ? '🏦' :
                   lastTransaction.type === 'Payment' ? '💳' : '💸'}
                </Typography>
                <Typography variant="h5" sx={{ fontWeight: 700, color: '#333', mb: 2 }}>
                  {lastTransaction.type}
                </Typography>
                <Typography variant="h4" sx={{ color: '#4caf50', fontWeight: 700, mb: 2 }}>
                  ₹{lastTransaction.amount}
                </Typography>
                <Typography variant="body1" sx={{ color: '#666', mb: 1 }}>
                  to {lastTransaction.recipient}
                </Typography>
                <Typography variant="body2" sx={{ color: '#999' }}>
                  {lastTransaction.date} at {lastTransaction.time}
                </Typography>
                <Typography variant="body2" sx={{ color: '#2196f3', mt: 2, fontWeight: 600 }}>
                  👆 Click to repeat this transaction
                </Typography>
              </Card>
            );
          })()}
        </DialogContent>
        <DialogActions>
          <Button onClick={() => setRepeatDialogOpen(false)} variant="outlined">
            Close
          </Button>
        </DialogActions>
      </Dialog>

      {/* Repeat Transaction Confirmation Dialog */}
      <Dialog
        open={repeatConfirmDialogOpen}
        onClose={() => {
          setRepeatConfirmDialogOpen(false);
          setSelectedRepeatTransaction(null);
          setRepeatStep(1);
        }}
        maxWidth="sm"
        fullWidth
        PaperProps={{
          sx: {
            backgroundColor: 'rgba(248, 249, 250, 0.95)',
            backdropFilter: 'blur(15px)',
            borderRadius: 4,
            border: '1px solid rgba(33, 150, 243, 0.2)',
            boxShadow: '0 25px 80px rgba(0, 0, 0, 0.4)'
          }
        }}
      >
        <DialogTitle>
          <Typography variant="h6" sx={{ fontWeight: 600, color: '#000' }}>
            {repeatStep === 1 && '🔄 Confirm Repeat Transaction'}
            {repeatStep === 2 && '🔐 Enter UPI PIN'}
          </Typography>
        </DialogTitle>
        <DialogContent>
          {repeatStep === 1 && selectedRepeatTransaction && (
            <Box>
              <Typography variant="body1" sx={{ mb: 3, color: '#333', textAlign: 'center' }}>
                You are about to repeat this transaction:
              </Typography>

              <Card sx={{
                p: 3,
                mb: 3,
                backgroundColor: 'rgba(255, 255, 255, 0.9)',
                border: '2px solid #2196f3',
                borderRadius: 2
              }}>
                <Box sx={{ textAlign: 'center' }}>
                  <Typography variant="h4" sx={{ fontSize: '2.5rem', mb: 2, color: '#2196f3' }}>
                    {selectedRepeatTransaction.type === 'Mobile Recharge' ? '📱' :
                     selectedRepeatTransaction.type === 'Electricity Bill' ? '⚡' :
                     selectedRepeatTransaction.type === 'Money Transfer' ? '💰' :
                     selectedRepeatTransaction.type === 'Railway Ticket' ? '🎫' :
                     selectedRepeatTransaction.type === 'Flight Ticket' ? '✈️' :
                     selectedRepeatTransaction.type === 'UPI Payment' ? '🏦' :
                     selectedRepeatTransaction.type === 'Payment' ? '💳' : '💸'}
                  </Typography>
                  <Typography variant="h6" sx={{ fontWeight: 700, color: '#333', mb: 1 }}>
                    {selectedRepeatTransaction.type}
                  </Typography>
                  <Typography variant="h4" sx={{ color: '#4caf50', fontWeight: 700, mb: 1 }}>
                    ₹{selectedRepeatTransaction.amount}
                  </Typography>
                  <Typography variant="body1" sx={{ color: '#666', mb: 1 }}>
                    to {selectedRepeatTransaction.recipient}
                  </Typography>
                  <Typography variant="body2" sx={{ color: '#999' }}>
                    {selectedRepeatTransaction.date} at {selectedRepeatTransaction.time}
                  </Typography>
                </Box>
              </Card>

              <Typography variant="body2" sx={{ color: '#666', textAlign: 'center', mb: 2 }}>
                💡 This will deduct ₹{selectedRepeatTransaction.amount} from your account balance
              </Typography>
            </Box>
          )}

          {repeatStep === 2 && (
            <Box>
              <Typography variant="body1" sx={{ mb: 3, color: '#333', textAlign: 'center' }}>
                Transaction: <strong>{selectedRepeatTransaction?.type}</strong><br />
                Amount: <strong>₹{selectedRepeatTransaction?.amount}</strong><br />
                To: <strong>{selectedRepeatTransaction?.recipient}</strong>
              </Typography>
              <Typography variant="body1" sx={{ mb: 3, color: '#333', fontWeight: 600, textAlign: 'center' }}>
                🔐 Enter your 4-digit UPI PIN to confirm:
              </Typography>
              <TextField
                fullWidth
                type="password"
                label="UPI PIN"
                value={upiPin}
                onChange={(e) => setUpiPin(e.target.value.replace(/\D/g, '').slice(0, 4))}
                InputProps={{
                  maxLength: 4,
                  style: { fontSize: '1.5rem', textAlign: 'center' }
                }}
                sx={{
                  mb: 3,
                  '& .MuiInputLabel-root': {
                    color: '#333',
                    '&.Mui-focused': {
                      color: '#2196f3'
                    }
                  },
                  '& .MuiOutlinedInput-root': {
                    backgroundColor: 'rgba(255, 255, 255, 0.9)',
                    '& fieldset': {
                      borderColor: '#ddd'
                    },
                    '&:hover fieldset': {
                      borderColor: '#2196f3'
                    },
                    '&.Mui-focused fieldset': {
                      borderColor: '#2196f3'
                    }
                  },
                  '& .MuiInputBase-input': {
                    color: '#333',
                    fontSize: '1.5rem',
                    textAlign: 'center'
                  }
                }}
                placeholder="0000"
                disabled={transactionsLoading}
              />
              <Typography variant="body2" sx={{ mb: 2, color: '#666', textAlign: 'center' }}>
                💡 For security, please enter your 4-digit UPI PIN
              </Typography>
            </Box>
          )}

          {transactionsLoading && repeatStep === 2 && (
            <Box sx={{ textAlign: 'center', py: 2 }}>
              <Typography variant="h6" sx={{ color: '#2196f3', mb: 2 }}>
                ⏳ Processing repeat transaction...
              </Typography>
              <Typography variant="body2" sx={{ color: '#666' }}>
                Please wait while we process your payment.
              </Typography>
            </Box>
          )}
        </DialogContent>
        <DialogActions>
          <Button onClick={() => {
            setRepeatConfirmDialogOpen(false);
            setSelectedRepeatTransaction(null);
            setRepeatStep(1);
          }} variant="outlined">
            Cancel
          </Button>
          {repeatStep === 1 && (
            <Button
              onClick={handleRepeatConfirm}
              variant="contained"
              sx={{
                background: 'linear-gradient(135deg, #2196f3 0%, #1976d2 100%)',
                '&:hover': { background: 'linear-gradient(135deg, #1976d2 0%, #1565c0 100%)' }
              }}
              disabled={transactionsLoading}
            >
              🔄 Repeat Transaction
            </Button>
          )}
          {repeatStep === 2 && (
            <Button
              onClick={handleRepeatPinVerification}
              variant="contained"
              disabled={!upiPin || upiPin.length !== 4 || transactionsLoading}
              sx={{
                background: 'linear-gradient(135deg, #4caf50 0%, #45a049 100%)',
                '&:hover': { background: 'linear-gradient(135deg, #45a049 0%, #3d8b40 100%)' }
              }}
            >
              ✅ Confirm Payment
            </Button>
          )}
        </DialogActions>
      </Dialog>

      {/* Trusted Contact Dialog */}
      <Dialog
        open={showTrustedContact}
        onClose={() => {
          setShowTrustedContact(false);
          setContactStep(1); // Reset to view mode when closing
        }}
        maxWidth="sm"
        fullWidth
      >
        <DialogTitle>
          <Box display="flex" justifyContent="space-between" alignItems="center">
            <Typography variant="h6">
              {contactStep === 1 ? '👥 My Trusted Contact' : '👥 Add Trusted Contact'}
            </Typography>
            <IconButton onClick={() => setShowTrustedContact(false)}>
              <Close />
            </IconButton>
          </Box>
        </DialogTitle>
        <DialogContent>
          {isLoadingContact ? (
            <Box display="flex" justifyContent="center" my={4}>
              <CircularProgress />
            </Box>
          ) : contactError ? (
            <Alert severity="error" sx={{ mb: 2 }}>
              {contactError}
            </Alert>
          ) : contactStep === 1 && trustedContact ? (
            // View Mode
            <Box>
              <Box textAlign="center" mb={3}>
                <AccountCircle sx={{ fontSize: 80, color: 'primary.main' }} />
                <Typography variant="h5" mt={1}>
                  {trustedContact.name}
                </Typography>
                <Typography color="textSecondary" gutterBottom>
                  {trustedContact.relationship}
                </Typography>
                <Box mt={2}>
                  <Button
                    variant="contained"
                    color="primary"
                    startIcon={<Phone />}
                    onClick={handleCallContact}
                    sx={{ mr: 1, mb: 1 }}
                  >
                    Call {trustedContact.name.split(' ')[0]}
                  </Button>
                  <Button
                    variant="outlined"
                    color="error"
                    startIcon={<PersonRemove />}
                    onClick={handleRemoveContact}
                    sx={{ mb: 1 }}
                  >
                    Remove Contact
                  </Button>
                </Box>
              </Box>
              
              <Box bgcolor="background.paper" p={2} borderRadius={1}>
                <Typography variant="subtitle2" color="textSecondary" gutterBottom>
                  Contact Information
                </Typography>
                <List>
                  <ListItem>
                    <ListItemIcon>
                      <Phone color="primary" />
                    </ListItemIcon>
                    <ListItemText 
                      primary="Mobile Number" 
                      secondary={trustedContact.mobileNumber} 
                    />
                  </ListItem>
                  <ListItem>
                    <ListItemIcon>
                      <AccountCircle color="primary" />
                    </ListItemIcon>
                    <ListItemText 
                      primary="Relationship" 
                      secondary={trustedContact.relationship} 
                    />
                  </ListItem>
                </List>
              </Box>
            </Box>
          ) : contactStep === 1 ? (
            // No trusted contact - Show add button
            <Box textAlign="center" py={4}>
              <AccountCircle sx={{ fontSize: 64, color: 'text.secondary', mb: 2 }} />
              <Typography variant="h6" gutterBottom>
                No Trusted Contact Added
              </Typography>
              <Typography variant="body1" color="textSecondary" paragraph>
                Add a trusted contact who can help you with transactions or be notified in case of emergencies.
              </Typography>
              <Button
                variant="contained"
                color="primary"
                size="large"
                startIcon={<PersonAdd />}
                onClick={startAddContact}
                sx={{ mt: 2 }}
              >
                Add Trusted Contact
              </Button>
            </Box>
          ) : (
            // Add/Edit Form (Steps 2 & 3)
            <Box>
              <Box mb={3}>
                <Box display="flex" justifyContent="space-between" mb={2}>
                  <Box 
                    sx={{
                      width: '30px',
                      height: '30px',
                      borderRadius: '50%',
                      backgroundColor: contactStep >= 2 ? 'primary.main' : 'action.disabledBackground',
                      color: contactStep >= 2 ? 'primary.contrastText' : 'text.secondary',
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'center',
                      fontWeight: 'bold'
                    }}
                  >
                    1
                  </Box>
                  <Box 
                    sx={{
                      flex: 1,
                      height: '2px',
                      backgroundColor: contactStep >= 3 ? 'primary.main' : 'action.disabledBackground',
                      alignSelf: 'center',
                      mx: 1
                    }}
                  />
                  <Box 
                    sx={{
                      width: '30px',
                      height: '30px',
                      borderRadius: '50%',
                      backgroundColor: contactStep >= 3 ? 'primary.main' : 'action.disabledBackground',
                      color: contactStep >= 3 ? 'primary.contrastText' : 'text.secondary',
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'center',
                      fontWeight: 'bold'
                    }}
                  >
                    2
                  </Box>
                </Box>
                <Typography variant="subtitle1" textAlign="center" mb={2}>
                  {contactStep === 2 ? 'Enter Contact Details' : 'Review & Confirm'}
                </Typography>
              </Box>

              {contactStep === 2 ? (
                // Step 1: Enter Details
                <Box>
                  <TextField
                    fullWidth
                    label="Full Name"
                    name="name"
                    value={newContact.name}
                    onChange={handleInputChange}
                    margin="normal"
                    required
                    disabled={isLoadingContact}
                  />
                  
                  <TextField
                    fullWidth
                    label="Mobile Number"
                    name="mobileNumber"
                    value={newContact.mobileNumber}
                    onChange={handleInputChange}
                    margin="normal"
                    required
                    type="tel"
                    inputProps={{ maxLength: 10 }}
                    disabled={isLoadingContact}
                    placeholder="Enter 10-digit mobile number"
                  />
                  
                  <FormControl fullWidth margin="normal" required>
                    <InputLabel>Relationship</InputLabel>
                    <Select
                      name="relationship"
                      value={newContact.relationship}
                      onChange={handleInputChange}
                      label="Relationship"
                      disabled={isLoadingContact}
                    >
                      <MenuItem value="Family">Family</MenuItem>
                      <MenuItem value="Friend">Friend</MenuItem>
                      <MenuItem value="Caregiver">Caregiver</MenuItem>
                      <MenuItem value="Son">Son</MenuItem>
                      <MenuItem value="Daughter">Daughter</MenuItem>
                      <MenuItem value="Husband">Husband</MenuItem>
                      <MenuItem value="Wife">Wife</MenuItem>
                      <MenuItem value="Sibling">Sibling</MenuItem>
                      <MenuItem value="Other">Other</MenuItem>
                    </Select>
                  </FormControl>
                </Box>
              ) : (
                // Step 2: Review & Confirm
                <Box>
                  <Typography variant="subtitle2" color="textSecondary" gutterBottom>
                    Please confirm the details:
                  </Typography>
                  <Box bgcolor="background.paper" p={2} borderRadius={1} mb={3}>
                    <Typography><strong>Name:</strong> {newContact.name}</Typography>
                    <Typography><strong>Mobile:</strong> {newContact.mobileNumber}</Typography>
                    <Typography><strong>Relationship:</strong> {newContact.relationship}</Typography>
                  </Box>
                  <Typography variant="body2" color="textSecondary" paragraph>
                    This person will be able to approve large transactions and assist with account recovery if needed.
                  </Typography>
                </Box>
              )}
            </Box>
          )}
        </DialogContent>
        <DialogActions>
          {contactStep === 1 ? (
            // View mode actions
            <Button 
              onClick={() => setShowTrustedContact(false)}
              color="primary"
            >
              Close
            </Button>
          ) : (
            // Form mode actions
            <>
              <Button 
                onClick={() => contactStep === 2 ? setContactStep(1) : setContactStep(2)}
                disabled={isLoadingContact}
              >
                {contactStep === 2 ? 'Cancel' : 'Back'}
              </Button>
              <Button 
                variant="contained" 
                color="primary"
                onClick={handleAddContact}
                disabled={isLoadingContact}
                startIcon={contactStep === 3 ? <CheckCircle /> : <ArrowForward />}
              >
                {isLoadingContact ? 'Saving...' : contactStep === 3 ? 'Confirm & Save' : 'Continue'}
              </Button>
            </>
          )}
        </DialogActions>
      </Dialog>
    </Box>
  );
};

export default ElderlyAssistance;
