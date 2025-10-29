import React, { useState, useEffect, useCallback } from 'react';
import axios from 'axios';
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
  MenuItem,
  Autocomplete,
  Checkbox,
  FormControlLabel
} from '@mui/material';
import { GlobalStyles } from '@mui/material';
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
  Subscriptions as SubscriptionsIcon,
  CardGiftcard,
  Train,
  Flight,
  Accessibility
} from '@mui/icons-material';
import { useAccessibility } from '../contexts/AccessibilityContext';

const DashboardHearing = () => {
  const navigate = useNavigate();
  const { preferences, updatePreference } = useAccessibility();
  const currentEmail = (() => { try { return localStorage.getItem('currentUserEmail') || ''; } catch { return ''; } })();

  // Initialize balance and transactions from localStorage or default
  const [balance, setBalance] = useState(() => {
    const key = currentEmail ? `userBalance:${currentEmail}` : 'userBalance';
    const savedBalance = localStorage.getItem(key);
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
    const key = currentEmail ? `userTransactions:${currentEmail}` : 'userTransactions';
    const savedTransactions = localStorage.getItem(key);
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
    try {
      const currentEmail = localStorage.getItem('currentUserEmail') || '';
      let savedUserStr = '';
      if (currentEmail) {
        savedUserStr = localStorage.getItem(`user:${currentEmail}`) || '';
      }
      if (!savedUserStr) {
        savedUserStr = localStorage.getItem('user') || '';
      }
      if (savedUserStr) {
        const userData = JSON.parse(savedUserStr);
        const baseName = userData.name || (userData.email ? userData.email.split('@')[0] : 'User');
        return {
          name: baseName,
          email: userData.email || 'user@example.com',
          phoneNumber: userData.phoneNumber || '9876543210',
          upiId: userData.upiId || `${String(baseName).toLowerCase().replace(/\s+/g, '')}@finable`,
          accountType: 'Savings',
          accessibilityMode: userData.accessibilityMode || 'hearing',
          accountNumber: userData.accountNumber || ('FIN' + Math.floor(Math.random() * 1000000000)),
          memberSince: userData.memberSince || new Date().toLocaleDateString()
        };
      }
    } catch {}
    return {
      name: 'User',
      email: 'user@example.com',
      phoneNumber: '9876543210',
      upiId: 'user@finable',
      accountType: 'Savings',
      accessibilityMode: 'hearing',
      accountNumber: 'FIN' + Math.floor(Math.random() * 1000000000),
      memberSince: new Date().toLocaleDateString()
    };
  });

  const [quickActionsOpen, setQuickActionsOpen] = useState(false);
  const [sendMoneyAmount, setSendMoneyAmount] = useState('');
  const [sendMoneyRecipient, setSendMoneyRecipient] = useState('');
  const [loading, setLoading] = useState(false);
  const [profileMenuAnchor, setProfileMenuAnchor] = useState(null);
  const getStoredPin = () => {
    try {
      const email = localStorage.getItem('currentUserEmail') || '';
      const byEmail = email ? localStorage.getItem(`upiPin:${email}`) : null;
      return byEmail || localStorage.getItem('upiPin') || '';
    } catch { return ''; }
  };
  const [upiPin, setUpiPin] = useState(getStoredPin());
  const [sendOpen, setSendOpen] = useState(false);
  const [receiveOpen, setReceiveOpen] = useState(false);
  const [rechargeOpen, setRechargeOpen] = useState(false);
  const [historyOpen, setHistoryOpen] = useState(false);
  const [checkBalanceOpen, setCheckBalanceOpen] = useState(false);
  const [setPinOpen, setSetPinOpen] = useState(false);
  const [subscriptionsOpen, setSubscriptionsOpen] = useState(false);
  const [selectedSubscription, setSelectedSubscription] = useState(null);
  const [selectedSubPlan, setSelectedSubPlan] = useState(null);
  const [subConfirmOpen, setSubConfirmOpen] = useState(false);
  const [subPin, setSubPin] = useState('');
  const [subPrice, setSubPrice] = useState(0);
  const [subStep, setSubStep] = useState('search'); // 'search' | 'plans'
  const [recipient, setRecipient] = useState('');
  const [amount, setAmount] = useState('');
  const [enteredPin, setEnteredPin] = useState('');
  const [sendStep, setSendStep] = useState('form');
  const [historyCount, setHistoryCount] = useState(5);
  const [rechargeNumber, setRechargeNumber] = useState('');
  const [rechargeAmount, setRechargeAmount] = useState('');
  const [prepaidStep, setPrepaidStep] = useState('number'); // 'number' | 'plans' | 'pin'
  const [selectedPlan, setSelectedPlan] = useState(null);
  const prepaidPlans = [
    { id: 'p99', price: 99,   validity: '14 days',  data: '1GB total',        benefits: '' },
    { id: 'p149', price: 149, validity: '20 days',  data: '1GB/day',         benefits: '' },
    { id: 'p199', price: 199, validity: '28 days',  data: '1.5GB/day',       benefits: '' },
    { id: 'p249', price: 249, validity: '28 days',  data: '2GB/day',         benefits: '' },
    { id: 'p299', price: 299, validity: '28 days',  data: '2GB/day',         benefits: 'OTT access' },
    { id: 'p479', price: 479, validity: '56 days',  data: '1.5GB/day',       benefits: '' },
    { id: 'p666', price: 666, validity: '77 days',  data: '1.5GB/day',       benefits: '' },
    { id: 'p719', price: 719, validity: '84 days',  data: '1.5GB/day',       benefits: '' },
    { id: 'p839', price: 839, validity: '84 days',  data: '2GB/day',         benefits: 'OTT access' },
    { id: 'p999', price: 999, validity: '84 days',  data: 'Unlimited (fair usage)', benefits: '' },
    { id: 'p1799', price: 1799, validity: '365 days', data: '24GB total',    benefits: '' },
  ];
  const [newPin, setNewPin] = useState('');
  const [confirmPin, setConfirmPin] = useState('');
  const [transferType, setTransferType] = useState('generic'); // 'mobile' | 'upi' | 'generic'
  const [bankOpen, setBankOpen] = useState(false);
  const [bankAccount, setBankAccount] = useState('');
  const [bankIFSC, setBankIFSC] = useState('');
  const [bankAmount, setBankAmount] = useState('');
  const [bankPin, setBankPin] = useState('');
  const [loansOpen, setLoansOpen] = useState(false);
  const [loanStep, setLoanStep] = useState('phone'); // 'phone' | 'name' | 'pincode' | 'pan' | 'dob' | 'gender' | 'offers'
  const [loanPhone, setLoanPhone] = useState('');
  const [loanName, setLoanName] = useState('');
  const [loanPincode, setLoanPincode] = useState('');
  const [loanPAN, setLoanPAN] = useState('');
  const [loanDOB, setLoanDOB] = useState('');
  const [loanGender, setLoanGender] = useState('');
  const [electricityOpen, setElectricityOpen] = useState(false);
  const [elecStep, setElecStep] = useState('biller'); // 'biller' | 'customer' | 'pin'
  const [selectedBiller, setSelectedBiller] = useState(null);
  const [customerId, setCustomerId] = useState('');
  const [billAmount, setBillAmount] = useState('');
  const [elecPin, setElecPin] = useState('');
  const elecBillers = [
    { label: 'Bangalore Electricity Supply Co. Ltd (BESCOM)', group: 'Karnataka' },
    { label: 'Chamundeshwari Electricity Supply Corp Ltd (CESCOM)', group: 'Karnataka' },
    { label: 'Gulbarga Electricity Supply Corp Ltd (GESCOM)', group: 'Karnataka' },
    { label: 'Hubli Electricity Supply Company Ltd (HESCOM)', group: 'Karnataka' },
    { label: 'Hukkeri Rural Electricity Co-Operative Society Ltd', group: 'Karnataka' },
    { label: 'India Power Prepaid Meter', group: 'Karnataka' },
    { label: 'Mangalore Electricity Supply Company Ltd.', group: 'Karnataka' },
  ];
  const [gasOpen, setGasOpen] = useState(false);
  const [gasStep, setGasStep] = useState('biller'); // 'biller' | 'crn' | 'pin'
  const [selectedGasBiller, setSelectedGasBiller] = useState(null);
  const [gasCRN, setGasCRN] = useState('');
  const [gasAmount, setGasAmount] = useState('');
  const [gasPin, setGasPin] = useState('');
  const [postpaidOpen, setPostpaidOpen] = useState(false);
  const [postpaidStep, setPostpaidStep] = useState('number'); // 'number' | 'pin'
  const [postpaidNumber, setPostpaidNumber] = useState('');
  const [postpaidAmount, setPostpaidAmount] = useState('');
  const [postpaidPin, setPostpaidPin] = useState('');
  const [goldOpen, setGoldOpen] = useState(false);
  const [goldStep, setGoldStep] = useState('pincode'); // 'pincode' | 'amount' | 'name' | 'submitted'
  const [goldPincode, setGoldPincode] = useState('');
  const [goldAmount, setGoldAmount] = useState('');
  const [goldName, setGoldName] = useState('');
  const [goldRef, setGoldRef] = useState('');
  const gasBillers = [
    { label: 'AGP CGD India Pvt Ltd', group: 'Karnataka' },
    { label: 'AGP City Gas Pvt Ltd', group: 'Karnataka' },
    { label: 'Assam Gas Comapny Limited', group: 'Karnataka' },
    { label: 'GAIL Gas Limited', group: 'Karnataka' },
    { label: 'Haryana City Gas Distribution Bhiwadi Ltd', group: 'Karnataka' },
    { label: 'Megha Gas', group: 'Karnataka' },
    { label: 'Torrent Gas', group: 'Karnataka' }
  ];

  // Persist balance and transactions for app-wide consistency
  useEffect(() => {
    try {
      const key = currentEmail ? `userBalance:${currentEmail}` : 'userBalance';
      localStorage.setItem(key, String(balance));
    } catch {}
  }, [balance, currentEmail]);

  useEffect(() => {
    try {
      const key = currentEmail ? `userTransactions:${currentEmail}` : 'userTransactions';
      localStorage.setItem(key, JSON.stringify(transactions));
    } catch {}
  }, [transactions, currentEmail]);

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
  const [activeTab, setActiveTab] = useState('home'); // 'home' | 'rewards' | 'history' | 'help' | 'about'
  const [rewardsTab, setRewardsTab] = useState('rewards'); // 'rewards' | 'card' | 'transactions'
  const [rewardsList, setRewardsList] = useState([]);
  const [rewardsTxns, setRewardsTxns] = useState([
    { id: 't1', type: 'earned', amount: 30, description: 'Completed KYC', createdAt: new Date().toISOString() },
    { id: 't2', type: 'spent', amount: 50, description: 'Redeemed: 10% Off Grocery', createdAt: new Date().toISOString() }
  ]);
  const [civicCard, setCivicCard] = useState({ balance: 180, user: { username: 'User' }, cardNumber: 'FA-123456' });
  const [rewardsPinOpen, setRewardsPinOpen] = useState(false);
  const [rewardsPin, setRewardsPin] = useState('');
  const [pendingReward, setPendingReward] = useState(null);
  const [savingsOpen, setSavingsOpen] = useState(false);
  const [savingsStep, setSavingsStep] = useState('welcome'); // 'welcome' | 'details' | 'account' | 'upload' | 'confirm' | 'submitted'
  const [svFullName, setSvFullName] = useState('');
  const [svDOB, setSvDOB] = useState('');
  const [svGender, setSvGender] = useState('');
  const [svAddress, setSvAddress] = useState('');
  const [svMobile, setSvMobile] = useState('');
  const [svDisability, setSvDisability] = useState('');
  const [svAccountType, setSvAccountType] = useState('');
  const [svAadhaar, setSvAadhaar] = useState(null);
  const [svPAN, setSvPAN] = useState(null);
  const [svPhoto, setSvPhoto] = useState(null);
  const [svConfirm, setSvConfirm] = useState(false);
  const [svRef, setSvRef] = useState('');

  // If navigated from Mobility Assistance "Open Savings Bank Account", auto-open the Savings dialog
  useEffect(() => {
    try {
      const flag = localStorage.getItem('triggerOpenSavings');
      if (flag) {
        localStorage.removeItem('triggerOpenSavings');
        setActiveTab('home');
        setSavingsStep('welcome');
        setSavingsOpen(true);
      }
    } catch {}
  }, []);

  const apiBase = process.env.REACT_APP_API_URL || 'https://urbanecho-backend-production.up.railway.app';

  const loadJsPDF = async () => {
    if (window.jspdf && window.jspdf.jsPDF) return window.jspdf.jsPDF;
    await new Promise((resolve, reject) => {
      const s = document.createElement('script');
      s.src = 'https://cdnjs.cloudflare.com/ajax/libs/jspdf/2.5.1/jspdf.umd.min.js';
      s.onload = resolve;
      s.onerror = reject;
      document.body.appendChild(s);
    });
    return window.jspdf.jsPDF;
  };

  const generateMiniStatementPDF = async () => {
    try {
      const JS = await loadJsPDF();
      const doc = new JS({ unit: 'pt', format: 'a4' });
      doc.setFontSize(14);
      doc.text('FinAble - Mini Statement', 40, 40);
      doc.setFontSize(10);
      doc.text(`Date: ${new Date().toLocaleString()}`, 40, 60);
      doc.text(`Account: ${user.name} • ${user.upiId}` , 40, 76);
      doc.text(`Current Balance: ₹${balance}`, 40, 92);
      let y = 120;
      doc.setFontSize(12);
      doc.text('Recent Transactions', 40, y);
      y += 16;
      doc.setFontSize(10);
      const list = transactions.slice(0, 20);
      list.forEach((t) => {
        const line = `${t.date}  ${t.description}  ${t.amount > 0 ? '+' : ''}₹${Math.abs(t.amount)}`;
        const lines = doc.splitTextToSize(line, 515);
        lines.forEach((ln) => {
          if (y > 780) { doc.addPage(); y = 40; }
          doc.text(ln, 40, y);
          y += 14;
        });
      });
      doc.save('MiniStatement.pdf');
    } catch {}
  };

  const subscriptionOptions = [
    { label: 'Jiohotstar', group: 'Suggested' },
    { label: 'Zee5', group: 'Suggested' },
    { label: 'SonyLIV', group: 'Suggested' },
    { label: 'Amazon Prime', group: 'Suggested' },
    { label: 'Acemoney', group: 'All' },
    { label: 'Airtel Xstream Play', group: 'All' },
    { label: 'Appolo 24/7', group: 'All' },
    { label: 'Bajaj Health', group: 'All' },
    { label: "BYJU'S", group: 'All' },
    { label: 'Hindustan Times Newspaper', group: 'All' },
    { label: 'Hungama Play', group: 'All' },
    { label: 'The Indian Express', group: 'All' }
  ];

  const getSubscriptionPrice = (name) => {
    const priceMap = {
      'Jiohotstar': 299,
      'Zee5': 199,
      'SonyLIV': 299,
      'Amazon Prime': 599,
      'Acemoney': 149,
      'Airtel Xstream Play': 199,
      'Appolo 24/7': 99,
      'Bajaj Health': 129,
      "BYJU'S": 799,
      'Hindustan Times Newspaper': 99,
      'Hungama Play': 149,
      'The Indian Express': 129
    };
    return priceMap[name] ?? 199;
  };

  const getSubscriptionPlans = (name) => {
    const common = [
      { id: 's1', price: 99,  tenure: '1 month', quality: 'Mobile SD' },
      { id: 's2', price: 199, tenure: '3 months', quality: 'HD' },
      { id: 's3', price: 399, tenure: '6 months', quality: 'Full HD' },
      { id: 's4', price: 699, tenure: '12 months', quality: '4K UHD' }
    ];
    const map = {
      'Jiohotstar': [
        { id: 'jh1', price: 149, tenure: '3 months', quality: 'HD' },
        { id: 'jh2', price: 499, tenure: '12 months', quality: 'Full HD' }
      ],
      'Zee5': [
        { id: 'z1', price: 199, tenure: '3 months', quality: 'HD' },
        { id: 'z2', price: 699, tenure: '12 months', quality: 'Full HD' }
      ],
      'SonyLIV': [
        { id: 'sl1', price: 299, tenure: '6 months', quality: 'HD' },
        { id: 'sl2', price: 699, tenure: '12 months', quality: 'Full HD' }
      ],
      'Amazon Prime': [
        { id: 'ap1', price: 299, tenure: '3 months', quality: 'HD' },
        { id: 'ap2', price: 599, tenure: '12 months', quality: 'Full HD' }
      ]
    };
    return map[name] || common;
  };

  const getAgeFromDOB = (dobStr) => {
    if (!dobStr) return 0;
    const dob = new Date(dobStr);
    const today = new Date();
    let age = today.getFullYear() - dob.getFullYear();
    const m = today.getMonth() - dob.getMonth();
    if (m < 0 || (m === 0 && today.getDate() < dob.getDate())) age--;
    return age;
  };

  const earnCoinsForAmount = (amt) => {
    const n = Math.floor(Number(amt || 0) / 1000); // 1 coin per ₹1000
    return Math.max(1, n); // at least 1 coin per qualifying transaction
  };

  useEffect(() => {
    const syncPin = () => setUpiPin(getStoredPin());
    syncPin();
    window.addEventListener('storage', syncPin);
    return () => window.removeEventListener('storage', syncPin);
  }, []);

  useEffect(() => {
    const fetchRewards = async () => {
      try {
        const res = await axios.get(`${apiBase}/api/rewards/rewards`);
        const rewards = res?.data?.rewards || [];
        // Normalize to fields used by our UI
        setRewardsList(
          rewards.map(r => ({
            id: r._id || r.id,
            name: r.name,
            description: r.description,
            merchant: r.merchant,
            merchantLocation: r.merchantLocation,
            category: r.category,
            coinCost: r.coinCost ?? r.coinsSpent ?? 0,
            availableRedemptions: r.availableRedemptions ?? r.maxRedemptions ?? null,
          }))
        );
      } catch (e) {
        // keep local list empty on failure
      }
    };
    fetchRewards();
  }, [apiBase]);

  const handleRedeem = (reward) => {
    if (!civicCard || civicCard.balance < reward.coinCost) return;
    setCivicCard(prev => ({ ...prev, balance: (prev.balance || 0) - reward.coinCost }));
    setRewardsList(prev => prev.filter(r => r.id !== reward.id));
    setRewardsTxns(prev => ([
      { id: Math.random().toString(36).slice(2), type: 'spent', amount: reward.coinCost, description: `Redeemed: ${reward.name}`, createdAt: new Date().toISOString() },
      ...prev
    ]));
    setRewardsTab('transactions');
  };

  return (
    <Box sx={{ minHeight: '100vh', position: 'relative', overflow: 'hidden' }}>
      <GlobalStyles styles={{
        '.MuiOutlinedInput-root .MuiOutlinedInput-notchedOutline': { borderColor: 'transparent !important' },
        '.MuiOutlinedInput-root:hover .MuiOutlinedInput-notchedOutline': { borderColor: 'transparent !important' },
        '.MuiOutlinedInput-root.Mui-focused .MuiOutlinedInput-notchedOutline': { borderColor: 'transparent !important' },
        '.MuiOutlinedInput-root.Mui-focused': { boxShadow: 'none !important' },
        '.MuiFormLabel-root.Mui-focused': { color: 'inherit !important' },
        '.MuiDialog-paper .MuiOutlinedInput-root .MuiOutlinedInput-notchedOutline': { borderColor: 'transparent !important', borderWidth: '0 !important' },
        '.MuiDialog-paper .MuiOutlinedInput-root:hover .MuiOutlinedInput-notchedOutline': { borderColor: 'transparent !important' },
        '.MuiDialog-paper .MuiOutlinedInput-root.Mui-focused .MuiOutlinedInput-notchedOutline': { borderColor: 'transparent !important', borderWidth: '0 !important' },
        'input:focus': { outline: 'none !important' },
        'input:focus-visible': { outline: 'none !important' },
        'textarea:focus': { outline: 'none !important' },
        'textarea:focus-visible': { outline: 'none !important' }
      }} />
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
        <Toolbar sx={{ position: 'relative' }}>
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
          <Box sx={{ display: { xs: 'none', md: 'flex' }, gap: 3, position: 'absolute', left: '50%', transform: 'translateX(-50%)' }}>
            {/* Nav item: Home */}
            <Box sx={{ position: 'relative' }}>
              <Button
                color="inherit"
                onClick={() => setActiveTab('home')}
                sx={{
                  color: activeTab === 'home' ? '#10b981' : '#fff',
                  backgroundColor: activeTab === 'home' ? 'rgba(16,185,129,0.15)' : 'transparent',
                  borderRadius: 2,
                  px: 2,
                  '&:hover': { backgroundColor: activeTab === 'home' ? 'rgba(16,185,129,0.2)' : 'rgba(255,255,255,0.08)' }
                }}
              >
                Home
              </Button>
            </Box>

            {/* Nav item: Rewards */}
            <Box sx={{ position: 'relative' }}>
              <Button
                color="inherit"
                onClick={() => setActiveTab('rewards')}
                sx={{
                  color: activeTab === 'rewards' ? '#10b981' : '#fff',
                  backgroundColor: activeTab === 'rewards' ? 'rgba(16,185,129,0.15)' : 'transparent',
                  borderRadius: 2,
                  px: 2,
                  '&:hover': { backgroundColor: activeTab === 'rewards' ? 'rgba(16,185,129,0.2)' : 'rgba(255,255,255,0.08)' }
                }}
              >
                Rewards
              </Button>
            </Box>

            {/* Nav item: History */}
            <Box sx={{ position: 'relative' }}>
              <Button
                color="inherit"
                onClick={() => setActiveTab('history')}
                sx={{
                  color: activeTab === 'history' ? '#10b981' : '#fff',
                  backgroundColor: activeTab === 'history' ? 'rgba(16,185,129,0.15)' : 'transparent',
                  borderRadius: 2,
                  px: 2,
                  '&:hover': { backgroundColor: activeTab === 'history' ? 'rgba(16,185,129,0.2)' : 'rgba(255,255,255,0.08)' }
                }}
              >
                History
              </Button>
            </Box>

            {/* Nav item: FAQs */}
            <Box sx={{ position: 'relative' }}>
              <Button
                color="inherit"
                onClick={() => setActiveTab('help')}
                sx={{
                  color: activeTab === 'help' ? '#10b981' : '#fff',
                  backgroundColor: activeTab === 'help' ? 'rgba(16,185,129,0.15)' : 'transparent',
                  borderRadius: 2,
                  px: 2,
                  '&:hover': { backgroundColor: activeTab === 'help' ? 'rgba(16,185,129,0.2)' : 'rgba(255,255,255,0.08)' }
                }}
              >
                Help
              </Button>
            </Box>

            {/* Nav item: About */}
            <Box sx={{ position: 'relative' }}>
              <Button
                color="inherit"
                onClick={() => setActiveTab('about')}
                sx={{
                  color: activeTab === 'about' ? '#10b981' : '#fff',
                  backgroundColor: activeTab === 'about' ? 'rgba(16,185,129,0.15)' : 'transparent',
                  borderRadius: 2,
                  px: 2,
                  '&:hover': { backgroundColor: activeTab === 'about' ? 'rgba(16,185,129,0.2)' : 'rgba(255,255,255,0.08)' }
                }}
              >
                About
              </Button>
            </Box>
          </Box>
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
            {/* Mobility Assistance Button - Only for Mobility Users */}
            {user.accessibilityMode === 'mobility' && (
              <IconButton
                className="glass-accessibility-toggle"
                onClick={() => navigate('/mobility-assistance')}
                aria-label="Mobility Assistance"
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
            {/* Visual Assistance Button - Only for Visual Users */}
            {user.accessibilityMode === 'visual' && (
              <IconButton
                className="glass-accessibility-toggle"
                onClick={() => navigate('/visual-assistance')}
                aria-label="Visual Assistance"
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

      <Container maxWidth="lg" sx={{ mt: activeTab === 'about' ? 0 : 4, pb: activeTab === 'about' ? 0 : 8 }}>
        {activeTab === 'home' && (
        <>
        <Box sx={{ mb: 3 }}>
          <Typography variant="h5" sx={{ fontWeight: 700, mb: 2 }}>
            Money Transfers
          </Typography>
          <Card variant="outlined">
            <CardContent>
              <Grid container spacing={2}>
                <Grid item xs={6} sm={3}>
                  <Box onClick={() => { setTransferType('mobile'); setSendOpen(true); setSendStep('form'); setRecipient(''); setAmount(''); setEnteredPin(''); }} sx={{ cursor: 'pointer', textAlign: 'center', p: 2 }}>
                    <Box sx={{
                      mx: 'auto', mb: 1.5, width: 64, height: 64, borderRadius: '50%',
                      display: 'flex', alignItems: 'center', justifyContent: 'center',
                      background: 'rgba(0,0,0,0.08)', color: '#ffffff',
                      boxShadow: '0 4px 12px rgba(0,0,0,0.08)'
                    }}>
                      <Payment />
                    </Box>
                    <Typography>To Mobile Number</Typography>
                  </Box>
                </Grid>
                <Grid item xs={6} sm={3}>
                  <Box onClick={() => { setBankOpen(true); setBankAccount(''); setBankIFSC(''); setBankAmount(''); setBankPin(''); }} sx={{ cursor: 'pointer', textAlign: 'center', p: 2 }}>
                    <Box sx={{
                      mx: 'auto', mb: 1.5, width: 64, height: 64, borderRadius: '50%',
                      display: 'flex', alignItems: 'center', justifyContent: 'center',
                      background: 'rgba(0,0,0,0.08)', color: '#ffffff',
                      boxShadow: '0 4px 12px rgba(0,0,0,0.08)'
                    }}>
                      <AccountBalance />
                    </Box>
                    <Typography>To Bank Acc.no</Typography>
                  </Box>
                </Grid>
                <Grid item xs={6} sm={3}>
                  <Box onClick={() => { setTransferType('upi'); setSendOpen(true); setSendStep('form'); setRecipient(''); setAmount(''); setEnteredPin(''); }} sx={{ cursor: 'pointer', textAlign: 'center', p: 2 }}>
                    <Box sx={{
                      mx: 'auto', mb: 1.5, width: 64, height: 64, borderRadius: '50%',
                      display: 'flex', alignItems: 'center', justifyContent: 'center',
                      background: 'rgba(0,0,0,0.08)', color: '#ffffff',
                      boxShadow: '0 4px 12px rgba(0,0,0,0.08)'
                    }}>
                      <Payment />
                    </Box>
                    <Typography>To UPI Id</Typography>
                  </Box>
                </Grid>
                <Grid item xs={6} sm={3}>
                  <Box onClick={() => setCheckBalanceOpen(true)} sx={{ cursor: 'pointer', textAlign: 'center', p: 2 }}>
                    <Box sx={{
                      mx: 'auto', mb: 1.5, width: 64, height: 64, borderRadius: '50%',
                      display: 'flex', alignItems: 'center', justifyContent: 'center',
                      background: 'rgba(0,0,0,0.08)', color: '#ffffff',
                      boxShadow: '0 4px 12px rgba(0,0,0,0.08)'
                    }}>
                      <AccountBalance />
                    </Box>
                    <Typography>Check balance</Typography>
                  </Box>
                </Grid>
              </Grid>
            </CardContent>
          </Card>
        </Box>
        {/* Others */}
        <Box sx={{ mb: 4 }}>
          <Typography variant="h5" sx={{ fontWeight: 700, mb: 2 }}>
            Others
          </Typography>
          <Card variant="outlined">
            <CardContent>
              <Grid container spacing={2}>
                <Grid item xs={6} sm={3}>
                  <Box onClick={() => setSubscriptionsOpen(true)} sx={{ cursor: 'pointer', textAlign: 'center', p: 2 }}>
                    <Box sx={{
                      mx: 'auto', mb: 1.5, width: 64, height: 64, borderRadius: '50%',
                      display: 'flex', alignItems: 'center', justifyContent: 'center',
                      background: 'rgba(0,0,0,0.08)', color: '#ffffff',
                      boxShadow: '0 4px 12px rgba(0,0,0,0.08)'
                    }}>
                      <SubscriptionsIcon />
                    </Box>
                    <Typography>Subscriptions</Typography>
                  </Box>
                </Grid>
                <Grid item xs={6} sm={3}>
                  <Box onClick={() => setActiveTab('rewards')} sx={{ cursor: 'pointer', textAlign: 'center', p: 2 }}>
                    <Box sx={{
                      mx: 'auto', mb: 1.5, width: 64, height: 64, borderRadius: '50%',
                      display: 'flex', alignItems: 'center', justifyContent: 'center',
                      background: 'rgba(0,0,0,0.08)', color: '#ffffff',
                      boxShadow: '0 4px 12px rgba(0,0,0,0.08)'
                    }}>
                      <CardGiftcard />
                    </Box>
                    <Typography>Rewards</Typography>
                  </Box>
                </Grid>
                <Grid item xs={6} sm={3}>
                  <Box onClick={() => window.open('https://www.confirmtkt.com/', '_blank', 'noopener,noreferrer')} sx={{ cursor: 'pointer', textAlign: 'center', p: 2 }}>
                    <Box sx={{
                      mx: 'auto', mb: 1.5, width: 64, height: 64, borderRadius: '50%',
                      display: 'flex', alignItems: 'center', justifyContent: 'center',
                      background: 'rgba(0,0,0,0.08)', color: '#ffffff',
                      boxShadow: '0 4px 12px rgba(0,0,0,0.08)'
                    }}>
                      <Train />
                    </Box>
                    <Typography>Train Tickets</Typography>
                  </Box>
                </Grid>
                <Grid item xs={6} sm={3}>
                  <Box onClick={() => window.open('https://www.ixigo.com/', '_blank', 'noopener,noreferrer')} sx={{ cursor: 'pointer', textAlign: 'center', p: 2 }}>
                    <Box sx={{
                      mx: 'auto', mb: 1.5, width: 64, height: 64, borderRadius: '50%',
                      display: 'flex', alignItems: 'center', justifyContent: 'center',
                      background: 'rgba(0,0,0,0.08)', color: '#ffffff',
                      boxShadow: '0 4px 12px rgba(0,0,0,0.08)'
                    }}>
                      <Flight />
                    </Box>
                    <Typography>Flight Tickets</Typography>
                  </Box>
                </Grid>
              </Grid>
            </CardContent>
          </Card>
        </Box>
        
        <Box sx={{ mb: 4 }}>
          <Typography variant="h5" sx={{ fontWeight: 700, mb: 2 }}>
            Recharge and Bills
          </Typography>
          <Card variant="outlined">
            <CardContent>
              <Grid container spacing={2}>
                <Grid item xs={6} sm={3}>
                  <Box onClick={() => { setRechargeOpen(true); setPrepaidStep('number'); setRechargeNumber(''); setRechargeAmount(''); setEnteredPin(''); setSelectedPlan(null); }} sx={{ cursor: 'pointer', textAlign: 'center', p: 2 }}>
                    <Box sx={{
                      mx: 'auto', mb: 1.5, width: 64, height: 64, borderRadius: '50%',
                      display: 'flex', alignItems: 'center', justifyContent: 'center',
                      background: 'rgba(0,0,0,0.08)', color: '#ffffff',
                      boxShadow: '0 4px 12px rgba(0,0,0,0.08)'
                    }}>
                      <Payment />
                    </Box>
                    <Typography>Mobile Prepaid</Typography>
                  </Box>
                </Grid>
                <Grid item xs={6} sm={3}>
                  <Box onClick={() => { setElectricityOpen(true); setElecStep('biller'); setSelectedBiller(null); setCustomerId(''); setBillAmount(''); setElecPin(''); }} sx={{ cursor: 'pointer', textAlign: 'center', p: 2 }}>
                    <Box sx={{
                      mx: 'auto', mb: 1.5, width: 64, height: 64, borderRadius: '50%',
                      display: 'flex', alignItems: 'center', justifyContent: 'center',
                      background: 'rgba(0,0,0,0.08)', color: '#ffffff',
                      boxShadow: '0 4px 12px rgba(0,0,0,0.08)'
                    }}>
                      <AccountBalance />
                    </Box>
                    <Typography>Electricity Bill</Typography>
                  </Box>
                </Grid>
                <Grid item xs={6} sm={3}>
                  <Box onClick={() => { setGasOpen(true); setGasStep('biller'); setSelectedGasBiller(null); setGasCRN(''); setGasAmount(''); setGasPin(''); }} sx={{ cursor: 'pointer', textAlign: 'center', p: 2 }}>
                    <Box sx={{
                      mx: 'auto', mb: 1.5, width: 64, height: 64, borderRadius: '50%',
                      display: 'flex', alignItems: 'center', justifyContent: 'center',
                      background: 'rgba(0,0,0,0.08)', color: '#ffffff',
                      boxShadow: '0 4px 12px rgba(0,0,0,0.08)'
                    }}>
                      <AccountBalance />
                    </Box>
                    <Typography>Gas Bill</Typography>
                  </Box>
                </Grid>
                <Grid item xs={6} sm={3}>
                  <Box onClick={() => { setPostpaidOpen(true); setPostpaidStep('number'); setPostpaidNumber(''); setPostpaidAmount(''); setPostpaidPin(''); }} sx={{ cursor: 'pointer', textAlign: 'center', p: 2 }}>
                    <Box sx={{
                      mx: 'auto', mb: 1.5, width: 64, height: 64, borderRadius: '50%',
                      display: 'flex', alignItems: 'center', justifyContent: 'center',
                      background: 'rgba(0,0,0,0.08)', color: '#ffffff',
                      boxShadow: '0 4px 12px rgba(0,0,0,0.08)'
                    }}>
                      <Payment />
                    </Box>
                    <Typography>Mobile Postpaid</Typography>
                  </Box>
                </Grid>
              </Grid>
            </CardContent>
          </Card>
        </Box>

        {/* Banking Services */}
        <Box sx={{ mb: 4 }}>
          <Typography variant="h5" sx={{ fontWeight: 700, mb: 2 }}>
            Banking Services
          </Typography>
          <Card variant="outlined">
            <CardContent>
              <Grid container spacing={2}>
                <Grid item xs={6} sm={3}>
                  <Box onClick={generateMiniStatementPDF} sx={{ cursor: 'pointer', textAlign: 'center', p: 2 }}>
                    <Box sx={{
                      mx: 'auto', mb: 1.5, width: 64, height: 64, borderRadius: '50%',
                      display: 'flex', alignItems: 'center', justifyContent: 'center',
                      background: 'rgba(0,0,0,0.08)', color: '#ffffff',
                      boxShadow: '0 4px 12px rgba(0,0,0,0.08)'
                    }}>
                      <History />
                    </Box>
                    <Typography>Mini Statement</Typography>
                  </Box>
                </Grid>
                <Grid item xs={6} sm={3}>
                  <Box onClick={() => { setSavingsOpen(true); setSavingsStep('welcome'); setSvFullName(''); setSvDOB(''); setSvGender(''); setSvAddress(''); setSvMobile(''); setSvDisability(''); setSvAccountType(''); setSvAadhaar(null); setSvPAN(null); setSvPhoto(null); setSvConfirm(false); setSvRef(''); }} sx={{ cursor: 'pointer', textAlign: 'center', p: 2 }}>
                    <Box sx={{
                      mx: 'auto', mb: 1.5, width: 64, height: 64, borderRadius: '50%',
                      display: 'flex', alignItems: 'center', justifyContent: 'center',
                      background: 'rgba(0,0,0,0.08)', color: '#ffffff',
                      boxShadow: '0 4px 12px rgba(0,0,0,0.08)'
                    }}>
                      <AccountBalance />
                    </Box>
                    <Typography>Open Savings Account</Typography>
                  </Box>
                </Grid>
                <Grid item xs={6} sm={3}>
                  <Box onClick={() => { setLoansOpen(true); setLoanStep('phone'); setLoanPhone(''); setLoanName(''); setLoanPincode(''); setLoanPAN(''); setLoanDOB(''); setLoanGender(''); }} sx={{ cursor: 'pointer', textAlign: 'center', p: 2 }}>
                    <Box sx={{
                      mx: 'auto', mb: 1.5, width: 64, height: 64, borderRadius: '50%',
                      display: 'flex', alignItems: 'center', justifyContent: 'center',
                      background: 'rgba(0,0,0,0.08)', color: '#ffffff',
                      boxShadow: '0 4px 12px rgba(0,0,0,0.08)'
                    }}>
                      <Payment />
                    </Box>
                    <Typography>Personal Loans</Typography>
                  </Box>
                </Grid>
                <Grid item xs={6} sm={3}>
                  <Box onClick={() => { setGoldOpen(true); setGoldStep('pincode'); setGoldPincode(''); setGoldAmount(''); setGoldName(''); }} sx={{ cursor: 'pointer', textAlign: 'center', p: 2 }}>
                    <Box sx={{
                      mx: 'auto', mb: 1.5, width: 64, height: 64, borderRadius: '50%',
                      display: 'flex', alignItems: 'center', justifyContent: 'center',
                      background: 'rgba(0,0,0,0.08)', color: '#ffffff',
                      boxShadow: '0 4px 12px rgba(0,0,0,0.08)'
                    }}>
                      <GetApp />
                    </Box>
                    <Typography>Gold Loans</Typography>
                  </Box>
                </Grid>
              </Grid>
            </CardContent>
          </Card>
        </Box>
        </>
        )}

        {activeTab === 'rewards' && (
          <Box sx={{ mb: 6 }}>
            <Typography variant="h5" sx={{ fontWeight: 700, mb: 2 }}>Rewards</Typography>
            <Box sx={{ display: 'flex', justifyContent: 'center', gap: 1, mb: 2 }}>
              <Button variant={rewardsTab === 'rewards' ? 'contained' : 'outlined'} size="small" onClick={() => setRewardsTab('rewards')}>Available Rewards</Button>
              <Button variant={rewardsTab === 'card' ? 'contained' : 'outlined'} size="small" onClick={() => setRewardsTab('card')}>My Card</Button>
              <Button variant={rewardsTab === 'transactions' ? 'contained' : 'outlined'} size="small" onClick={() => setRewardsTab('transactions')}>Transactions</Button>
            </Box>

            {rewardsTab === 'card' && (
              <Card variant="outlined" sx={{ mb: 2, maxWidth: 420, width: '100%', mx: 'auto' }}>
                <CardContent sx={{ textAlign: 'center' }}>
                  <Typography variant="h6" sx={{ fontWeight: 700, mb: 1 }}>FinAble Card</Typography>
                  <Typography variant="body2" color="text.secondary" sx={{ mb: 1 }}>#{civicCard.cardNumber}</Typography>
                  <Typography variant="h4" sx={{ fontWeight: 800, color: 'success.main' }}>₹{civicCard.balance}</Typography>
                  <Typography color="text.secondary">Coins</Typography>
                </CardContent>
              </Card>
            )}

            {rewardsTab === 'rewards' && (
              <Grid container spacing={2}>
                {rewardsList.map(reward => (
                  <Grid item xs={12} sm={6} md={4} key={reward.id}>
                    <Card variant="outlined">
                      <CardContent>
                        <Typography sx={{ fontWeight: 700, mb: 0.5 }}>{reward.name}</Typography>
                        <Typography variant="body2" color="text.secondary" sx={{ mb: 1 }}>{reward.description}</Typography>
                        <Typography variant="body2" color="text.secondary" sx={{ mb: 1 }}>🏪 {reward.merchant} • 📍 {reward.merchantLocation}</Typography>
                        <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mt: 1 }}>
                          <Typography sx={{ fontWeight: 700 }}>{reward.coinCost} coins</Typography>
                          <Button size="small" variant="contained" disabled={!civicCard || civicCard.balance < reward.coinCost} onClick={() => { setPendingReward(reward); setRewardsPin(''); setRewardsPinOpen(true); }}>
                            {civicCard && civicCard.balance >= reward.coinCost ? 'Redeem' : 'Insufficient'}
                          </Button>
                        </Box>
                      </CardContent>
                    </Card>
                  </Grid>
                ))}
              </Grid>
            )}

            {rewardsTab === 'transactions' && (
              <Card variant="outlined">
                <CardContent>
                  {rewardsTxns.length === 0 ? (
                    <Typography color="text.secondary">No recent activity yet.</Typography>
                  ) : (
                    <Box>
                      {rewardsTxns.map(t => (
                        <Box key={t.id} sx={{ display: 'flex', justifyContent: 'space-between', py: 1, borderBottom: '1px solid rgba(0,0,0,0.06)' }}>
                          <Typography>{t.description}</Typography>
                          <Typography sx={{ color: t.type === 'spent' ? 'error.main' : 'success.main' }}>{t.type === 'spent' ? '-' : '+'}{t.amount}</Typography>
                        </Box>
                      ))}
                    </Box>
                  )}
                </CardContent>
              </Card>
            )}
          </Box>
        )}

        {activeTab === 'history' && (
          <Box sx={{ mb: 6 }}>
            <Typography variant="h5" sx={{ fontWeight: 700, mb: 2 }}>Transaction History</Typography>
            <Card variant="outlined">
              <CardContent>
                {transactions.length === 0 ? (
                  <Typography color="text.secondary">No transactions yet.</Typography>
                ) : (
                  <Box>
                    {transactions.slice(0, 10).map(t => (
                      <Box key={t.id} sx={{ display: 'flex', justifyContent: 'space-between', py: 1, borderBottom: '1px solid rgba(0,0,0,0.06)' }}>
                        <Typography>{t.description}</Typography>
                        <Typography>{t.amount > 0 ? '+' : ''}₹{Math.abs(t.amount)}</Typography>
                      </Box>
                    ))}
                  </Box>
                )}
              </CardContent>
            </Card>
          </Box>
        )}

        {activeTab === 'help' && (
          <Box sx={{ mb: 6 }}>
            <Typography variant="h5" sx={{ fontWeight: 700, mb: 3 }}>FAQs</Typography>
            <Box sx={{ display: 'grid', rowGap: 3 }}>
                  <Box>
                    <Typography sx={{ fontWeight: 700 }}>1. What is FinAble?</Typography>
                    <Typography color="text.secondary">FinAble is an accessible banking platform designed for differently-abled and elderly users. It allows you to perform banking services—like checking balance, transferring money, and paying bills—with easy visuals, captions, and assistive tools.</Typography>
                  </Box>
                  <Box>
                    <Typography sx={{ fontWeight: 700 }}>2. What is the Hearing Assistance Mode?</Typography>
                    <Typography color="text.secondary">Hearing Assistance Mode replaces sound alerts with visual and text notifications. It offers captioned instructions, sign-language help, and vibration or flash alerts for important updates.</Typography>
                  </Box>
                  <Box>
                    <Typography sx={{ fontWeight: 700 }}>3. How can I check my account balance?</Typography>
                    <Typography color="text.secondary">Go to Dashboard → Check Balance. Your balance appears with a green success banner along with recent transactions.</Typography>
                  </Box>
                  <Box>
                    <Typography sx={{ fontWeight: 700 }}>4. How can I transfer money?</Typography>
                    <Typography color="text.secondary">Tap Transfer Money → Enter recipient account or UPI ID → Enter amount → Confirm. You’ll see a success animation or a red error banner if something’s wrong.</Typography>
                  </Box>
                  <Box>
                    <Typography sx={{ fontWeight: 700 }}>5. How can I pay bills or recharge my phone?</Typography>
                    <Typography color="text.secondary">Choose Pay Bills → Select bill type → Enter amount → Pay Now. A visual confirmation appears on success.</Typography>
                  </Box>
                  <Box>
                    <Typography sx={{ fontWeight: 700 }}>6. Can I view my transaction history?</Typography>
                    <Typography color="text.secondary">Yes. Open the History tab to view, filter, or download past transactions.</Typography>
                  </Box>
                  <Box>
                    <Typography sx={{ fontWeight: 700 }}>7. What accessibility features are available in Hearing Assistance Mode?</Typography>
                    <Typography color="text.secondary">Text-based instructions, animated icons and visual alerts, captioned tutorials and sign-language help videos, adjustable text size and high-contrast themes, and optional flash/vibration notifications.</Typography>
                  </Box>
                  <Box>
                    <Typography sx={{ fontWeight: 700 }}>8. How can I change the text size or theme?</Typography>
                    <Typography color="text.secondary">Open Settings → Accessibility Options, then adjust Text Size (A− | A+) or enable High Contrast Mode.</Typography>
                  </Box>
                  <Box>
                    <Typography sx={{ fontWeight: 700 }}>9. How do I enable flash or vibration alerts for notifications?</Typography>
                    <Typography color="text.secondary">Go to Settings → Notification Preferences and enable Visual Flash or Vibration for important messages.</Typography>
                  </Box>
                  <Box>
                    <Typography sx={{ fontWeight: 700 }}>10. Where can I find video guides or sign-language help?</Typography>
                    <Typography color="text.secondary">In the Help section, open Sign-Language Tutorials to see visual guides for each task.</Typography>
                  </Box>
                  <Box>
                    <Typography sx={{ fontWeight: 700 }}>11. What if I forget my password?</Typography>
                    <Typography color="text.secondary">Select Forgot Password on the login page and follow the text-based reset steps using your registered email or mobile number.</Typography>
                  </Box>
                  <Box>
                    <Typography sx={{ fontWeight: 700 }}>12. How do I block my debit/credit card if it’s lost?</Typography>
                    <Typography color="text.secondary">Go to Cards → Block/Unblock Card → Block Now to instantly disable your card. A red confirmation banner will show.</Typography>
                  </Box>
                  <Box>
                    <Typography sx={{ fontWeight: 700 }}>13. How will I know if there’s a security alert?</Typography>
                    <Typography color="text.secondary">A large red visual warning appears at the top of your dashboard. On mobile, your phone may also vibrate.</Typography>
                  </Box>
                  <Box>
                    <Typography sx={{ fontWeight: 700 }}>14. How can I contact customer support?</Typography>
                    <Typography color="text.secondary">Click Chat Support to start a text-based conversation with a support agent.</Typography>
                  </Box>
                  <Box>
                    <Typography sx={{ fontWeight: 700 }}>15. Is video or sign-language support available?</Typography>
                    <Typography color="text.secondary">Yes. For selected topics, look for Sign-Language Video Support in the Help section.</Typography>
                  </Box>
                  <Box>
                    <Typography sx={{ fontWeight: 700 }}>16. Can I use FinAble on mobile and desktop?</Typography>
                    <Typography color="text.secondary">Yes. FinAble works on both desktop browsers and mobile devices with accessibility features active on both.</Typography>
                  </Box>
                  <Box>
                    <Typography sx={{ fontWeight: 700 }}>17. Is my data safe?</Typography>
                    <Typography color="text.secondary">Yes. All data is encrypted and protected using banking-grade protocols.</Typography>
                  </Box>
                </Box>
          </Box>
        )}

        {activeTab === 'about' && (
          <Box sx={{ mb: 0 }}>
            <Box sx={{
              px: { xs: 2, md: 4 },
              py: { xs: 5, md: 8 },
              borderRadius: 0,
              background: 'linear-gradient(135deg, #1e293b 0%, #334155 100%)',
              position: 'relative',
              overflow: 'hidden',
              width: '100vw',
              ml: 'calc(50% - 50vw)',
              minHeight: { xs: 'calc(100dvh - 56px)', sm: 'calc(100dvh - 64px)' }
            }}>
              <Box sx={{
                position: 'absolute', inset: 0, pointerEvents: 'none',
                background:
                  'radial-gradient(circle at 20% 80%, rgba(16,185,129,0.25) 0%, transparent 50%),\
                   radial-gradient(circle at 80% 20%, rgba(99,102,241,0.15) 0%, transparent 50%),\
                   radial-gradient(circle at 40% 40%, rgba(139,92,246,0.2) 0%, transparent 50%)'
              }} />

              <Box sx={{ position: 'relative', zIndex: 1, maxWidth: 1000, mx: 'auto' }}>
                <Typography
                  align="center"
                  sx={{
                    fontSize: { xs: '2.2rem', md: '3.2rem' },
                    fontWeight: 900,
                    mb: 2,
                    background: 'linear-gradient(135deg, #ffffff 0%, #f8fafc 50%, #e2e8f0 100%)',
                    WebkitBackgroundClip: 'text',
                    WebkitTextFillColor: 'transparent',
                    textShadow: '0 4px 8px rgba(0,0,0,0.2)'
                  }}
                >
                  About FinAble
                </Typography>
                <Typography align="center" sx={{
                  color: 'rgba(255,255,255,0.92)',
                  fontSize: { xs: '1.05rem', md: '1.2rem' },
                  lineHeight: 1.7,
                  maxWidth: 820,
                  mx: 'auto',
                  mb: 4,
                  textShadow: '0 2px 4px rgba(0,0,0,0.25)'
                }}>
                  FinAble is an accessible payments and banking assistant. Transfer money, pay bills, recharge, and access key banking services with an inclusive, intuitive interface.
                </Typography>

                {/* Glass cards */}
                <Box sx={{
                  background: 'rgba(255,255,255,0.08)',
                  border: '1px solid rgba(255,255,255,0.2)',
                  backdropFilter: 'blur(20px)',
                  borderRadius: 3,
                  p: { xs: 3, md: 4 },
                  mb: 3,
                  boxShadow: '0 8px 32px rgba(0,0,0,0.15), inset 0 1px 0 rgba(255,255,255,0.2)'
                }}>
                  <Typography sx={{ fontSize: { xs: '1.25rem', md: '1.5rem' }, fontWeight: 800, color: '#fff', mb: 1 }}>Our Mission</Typography>
                  <Typography sx={{ color: 'rgba(255,255,255,0.88)' }}>
                    To make everyday finance simple, secure, and accessible for everyone by providing a clean, intuitive experience tailored to different assistance modes.
                  </Typography>
                </Box>

                <Box sx={{
                  background: 'rgba(255,255,255,0.08)',
                  border: '1px solid rgba(255,255,255,0.2)',
                  backdropFilter: 'blur(20px)',
                  borderRadius: 3,
                  p: { xs: 3, md: 4 },
                  mb: 3,
                  boxShadow: '0 8px 32px rgba(0,0,0,0.15), inset 0 1px 0 rgba(255,255,255,0.2)'
                }}>
                  <Typography sx={{ fontSize: { xs: '1.25rem', md: '1.5rem' }, fontWeight: 800, color: '#fff', mb: 1 }}>How It Works</Typography>
                  <Box component="ul" sx={{ pl: 3, m: 0, color: 'rgba(255,255,255,0.88)' }}>
                    <Typography component="li" sx={{ mb: 0.5 }}><strong>Send:</strong> Secure transfers via mobile number, bank account, or UPI ID</Typography>
                    <Typography component="li" sx={{ mb: 0.5 }}><strong>Pay:</strong> Recharge mobiles and pay utility bills in a few taps</Typography>
                    <Typography component="li" sx={{ mb: 0.5 }}><strong>Track:</strong> View balance and recent transactions anytime</Typography>
                    <Typography component="li"><strong>Secure:</strong> Confirm payments with your UPI PIN</Typography>
                  </Box>
                </Box>

                <Box sx={{
                  background: 'rgba(255,255,255,0.08)',
                  border: '1px solid rgba(255,255,255,0.2)',
                  backdropFilter: 'blur(20px)',
                  borderRadius: 3,
                  p: { xs: 3, md: 4 },
                  mb: 2,
                  boxShadow: '0 8px 32px rgba(0,0,0,0.15), inset 0 1px 0 rgba(255,255,255,0.2)'
                }}>
                  <Typography sx={{ fontSize: { xs: '1.25rem', md: '1.5rem' }, fontWeight: 800, color: '#fff', mb: 1 }}>Benefits</Typography>
                  <Box component="ul" sx={{ pl: 3, m: 0, color: 'rgba(255,255,255,0.88)' }}>
                    <Typography component="li" sx={{ mb: 0.5 }}>Simple and intuitive flows for everyday finance</Typography>
                    <Typography component="li" sx={{ mb: 0.5 }}>Secure transactions with PIN verification</Typography>
                    <Typography component="li" sx={{ mb: 0.5 }}>Clear history and transparency</Typography>
                    <Typography component="li" sx={{ mb: 0.5 }}>Accessibility-minded design for different needs</Typography>
                    <Typography component="li">Quick actions for faster completion</Typography>
                  </Box>
                </Box>
              </Box>
            </Box>
          </Box>
        )}
      </Container>
  
  {/* Rewards PIN Dialog */}
  <Dialog
    open={rewardsPinOpen}
    onClose={() => setRewardsPinOpen(false)}
    maxWidth="xs"
    fullWidth
    PaperProps={{ sx: { backgroundColor: '#0f172a', color: '#e5e7eb' } }}
    BackdropProps={{ sx: { backgroundColor: 'rgba(0,0,0,0.6)' } }}
  >
    <DialogTitle>
      <Typography variant="h6" sx={{ fontWeight: 600 }}>Confirm Redemption</Typography>
    </DialogTitle>
    <DialogContent>
      <Typography sx={{ mb: 2 }}>Enter your UPI PIN to redeem {pendingReward?.name}.</Typography>
      <TextField fullWidth variant="filled" InputProps={{ disableUnderline: true }} label="UPI PIN" type="password" value={rewardsPin} onChange={(e) => setRewardsPin(e.target.value)} sx={{ backgroundColor: 'rgba(255,255,255,0.06)', borderRadius: 1 }} />
    </DialogContent>
    <DialogActions>
      <Button variant="outlined" onClick={() => setRewardsPinOpen(false)}>Cancel</Button>
      <Button variant="contained" disabled={!rewardsPin} onClick={() => {
        if (rewardsPin !== upiPin) return;
        if (pendingReward) handleRedeem(pendingReward);
        setRewardsPinOpen(false);
      }}>Confirm</Button>
    </DialogActions>
  </Dialog>

  {/* Open Savings Account Dialog */}
  <Dialog
    open={savingsOpen}
    onClose={() => setSavingsOpen(false)}
    maxWidth="sm"
    fullWidth
    PaperProps={{ sx: { backgroundColor: '#0f172a', color: '#e5e7eb' } }}
    BackdropProps={{ sx: { backgroundColor: 'rgba(0,0,0,0.6)' } }}
  >
    <DialogTitle>
      <Typography variant="h6" sx={{ fontWeight: 600 }}>Open Savings Account</Typography>
    </DialogTitle>
    <DialogContent>
      {savingsStep === 'welcome' && (
        <Box>
          <Typography sx={{ mb: 1.5, fontWeight: 700 }}>Welcome!</Typography>
          <Typography sx={{ mb: 2 }}>
            You can open a new savings account in 5 simple steps.
          </Typography>
          <Typography>
            You’ll need your Aadhaar, PAN, and a photo ready.
          </Typography>
        </Box>
      )}
      {savingsStep === 'details' && (
        <Box>
          <Typography sx={{ mb: 2, fontWeight: 700 }}>Personal Details</Typography>
          <TextField fullWidth variant="filled" InputProps={{ disableUnderline: true }} label="Full Name" value={svFullName} onChange={(e) => setSvFullName(e.target.value)} sx={{ mb: 2, backgroundColor: 'rgba(255,255,255,0.06)', borderRadius: 1 }} />
          <TextField fullWidth variant="filled" InputProps={{ disableUnderline: true }} label="Date of Birth" type="date" value={svDOB} onChange={(e) => setSvDOB(e.target.value)} InputLabelProps={{ shrink: true }} sx={{ mb: 2, backgroundColor: 'rgba(255,255,255,0.06)', borderRadius: 1 }} />
          <Autocomplete
            options={[{label:'Male'},{label:'Female'},{label:'Other'}]}
            getOptionLabel={(o) => o.label}
            value={svGender ? {label: svGender} : null}
            onChange={(e, v) => setSvGender(v?.label || '')}
            renderInput={(params) => (
              <TextField {...params} label="Gender" variant="filled" InputProps={{ ...params.InputProps, disableUnderline: true }} sx={{ mb: 2, backgroundColor: 'rgba(255,255,255,0.06)', borderRadius: 1 }} />
            )}
            slotProps={{
              paper: { sx: { backgroundColor: '#0f172a', color: '#e5e7eb', borderRadius: 2, border: '1px solid rgba(255,255,255,0.12)' } },
              popper: { sx: { zIndex: (theme) => theme.zIndex.modal + 1 } }
            }}
            ListboxProps={{
              sx: {
                '& .MuiAutocomplete-option': {
                  '&[aria-selected="true"]': { backgroundColor: 'rgba(255,255,255,0.08)' },
                  '&.Mui-focused': { backgroundColor: 'rgba(255,255,255,0.06)' }
                }
              }
            }}
            openOnFocus
            clearOnEscape
          />
          <TextField fullWidth variant="filled" InputProps={{ disableUnderline: true }} label="Address" value={svAddress} onChange={(e) => setSvAddress(e.target.value)} sx={{ mb: 2, backgroundColor: 'rgba(255,255,255,0.06)', borderRadius: 1 }} />
          <TextField fullWidth variant="filled" InputProps={{ disableUnderline: true }} label="Mobile No" value={svMobile} onChange={(e) => setSvMobile(e.target.value.replace(/\D/g, '').slice(0,10))} sx={{ mb: 2, backgroundColor: 'rgba(255,255,255,0.06)', borderRadius: 1 }} />
          <Autocomplete
            options={[{label:'Visual'},{label:'Hearing'},{label:'Motor'},{label:'Mobility'},{label:'Cognitive'}]}
            getOptionLabel={(o) => o.label}
            value={svDisability ? {label: svDisability} : null}
            onChange={(e, v) => setSvDisability(v?.label || '')}
            renderInput={(params) => (
              <TextField {...params} label="Disability Type" variant="filled" InputProps={{ ...params.InputProps, disableUnderline: true }} sx={{ backgroundColor: 'rgba(255,255,255,0.06)', borderRadius: 1 }} />
            )}
            slotProps={{
              paper: { sx: { backgroundColor: '#0f172a', color: '#e5e7eb', borderRadius: 2, border: '1px solid rgba(255,255,255,0.12)' } },
              popper: { sx: { zIndex: (theme) => theme.zIndex.modal + 1 } }
            }}
            ListboxProps={{
              sx: {
                '& .MuiAutocomplete-option': {
                  '&[aria-selected="true"]': { backgroundColor: 'rgba(255,255,255,0.08)' },
                  '&.Mui-focused': { backgroundColor: 'rgba(255,255,255,0.06)' }
                }
              }
            }}
            openOnFocus
            clearOnEscape
          />
        </Box>
      )}
      {savingsStep === 'account' && (
        <Box>
          <Typography sx={{ mb: 2, fontWeight: 700 }}>Account Type</Typography>
          <Autocomplete
            options={[
              {label:'Regular Savings Account'},
              {label:'Senior Citizen Account'},
              {label:'Student Account'},
              {label:'Accessible Banking Account'}
            ]}
            getOptionLabel={(o) => o.label}
            value={svAccountType ? {label: svAccountType} : null}
            onChange={(e, v) => setSvAccountType(v?.label || '')}
            renderInput={(params) => (
              <TextField {...params} label="Select Account Type" variant="filled" InputProps={{ ...params.InputProps, disableUnderline: true }} sx={{ backgroundColor: 'rgba(255,255,255,0.06)', borderRadius: 1 }} />
            )}
            slotProps={{
              paper: { sx: { backgroundColor: '#0f172a', color: '#e5e7eb', borderRadius: 2, border: '1px solid rgba(255,255,255,0.12)' } },
              popper: { sx: { zIndex: (theme) => theme.zIndex.modal + 1 } }
            }}
            ListboxProps={{
              sx: {
                '& .MuiAutocomplete-option': {
                  '&[aria-selected]': { backgroundColor: 'rgba(255,255,255,0.08)' },
                  '&.Mui-focused': { backgroundColor: 'rgba(255,255,255,0.06)' }
                }
              }
            }}
            openOnFocus
            clearOnEscape
          />
        </Box>
      )}
      {savingsStep === 'upload' && (
        <Box>
          <Typography sx={{ mb: 2, fontWeight: 700 }}>Upload Documents</Typography>
          <Button component="label" variant="outlined" sx={{ mb: 1.5 }}>
            Upload Aadhaar (PDF/JPG)
            <input hidden type="file" accept=".pdf,.jpg,.jpeg,.png" onChange={(e) => setSvAadhaar(e.target.files?.[0] || null)} />
          </Button>
          {svAadhaar && <Typography variant="body2" sx={{ mb: 2 }}>Selected: {svAadhaar.name}</Typography>}
          <Button component="label" variant="outlined" sx={{ mb: 1.5 }}>
            Upload PAN
            <input hidden type="file" accept=".pdf,.jpg,.jpeg,.png" onChange={(e) => setSvPAN(e.target.files?.[0] || null)} />
          </Button>
          {svPAN && <Typography variant="body2" sx={{ mb: 2 }}>Selected: {svPAN.name}</Typography>}
          <Button component="label" variant="outlined">
            Upload Passport-size Photo
            <input hidden type="file" accept=".jpg,.jpeg,.png" onChange={(e) => setSvPhoto(e.target.files?.[0] || null)} />
          </Button>
          {svPhoto && <Typography variant="body2" sx={{ mt: 2 }}>Selected: {svPhoto.name}</Typography>}
        </Box>
      )}
      {savingsStep === 'confirm' && (
        <Box>
          <FormControlLabel
            control={<Checkbox checked={svConfirm} onChange={(e) => setSvConfirm(e.target.checked)} />}
            label="I confirm that the information provided is correct."
          />
        </Box>
      )}
      {savingsStep === 'submitted' && (
        <Box>
          <Typography sx={{ fontWeight: 800, mb: 1 }}>Your application has been submitted successfully.</Typography>
          <Typography sx={{ mb: 1 }}>Your reference number is #{svRef || 'FIN12345'}.</Typography>
          <Typography>You will be notified once approved.</Typography>
        </Box>
      )}
    </DialogContent>
    <DialogActions>
      <Button variant="outlined" onClick={() => setSavingsOpen(false)}>Close</Button>
      {savingsStep === 'welcome' && (
        <Button variant="contained" onClick={() => setSavingsStep('details')}>Get Started</Button>
      )}
      {savingsStep === 'details' && (
        <Button variant="contained" disabled={!svFullName.trim() || !svDOB || !svGender || !svAddress.trim() || svMobile.length !== 10 || !svDisability} onClick={() => setSavingsStep('account')}>Continue</Button>
      )}
      {savingsStep === 'account' && (
        <Button variant="contained" disabled={!svAccountType} onClick={() => setSavingsStep('upload')}>Continue</Button>
      )}
      {savingsStep === 'upload' && (
        <Button variant="contained" disabled={!svAadhaar || !svPAN || !svPhoto} onClick={() => setSavingsStep('confirm')}>Continue</Button>
      )}
      {savingsStep === 'confirm' && (
        <Button variant="contained" disabled={!svConfirm} onClick={() => { setSvRef('FIN' + Math.floor(Math.random()*100000).toString().padStart(5,'0')); setSavingsStep('submitted'); }}>Submit</Button>
      )}
      {savingsStep === 'submitted' && (
        <Button variant="contained" onClick={() => setSavingsOpen(false)}>Done</Button>
      )}
    </DialogActions>
  </Dialog>

  {/* Subscriptions Dialog */}
  <Dialog
    open={subscriptionsOpen}
    onClose={() => setSubscriptionsOpen(false)}
    maxWidth="sm"
    fullWidth
    PaperProps={{ sx: { backgroundColor: '#0f172a', color: '#e5e7eb' } }}
    BackdropProps={{ sx: { backgroundColor: 'rgba(0,0,0,0.6)' } }}
  >
    <DialogTitle>
      <Typography variant="h6" sx={{ fontWeight: 600 }}>Subscriptions</Typography>
    </DialogTitle>
    <DialogContent>
      {subStep === 'search' && (
        <Autocomplete
          options={subscriptionOptions}
          groupBy={(option) => option.group}
          getOptionLabel={(option) => option.label}
          value={selectedSubscription}
          onChange={(e, val) => setSelectedSubscription(val)}
          renderInput={(params) => (
            <TextField
              {...params}
              label="Search subscription"
              variant="filled"
              InputProps={{ ...params.InputProps, disableUnderline: true }}
              sx={{ backgroundColor: 'rgba(255,255,255,0.06)', borderRadius: 1 }}
            />
          )}
          sx={{
            '& .MuiAutocomplete-groupLabel': { color: '#9ca3af' }
          }}
          slotProps={{
            paper: { sx: { backgroundColor: '#0f172a', color: '#e5e7eb', borderRadius: 2, border: '1px solid rgba(255,255,255,0.12)' } },
            popper: { sx: { zIndex: (theme) => theme.zIndex.modal + 1 } }
          }}
          ListboxProps={{
            sx: {
              '& .MuiAutocomplete-option': {
                '&[aria-selected="true"]': { backgroundColor: 'rgba(255,255,255,0.08)' },
                '&.Mui-focused': { backgroundColor: 'rgba(255,255,255,0.06)' }
              }
            }
          }}
          clearOnEscape
          autoHighlight
          openOnFocus
          fullWidth
        />
      )}
      {subStep === 'plans' && (
        <Box sx={{ maxHeight: 360, overflowY: 'auto' }}>
          {getSubscriptionPlans(selectedSubscription?.label).map(plan => (
            <Card key={plan.id} variant="outlined" sx={{ mb: 1.5 }}>
              <CardContent sx={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
                <Box>
                  <Typography sx={{ fontWeight: 700 }}>{selectedSubscription?.label} • ₹{plan.price}</Typography>
                  <Typography variant="body2" color="text.secondary">Tenure: {plan.tenure} • Quality: {plan.quality}</Typography>
                </Box>
                <Button variant="contained" size="small" onClick={() => {
                  setSelectedSubPlan(plan);
                  setSubPrice(plan.price);
                  setSubPin('');
                  setSubConfirmOpen(true);
                }}>Select</Button>
              </CardContent>
            </Card>
          ))}
        </Box>
      )}
    </DialogContent>
    <DialogActions>
      <Button variant="outlined" onClick={() => setSubscriptionsOpen(false)}>Close</Button>
      {subStep === 'search' && (
        <Button
          variant="contained"
          disabled={!selectedSubscription}
          onClick={() => setSubStep('plans')}
        >
          View Plans
        </Button>
      )}
      {subStep === 'plans' && (
        <Button
          variant="outlined"
          onClick={() => { setSubStep('search'); setSelectedSubPlan(null); }}
        >
          Back
        </Button>
      )}
    </DialogActions>
  </Dialog>

  {/* Subscription PIN Confirm Dialog */}
  <Dialog
    open={subConfirmOpen}
    onClose={() => setSubConfirmOpen(false)}
    maxWidth="xs"
    fullWidth
    PaperProps={{ sx: { backgroundColor: '#0f172a', color: '#e5e7eb' } }}
    BackdropProps={{ sx: { backgroundColor: 'rgba(0,0,0,0.6)' } }}
  >
    <DialogTitle>
      <Typography variant="h6" sx={{ fontWeight: 600 }}>Confirm Purchase</Typography>
    </DialogTitle>
    <DialogContent>
      <Typography sx={{ mb: 2 }}>
        Purchase {selectedSubscription?.label} plan for ₹{subPrice} ({selectedSubPlan?.tenure}, {selectedSubPlan?.quality}). Enter UPI PIN to confirm.
      </Typography>
      <TextField
        fullWidth
        variant="filled"
        InputProps={{ disableUnderline: true }}
        label="UPI PIN"
        type="password"
        value={subPin}
        onChange={(e) => setSubPin(e.target.value)}
        sx={{ backgroundColor: 'rgba(255,255,255,0.06)', borderRadius: 1 }}
      />
    </DialogContent>
    <DialogActions>
      <Button variant="outlined" onClick={() => setSubConfirmOpen(false)}>Cancel</Button>
      <Button
        variant="contained"
        disabled={!subPin}
        onClick={() => {
          if (subPin !== upiPin) return;
          if (subPrice > balance) return;
          const name = selectedSubscription?.label || 'Subscription';
          setBalance(prev => prev - subPrice);
          const t = {
            id: Date.now(),
            description: `Subscription: ${name} - ${selectedSubPlan?.tenure} (${selectedSubPlan?.quality})`,
            amount: -subPrice,
            date: new Date().toLocaleDateString(),
            type: 'debit',
            timestamp: new Date().toISOString()
          };
          setTransactions(prev => [t, ...prev]);
          setCivicCard(prev => ({ ...prev, balance: (prev.balance || 0) + earnCoinsForAmount(subPrice) }));
          setSubConfirmOpen(false);
          setSubscriptionsOpen(false);
          setSubStep('search');
          setSelectedSubPlan(null);
        }}
      >
        Pay ₹{subPrice}
      </Button>
    </DialogActions>
  </Dialog>

      <Dialog
        open={sendOpen}
        onClose={() => { setSendOpen(false); setSendStep('form'); }}
        maxWidth="sm"
        fullWidth
        PaperProps={{ sx: { backgroundColor: '#0f172a', color: '#e5e7eb' } }}
        BackdropProps={{ sx: { backgroundColor: 'rgba(0,0,0,0.6)' } }}
      >
        <DialogTitle>
          <Typography variant="h6" sx={{ fontWeight: 600 }}>Send Money</Typography>
        </DialogTitle>
        <DialogContent sx={{
          '& .MuiOutlinedInput-root fieldset': { borderColor: 'transparent !important' },
          '& .MuiOutlinedInput-root.Mui-focused fieldset': { borderColor: 'transparent !important' },
          '& .MuiOutlinedInput-root:hover fieldset': { borderColor: 'transparent !important' }
        }}>
          {sendStep === 'form' && (
            <Box>
              <TextField fullWidth variant="filled" InputProps={{ disableUnderline: true }} label={transferType === 'mobile' ? 'Phone Number' : (transferType === 'upi' ? 'UPI ID' : 'Name or Phone')} value={recipient} onChange={(e) => setRecipient(e.target.value)} sx={{ mb: 2, backgroundColor: 'rgba(255,255,255,0.06)', borderRadius: 1 }} />
              <TextField fullWidth variant="filled" InputProps={{ disableUnderline: true }} label="Amount (₹)" type="number" value={amount} onChange={(e) => setAmount(e.target.value)} sx={{ backgroundColor: 'rgba(255,255,255,0.06)', borderRadius: 1 }} />
            </Box>
          )}
          {sendStep === 'pin' && (
            <Box>
              <Typography sx={{ mb: 2 }}>Sending ₹{amount} to {recipient}. Enter UPI PIN to confirm.</Typography>
              <TextField fullWidth variant="filled" InputProps={{ disableUnderline: true }} label="UPI PIN" type="password" value={enteredPin} onChange={(e) => setEnteredPin(e.target.value)} sx={{ backgroundColor: 'rgba(255,255,255,0.06)', borderRadius: 1 }} />
            </Box>
          )}
          {loading && (
            <Box sx={{ mt: 2 }}>
              <LinearProgress sx={{ borderRadius: 2 }} />
              <Typography variant="body2" color="text.secondary" sx={{ mt: 1 }}>Processing payment...</Typography>
            </Box>
          )}
        </DialogContent>
        <DialogActions sx={{ p: 3, pt: 1 }}>
          <Button onClick={() => { setSendOpen(false); setSendStep('form'); }} variant="outlined">Cancel</Button>
          {sendStep === 'form' && (
            <Button
              variant="contained"
              onClick={() => {
                const amt = parseFloat(amount);
                if (!recipient || !amt || amt <= 0) return;
                if (amt > balance) { return; }
                setSendStep('pin');
              }}
              disabled={!recipient || !amount}
            >
              Next
            </Button>
          )}
          {sendStep === 'pin' && (
            <Button
              variant="contained"
              onClick={() => {
                if (enteredPin !== upiPin) { return; }
                const amt = parseFloat(amount);
                setBalance(prev => prev - amt);
                const newTransaction = {
                  id: Date.now(),
                  description: `Sent ₹${amt} to ${recipient}`,
                  amount: -amt,
                  date: new Date().toLocaleDateString(),
                  type: 'debit',
                  timestamp: new Date().toISOString()
                };
                setTransactions(prev => [newTransaction, ...prev]);
                setSendOpen(false);
                setSendStep('form');
                setRecipient('');
                setAmount('');
                setEnteredPin('');
                
              }}
              disabled={!enteredPin}
            >
              Pay
            </Button>
          )}
        </DialogActions>
      </Dialog>

      {/* Gold Loan Dialog */}
      <Dialog
        open={goldOpen}
        onClose={() => setGoldOpen(false)}
        maxWidth="sm"
        fullWidth
        PaperProps={{ sx: { backgroundColor: '#0f172a', color: '#e5e7eb' } }}
        BackdropProps={{ sx: { backgroundColor: 'rgba(0,0,0,0.6)' } }}
      >
        <DialogTitle>
          <Typography variant="h6" sx={{ fontWeight: 600 }}>Gold Loan</Typography>
        </DialogTitle>
        <DialogContent>
          {goldStep === 'pincode' && (
            <Box>
              <TextField
                fullWidth
                variant="filled"
                InputProps={{ disableUnderline: true }}
                label="Pincode"
                value={goldPincode}
                onChange={(e) => setGoldPincode(e.target.value.replace(/\D/g, '').slice(0,6))}
                sx={{ backgroundColor: 'rgba(255,255,255,0.06)', borderRadius: 1 }}
              />
            </Box>
          )}
          {goldStep === 'amount' && (
            <Box>
              <TextField
                fullWidth
                variant="filled"
                InputProps={{ disableUnderline: true }}
                label="Loan Amount (₹)"
                type="number"
                value={goldAmount}
                onChange={(e) => setGoldAmount(e.target.value)}
                sx={{ backgroundColor: 'rgba(255,255,255,0.06)', borderRadius: 1, mb: 1 }}
              />
              <Typography variant="body2" color="text.secondary">Range: ₹5,000 - ₹50,00,000</Typography>
            </Box>
          )}
          {goldStep === 'name' && (
            <Box>
              <TextField
                fullWidth
                variant="filled"
                InputProps={{ disableUnderline: true }}
                label="Full Name"
                value={goldName}
                onChange={(e) => setGoldName(e.target.value)}
                sx={{ backgroundColor: 'rgba(255,255,255,0.06)', borderRadius: 1 }}
              />
            </Box>
          )}
          {goldStep === 'submitted' && (
            <Box>
              <Typography sx={{ fontWeight: 800, mb: 1 }}>Application Submitted</Typography>
              <Typography sx={{ mb: 1 }}>Your application number is #{goldRef || 'GL' + Math.floor(Math.random()*100000).toString().padStart(5,'0')}.</Typography>
              <Typography sx={{ mb: 2 }}>Verified Agent will call you soon to confirm branch visit.</Typography>
              <Box sx={{ mb: 2 }}>
                <Typography sx={{ fontWeight: 700, mb: 1 }}>Things to Carry</Typography>
                <Box component="ul" sx={{ pl: 3, m: 0 }}>
                  <Typography component="li">Gold Jewellery</Typography>
                  <Typography component="li">PAN Card and Aadhar</Typography>
                </Box>
              </Box>
              <Box>
                <Typography sx={{ fontWeight: 700, mb: 1 }}>Loan Appointment Details</Typography>
                <Typography sx={{ mb: 0.5 }}>Loan Amount Requested: ₹{goldAmount}</Typography>
                <Typography sx={{ mb: 0.5 }}>Next Opening Hours: Mon to Sat, 9:00 AM – 6:00 PM</Typography>
                <Typography>Muthoot Finance Support: 1800-XXXX-XXXX</Typography>
              </Box>
            </Box>
          )}
        </DialogContent>
        <DialogActions>
          <Button variant="outlined" onClick={() => setGoldOpen(false)}>Close</Button>
          {goldStep === 'pincode' && (
            <Button variant="contained" disabled={goldPincode.length !== 6} onClick={() => setGoldStep('amount')}>Continue</Button>
          )}
          {goldStep === 'amount' && (
            <Button
              variant="contained"
              disabled={!goldAmount || Number(goldAmount) < 5000 || Number(goldAmount) > 5000000}
              onClick={() => setGoldStep('name')}
            >
              Continue
            </Button>
          )}
          {goldStep === 'name' && (
            <Button variant="contained" disabled={!goldName.trim()} onClick={() => { setGoldRef('GL' + Math.floor(Math.random()*100000).toString().padStart(5,'0')); setGoldStep('submitted'); }}>Submit</Button>
          )}
          {goldStep === 'submitted' && (
            <Button variant="contained" onClick={() => setGoldOpen(false)}>Done</Button>
          )}
        </DialogActions>
      </Dialog>

      {/* Personal Loans Dialog */}
      <Dialog
        open={loansOpen}
        onClose={() => setLoansOpen(false)}
        maxWidth="sm"
        fullWidth
        PaperProps={{ sx: { backgroundColor: '#0f172a', color: '#e5e7eb' } }}
        BackdropProps={{ sx: { backgroundColor: 'rgba(0,0,0,0.6)' } }}
      >
        <DialogTitle>
          <Typography variant="h6" sx={{ fontWeight: 600 }}>Apply for Personal Loan</Typography>
        </DialogTitle>
        <DialogContent>
          {loanStep === 'phone' && (
            <Box>
              <TextField fullWidth variant="filled" InputProps={{ disableUnderline: true }} label="Phone Number" value={loanPhone} onChange={(e) => setLoanPhone(e.target.value.replace(/\D/g, '').slice(0,10))} sx={{ mb: 2, backgroundColor: 'rgba(255,255,255,0.06)', borderRadius: 1 }} />
              <Typography variant="body2" color="text.secondary">Enter your 10-digit phone number.</Typography>
            </Box>
          )}
          {loanStep === 'name' && (
            <Box>
              <TextField fullWidth variant="filled" InputProps={{ disableUnderline: true }} label="Full Name (as per PAN)" value={loanName} onChange={(e) => setLoanName(e.target.value)} sx={{ backgroundColor: 'rgba(255,255,255,0.06)', borderRadius: 1 }} />
            </Box>
          )}
          {loanStep === 'pincode' && (
            <Box>
              <TextField fullWidth variant="filled" InputProps={{ disableUnderline: true }} label="Pincode" value={loanPincode} onChange={(e) => setLoanPincode(e.target.value.replace(/\D/g, '').slice(0,6))} sx={{ backgroundColor: 'rgba(255,255,255,0.06)', borderRadius: 1 }} />
            </Box>
          )}
          {loanStep === 'pan' && (
            <Box>
              <TextField fullWidth variant="filled" InputProps={{ disableUnderline: true }} label="PAN Number" value={loanPAN} onChange={(e) => setLoanPAN(e.target.value.toUpperCase().slice(0,10))} sx={{ backgroundColor: 'rgba(255,255,255,0.06)', borderRadius: 1 }} />
            </Box>
          )}
          {loanStep === 'dob' && (
            <Box>
              <TextField fullWidth variant="filled" InputProps={{ disableUnderline: true }} label="Date of Birth" type="date" value={loanDOB} onChange={(e) => setLoanDOB(e.target.value)} sx={{ backgroundColor: 'rgba(255,255,255,0.06)', borderRadius: 1 }} InputLabelProps={{ shrink: true }} />
              {loanDOB && getAgeFromDOB(loanDOB) < 21 && (
                <Typography variant="body2" color="error" sx={{ mt: 1 }}>Minimum age is 21 to apply.</Typography>
              )}
            </Box>
          )}
          {loanStep === 'gender' && (
            <Box>
              <Autocomplete
                options={[{label:'Male'},{label:'Female'},{label:'Other'}]}
                getOptionLabel={(o) => o.label}
                value={loanGender ? {label: loanGender} : null}
                onChange={(e, val) => setLoanGender(val?.label || '')}
                renderInput={(params) => (
                  <TextField {...params} label="Gender" variant="filled" InputProps={{ ...params.InputProps, disableUnderline: true }} sx={{ backgroundColor: 'rgba(255,255,255,0.06)', borderRadius: 1 }} />
                )}
                fullWidth
                openOnFocus
                clearOnEscape
              />
            </Box>
          )}
          {loanStep === 'offers' && (
            <Box sx={{ maxHeight: 360, overflowY: 'auto' }}>
              {[ 
                { bank: 'FinAble Finance', amount: 200000, rate: 12.5, tenure: '12-36 months' },
                { bank: 'Swift Credit', amount: 500000, rate: 14.0, tenure: '24-60 months' },
                { bank: 'Trust Bank', amount: 300000, rate: 11.75, tenure: '12-48 months' },
              ].map((o, idx) => (
                <Card key={idx} variant="outlined" sx={{ mb: 1.5 }}>
                  <CardContent sx={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
                    <Box>
                      <Typography sx={{ fontWeight: 700 }}>{o.bank}</Typography>
                      <Typography variant="body2" color="text.secondary">Up to ₹{o.amount.toLocaleString()} • {o.rate}% p.a. • Tenure: {o.tenure}</Typography>
                    </Box>
                    <Button size="small" variant="contained">Apply</Button>
                  </CardContent>
                </Card>
              ))}
            </Box>
          )}
        </DialogContent>
        <DialogActions>
          <Button variant="outlined" onClick={() => setLoansOpen(false)}>Close</Button>
          {loanStep === 'phone' && (
            <Button variant="contained" disabled={loanPhone.length !== 10} onClick={() => setLoanStep('name')}>Continue</Button>
          )}
          {loanStep === 'name' && (
            <Button variant="contained" disabled={!loanName.trim()} onClick={() => setLoanStep('pincode')}>Continue</Button>
          )}
          {loanStep === 'pincode' && (
            <Button variant="contained" disabled={loanPincode.length !== 6} onClick={() => setLoanStep('pan')}>Continue</Button>
          )}
          {loanStep === 'pan' && (
            <Button variant="contained" disabled={loanPAN.length !== 10} onClick={() => setLoanStep('dob')}>Continue</Button>
          )}
          {loanStep === 'dob' && (
            <Button variant="contained" disabled={!loanDOB || getAgeFromDOB(loanDOB) < 21} onClick={() => setLoanStep('gender')}>Continue</Button>
          )}
          {loanStep === 'gender' && (
            <Button variant="contained" disabled={!loanGender} onClick={() => setLoanStep('offers')}>View Offers</Button>
          )}
        </DialogActions>
      </Dialog>

      {/* Mobile Postpaid Dialog */}
      <Dialog
        open={postpaidOpen}
        onClose={() => setPostpaidOpen(false)}
        maxWidth="sm"
        fullWidth
        PaperProps={{ sx: { backgroundColor: '#0f172a', color: '#e5e7eb' } }}
        BackdropProps={{ sx: { backgroundColor: 'rgba(0,0,0,0.6)' } }}
      >
        <DialogTitle>
          <Typography variant="h6" sx={{ fontWeight: 600 }}>Mobile Postpaid</Typography>
        </DialogTitle>
        <DialogContent>
          {postpaidStep === 'number' && (
            <Box>
              <TextField
                fullWidth
                variant="filled"
                InputProps={{ disableUnderline: true }}
                label="Phone Number"
                value={postpaidNumber}
                onChange={(e) => setPostpaidNumber(e.target.value.replace(/\D/g, '').slice(0,10))}
                sx={{ mb: 2, backgroundColor: 'rgba(255,255,255,0.06)', borderRadius: 1 }}
              />
              <Typography variant="body2" color="text.secondary">Enter your 10-digit postpaid number. We'll fetch your current bill.</Typography>
            </Box>
          )}
          {postpaidStep === 'pin' && (
            <Box>
              <Typography sx={{ mb: 2 }}>Pay Postpaid bill for {postpaidNumber}: ₹{postpaidAmount}</Typography>
              <TextField
                fullWidth
                variant="filled"
                InputProps={{ disableUnderline: true }}
                label="UPI PIN"
                type="password"
                value={postpaidPin}
                onChange={(e) => setPostpaidPin(e.target.value)}
                sx={{ backgroundColor: 'rgba(255,255,255,0.06)', borderRadius: 1 }}
              />
            </Box>
          )}
        </DialogContent>
        <DialogActions>
          <Button onClick={() => setPostpaidOpen(false)} variant="outlined">Cancel</Button>
          {postpaidStep === 'number' && (
            <Button variant="contained" disabled={postpaidNumber.length !== 10} onClick={() => {
              const random = Math.floor(Math.random() * (1999 - 199 + 1)) + 199; // ₹199 - ₹1999
              setPostpaidAmount(String(random));
              setPostpaidStep('pin');
            }}>Fetch Bill</Button>
          )}
          {postpaidStep === 'pin' && (
            <Button variant="contained" disabled={!postpaidPin} onClick={() => {
              const amt = parseFloat(postpaidAmount);
              if (!amt || amt <= 0) return;
              if (postpaidPin !== upiPin) return;
              if (amt > balance) return;
              setBalance(prev => prev - amt);
              const t = {
                id: Date.now(),
                description: `Mobile Postpaid ${postpaidNumber}`,
                amount: -amt,
                date: new Date().toLocaleDateString(),
                type: 'debit',
                timestamp: new Date().toISOString()
              };
              setTransactions(prev => [t, ...prev]);
              setCivicCard(prev => ({ ...prev, balance: (prev.balance || 0) + earnCoinsForAmount(amt) }));
              setPostpaidOpen(false);
              setPostpaidStep('number');
              setPostpaidNumber('');
              setPostpaidAmount('');
              setPostpaidPin('');
            }}>Pay ₹{postpaidAmount}</Button>
          )}
        </DialogActions>
      </Dialog>

      {/* Gas Bill Dialog */}
      <Dialog
        open={gasOpen}
        onClose={() => setGasOpen(false)}
        maxWidth="sm"
        fullWidth
        PaperProps={{ sx: { backgroundColor: '#0f172a', color: '#e5e7eb' } }}
        BackdropProps={{ sx: { backgroundColor: 'rgba(0,0,0,0.6)' } }}
      >
        <DialogTitle>
          <Typography variant="h6" sx={{ fontWeight: 600 }}>Gas Bill</Typography>
        </DialogTitle>
        <DialogContent>
          {gasStep === 'biller' && (
            <Box>
              <Typography sx={{ mb: 1, color: '#9ca3af', fontWeight: 600 }}>Billers in Karnataka</Typography>
              <Autocomplete
                options={gasBillers}
                groupBy={(option) => option.group}
                getOptionLabel={(option) => option.label}
                value={selectedGasBiller}
                onChange={(e, val) => setSelectedGasBiller(val)}
                renderInput={(params) => (
                  <TextField
                    {...params}
                    label="Search gas biller"
                    variant="filled"
                    InputProps={{ ...params.InputProps, disableUnderline: true }}
                    sx={{ backgroundColor: 'rgba(255,255,255,0.06)', borderRadius: 1 }}
                  />
                )}
                sx={{ '& .MuiAutocomplete-groupLabel': { color: '#9ca3af' } }}
                slotProps={{
                  paper: { sx: { backgroundColor: '#0f172a', color: '#e5e7eb', borderRadius: 2, border: '1px solid rgba(255,255,255,0.12)' } },
                  popper: { sx: { zIndex: (theme) => theme.zIndex.modal + 1 } }
                }}
                ListboxProps={{
                  sx: {
                    '& .MuiAutocomplete-option': {
                      '&[aria-selected="true"]': { backgroundColor: 'rgba(255,255,255,0.08)' },
                      '&.Mui-focused': { backgroundColor: 'rgba(255,255,255,0.06)' }
                    }
                  }
                }}
                clearOnEscape
                autoHighlight
                openOnFocus
                fullWidth
              />
            </Box>
          )}
          {gasStep === 'crn' && (
            <Box>
              <Typography sx={{ mb: 1 }}>Biller: {selectedGasBiller?.label}</Typography>
              <TextField
                fullWidth
                variant="filled"
                InputProps={{ disableUnderline: true }}
                label="CRN No."
                value={gasCRN}
                onChange={(e) => setGasCRN(e.target.value.replace(/\s/g, '').slice(0, 20))}
                sx={{ backgroundColor: 'rgba(255,255,255,0.06)', borderRadius: 1 }}
              />
            </Box>
          )}
          {gasStep === 'pin' && (
            <Box>
              <Typography sx={{ mb: 2 }}>Paying {selectedGasBiller?.label}</Typography>
              <Typography sx={{ mb: 2 }}>CRN No.: {gasCRN} • Bill Amount: ₹{gasAmount}</Typography>
              <TextField
                fullWidth
                variant="filled"
                InputProps={{ disableUnderline: true }}
                label="UPI PIN"
                type="password"
                value={gasPin}
                onChange={(e) => setGasPin(e.target.value)}
                sx={{ backgroundColor: 'rgba(255,255,255,0.06)', borderRadius: 1 }}
              />
            </Box>
          )}
        </DialogContent>
        <DialogActions>
          <Button onClick={() => setGasOpen(false)} variant="outlined">Cancel</Button>
          {gasStep === 'biller' && (
            <Button variant="contained" disabled={!selectedGasBiller} onClick={() => setGasStep('crn')}>Continue</Button>
          )}
          {gasStep === 'crn' && (
            <Button variant="contained" disabled={!gasCRN} onClick={() => {
              const random = Math.floor(Math.random() * (1500 - 100 + 1)) + 100;
              setGasAmount(String(random));
              setGasStep('pin');
            }}>Fetch Bill</Button>
          )}
          {gasStep === 'pin' && (
            <Button variant="contained" disabled={!gasPin} onClick={() => {
              const amt = parseFloat(gasAmount);
              if (!amt || amt <= 0) return;
              if (gasPin !== upiPin) return;
              if (amt > balance) return;
              setBalance(prev => prev - amt);
              const t = {
                id: Date.now(),
                description: `Gas Bill - ${selectedGasBiller?.label} (CRN: ${gasCRN})`,
                amount: -amt,
                date: new Date().toLocaleDateString(),
                type: 'debit',
                timestamp: new Date().toISOString()
              };
              setTransactions(prev => [t, ...prev]);
              setCivicCard(prev => ({ ...prev, balance: (prev.balance || 0) + earnCoinsForAmount(amt) }));
              setGasOpen(false);
              setGasStep('biller');
              setSelectedGasBiller(null);
              setGasCRN('');
              setGasAmount('');
              setGasPin('');
            }}>Pay ₹{gasAmount}</Button>
          )}
        </DialogActions>
      </Dialog>

      {/* Electricity Bill Dialog */}
      <Dialog
        open={electricityOpen}
        onClose={() => setElectricityOpen(false)}
        maxWidth="sm"
        fullWidth
        PaperProps={{ sx: { backgroundColor: '#0f172a', color: '#e5e7eb' } }}
        BackdropProps={{ sx: { backgroundColor: 'rgba(0,0,0,0.6)' } }}
      >
        <DialogTitle>
          <Typography variant="h6" sx={{ fontWeight: 600 }}>Electricity Bill</Typography>
        </DialogTitle>
        <DialogContent>
          {elecStep === 'biller' && (
            <Box>
              <Typography sx={{ mb: 1, color: '#9ca3af', fontWeight: 600 }}>Billers in Karnataka</Typography>
              <Autocomplete
                options={elecBillers}
                groupBy={(option) => option.group}
                getOptionLabel={(option) => option.label}
                value={selectedBiller}
                onChange={(e, val) => setSelectedBiller(val)}
                renderInput={(params) => (
                  <TextField
                    {...params}
                    label="Search biller"
                    variant="filled"
                    InputProps={{ ...params.InputProps, disableUnderline: true }}
                    sx={{ backgroundColor: 'rgba(255,255,255,0.06)', borderRadius: 1 }}
                  />
                )}
                sx={{ '& .MuiAutocomplete-groupLabel': { color: '#9ca3af' } }}
                slotProps={{
                  paper: { sx: { backgroundColor: '#0f172a', color: '#e5e7eb', borderRadius: 2, border: '1px solid rgba(255,255,255,0.12)' } },
                  popper: { sx: { zIndex: (theme) => theme.zIndex.modal + 1 } }
                }}
                ListboxProps={{
                  sx: {
                    '& .MuiAutocomplete-option': {
                      '&[aria-selected="true"]': { backgroundColor: 'rgba(255,255,255,0.08)' },
                      '&.Mui-focused': { backgroundColor: 'rgba(255,255,255,0.06)' }
                    }
                  }
                }}
                clearOnEscape
                autoHighlight
                openOnFocus
                fullWidth
              />
            </Box>
          )}
          {elecStep === 'customer' && (
            <Box>
              <Typography sx={{ mb: 1 }}>Biller: {selectedBiller?.label}</Typography>
              <TextField
                fullWidth
                variant="filled"
                InputProps={{ disableUnderline: true }}
                label="Customer ID"
                value={customerId}
                onChange={(e) => setCustomerId(e.target.value.replace(/\s/g, '').slice(0, 20))}
                sx={{ backgroundColor: 'rgba(255,255,255,0.06)', borderRadius: 1 }}
              />
            </Box>
          )}
          {elecStep === 'pin' && (
            <Box>
              <Typography sx={{ mb: 2 }}>Paying {selectedBiller?.label}</Typography>
              <Typography sx={{ mb: 2 }}>Customer ID: {customerId} • Bill Amount: ₹{billAmount}</Typography>
              <TextField
                fullWidth
                variant="filled"
                InputProps={{ disableUnderline: true }}
                label="UPI PIN"
                type="password"
                value={elecPin}
                onChange={(e) => setElecPin(e.target.value)}
                sx={{ backgroundColor: 'rgba(255,255,255,0.06)', borderRadius: 1 }}
              />
            </Box>
          )}
        </DialogContent>
        <DialogActions>
          <Button onClick={() => setElectricityOpen(false)} variant="outlined">Cancel</Button>
          {elecStep === 'biller' && (
            <Button variant="contained" disabled={!selectedBiller} onClick={() => setElecStep('customer')}>Continue</Button>
          )}
          {elecStep === 'customer' && (
            <Button variant="contained" disabled={!customerId} onClick={() => {
              const random = Math.floor(Math.random() * (2000 - 150 + 1)) + 150;
              setBillAmount(String(random));
              setElecStep('pin');
            }}>Fetch Bill</Button>
          )}
          {elecStep === 'pin' && (
            <Button variant="contained" disabled={!elecPin} onClick={() => {
              const amt = parseFloat(billAmount);
              if (!amt || amt <= 0) return;
              if (elecPin !== upiPin) return;
              if (amt > balance) return;
              setBalance(prev => prev - amt);
              const t = {
                id: Date.now(),
                description: `Electricity Bill - ${selectedBiller?.label} (ID: ${customerId})`,
                amount: -amt,
                date: new Date().toLocaleDateString(),
                type: 'debit',
                timestamp: new Date().toISOString()
              };
              setTransactions(prev => [t, ...prev]);
              setCivicCard(prev => ({ ...prev, balance: (prev.balance || 0) + earnCoinsForAmount(amt) }));
              setElectricityOpen(false);
              setElecStep('biller');
              setSelectedBiller(null);
              setCustomerId('');
              setBillAmount('');
              setElecPin('');
            }}>Pay ₹{billAmount}</Button>
          )}
        </DialogActions>
      </Dialog>

      <Dialog
        open={bankOpen}
        onClose={() => setBankOpen(false)}
        maxWidth="sm"
        fullWidth
        PaperProps={{ sx: { backgroundColor: '#0f172a', color: '#e5e7eb' } }}
        BackdropProps={{ sx: { backgroundColor: 'rgba(0,0,0,0.6)' } }}
      >
        <DialogTitle>
          <Typography variant="h6" sx={{ fontWeight: 600 }}>Transfer to Bank Account</Typography>
        </DialogTitle>
        <DialogContent>
          <TextField fullWidth variant="filled" InputProps={{ disableUnderline: true }} label="Account Number" value={bankAccount} onChange={(e) => setBankAccount(e.target.value.replace(/\D/g, ''))} sx={{ mb: 2, backgroundColor: 'rgba(255,255,255,0.06)', borderRadius: 1 }} />
          <TextField fullWidth variant="filled" InputProps={{ disableUnderline: true }} label="IFSC Code" value={bankIFSC} onChange={(e) => setBankIFSC(e.target.value.toUpperCase())} sx={{ mb: 2, backgroundColor: 'rgba(255,255,255,0.06)', borderRadius: 1 }} />
          <TextField fullWidth variant="filled" InputProps={{ disableUnderline: true }} label="Amount (₹)" type="number" value={bankAmount} onChange={(e) => setBankAmount(e.target.value)} sx={{ mb: 2, backgroundColor: 'rgba(255,255,255,0.06)', borderRadius: 1 }} />
          <TextField fullWidth variant="filled" InputProps={{ disableUnderline: true }} label="UPI PIN" type="password" value={bankPin} onChange={(e) => setBankPin(e.target.value)} sx={{ backgroundColor: 'rgba(255,255,255,0.06)', borderRadius: 1 }} />
        </DialogContent>
        <DialogActions>
          <Button onClick={() => setBankOpen(false)} variant="outlined">Cancel</Button>
          <Button variant="contained" onClick={() => {
            const amt = parseFloat(bankAmount);
            if (!bankAccount || bankAccount.length < 9) return;
            if (!bankIFSC || bankIFSC.length < 4) return;
            if (!amt || amt <= 0) return;
            if (bankPin !== upiPin) return;
            if (amt > balance) return;
            setBalance(prev => prev - amt);
            const t = { id: Date.now(), description: `Bank transfer to ${bankAccount} (${bankIFSC})`, amount: -amt, date: new Date().toLocaleDateString(), type: 'debit', timestamp: new Date().toISOString() };
            setTransactions(prev => [t, ...prev]);
            setBankOpen(false);
            setBankAccount(''); setBankIFSC(''); setBankAmount(''); setBankPin('');
          }}>Transfer</Button>
        </DialogActions>
      </Dialog>

      <Dialog
        open={receiveOpen}
        onClose={() => setReceiveOpen(false)}
        maxWidth="sm"
        fullWidth
        PaperProps={{ sx: { backgroundColor: '#0f172a', color: '#e5e7eb' } }}
        BackdropProps={{ sx: { backgroundColor: 'rgba(0,0,0,0.6)' } }}
      >
        <DialogTitle>
          <Typography variant="h6" sx={{ fontWeight: 600 }}>Receive Money</Typography>
        </DialogTitle>
        <DialogContent>
          <Typography sx={{ mb: 2 }}>Share your UPI ID or Phone Number:</Typography>
          <TextField fullWidth variant="filled" InputProps={{ readOnly: true, disableUnderline: true }} label="Your UPI ID" value={user.upiId} sx={{ mb: 2, backgroundColor: 'rgba(255,255,255,0.06)', borderRadius: 1 }} />
          <TextField fullWidth variant="filled" InputProps={{ readOnly: true, disableUnderline: true }} label="Your Phone" value={user.phoneNumber} sx={{ backgroundColor: 'rgba(255,255,255,0.06)', borderRadius: 1 }} />
        </DialogContent>
        <DialogActions>
          <Button onClick={() => setReceiveOpen(false)}>Close</Button>
        </DialogActions>
      </Dialog>

      <Dialog
        open={rechargeOpen}
        onClose={() => setRechargeOpen(false)}
        maxWidth="sm"
        fullWidth
        PaperProps={{ sx: { backgroundColor: '#0f172a', color: '#e5e7eb' } }}
        BackdropProps={{ sx: { backgroundColor: 'rgba(0,0,0,0.6)' } }}
      >
        <DialogTitle>
          <Typography variant="h6" sx={{ fontWeight: 600 }}>Mobile Recharge</Typography>
        </DialogTitle>
        <DialogContent>
          {prepaidStep === 'number' && (
            <Box>
              <TextField fullWidth variant="filled" InputProps={{ disableUnderline: true }} label="Phone Number" value={rechargeNumber} onChange={(e) => setRechargeNumber(e.target.value.replace(/\D/g, '').slice(0,10))} sx={{ mb: 2, backgroundColor: 'rgba(255,255,255,0.06)', borderRadius: 1 }} />
              <Typography variant="body2" color="text.secondary">Enter a 10-digit mobile number to view plans.</Typography>
            </Box>
          )}
          {prepaidStep === 'plans' && (
            <Box sx={{ maxHeight: 360, overflowY: 'auto' }}>
              {prepaidPlans.map(plan => (
                <Card key={plan.id} variant="outlined" sx={{ mb: 1.5 }}>
                  <CardContent sx={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
                    <Box>
                      <Typography sx={{ fontWeight: 700 }}>₹{plan.price}</Typography>
                      <Typography variant="body2" color="text.secondary">Validity: {plan.validity} • Data: {plan.data}{plan.benefits ? ` • ${plan.benefits}` : ''}</Typography>
                    </Box>
                    <Button variant="contained" size="small" onClick={() => { setSelectedPlan(plan); setRechargeAmount(String(plan.price)); setPrepaidStep('pin'); }}>Select</Button>
                  </CardContent>
                </Card>
              ))}
            </Box>
          )}
          {prepaidStep === 'pin' && (
            <Box>
              <Typography sx={{ mb: 2 }}>Recharge {rechargeNumber} with plan ₹{rechargeAmount} ({selectedPlan?.validity}, {selectedPlan?.data})</Typography>
              <TextField fullWidth variant="filled" InputProps={{ disableUnderline: true }} label="UPI PIN" type="password" value={enteredPin} onChange={(e) => setEnteredPin(e.target.value)} sx={{ backgroundColor: 'rgba(255,255,255,0.06)', borderRadius: 1 }} />
            </Box>
          )}
        </DialogContent>
        <DialogActions>
          <Button onClick={() => setRechargeOpen(false)} variant="outlined">Cancel</Button>
          {prepaidStep === 'number' && (
            <Button variant="contained" disabled={rechargeNumber.length !== 10} onClick={() => setPrepaidStep('plans')}>View Plans</Button>
          )}
          {prepaidStep === 'plans' && (
            <Button variant="contained" disabled={!selectedPlan} onClick={() => setPrepaidStep('pin')}>Continue</Button>
          )}
          {prepaidStep === 'pin' && (
            <Button variant="contained" onClick={() => {
              const amt = parseFloat(rechargeAmount);
              if (!rechargeNumber || !amt || amt <= 0) return;
              if (enteredPin !== upiPin) { return; }
              if (amt > balance) { return; }
              setBalance(prev => prev - amt);
              const t = { id: Date.now(), description: `Mobile recharge ${rechargeNumber}`, amount: -amt, date: new Date().toLocaleDateString(), type: 'debit', timestamp: new Date().toISOString() };
              setTransactions(prev => [t, ...prev]);
              setCivicCard(prev => ({ ...prev, balance: (prev.balance || 0) + earnCoinsForAmount(amt) }));
              setRechargeOpen(false);
              setRechargeNumber(''); setRechargeAmount(''); setEnteredPin(''); setSelectedPlan(null); setPrepaidStep('number');
            }}>Pay ₹{rechargeAmount}</Button>
          )}
        </DialogActions>
      </Dialog>

      <Dialog
        open={checkBalanceOpen}
        onClose={() => setCheckBalanceOpen(false)}
        maxWidth="xs"
        fullWidth
        PaperProps={{ sx: { backgroundColor: '#0f172a', color: '#e5e7eb' } }}
        BackdropProps={{ sx: { backgroundColor: 'rgba(0,0,0,0.6)' } }}
      >
        <DialogTitle>
          <Typography variant="h6" sx={{ fontWeight: 600 }}>Check Balance</Typography>
        </DialogTitle>
        <DialogContent>
          <TextField fullWidth variant="filled" InputProps={{ disableUnderline: true }} label="UPI PIN" type="password" value={enteredPin} onChange={(e) => setEnteredPin(e.target.value)} sx={{ mb: 2, backgroundColor: 'rgba(255,255,255,0.06)', borderRadius: 1 }} />
          {enteredPin === upiPin && (
            <Typography>Your current balance is ₹{balance}</Typography>
          )}
        </DialogContent>
        <DialogActions>
          <Button onClick={() => { setEnteredPin(''); setCheckBalanceOpen(false); }}>Close</Button>
        </DialogActions>
      </Dialog>

      <Dialog
        open={historyOpen}
        onClose={() => setHistoryOpen(false)}
        maxWidth="sm"
        fullWidth
        PaperProps={{ sx: { backgroundColor: '#0f172a', color: '#e5e7eb' } }}
        BackdropProps={{ sx: { backgroundColor: 'rgba(0,0,0,0.6)' } }}
      >
        <DialogTitle>
          <Typography variant="h6" sx={{ fontWeight: 600 }}>Transaction History</Typography>
        </DialogTitle>
        <DialogContent>
          <TextField fullWidth variant="filled" InputProps={{ disableUnderline: true }} label="UPI PIN" type="password" value={enteredPin} onChange={(e) => setEnteredPin(e.target.value)} sx={{ mb: 2, backgroundColor: 'rgba(255,255,255,0.06)', borderRadius: 1 }} />
          <TextField fullWidth variant="filled" InputProps={{ disableUnderline: true }} label="How many? (1,5,10)" type="number" value={historyCount} onChange={(e) => setHistoryCount(parseInt(e.target.value || 0))} sx={{ mb: 2, backgroundColor: 'rgba(255,255,255,0.06)', borderRadius: 1 }} />
          {enteredPin === upiPin && transactions.slice(0, [1,5,10].includes(historyCount) ? historyCount : 5).map(t => (
            <Box key={t.id} sx={{ display: 'flex', justifyContent: 'space-between', py: 1 }}>
              <Typography>{t.description}</Typography>
              <Typography>{t.amount > 0 ? '+' : ''}₹{Math.abs(t.amount)}</Typography>
            </Box>
          ))}
        </DialogContent>
        <DialogActions>
          <Button onClick={() => { setEnteredPin(''); setHistoryOpen(false); }}>Close</Button>
        </DialogActions>
      </Dialog>

      <Dialog
        open={setPinOpen}
        onClose={() => setSetPinOpen(false)}
        maxWidth="xs"
        fullWidth
        PaperProps={{ sx: { backgroundColor: '#0f172a', color: '#e5e7eb' } }}
        BackdropProps={{ sx: { backgroundColor: 'rgba(0,0,0,0.6)' } }}
      >
        <DialogTitle>
          <Typography variant="h6" sx={{ fontWeight: 600 }}>Set UPI PIN</Typography>
        </DialogTitle>
        <DialogContent>
          <TextField fullWidth variant="filled" InputProps={{ disableUnderline: true }} label="New 4-digit PIN" type="password" value={newPin} onChange={(e) => setNewPin(e.target.value.replace(/\D/g, '').slice(0,4))} sx={{ mb: 2, backgroundColor: 'rgba(255,255,255,0.06)', borderRadius: 1 }} />
          <TextField fullWidth variant="filled" InputProps={{ disableUnderline: true }} label="Confirm PIN" type="password" value={confirmPin} onChange={(e) => setConfirmPin(e.target.value.replace(/\D/g, '').slice(0,4))} sx={{ backgroundColor: 'rgba(255,255,255,0.06)', borderRadius: 1 }} />
        </DialogContent>
        <DialogActions>
          <Button onClick={() => setSetPinOpen(false)} variant="outlined">Cancel</Button>
          <Button variant="contained" onClick={() => {
            if (!newPin || newPin.length !== 4 || newPin !== confirmPin) { return; }
            setUpiPin(newPin);
            setNewPin(''); setConfirmPin(''); setSetPinOpen(false);
          }}>Save</Button>
        </DialogActions>
      </Dialog>
    </Box>
  );
};

export default DashboardHearing;
