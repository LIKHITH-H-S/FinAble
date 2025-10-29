import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { Box, Container, Typography, Card, CardContent, Button, Grid, TextField, Dialog, DialogTitle, DialogContent, DialogActions, LinearProgress, Chip } from '@mui/material';
import { useNavigate } from 'react-router-dom';
import { useAccessibility } from '../contexts/AccessibilityContext';

const VisualAssistance = () => {
  const navigate = useNavigate();
  const { preferences, speak } = useAccessibility();
  const currentEmail = (() => { try { return localStorage.getItem('currentUserEmail') || ''; } catch { return ''; } })();

  const balanceKey = currentEmail ? `userBalance:${currentEmail}` : 'userBalance';
  const txKey = currentEmail ? `userTransactions:${currentEmail}` : 'userTransactions';

  const [balance, setBalance] = useState(() => {
    try { const v = localStorage.getItem(balanceKey); if (v) return parseFloat(v); } catch {}
    const initial = [ { amount: 5000.00, type: 'credit' }, { amount: 25000.00, type: 'credit' }, { amount: -1200.00, type: 'debit' } ];
    return initial.reduce((t, x) => t + x.amount, 0);
  });
  const [transactions, setTransactions] = useState(() => {
    try { const s = localStorage.getItem(txKey); if (s) return JSON.parse(s); } catch {}
    return [
      { id: 1, description: 'Initial account setup', amount: 5000.00, date: new Date().toLocaleDateString(), type: 'credit', timestamp: new Date().toISOString() },
      { id: 2, description: 'Salary deposit', amount: 25000.00, date: new Date(Date.now()-86400000).toLocaleDateString(), type: 'credit', timestamp: new Date(Date.now()-86400000).toISOString() },
      { id: 3, description: 'Grocery shopping', amount: -1200.00, date: new Date(Date.now()-172800000).toLocaleDateString(), type: 'debit', timestamp: new Date(Date.now()-172800000).toISOString() }
    ];
  });

  useEffect(() => { try { localStorage.setItem(balanceKey, String(balance)); } catch {} }, [balance, balanceKey]);
  useEffect(() => { try { localStorage.setItem(txKey, JSON.stringify(transactions)); } catch {} }, [transactions, txKey]);

  const [user] = useState(() => {
    try {
      const email = localStorage.getItem('currentUserEmail') || '';
      let saved = email ? localStorage.getItem(`user:${email}`) || '' : '';
      if (!saved) saved = localStorage.getItem('user') || '';
      if (saved) return JSON.parse(saved);
    } catch {}
    return { name: 'User', email: 'user@example.com', upiId: 'user@finable', phoneNumber: '9876543210' };
  });

  const [listening, setListening] = useState(false);
  const [loading, setLoading] = useState(false);
  const recognitionRef = useRef(null);

  const [step, setStep] = useState('menu');
  const [temp, setTemp] = useState({});

  const ensureTts = useCallback(() => {
    if (!preferences.ttsEnabled) {
      try { speak('Voice assistance enabled.'); } catch {}
    }
  }, [preferences.ttsEnabled, speak]);

  const promptFor = useCallback((msg) => {
    speak(msg);
  }, [speak]);

  const startRecognition = useCallback(() => {
    if (!('webkitSpeechRecognition' in window || 'SpeechRecognition' in window)) {
      speak('Voice recognition is not supported in this browser.');
      return;
    }
    const SR = window.SpeechRecognition || window.webkitSpeechRecognition;
    const rec = new SR();
    rec.continuous = true;
    rec.interimResults = false;
    rec.lang = 'en-US';
    rec.onstart = () => setListening(true);
    rec.onend = () => setListening(false);
    rec.onerror = () => setListening(false);
    rec.onresult = (e) => {
      const t = e.results[e.results.length - 1][0].transcript;
      handleVoice(t);
    };
    recognitionRef.current = rec;
    try { rec.start(); } catch {}
  }, [speak]);

  const stopRecognition = useCallback(() => {
    try { recognitionRef.current && recognitionRef.current.stop(); } catch {}
    setListening(false);
  }, []);

  const toAmount = (s) => parseFloat(String(s).toLowerCase().replace(/[^0-9.]/g, ''));

  const handleVoice = useCallback((raw) => {
    const input = String(raw || '').trim();
    const lower = input.toLowerCase();
    if (step === 'menu') {
      if (lower.includes('send money')) {
        setStep('send_name');
        setTemp({});
        promptFor('Who would you like to send money to?');
        return;
      }
      if (lower.includes('receive money')) {
        setStep('receive_option');
        promptFor('Would you like to share your U P I I D, show Q R code, or share phone number?');
        return;
      }
      if (lower.includes('check balance')) {
        setStep('check_pin');
        promptFor('Please say your U P I P I N.');
        return;
      }
      if (lower.includes('transaction history')) {
        setStep('history_count');
        promptFor('How many recent transactions would you like? Say last 1, last 5, or last 10.');
        return;
      }
      if (lower.includes('set upi pin') || lower.replace(/\s/g,'') === 'setupipin') {
        setStep('setpin_new');
        promptFor('Please say your new four digit U P I P I N.');
        return;
      }
      promptFor('Say: send money, receive money, check balance, transaction history, or set U P I P I N.');
      return;
    }

    if (step === 'send_name') {
      setTemp({ recipient: input });
      setStep('send_amount');
      promptFor(`How much money would you like to send to ${input}?`);
      return;
    }
    if (step === 'send_amount') {
      const amt = toAmount(lower);
      if (!amt || amt <= 0) { promptFor('Please say a valid amount.'); return; }
      if (amt > balance) { promptFor(`Insufficient balance. Your balance is rupees ${balance}.`); return; }
      setTemp(prev => ({ ...prev, amount: amt }));
      setStep('send_pin');
      promptFor('Please say your U P I P I N to confirm.');
      return;
    }
    if (step === 'send_pin') {
      const pin = lower.replace(/\s/g,'');
      const stored = (() => { try { const email = localStorage.getItem('currentUserEmail') || user.email || ''; return (email && localStorage.getItem(`upiPin:${email}`)) || localStorage.getItem('upiPin') || '1234'; } catch { return '1234'; } })();
      if (pin !== stored) { promptFor('Incorrect U P I P I N. Please try again.'); return; }
      const amt = temp.amount;
      const recp = temp.recipient || 'recipient';
      setLoading(true);
      setBalance(b => b - amt);
      const tx = { id: Date.now(), description: `Sent ₹${amt} to ${recp}`, amount: -amt, date: new Date().toLocaleDateString(), type: 'debit', timestamp: new Date().toISOString() };
      setTransactions(prev => [tx, ...prev]);
      setTimeout(() => {
        setLoading(false);
        promptFor(`Payment of rupees ${amt} sent to ${recp} successfully.`);
        setStep('menu');
        setTemp({});
      }, 800);
      return;
    }

    if (step === 'receive_option') {
      if (lower.includes('upi') || lower.includes('id')) { promptFor(`Your U P I I D is ${user.upiId}`); setStep('menu'); return; }
      if (lower.includes('qr')) { promptFor('Showing your Q R code on screen.'); setStep('menu'); return; }
      if (lower.includes('phone')) { promptFor(`Your phone number is ${user.phoneNumber}`); setStep('menu'); return; }
      promptFor('Please say U P I I D, Q R code, or phone number.');
      return;
    }

    if (step === 'check_pin') {
      const pin = lower.replace(/\s/g,'');
      const stored = (() => { try { const email = localStorage.getItem('currentUserEmail') || user.email || ''; return (email && localStorage.getItem(`upiPin:${email}`)) || localStorage.getItem('upiPin') || '1234'; } catch { return '1234'; } })();
      if (pin !== stored) { promptFor('Incorrect U P I P I N. Please try again.'); return; }
      promptFor(`Your current balance is rupees ${balance}.`);
      setStep('menu');
      return;
    }

    if (step === 'history_count') {
      const m = input.match(/last\s+(\d+)/i);
      const n = m ? parseInt(m[1]) : NaN;
      if (![1,5,10].includes(n)) { promptFor('Please say last 1, last 5, or last 10.'); return; }
      setTemp({ count: n });
      setStep('history_pin');
      promptFor('Please say your U P I P I N to confirm.');
      return;
    }
    if (step === 'history_pin') {
      const pin = lower.replace(/\s/g,'');
      const stored = (() => { try { const email = localStorage.getItem('currentUserEmail') || user.email || ''; return (email && localStorage.getItem(`upiPin:${email}`)) || localStorage.getItem('upiPin') || '1234'; } catch { return '1234'; } })();
      if (pin !== stored) { promptFor('Incorrect U P I P I N. Please try again.'); return; }
      const count = temp.count || 5;
      const list = transactions.slice(0, count).map(t => `${t.description} on ${t.date}`).join(', ');
      promptFor(`Here are your last ${count} transactions: ${list}`);
      setStep('menu');
      setTemp({});
      return;
    }

    if (step === 'setpin_new') {
      const digits = lower.replace(/\D/g,'');
      if (digits.length !== 4) { promptFor('Please say exactly four digits.'); return; }
      setTemp({ newPin: digits });
      setStep('setpin_confirm');
      promptFor(`You said ${digits}. Please confirm by saying the same four digits again.`);
      return;
    }
    if (step === 'setpin_confirm') {
      const digits = lower.replace(/\D/g,'');
      const first = temp.newPin;
      if (digits !== first) { promptFor('The P I N does not match. Say set U P I P I N to try again.'); setStep('menu'); setTemp({}); return; }
      const email = (() => { try { return localStorage.getItem('currentUserEmail') || user.email || ''; } catch { return user.email || ''; } })();
      try {
        if (email) localStorage.setItem(`upiPin:${email}`, digits); else localStorage.setItem('upiPin', digits);
      } catch {}
      promptFor('Your U P I P I N has been updated.');
      setStep('menu');
      setTemp({});
      return;
    }
  }, [balance, promptFor, step, temp, transactions, user.email, user.phoneNumber, user.upiId]);

  useEffect(() => {
    ensureTts();
    setTimeout(() => {
      speak(`Hi ${user.name || ''}. Say send money, receive money, check balance, transaction history, or set U P I P I N.`);
    }, 400);
  }, [ensureTts, speak, user.name]);

  const [recipient, setRecipient] = useState('');
  const [amount, setAmount] = useState('');
  const [pin, setPin] = useState('');

  useEffect(() => {
    if (step === 'send_name') setRecipient('');
    if (step === 'send_amount') setAmount('');
    if (step === 'send_pin' || step === 'check_pin' || step === 'history_pin') setPin('');
    if (temp.recipient) setRecipient(temp.recipient);
    if (temp.amount) setAmount(String(temp.amount));
  }, [step, temp]);

  return (
    <Box sx={{ minHeight: '100vh', py: 4 }}>
      <Container maxWidth="md">
        <Card className="glass-card" sx={{ border: 'none' }}>
          <CardContent>
            <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 2 }}>
              <Typography variant="h4" sx={{ fontWeight: 800 }}>Visual Assistance</Typography>
              <Box sx={{ display: 'flex', gap: 1 }}>
                <Chip label={listening ? '🎤 Listening' : '⏸️ Paused'} color={listening ? 'success' : 'default'} />
                <Button variant="outlined" onClick={listening ? stopRecognition : startRecognition}>{listening ? 'Pause' : 'Listen'}</Button>
                <Button variant="contained" onClick={() => navigate('/dashboard')}>Back</Button>
              </Box>
            </Box>

            <Typography variant="body1" sx={{ mb: 2 }}>
              Say: send money, receive money, check balance, transaction history, or set UPI PIN.
            </Typography>

            <Grid container spacing={2} sx={{ mb: 2 }}>
              <Grid item xs={12} sm={6}>
                <TextField fullWidth label="Recipient" value={recipient} onChange={(e)=>setRecipient(e.target.value)} variant="filled" InputProps={{ disableUnderline: true }} />
              </Grid>
              <Grid item xs={12} sm={6}>
                <TextField fullWidth label="Amount (₹)" value={amount} onChange={(e)=>setAmount(e.target.value)} variant="filled" InputProps={{ disableUnderline: true }} />
              </Grid>
              <Grid item xs={12} sm={6}>
                <TextField fullWidth label="UPI PIN" type="password" value={pin} onChange={(e)=>setPin(e.target.value)} variant="filled" InputProps={{ disableUnderline: true }} />
              </Grid>
            </Grid>

            <Box sx={{ display: 'flex', gap: 1, flexWrap: 'wrap' }}>
              <Button onClick={() => { setStep('send_name'); speak('Who would you like to send money to?'); }}>Send Money</Button>
              <Button onClick={() => { setStep('receive_option'); speak('Would you like to share your U P I I D, show Q R code, or share phone number?'); }}>Receive Money</Button>
              <Button onClick={() => { setStep('check_pin'); speak('Please say your U P I P I N.'); }}>Check Balance</Button>
              <Button onClick={() => { setStep('history_count'); speak('How many recent transactions would you like? Say last 1, last 5, or last 10.'); }}>Transaction History</Button>
              <Button onClick={() => { setStep('setpin_new'); speak('Please say your new four digit U P I P I N.'); }}>Set UPI PIN</Button>
            </Box>

            {loading && (
              <Box sx={{ mt: 2 }}>
                <LinearProgress />
              </Box>
            )}
          </CardContent>
        </Card>
      </Container>
    </Box>
  );
};

export default VisualAssistance;
