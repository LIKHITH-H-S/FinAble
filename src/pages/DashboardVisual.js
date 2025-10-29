import React, { useState, useEffect, useCallback, useRef } from 'react';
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
  Mic,
  PlayCircleOutline,
  PauseCircleOutline,
  QrCode2,
  ContentCopy,
  Share as ShareIcon,
  ArrowForward,
  Person,
  VolumeUp,
  AccountCircle,
  Accessibility
} from '@mui/icons-material';
import { useAccessibility } from '../contexts/AccessibilityContext';
import DashboardHearing from './DashboardHearing';

const DashboardVisual = () => {
  const navigate = useNavigate();
  const { preferences, updatePreference, speak } = useAccessibility();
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
          accessibilityMode: userData.accessibilityMode || 'visual',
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
      accessibilityMode: 'visual',
      accountNumber: 'FIN' + Math.floor(Math.random() * 1000000000),
      memberSince: new Date().toLocaleDateString()
    };
  });

  const [quickActionsOpen, setQuickActionsOpen] = useState(false);
  const [sendMoneyAmount, setSendMoneyAmount] = useState('');
  const [sendMoneyRecipient, setSendMoneyRecipient] = useState('');
  const [conversationStep, setConversationStep] = useState('greeting'); // greeting, waiting_for_command, send_money_name, send_money_amount, send_money_pin, receive_money_option, check_balance_pin, transaction_history_count, transaction_history_pin
  const [tempData, setTempData] = useState({}); // Store temporary data for conversation
  const [upiPin, setUpiPin] = useState('1234'); // Default UPI PIN for demo
  const [isListening, setIsListening] = useState(false);
  const [loading, setLoading] = useState(false);
  const [profileMenuAnchor, setProfileMenuAnchor] = useState(null);
  const [showReceive, setShowReceive] = useState(false);
  const recognitionRef = useRef(null);
  const [commandText, setCommandText] = useState('');
  const [setPinOpen, setSetPinOpen] = useState(false);
  const [newPin, setNewPin] = useState('');
  const [confirmPin, setConfirmPin] = useState('');

  // Persist balance and transactions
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

  // Enhanced voice command handler with conversational flow
  const handleVisualVoiceCommand = useCallback((command) => {
    const lowerCommand = String(command || '').toLowerCase().trim();
    const noSpaceCommand = lowerCommand.replace(/\s+/g, '');
    console.log('Voice command:', command, 'Current step:', conversationStep, 'Temp data:', tempData);

    switch (conversationStep) {
      case 'greeting':
        if (lowerCommand.includes('send money')) {
          setConversationStep('send_money_name');
          setTempData({ action: 'send_money' });
          speak("Sure! Who would you like to send money to?");
        } else if (lowerCommand.includes('receive money')) {
          setConversationStep('receive_money_option');
          speak("Great! Would you like to share your UPI ID, show QR code, or share your phone number?");
        } else if (lowerCommand.includes('check balance')) {
          setConversationStep('check_balance_pin');
          speak("Please enter your UPI PIN to check your balance.");
        } else if (
          lowerCommand.includes('set upi pin') ||
          lowerCommand.includes('set upi') ||
          lowerCommand.includes('set pin') ||
          lowerCommand.includes('create upi pin') ||
          lowerCommand.includes('change upi pin') ||
          lowerCommand.includes('update upi pin') ||
          noSpaceCommand.includes('setupipin')
        ) {
          setConversationStep('set_pin_new');
          speak('Please say your new 4 digit UPI PIN.');
        } else if (lowerCommand.includes('transaction history')) {
          setConversationStep('transaction_history_count');
          speak("How many recent transactions would you like to see? Say last 1, last 5, or last 10.");
        } else {
          speak("Available options are: send money, receive money, check balance, transaction history, or set UPI PIN. What would you like to do?");
        }
        break;

      case 'send_money_name':
        setTempData(prev => ({ ...prev, recipient: command }));
        setConversationStep('send_money_amount');
        console.log('Updated step to send_money_amount, recipient:', command);
        speak(`Got it, sending to ${command}. How much money would you like to send?`);
        break;

      case 'send_money_amount':
        const amount = parseFloat(lowerCommand.replace(/[^0-9.]/g, ''));
        console.log('Processing amount:', command, 'parsed:', amount);
        if (isNaN(amount) || amount <= 0) {
          speak("Please tell me a valid amount in rupees.");
          return;
        }
        if (amount > balance) {
          speak(`Insufficient balance. Your current balance is ₹${balance}. Please enter a smaller amount.`);
          return;
        }
        setTempData(prev => ({ ...prev, amount }));
        setConversationStep('send_money_pin');
        console.log('Updated step to send_money_pin, amount:', amount);
        speak(`Sending ₹${amount} to ${tempData.recipient}. Please enter your UPI PIN to confirm.`);
        break;

      case 'send_money_pin':
        if (lowerCommand.replace(/\s/g, '') === upiPin) {
          // Process the transaction
          const transactionAmount = tempData.amount;
          setBalance(prev => prev - transactionAmount);
          const newTransaction = {
            id: Date.now(),
            description: `Sent ₹${transactionAmount} to ${tempData.recipient}`,
            amount: -transactionAmount,
            date: new Date().toLocaleDateString(),
            type: 'debit',
            timestamp: new Date().toISOString()
          };
          setTransactions(prev => [newTransaction, ...prev]);
          speak(`Payment of ₹${transactionAmount} sent successfully to ${tempData.recipient}.`);
          setConversationStep('greeting');
          setTempData({});
        } else {
          speak("Incorrect UPI PIN. Please try again.");
        }
        break;

      case 'receive_money_option':
        if (lowerCommand.includes('upi') || lowerCommand.includes('id')) {
          speak(`Your UPI ID is ${user.upiId}. You can share this with others to receive money.`);
          setConversationStep('greeting');
        } else if (lowerCommand.includes('qr') || lowerCommand.includes('code')) {
          speak("Here's your QR code for receiving money. Others can scan this to send you money.");
          setConversationStep('greeting');
        } else if (lowerCommand.includes('number') || lowerCommand.includes('phone')) {
          speak(`Your registered phone number is ${user.phoneNumber}. Others can use this to send you money.`);
          setConversationStep('greeting');
        } else {
          speak("Please say UPI ID, QR code, or phone number.");
        }
        break;

      case 'check_balance_pin':
        if (command === upiPin) {
          speak(`Your current balance is ₹${balance} after all transactions.`);
          setConversationStep('greeting');
        } else {
          speak("Incorrect UPI PIN. Please try again.");
        }
        break;

      case 'transaction_history_count':
        const countMatch = command.match(/last (\d+)/);
        const count = countMatch ? parseInt(countMatch[1]) : null;

        if (count && [1, 5, 10].includes(count)) {
          setTempData({ count });
          setConversationStep('transaction_history_pin');
          speak(`Showing last ${count} transactions. Please enter your UPI PIN to confirm.`);
        } else {
          speak("Please say last 1, last 5, or last 10 transactions.");
        }
        break;

      case 'transaction_history_pin':
        if (command === upiPin) {
          const count = tempData.count;
          const recentTransactions = transactions.slice(0, count);
          const transactionText = recentTransactions.map(t =>
            `${t.description} - ₹${Math.abs(t.amount)} ${t.type === 'credit' ? 'credited' : 'debited'} on ${t.date}`
          ).join(', ');

          speak(`Here are your last ${count} transactions: ${transactionText}`);
          setConversationStep('greeting');
          setTempData({});
        } else {
          speak("Incorrect UPI PIN. Please try again.");
        }
        break;

      case 'set_pin_new': {
        const digits = lowerCommand.replace(/\D/g, '');
        console.log('Processing new PIN:', command, 'digits:', digits);
        if (digits.length === 4) {
          setTempData({ newPin: digits });
          setConversationStep('set_pin_confirm');
          speak(`Your new PIN is ${digits}. Please confirm by saying the same 4 digits again.`);
        } else if (digits.length > 0) {
          speak(`I heard ${digits.length} digits. Please say exactly 4 digits for your UPI PIN.`);
        } else {
          speak('Please say a 4 digit PIN. For example, say "two one two six" or "2126".');
        }
        break;
      }

      case 'set_pin_confirm': {
        const digits = lowerCommand.replace(/\D/g, '');
        const originalPin = tempData.newPin;
        console.log('Confirming PIN:', command, 'digits:', digits, 'original:', originalPin);
        if (digits === originalPin) {
          setUpiPin(digits);
          speak(`Perfect! Your UPI PIN has been set to ${digits}. You can now use this PIN for all transactions.`);
          setConversationStep('greeting');
          setTempData({});
        } else if (digits.length === 4) {
          speak(`The PINs don't match. You said ${originalPin} first, then ${digits}. Please say "set UPI PIN" to try again.`);
          setConversationStep('greeting');
          setTempData({});
        } else {
          speak('Please say the same 4 digits again to confirm your PIN.');
        }
        break;
      }

      default:
        speak("I'm not sure what you mean. Please say send money, receive money, check balance, or transaction history.");
        setConversationStep('greeting');
    }
  }, [conversationStep, tempData, upiPin, balance, user.upiId, user.phoneNumber, transactions, speak]);

  // Start voice recognition for visual assistance
  const startVisualVoiceRecognition = useCallback(() => {
    if ('webkitSpeechRecognition' in window || 'SpeechRecognition' in window) {
      const SpeechRecognition = window.SpeechRecognition || window.webkitSpeechRecognition;
      const recognition = new SpeechRecognition();
      recognition.continuous = true; // Make it continuous for conversation
      recognition.interimResults = false;
      recognition.lang = 'en-US';

      recognition.onstart = () => {
        console.log('Voice recognition started');
        setIsListening(true);
      };

      recognition.onresult = (event) => {
        console.log('Voice recognition result:', event);
        const transcript = event.results[event.results.length - 1][0].transcript;
        console.log('Transcript:', transcript, 'Confidence:', event.results[event.results.length - 1][0].confidence);
        console.log('Current conversation step before processing:', conversationStep);
        handleVisualVoiceCommand(transcript);
        console.log('Conversation step after processing:', conversationStep);
      };

      recognition.onerror = (event) => {
        console.error('Voice recognition error:', event.error);
        setIsListening(false);
        // Restart after error
        setTimeout(() => {
          startVisualVoiceRecognition();
        }, 2000);
      };

      recognition.onend = () => {
        console.log('Voice recognition ended');
        setIsListening(false);
        // Only restart if we're still in visual mode and voice is enabled
        // Don't restart immediately to prevent loops
        if (user.accessibilityMode === 'visual' && conversationStep !== 'greeting') {
          setTimeout(() => {
            startVisualVoiceRecognition();
          }, 1500); // Longer delay to prevent rapid restarts
        }
      };

      try {
        recognitionRef.current = recognition;
        recognition.start();
        console.log('Voice recognition initiated');
      } catch (error) {
        console.error('Error starting voice recognition:', error);
        speak("Could not start voice recognition. Please check your microphone permissions.");
      }
    } else {
      console.warn('Voice recognition not supported in this browser');
      speak("Voice recognition not supported in this browser. Please use a modern browser like Chrome.");
    }
  }, [user.accessibilityMode, speak, handleVisualVoiceCommand, conversationStep]);

  const stopVisualVoiceRecognition = useCallback(() => {
    try {
      if (recognitionRef.current) {
        recognitionRef.current.onend = null; // prevent auto restart
        recognitionRef.current.stop();
        recognitionRef.current = null;
      }
    } catch (e) {
      console.error('Error stopping voice recognition', e);
    }
    setIsListening(false);
  }, []);

  const [hasGreeted, setHasGreeted] = useState(false);

  // Initialize visual assistance
  useEffect(() => {
    if (user.accessibilityMode === 'visual' && !hasGreeted) {
      // Check if TTS is enabled, if not, enable it for visual assistance
      if (!preferences.ttsEnabled) {
        updatePreference('ttsEnabled', true);
      }

      // Start conversational greeting only once
      setTimeout(() => {
        speak(`Hi ${user.name}, welcome to FinAble! How can I help you today? Say: send money, receive money, check balance, transaction history, or set UPI PIN.`);
        setConversationStep('greeting');
        setHasGreeted(true);

        // Start listening for voice command
        setTimeout(() => {
          console.log('Starting voice recognition...');
          startVisualVoiceRecognition();
        }, 3000); // Slightly longer to avoid overlapping with TTS
      }, 500);
    }
  }, [user.accessibilityMode, user.name, preferences.ttsEnabled, speak, startVisualVoiceRecognition, updatePreference, hasGreeted]);

  const handleSendMoney = async () => {
    if (sendMoneyAmount && sendMoneyRecipient) {
      const amount = parseFloat(sendMoneyAmount);
      if (amount > balance) {
        speak("Insufficient balance for this transaction");
        return;
      }

      setLoading(true);
      speak(`Sending rupees ${amount} to ${sendMoneyRecipient}`);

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
        speak("Money sent successfully");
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
    speak("Logging out");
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

  const toggleTTS = () => {
    updatePreference('ttsEnabled', !preferences.ttsEnabled);
  };

  const handleMicToggle = () => {
    if (isListening) {
      stopVisualVoiceRecognition();
      speak('Voice assistant paused');
    } else {
      startVisualVoiceRecognition();
      speak('Voice assistant listening');
    }
  };

  const handleCopyUpi = async () => {
    try {
      await navigator.clipboard.writeText(user.upiId);
      speak('UPI ID copied to clipboard');
    } catch (e) {
      console.error(e);
    }
  };

  const handleShareUpi = async () => {
    const text = `My FinAble UPI ID: ${user.upiId}`;
    if (navigator.share) {
      try {
        await navigator.share({ title: 'My UPI ID', text });
      } catch (e) {
        console.error(e);
      }
    } else {
      await handleCopyUpi();
    }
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
          opacity: 0.2,
          display: 'none'
        }}
      >
        <Box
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
          sx={{
            position: 'absolute',
            bottom: '25%',
            left: '12%',
            width: 90,
            height: 90,
            borderRadius: '50%',
            background: 'linear-gradient(135deg, rgba(16, 185, 129, 0.15), rgba(59, 130, 246, 0.15))',
            filter: 'blur(40px)'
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
              fontWeight: 800,
              color: '#ffffff'
            }}
          >
            FinAble
          </Typography>
          <Box sx={{ display: 'flex', gap: 1 }}>
            {/* Visual Assistance Button - Always visible on Visual Dashboard */}
            <IconButton
              className="glass-accessibility-toggle"
              onClick={() => navigate('/visual-assistance')}
              aria-label="Visual Assistance"
              sx={{
                borderRadius: 0,
                color: '#ffffff',
                '&:hover': {
                  backgroundColor: 'transparent'
                }
              }}
            >
              <Accessibility />
            </IconButton>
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
            background: 'rgba(255, 255, 255, 0.95)',
            backdropFilter: 'blur(16px)',
            border: '1px solid rgba(255, 255, 255, 0.3)',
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

      <Container maxWidth="lg">
        {/* Visual Assistance Status (hidden as requested) */}
        <Box sx={{
          display: 'none',
          mb: 4,
          p: 5,
          bgcolor: 'rgba(255, 255, 255, 0.98)',
          borderRadius: 4,
          border: '2px solid rgba(0, 0, 0, 0.1)',
          boxShadow: '0 24px 60px rgba(0, 0, 0, 0.12)',
          position: 'relative',
          backdropFilter: 'blur(24px)',
          overflow: 'hidden'
        }}>
          {/* Top ribbon with high contrast */}
          <Box sx={{
            position: 'absolute', top: 0, left: 0, right: 0, height: 8,
            background: 'linear-gradient(135deg, #000000 0%, #2d3748 50%, #4a5568 100%)'
          }} />

          {/* Header row: Title + status + mic */}
          <Box sx={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', flexWrap: 'wrap', gap: 3 }}>
            <Box>
              <Typography variant="h3" sx={{ color: '#000000', fontWeight: 900, fontSize: '2.2rem', mb: 1 }}>
                🎤 Voice Assistance
              </Typography>
              <Typography variant="h5" sx={{ color: '#2d3748', fontWeight: 700, fontSize: '1.6rem', lineHeight: 1.4 }}>
                Hi {user.name}, I can help with payments and balance inquiries.
              </Typography>
              <Typography variant="body1" sx={{ color: '#4a5568', fontSize: '1.2rem', mt: 1 }}>
                Use voice commands or click buttons for easy navigation.
              </Typography>
            </Box>
            <Box sx={{ display: 'flex', alignItems: 'center', gap: 2 }}>
              <Chip
                label={isListening ? '🎤 Listening' : '⏸️ Paused'}
                color={isListening ? 'success' : 'default'}
                sx={{
                  fontWeight: 800,
                  fontSize: '1.1rem',
                  py: 2,
                  px: 3,
                  height: 'auto',
                  backgroundColor: isListening ? 'rgba(76, 175, 80, 0.9)' : 'rgba(107, 114, 128, 0.9)',
                  color: 'white',
                  border: '2px solid',
                  borderColor: isListening ? '#4caf50' : '#6b7280'
                }}
              />
              <Button
                onClick={handleMicToggle}
                variant="contained"
                startIcon={isListening ? <PauseCircleOutline /> : <PlayCircleOutline />}
                sx={{
                  fontSize: '1.2rem',
                  py: 2,
                  px: 4,
                  fontWeight: 700,
                  backgroundColor: isListening ? '#dc2626' : '#059669',
                  '&:hover': {
                    backgroundColor: isListening ? '#b91c1c' : '#047857'
                  }
                }}
              >
                {isListening ? 'Pause' : 'Listen'}
              </Button>
            </Box>
          </Box>

          {/* Waveform with enhanced visibility */}
          <Box sx={{ mt: 4, display: 'flex', alignItems: 'flex-end', gap: 1, height: 50, justifyContent: 'center' }} aria-hidden>
            {[...Array(16)].map((_, i) => (
              <Box key={i} sx={{
                width: 8,
                height: isListening ? 15 + (i % 6) * 8 : 12,
                borderRadius: 3,
                background: 'linear-gradient(180deg, #1a202c, #2d3748)',
                opacity: 0.9,
                animation: isListening ? 'pulse 1.2s ease-in-out infinite' : 'none',
                animationDelay: `${(i % 8) * 0.1}s`
              }} />
            ))}
          </Box>

          {/* Quick commands with enhanced visibility */}
          <Typography variant="h5" sx={{ mt: 4, mb: 2, color: '#1a202c', fontWeight: 800, fontSize: '1.4rem' }}>Try saying or tap a command:</Typography>
          <Box sx={{ display: 'flex', flexWrap: 'wrap', gap: 2 }}>
            {[{ label: '💰 Send Money', cmd: 'send money' }, { label: '📥 Receive Money', cmd: 'receive money' }, { label: '💳 Check Balance', cmd: 'check balance' }, { label: '📋 Transaction History', cmd: 'transaction history' }, { label: '🔐 Set UPI PIN', cmd: 'set upi pin' }].map(it => (
              <Chip
                key={it.label}
                label={it.label}
                onClick={() => handleVisualVoiceCommand(it.cmd)}
                variant="outlined"
                sx={{
                  fontSize: '1.1rem',
                  py: 2,
                  px: 3,
                  color: '#1a202c',
                  borderColor: '#4a5568',
                  borderWidth: '2px',
                  backgroundColor: 'rgba(255, 255, 255, 0.95)',
                  '& .MuiChip-label': { fontWeight: 800 },
                  '&:hover': {
                    backgroundColor: 'rgba(26, 32, 44, 0.05)',
                    borderColor: '#2d3748',
                    transform: 'translateY(-2px)',
                    boxShadow: '0 4px 12px rgba(0, 0, 0, 0.15)'
                  },
                  transition: 'all 0.3s ease'
                }}
              />
            ))}
          </Box>

          {/* Type a command with enhanced styling */}
          <Box sx={{ mt: 3, display: 'flex', gap: 2, alignItems: 'center' }}>
            <TextField
              fullWidth
              value={commandText}
              onChange={(e) => setCommandText(e.target.value)}
              placeholder="Type a command, e.g., Send 500 to Ramesh"
              className="glass-input"
              inputProps={{ 'aria-label': 'Type a voice command' }}
              sx={{
                '& .MuiOutlinedInput-root': {
                  fontSize: '1.2rem',
                  py: 1.5,
                  '& fieldset': { borderColor: '#4a5568', borderWidth: '2px' }
                },
                '& .MuiInputLabel-root': { fontSize: '1.2rem', fontWeight: 600 }
              }}
            />
            <Button
              variant="contained"
              onClick={() => { if (commandText.trim()) { handleVisualVoiceCommand(commandText.trim()); setCommandText(''); } }}
              sx={{
                fontSize: '1.2rem',
                py: 2,
                px: 4,
                fontWeight: 700,
                backgroundColor: '#059669',
                '&:hover': { backgroundColor: '#047857' }
              }}
            >
              Run
            </Button>
          </Box>

          {/* Enhanced tip */}
          <Box sx={{
            mt: 3,
            p: 2,
            bgcolor: 'rgba(254, 240, 138, 0.3)',
            borderRadius: 2,
            border: '1px solid #f59e0b'
          }}>
            <Typography variant="body1" sx={{ color: '#92400e', fontStyle: 'italic', fontWeight: 700, fontSize: '1.1rem' }}>
              💡 Tip: Use Chrome and allow microphone permission for best voice experience. High contrast mode is enabled.
            </Typography>
          </Box>
        </Box>

        {/* Feature Cards Only */}
        <Grid container spacing={4} sx={{ display: 'none' }}>
          {[
            { label: '💰 Send Money', icon: <Payment />, action: () => setQuickActionsOpen(true) },
            { label: '📥 Receive Money', icon: <GetApp />, action: () => speak(`Your UPI ID is ${user.upiId}`) },
            { label: '💳 Check Balance', icon: <AccountBalance />, action: () => { setConversationStep('check_balance_pin'); speak('Please enter your UPI PIN to check your balance.'); } },
            { label: '📋 Transaction History', icon: <History />, action: () => { setConversationStep('transaction_history_count'); speak('How many recent transactions would you like to see? Say last 1, last 5, or last 10.'); } },
            { label: '🔐 Set UPI PIN', icon: <Settings />, action: () => setSetPinOpen(true) }
          ].map(card => (
            <Grid item xs={12} sm={6} md={4} key={card.label}>
              <Card
                variant="outlined"
                role="button"
                tabIndex={0}
                onClick={() => {}}
                onKeyDown={() => {}}
                sx={{
                  minHeight: 220,
                  cursor: 'pointer',
                  borderRadius: 2,
                  p: 1,
                  transition: 'transform 0.2s ease, box-shadow 0.2s ease',
                  '&:hover': {
                    transform: 'translateY(-4px)',
                    boxShadow: '0 8px 20px rgba(0,0,0,0.08)'
                  }
                }}
              >
                <CardContent sx={{ p: 3, textAlign: 'center', display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', height: '100%' }}>
                  <Avatar
                    sx={{
                      bgcolor: '#e5e7eb',
                      color: '#111827',
                      width: 72,
                      height: 72,
                      mx: 'auto',
                      mb: 2
                    }}
                  >
                    {React.cloneElement(card.icon, { sx: { fontSize: '1.8rem' } })}
                  </Avatar>
                  <Typography variant="subtitle1" sx={{ fontWeight: 700, color: '#111827' }}>
                    {card.label}
                  </Typography>
                </CardContent>
              </Card>
            </Grid>
          ))}
        </Grid>

        {/* Voice Workflow Manual */
        }
        <Box sx={{ mt: 6 }}>
          <Card variant="outlined">
            <CardContent>
              <Typography variant="h5" sx={{ fontWeight: 800, mb: 2 }}>
                Voice Workflow
              </Typography>
              {/* Greeting paragraph intentionally removed as requested */}

              <Box sx={{ mb: 3 }}>
                <Typography variant="h6" sx={{ fontWeight: 700, mb: 1 }}>Send Money</Typography>
                <Box sx={{ display: 'flex', flexWrap: 'wrap', alignItems: 'center', gap: 1.5 }}>
                  <Chip label="Say: Send money" />
                  <ArrowForward fontSize="small" />
                  <Chip label="Say recipient name" />
                  <ArrowForward fontSize="small" />
                  <Chip label="Say amount" />
                  <ArrowForward fontSize="small" />
                  <Chip label="Balance check" />
                  <ArrowForward fontSize="small" />
                  <Chip label="Enter UPI PIN" />
                  <ArrowForward fontSize="small" />
                  <Chip label="Payment done" color="success" variant="outlined" />
                  <ArrowForward fontSize="small" />
                  <Chip label="Updates balance & history" variant="outlined" />
                </Box>
              </Box>

              <Box sx={{ mb: 3 }}>
                <Typography variant="h6" sx={{ fontWeight: 700, mb: 1 }}>Receive Money</Typography>
                <Box sx={{ display: 'flex', flexWrap: 'wrap', alignItems: 'center', gap: 1.5 }}>
                  <Chip label="Say: Receive money" />
                  <ArrowForward fontSize="small" />
                  <Chip label="Choose: UPI ID / Phone" />
                  <ArrowForward fontSize="small" />
                  <Chip label="System shows selected info" variant="outlined" />
                </Box>
              </Box>

              <Box sx={{ mb: 3 }}>
                <Typography variant="h6" sx={{ fontWeight: 700, mb: 1 }}>Check Balance</Typography>
                <Box sx={{ display: 'flex', flexWrap: 'wrap', alignItems: 'center', gap: 1.5 }}>
                  <Chip label="Say: Check balance" />
                  <ArrowForward fontSize="small" />
                  <Chip label="Enter UPI PIN" />
                  <ArrowForward fontSize="small" />
                  <Chip label="Shows current balance" variant="outlined" />
                </Box>
              </Box>

              <Box sx={{ mb: 3 }}>
                <Typography variant="h6" sx={{ fontWeight: 700, mb: 1 }}>Transaction History</Typography>
                <Box sx={{ display: 'flex', flexWrap: 'wrap', alignItems: 'center', gap: 1.5 }}>
                  <Chip label="Say: Transaction history" />
                  <ArrowForward fontSize="small" />
                  <Chip label="Choose: last 1 / 5 / 10" />
                  <ArrowForward fontSize="small" />
                  <Chip label="Enter UPI PIN" />
                  <ArrowForward fontSize="small" />
                  <Chip label="Shows recent transactions" variant="outlined" />
                </Box>
              </Box>

              <Box>
                <Typography variant="h6" sx={{ fontWeight: 700, mb: 1 }}>Set UPI PIN</Typography>
                <Box sx={{ display: 'flex', flexWrap: 'wrap', alignItems: 'center', gap: 1.5 }}>
                  <Chip label="Say: Set UPI PIN" />
                  <ArrowForward fontSize="small" />
                  <Chip label="Say 4-digit PIN" />
                  <ArrowForward fontSize="small" />
                  <Chip label="Confirm same 4 digits" />
                  <ArrowForward fontSize="small" />
                  <Chip label="PIN set successfully" color="success" variant="outlined" />
                </Box>
              </Box>
            </CardContent>
          </Card>
        </Box>

      </Container>

      {/* Hidden dialogs per request */}
      <Dialog
        open={false}
        onClose={() => setQuickActionsOpen(false)}
        maxWidth="sm"
        fullWidth
        PaperProps={{
          sx: {
            background: 'rgba(255, 255, 255, 0.95)',
            backdropFilter: 'blur(20px)',
            borderRadius: 4,
            border: '1px solid rgba(99, 102, 241, 0.3)',
            boxShadow: '0 20px 40px rgba(0, 0, 0, 0.15)'
          }
        }}
      >
        <DialogTitle sx={{ pb: 1 }}>
          <Typography variant="h6" sx={{ fontWeight: 600, color: 'text.primary' }}>
            💸 Send Money
          </Typography>
        </DialogTitle>
        <DialogContent>
          <TextField
            fullWidth
            label="Recipient UPI ID or Phone Number"
            value={sendMoneyRecipient}
            onChange={(e) => setSendMoneyRecipient(e.target.value)}
            sx={{ mb: 3, '& .MuiInputLabel-root': { color: 'text.primary' }, '& .MuiOutlinedInput-root': { '& fieldset': { borderColor: 'primary.main' } } }}
            className="glass-input"
          />
          <TextField
            fullWidth
            label="Amount (₹)"
            type="number"
            value={sendMoneyAmount}
            onChange={(e) => setSendMoneyAmount(e.target.value)}
            sx={{ '& .MuiInputLabel-root': { color: 'text.primary' }, '& .MuiOutlinedInput-root': { '& fieldset': { borderColor: 'primary.main' } } }}
            className="glass-input"
          />
          {loading && (
            <Box sx={{ mt: 2 }}>
              <LinearProgress sx={{ borderRadius: 2 }} />
              <Typography variant="body2" color="text.primary" sx={{ mt: 1 }}>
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
            sx={{ color: 'text.primary' }}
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
              color: 'white'
            }}
          >
            {loading ? 'Sending...' : 'Send Money'}
          </Button>
        </DialogActions>
      </Dialog>
      {/* Set UPI PIN Dialog (hidden) */}
      <Dialog
        open={false}
        onClose={() => setSetPinOpen(false)}
        maxWidth="xs"
        fullWidth
      >
        <DialogTitle>
          <Typography variant="h6" sx={{ fontWeight: 700 }}>Set UPI PIN</Typography>
        </DialogTitle>
        <DialogContent>
          <TextField
            fullWidth
            label="New PIN (4 digits)"
            value={newPin}
            onChange={(e) => setNewPin(e.target.value.replace(/\D/g, '').slice(0, 4))}
            inputProps={{ maxLength: 4 }}
            sx={{ mb: 2 }}
          />
          <TextField
            fullWidth
            label="Confirm PIN"
            value={confirmPin}
            onChange={(e) => setConfirmPin(e.target.value.replace(/\D/g, '').slice(0, 4))}
            inputProps={{ maxLength: 4 }}
          />
        </DialogContent>
        <DialogActions sx={{ p: 2 }}>
          <Button variant="outlined" onClick={() => setSetPinOpen(false)}>Cancel</Button>
          <Button
            variant="contained"
            disabled={newPin.length !== 4 || confirmPin.length !== 4 || newPin !== confirmPin}
            onClick={() => { setUpiPin(newPin); setSetPinOpen(false); setNewPin(''); setConfirmPin(''); speak('Your UPI PIN has been set successfully.'); }}
          >
            Save PIN
          </Button>
        </DialogActions>
      </Dialog>
      {/* Floating Mic */}
      <Fab
        color="primary"
        aria-label={isListening ? 'Pause voice assistant' : 'Start voice assistant'}
        onClick={handleMicToggle}
        sx={{
          position: 'fixed',
          right: 24,
          bottom: 24,
          zIndex: 10
        }}
      >
        {isListening ? <PauseCircleOutline /> : <PlayCircleOutline />}
      </Fab>
    </Box>
  );
};

export default DashboardHearing;
