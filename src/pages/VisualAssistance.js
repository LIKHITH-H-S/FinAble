import React, { useCallback, useEffect, useRef, useState } from 'react';
import { Box, Container, Typography, Card, CardContent, Button, Grid, TextField, LinearProgress, Chip } from '@mui/material';
import { useNavigate } from 'react-router-dom';
import { useAccessibility } from '../contexts/AccessibilityContext';

const VisualAssistance = () => {
  const navigate = useNavigate();
  const { preferences, speak, updatePreference } = useAccessibility();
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
  const lastSpokenRef = useRef('');
  const ttsMuteUntilRef = useRef(0);
  const isSpeakingRef = useRef(false);
  const [lastHeard, setLastHeard] = useState('');
  const [lastProcessed, setLastProcessed] = useState('');
  const lastProcessedRef = useRef('');
  const idlePromptTimerRef = useRef(null);
  const welcomedRef = useRef(false);
  const userPausedRef = useRef(false);
  const recognitionStartingRef = useRef(false);
  const lastStartAtRef = useRef(0);
  const setPinPromptedRef = useRef(false);
  const pinBufferRef = useRef('');
  const lastChunkDigitsRef = useRef('');
  const suppressMenuQuickUntilRef = useRef(0);
  const blockMenuDigitsRef = useRef(false);
  const sendContactPromptedRef = useRef(false);
  const sendAmountPromptedRef = useRef(false);
  const nameRouteTimerRef = useRef(null);
  const handleVoiceRef = useRef(null);
  const startRecognitionRef = useRef(null);

  const [step, setStep] = useState('menu');
  const [temp, setTemp] = useState({});

  const ensureTts = useCallback(() => {
    if (!preferences.ttsEnabled) {
      try { updatePreference('ttsEnabled', true); } catch {}
    }
  }, [preferences.ttsEnabled, updatePreference]);

  const stopSpeaking = useCallback(() => {
    try {
      if ('speechSynthesis' in window) {
        window.speechSynthesis.cancel();
      }
    } catch {}
  }, []);

  const startRecognition = useCallback(() => {
    if (!('webkitSpeechRecognition' in window || 'SpeechRecognition' in window)) {
      speak('Voice recognition is not supported in this browser.');
      return;
    }
    // Guard: avoid creating multiple recognizers or rapid restarts
    const now = Date.now();
    if (userPausedRef.current) return;
    if (recognitionStartingRef.current) return;
    if (recognitionRef.current) return;
    if (now - lastStartAtRef.current < 600) return;
    recognitionStartingRef.current = true;
    lastStartAtRef.current = now;
    try {
      if (navigator.mediaDevices && navigator.mediaDevices.getUserMedia) {
        navigator.mediaDevices.getUserMedia({ audio: true }).catch(() => {
          speak('Please allow microphone access to use voice commands.');
        });
      }
    } catch {}
    const SR = window.SpeechRecognition || window.webkitSpeechRecognition;
    const rec = new SR();
    userPausedRef.current = false;
    rec.continuous = true;
    rec.interimResults = true;
    rec.lang = 'en-IN';
    try { rec.maxAlternatives = 1; } catch {}
    rec.onstart = () => { setListening(true); recognitionStartingRef.current = false; };
    rec.onend = () => {
      setListening(false);
      recognitionRef.current = null;
    };
    rec.onerror = () => { setListening(false); recognitionRef.current = null; };
    rec.onresult = (e) => {
      // Aggregate current utterance from resultIndex to the latest
      const start = e.resultIndex || 0;
      let agg = '';
      for (let i = start; i < e.results.length; i++) {
        agg += (e.results[i] && e.results[i][0] && e.results[i][0].transcript) ? e.results[i][0].transcript + ' ' : '';
      }
      agg = agg.trim();
      const last = e.results.length - 1;
      const isFinal = e.results[last].isFinal === true;
      const conf = (e.results[last][0] && typeof e.results[last][0].confidence === 'number') ? e.results[last][0].confidence : 0;
      const tl = String(agg || '').toLowerCase().trim();
      setLastHeard(tl);
      if (!tl) return;
      // Quick path: use robust parser for menu choices with confidence guard
      const quickChoice = (step === 'menu') ? parseMenuChoice(tl) : null;
      const allowQuick = Boolean(quickChoice) && (conf >= 0.45) && (Date.now() > suppressMenuQuickUntilRef.current) && !blockMenuDigitsRef.current;
      // Name quick path for send_contact: VERY aggressive - recognize names quickly from interim results
      const isNameCandidate = (step === 'send_contact') && /[a-z]/i.test(tl) && toDigits(tl).length < 10 && tl.length >= 2;
      // Lower confidence threshold and allow even interim results for names
      const nameQuick = isNameCandidate && (conf >= 0.2 || isFinal);
      const relaxForName = (step === 'send_contact');
      // Always process name candidates immediately, even during TTS
      if (isSpeakingRef.current && !allowQuick && !nameQuick && !(relaxForName && (isFinal || conf >= 0.15))) return;
      if (Date.now() < ttsMuteUntilRef.current && !allowQuick && !nameQuick && !(relaxForName && (isFinal || conf >= 0.15))) return;
      // Always block obvious echoes from our own TTS unless a quick choice is confidently detected
      if (!allowQuick && !nameQuick && !(relaxForName && isFinal) && tl.includes('welcome to finable')) return;
      // If in PIN capture steps, aggregate digits and proceed as soon as we have 4+ regardless of final
      const inPinStep = (step === 'setpin_new' || step === 'setpin_confirm' || step === 'send_pin' || step === 'check_pin' || step === 'history_pin');
      if (inPinStep) {
        // Append only when a result finalizes to avoid duplicates from interim
        const chunkDigits = toDigits(String(e.results[last][0].transcript || '').toLowerCase());
        if (isFinal && chunkDigits) {
          // Avoid appending identical chunk repeats
          if (chunkDigits !== lastChunkDigitsRef.current) {
            pinBufferRef.current = (pinBufferRef.current + chunkDigits).slice(0, 12);
            lastChunkDigitsRef.current = chunkDigits;
          }
        }
        if (pinBufferRef.current.length >= 4) {
          const buf = pinBufferRef.current.slice(0, 4);
          setLastProcessed(buf);
          lastProcessedRef.current = buf;
          try { if (idlePromptTimerRef.current) { clearTimeout(idlePromptTimerRef.current); idlePromptTimerRef.current = null; } } catch {}
          stopSpeaking();
          if (handleVoiceRef.current) {
            handleVoiceRef.current(buf);
          }
          pinBufferRef.current = '';
          lastChunkDigitsRef.current = '';
          return;
        }
      }
      // For send_contact, allow processing even if similar (names can vary slightly), but prevent exact duplicates
      if (step === 'send_contact') {
        // Only block if it's the exact same text AND final (allow interim variations)
        if (isFinal && lastProcessedRef.current && tl === lastProcessedRef.current && tl.length > 3) return;
      } else {
        // For other steps, block identical processed text
        if (isFinal && lastProcessedRef.current && tl === lastProcessedRef.current) return;
      }
      // Ignore if contains our last spoken prompt head (basic echo block)
      if (lastSpokenRef.current) {
        const head = lastSpokenRef.current.slice(0, 24);
        if (!allowQuick && !nameQuick && !(relaxForName && isFinal) && head && tl.includes(head)) return;
        if (!allowQuick && !nameQuick && !(relaxForName && isFinal) && tl.startsWith('press or say')) return;
      }
      // Update processed text on finals, but avoid showing partial chunks during PIN steps
      if ((isFinal || nameQuick) && !inPinStep) {
        setLastProcessed(tl);
        lastProcessedRef.current = tl;
      }
      // Any user speech cancels idle prompt loop
      try { if (idlePromptTimerRef.current) { clearTimeout(idlePromptTimerRef.current); idlePromptTimerRef.current = null; } } catch {}
      // Stop any ongoing TTS immediately when user speaks, except when a quick menu digit is handled
      if (!allowQuick && !nameQuick && !(relaxForName && isFinal)) {
        stopSpeaking();
      }
      // For faster response, route immediately on quick menu choice or nameQuick, or on finals otherwise
      const canRouteFinal = isFinal && (step !== 'menu' || (Date.now() > suppressMenuQuickUntilRef.current));
      
      // PRIORITY: Process names immediately in send_contact step - very aggressive
      if (step === 'send_contact' && isNameCandidate && (isFinal || conf >= 0.15 || tl.length >= 3)) {
        // Stop TTS immediately when name is detected
        stopSpeaking();
        // Clear any pending timers
        try { if (nameRouteTimerRef.current) { clearTimeout(nameRouteTimerRef.current); nameRouteTimerRef.current = null; } } catch {}
        // Process immediately - use the current agg value, don't wait
        // For very confident or final results, process immediately
        if (isFinal || conf >= 0.25 || tl.length >= 4) {
          // Process immediately with current input
          if (handleVoiceRef.current) {
            handleVoiceRef.current(agg);
          }
        } else {
          // For less confident interim results, use minimal debounce
          nameRouteTimerRef.current = setTimeout(() => {
            if (handleVoiceRef.current) {
              handleVoiceRef.current(agg);
            }
          }, 100); // Very short debounce for interim
        }
        return; // Exit early after processing name
      }
      
      // Standard routing for other steps
      if (!inPinStep && (allowQuick || nameQuick || canRouteFinal)) {
        if (handleVoiceRef.current) {
          handleVoiceRef.current(agg);
        }
      }
    };
    recognitionRef.current = rec;
    try { rec.start(); } catch {}
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [speak, stopSpeaking, step]);

  const promptFor = useCallback((msg) => {
    const m = String(msg || '');
    lastSpokenRef.current = m.toLowerCase();
    const words = m.split(/\s+/).filter(Boolean).length;
    const dur = Math.min(5000, 900 + words * 110);
    try { if ('speechSynthesis' in window) { window.speechSynthesis.cancel(); } } catch {}
    // mark speaking and mute window
    isSpeakingRef.current = true;
    ttsMuteUntilRef.current = Date.now() + dur + 200;
    // speak
    speak(m);
    // resume mic after estimated duration
    setTimeout(() => {
      isSpeakingRef.current = false;
      try { 
        if (startRecognitionRef.current) {
          startRecognitionRef.current(); 
        }
      } catch {}
    }, dur + 250);
  }, [speak]);

  const stopRecognition = useCallback(() => {
    try {
      userPausedRef.current = true;
      if (recognitionRef.current) {
        recognitionRef.current.onend = null; // prevent auto-restart on manual pause
        recognitionRef.current.stop();
      }
    } catch {}
    setListening(false);
  }, []);

  const toAmount = (s) => parseFloat(String(s).toLowerCase().replace(/[^0-9.]/g, ''));
  const toDigits = (s) => {
    const map = { 'zero': '0', 'oh': '0', 'o': '0', 'one': '1', 'two': '2', 'three': '3', 'four': '4', 'for': '4', 'five': '5', 'six': '6', 'seven': '7', 'eight': '8', 'ate': '8', 'nine': '9' };
    let str = String(s || '').toLowerCase();
    // Replace word numbers with digits (word boundaries)
    Object.keys(map).forEach(k => {
      const re = new RegExp(`\\b${k}\\b`, 'g');
      str = str.replace(re, map[k]);
    });
    // Remove spaces and non-digits after substitution
    return str.replace(/[^0-9]/g, '');
  };

  const parseMenuChoice = (s) => {
    const text = String(s || '').toLowerCase().trim();
    // Normalize common homophones
    let norm = text
      .replace(/\bwon\b/g, 'one')
      .replace(/\bto\b/g, 'two')
      .replace(/\btoo\b/g, 'two')
      .replace(/\btree\b/g, 'three')
      .replace(/\bfor\b/g, 'four')
      .replace(/\bfore\b/g, 'four');

    // Collapse repeated spoken digits/words like "2 2" or "22" or "two two" to a single choice
    const wordsToDigits = norm
      .replace(/\bone\b/g, '1')
      .replace(/\btwo\b/g, '2')
      .replace(/\bthree\b/g, '3')
      .replace(/\bfour\b/g, '4');
    const compact = wordsToDigits.replace(/\s+/g, '');
    if (/^1+$/.test(compact)) return 1;
    if (/^2+$/.test(compact)) return 2;
    if (/^3+$/.test(compact)) return 3;
    if (/^4+$/.test(compact)) return 4;

    // Detect single occurrence anywhere in the utterance, tolerate punctuation
    const m = norm.match(/(?:^|\b)(one|two|three|four|1|2|3|4)(?:\b|$)/);
    if (!m) return null;
    const t = m[1];
    if (t === '1' || t === 'one') return 1;
    if (t === '2' || t === 'two') return 2;
    if (t === '3' || t === 'three') return 3;
    if (t === '4' || t === 'four') return 4;
    return null;
  };

  const handleVoice = useCallback((raw) => {
    const input = String(raw || '').trim();
    const lower = input.toLowerCase();
    // Priority: handle ongoing Set PIN flow even if step accidentally reverted
    if ((temp.flow === 'setpin_pending' && (step === 'menu' || step === 'setpin_new'))) {
      let digits = toDigits(lower);
      if (digits.length < 4) { promptFor('Please say exactly four digits.'); return; }
      digits = digits.slice(0, 4);
      setTemp({ newPin: digits, flow: 'setpin_confirm_pending' });
      setStep('setpin_confirm');
      lastProcessedRef.current = '';
      promptFor(`You said ${digits}. Please confirm by saying the same four digits again.`);
      return;
    }
    if ((temp.flow === 'setpin_confirm_pending' && (step === 'menu' || step === 'setpin_confirm'))) {
      const digits = toDigits(lower).slice(0, 4);
      const first = (temp.newPin || '').slice(0, 4);
      if (digits !== first) { promptFor('The P I N does not match. Say set U P I P I N to try again.'); setStep('menu'); setTemp({}); return; }
      const email = (() => { try { return localStorage.getItem('currentUserEmail') || user.email || ''; } catch { return user.email || ''; } })();
      try { if (email) localStorage.setItem(`upiPin:${email}`, digits); else localStorage.setItem('upiPin', digits); } catch {}
      promptFor(`Your U P I P I N is ${digits}. Your U P I P I N has been updated.`);
      setStep('menu');
      setTemp({});
      // will restart idle loop via step watcher
      return;
    }

    if (step === 'menu') {
      // Numeric choices mapping (robust)
      const choice = parseMenuChoice(lower);
      if (choice === 1) {
        setTemp({ flow: 'setpin_pending' });
        // Suppress menu quick-digit handling for a short window to avoid misrouting first PIN digit
        suppressMenuQuickUntilRef.current = Date.now() + 1500;
        blockMenuDigitsRef.current = true;
        // Reset PIN buffers on entry
        pinBufferRef.current = '';
        lastChunkDigitsRef.current = '';
        setStep('setpin_new');
        // Clear processed echo and speak after a short delay to avoid overlap
        lastProcessedRef.current = '';
        setLastProcessed('');
        setTimeout(() => {
          promptFor('Please say your new four digit U P I P I N.');
        }, 120);
        return;
      }
      if (choice === 2) { setStep('send_contact'); setTemp({}); promptFor('Tell your contact name or contact number.'); return; }
      if (choice === 3) { setStep('check_pin'); promptFor('Please say your U P I P I N.'); return; }
      if (choice === 4) { const list = transactions.slice(0, 5).map(t => `${t.description} on ${t.date}`).join(', '); promptFor(`Here are your last 5 transactions: ${list}`); return; }
      // Top-level keywords
      if (lower.includes('send money')) {
        setStep('send_contact');
        setTemp({});
        promptFor('Tell your contact name or contact number.');
        return;
      }
      if (
        lower.includes('set upi pin') ||
        lower.replace(/\s/g,'') === 'setupipin' ||
        lower.includes('set upi') ||
        lower.includes('set pin')
      ) { setTemp({ flow: 'setpin_pending' }); setStep('setpin_new'); promptFor('Please say your new four digit U P I P I N.'); return; }
      if (lower.includes('check balance')) {
        setStep('check_pin');
        promptFor('Please say your U P I P I N.');
        return;
      }
      if (lower.includes('history')) {
        const list = transactions.slice(0, 5).map(t => `${t.description} on ${t.date}`).join(', ');
        promptFor(`Here are your last 5 transactions: ${list}`);
        setStep('menu');
        return;
      }
      return;
    }

    // Send money flow (contact name or mobile -> amount -> pin)
    if (step === 'send_contact') {
      // Clean input - remove common filler words
      const cleanedInput = lower
        .replace(/\b(to|send|money|for|the)\b/g, '')
        .trim();
      const digits = cleanedInput.replace(/\D/g, '');
      
      // Check for mobile number first
      if (digits.length === 10) {
        setTemp({ recipient: digits, recipientType: 'mobile' });
        setStep('send_amount');
        sendAmountPromptedRef.current = false;
        lastProcessedRef.current = '';
        setLastProcessed('');
        // Restart recognition immediately
        setTimeout(() => {
          try { 
            if (startRecognitionRef.current) {
              startRecognitionRef.current(); 
            }
          } catch {}
        }, 50);
        promptFor(`Mobile number ${digits}. How much money would you like to send?`);
        return;
      }
      
      // Validate name - be more lenient
      const nameInput = cleanedInput.length > 0 ? cleanedInput : input.trim();
      if (nameInput.length < 2) { 
        // Don't prompt again immediately, wait for more input
        return; 
      }
      
      // Process name immediately - use functional updates to ensure state is current
      setTemp(prev => ({ ...prev, recipient: nameInput, recipientType: 'name' }));
      setStep('send_amount');
      sendAmountPromptedRef.current = false;
      lastProcessedRef.current = '';
      setLastProcessed('');
      // Restart recognition immediately for amount input
      setTimeout(() => {
        try { 
          if (!recognitionRef.current && !userPausedRef.current && startRecognitionRef.current) {
            startRecognitionRef.current(); 
          }
        } catch {}
      }, 50);
      // Ensure we prompt immediately
      promptFor(`Sending to ${nameInput}. How much money would you like to send?`);
      return;
    }

    // Removed old category handlers to simplify numeric menu flow

    // legacy name-based path removed in favor of mobile number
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
      const pin = toDigits(lower);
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
      const pin = toDigits(lower);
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
      const pin = toDigits(lower);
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
      let digits = toDigits(lower);
      if (digits.length < 4) { promptFor('Please say exactly four digits.'); return; }
      digits = digits.slice(0, 4);
      setTemp({ newPin: digits, flow: 'setpin_confirm_pending' });
      setStep('setpin_confirm');
      lastProcessedRef.current = '';
      promptFor(`You said ${digits}. Please confirm by saying the same four digits again.`);
      return;
    }
    if (step === 'setpin_confirm') {
      const digits = toDigits(lower).slice(0, 4);
      const first = (temp.newPin || '').slice(0, 4);
      if (digits !== first) { promptFor('The P I N does not match. Say set U P I P I N to try again.'); setStep('menu'); setTemp({}); return; }
      const email = (() => { try { return localStorage.getItem('currentUserEmail') || user.email || ''; } catch { return user.email || ''; } })();
      try { if (email) localStorage.setItem(`upiPin:${email}`, digits); else localStorage.setItem('upiPin', digits); } catch {}
      promptFor(`Your U P I P I N is ${digits}. Your U P I P I N has been updated.`);
      setStep('menu');
      setTemp({});
      return;
    }
  }, [balance, promptFor, step, temp, transactions, user.email, user.phoneNumber, user.upiId]);

  // Update the refs whenever callbacks change
  useEffect(() => {
    handleVoiceRef.current = handleVoice;
  }, [handleVoice]);

  useEffect(() => {
    startRecognitionRef.current = startRecognition;
  }, [startRecognition]);

  // Idle prompt: when in menu, wait 10s, then repeat menu prompt once; rescheduled on each return to menu
  useEffect(() => {
    const cancel = () => {
      try { if (idlePromptTimerRef.current) { clearTimeout(idlePromptTimerRef.current); idlePromptTimerRef.current = null; } } catch {}
    };
    if (step === 'menu' && !isSpeakingRef.current) {
      cancel();
      idlePromptTimerRef.current = setTimeout(() => {
        promptFor('Press or say: one for set U P I P I N, two for send money, three for check balance, four for history.');
      }, 10000);
      return cancel;
    } else {
      cancel();
    }
  }, [step, promptFor]);

  // Ensure we speak on entering send_contact and send_amount reliably
  useEffect(() => {
    if (step === 'send_contact' && !sendContactPromptedRef.current) {
      sendContactPromptedRef.current = true;
      // Clear processed echo before speaking
      lastProcessedRef.current = '';
      setLastProcessed('');
      // Restart recognition immediately to be ready for input - be aggressive
      const recognitionTimer = setTimeout(() => {
        try { 
          if (!recognitionRef.current && !userPausedRef.current && startRecognitionRef.current) {
            startRecognitionRef.current(); 
          }
        } catch {}
      }, 50); // Very fast restart
      setTimeout(() => {
        if (step === 'send_contact') {
          promptFor('Tell your contact name or contact number.');
        }
      }, 100); // Reduced delay
      return () => {
        clearTimeout(recognitionTimer);
      };
    }
    if (step !== 'send_contact') {
      sendContactPromptedRef.current = false;
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [step, promptFor]);

  useEffect(() => {
    if (step === 'send_amount' && !sendAmountPromptedRef.current) {
      sendAmountPromptedRef.current = true;
      lastProcessedRef.current = '';
      setLastProcessed('');
      const recp = (temp.recipient ? String(temp.recipient) : '').trim();
      setTimeout(() => {
        if (step === 'send_amount') {
          if (recp) {
            promptFor(`Sending to ${recp}. How much money would you like to send?`);
          } else {
            promptFor('How much money would you like to send?');
          }
        }
      }, 200);
    }
    if (step !== 'send_amount') {
      sendAmountPromptedRef.current = false;
    }
  }, [step, promptFor, temp.recipient]);

  // Keyboard numeric shortcuts for menu (1-4)
  useEffect(() => {
    const onKey = (e) => {
      if (step !== 'menu') return;
      const key = e.key;
      if (key === '1') { setStep('setpin_new'); promptFor('Please say your new four digit U P I P I N.'); }
      else if (key === '2') { setStep('send_contact'); setTemp({}); promptFor('Tell your contact name or contact number.'); }
      else if (key === '3') { setStep('check_pin'); promptFor('Please say your U P I P I N.'); }
      else if (key === '4') { const list = transactions.slice(0, 5).map(t => `${t.description} on ${t.date}`).join(', '); promptFor(`Here are your last 5 transactions: ${list}`); }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [step, promptFor, transactions]);

  useEffect(() => {
    ensureTts();
    if (!welcomedRef.current) {
      welcomedRef.current = true;
      // Start listening immediately for faster first response
      try { 
        if (startRecognitionRef.current) {
          startRecognitionRef.current(); 
        }
      } catch {}
      setTimeout(() => {
        promptFor(`Welcome to FinAble. Press or say: one for set U P I P I N, two for send money, three for check balance, four for history.`);
      }, 400);
    }
  }, [ensureTts, speak, promptFor]);

  // Watchdog: if not listening a short time after greeting, auto-start recognition
  useEffect(() => {
    if (welcomedRef.current) {
      const id = setInterval(() => {
        try {
          if (!userPausedRef.current && !isSpeakingRef.current && !listening && startRecognitionRef.current) {
            startRecognitionRef.current();
          }
        } catch {}
      }, 1500);
      return () => clearInterval(id);
    }
  }, [listening]);

  // Ensure we always speak the PIN prompt when entering setpin_new
  useEffect(() => {
    if (step === 'setpin_new' && !setPinPromptedRef.current) {
      // Entering PIN capture: block menu quick digits and clear buffers
      blockMenuDigitsRef.current = true;
      pinBufferRef.current = '';
      lastChunkDigitsRef.current = '';
      setPinPromptedRef.current = true;
      setTimeout(() => {
        // Re-check step to avoid stale prompt
        if (step === 'setpin_new') {
          promptFor('Please say your new four digit U P I P I N.');
        }
      }, 250);
    }
    if (step !== 'setpin_new') {
      setPinPromptedRef.current = false;
    }
    // When leaving all PIN-related steps, lift the menu digit block and clear buffers
    const pinSteps = ['setpin_new', 'setpin_confirm', 'send_pin', 'check_pin', 'history_pin'];
    if (!pinSteps.includes(step)) {
      blockMenuDigitsRef.current = false;
      pinBufferRef.current = '';
      lastChunkDigitsRef.current = '';
    }
  }, [step, promptFor]);

  const [recipient, setRecipient] = useState('');
  const [amount, setAmount] = useState('');
  const [pin, setPin] = useState('');

  useEffect(() => {
    if (step === 'send_contact') setRecipient('');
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
                <Button variant="outlined" onClick={listening ? stopRecognition : () => { if (startRecognitionRef.current) startRecognitionRef.current(); }}>{listening ? 'Pause' : 'Listen'}</Button>
                <Button variant="contained" onClick={() => navigate('/dashboard')}>Back</Button>
              </Box>
            </Box>

            <Typography variant="body1" sx={{ mb: 2 }}>
              Say or press: 1-Set UPI PIN, 2-Send Money, 3-Check Balance, 4-History.
            </Typography>

            <Box sx={{ mb: 2, p: 2, border: '1px solid rgba(0,0,0,0.1)', borderRadius: 1 }}>
              <Typography variant="subtitle2">Heard</Typography>
              <Typography variant="body2" sx={{ mb: 1 }}>{lastHeard || '—'}</Typography>
              <Typography variant="subtitle2">Processed</Typography>
              <Typography variant="body2" sx={{ mb: 1 }}>{lastProcessed || '—'}</Typography>
              <Typography variant="subtitle2">Current Step</Typography>
              <Typography variant="body2">{step}</Typography>
            </Box>

            <Grid container spacing={2} sx={{ mb: 2 }}>
              <Grid item xs={12} sm={6}>
                <TextField fullWidth label="Contact name or Mobile number" value={recipient} onChange={(e)=>setRecipient(e.target.value)} variant="filled" InputProps={{ disableUnderline: true }} />
              </Grid>
              <Grid item xs={12} sm={6}>
                <TextField fullWidth label="Amount (₹)" value={amount} onChange={(e)=>setAmount(e.target.value)} variant="filled" InputProps={{ disableUnderline: true }} />
              </Grid>
              <Grid item xs={12} sm={6}>
                <TextField fullWidth label="UPI PIN" type="password" value={pin} onChange={(e)=>setPin(e.target.value)} variant="filled" InputProps={{ disableUnderline: true }} />
              </Grid>
            </Grid>

            <Box sx={{ display: 'flex', gap: 1, flexWrap: 'wrap' }}>
              <Button onClick={() => { setStep('setpin_new'); promptFor('Please say your new four digit U P I P I N.'); }}>1 • Set UPI PIN</Button>
              <Button onClick={() => { setStep('send_contact'); setTemp({}); promptFor('Tell your contact name or contact number.'); }}>2 • Send Money</Button>
              <Button onClick={() => { setStep('check_pin'); promptFor('Please say your U P I P I N.'); }}>3 • Check Balance</Button>
              <Button onClick={() => { const list = transactions.slice(0, 5).map(t => `${t.description} on ${t.date}`).join(', '); promptFor(`Here are your last 5 transactions: ${list}`); }}>4 • History</Button>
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
