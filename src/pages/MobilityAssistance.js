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
  Button,
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
  TextField,
  Select,
  MenuItem,
  List,
  ListItem,
  ListItemText,
  Chip
} from '@mui/material';
import { ArrowBack, Accessibility, Assignment, AccountBalance } from '@mui/icons-material';

const MobilityAssistance = () => {
  const navigate = useNavigate();
  const [user] = useState(() => {
    try {
      const currentEmail = localStorage.getItem('currentUserEmail') || '';
      let savedUserStr = '';
      if (currentEmail) savedUserStr = localStorage.getItem(`user:${currentEmail}`) || '';
      if (!savedUserStr) savedUserStr = localStorage.getItem('user') || '';
      if (savedUserStr) {
        const u = JSON.parse(savedUserStr);
        return {
          name: u.name || 'User',
          email: u.email || 'user@example.com',
          accessibilityMode: u.accessibilityMode || 'visual'
        };
      }
    } catch {}
    return { name: 'User', email: 'user@example.com', accessibilityMode: 'visual' };
  });

  const [recentOpen, setRecentOpen] = useState(false);
  const [confirmOpen, setConfirmOpen] = useState(false);
  const [pendingTitle, setPendingTitle] = useState('');
  const [doorOpen, setDoorOpen] = useState(false);
  const [doorType, setDoorType] = useState(''); // 'Cash Collection' | 'Cash Delivery' | 'KYC'
  const [doorStep, setDoorStep] = useState('type'); // 'type' | 'details' | 'agent'
  const [amount, setAmount] = useState('');
  const [address, setAddress] = useState('');
  const [prefDate, setPrefDate] = useState('');
  const [prefTime, setPrefTime] = useState('');
  const [fullName, setFullName] = useState('');
  const [aadhaar, setAadhaar] = useState('');
  const [pan, setPan] = useState('');
  const [agent, setAgent] = useState(null);
  const timeSlots = [
    '10:00 AM - 11:30 AM',
    '11:30 AM - 1:00 PM',
    '2:00 PM - 4:00 PM'
  ];
  // Home Pick-up (Cheques/Documents) flow
  const [pickupOpen, setPickupOpen] = useState(false);
  const [pickupType, setPickupType] = useState(''); // 'Cheques' | 'Documents'
  const [pickupStep, setPickupStep] = useState('type'); // 'type' | 'details' | 'agent'
  const [bankName, setBankName] = useState('');
  const [chequeNumber, setChequeNumber] = useState('');
  const [pickupAmount, setPickupAmount] = useState('');
  const [numDocs, setNumDocs] = useState('');
  const [docList, setDocList] = useState([]);
  const [pickupAddress, setPickupAddress] = useState('');

  // Per-user recent requests storage
  const currentEmail = (() => { try { return localStorage.getItem('currentUserEmail') || user.email || ''; } catch { return user.email || ''; } })();
  const storageKey = currentEmail ? `mobilityRequests:${currentEmail}` : 'mobilityRequests';
  const [requests, setRequests] = useState(() => {
    try {
      const raw = localStorage.getItem(storageKey);
      return raw ? JSON.parse(raw) : [];
    } catch { return []; }
  });

  useEffect(() => {
    try { localStorage.setItem(storageKey, JSON.stringify(requests)); } catch {}
  }, [requests, storageKey]);

  const addRequest = (title) => {
    const entry = {
      id: Date.now().toString(),
      title,
      createdAt: Date.now()
    };
    setRequests(prev => [entry, ...prev]);
  };

  const requestWithConfirm = (title) => {
    setPendingTitle(title);
    setConfirmOpen(true);
  };

  const resetDoorFlow = () => {
    setDoorType('');
    setDoorStep('type');
    setAmount('');
    setAddress('');
    setPrefDate('');
    setPrefTime('');
    setFullName('');
    setAadhaar('');
    setPan('');
    setAgent(null);
  };

  const startDoorFlow = () => {
    resetDoorFlow();
    setDoorOpen(true);
  };

  const assignRandomAgent = () => {
    const names = ['Anil Kumar', 'Priya Singh', 'Rahul Verma', 'Sneha Iyer', 'Aman Gupta'];
    const id = 'AG' + Math.floor(100000 + Math.random() * 900000);
    const phone = '+91 ' + Math.floor(6000000000 + Math.random() * 3999999999).toString();
    const name = names[Math.floor(Math.random() * names.length)];
    setAgent({ name, id, phone });
  };

  const getStatus = (createdAt) => {
    const now = Date.now();
    const msHour = 60 * 60 * 1000;
    const msDay = 24 * msHour;
    if (now - createdAt < msDay) return 'Scheduled';
    if (now - createdAt < msDay + msHour) return 'En Route';
    return 'Collected';
  };

  const getDescriptionForTitle = (title) => {
    if (title.startsWith('Doorstep Banking Request')) {
      return 'Request bank representative for cash pickup/drop, KYC and document verification, and more — no branch visit needed.';
    }
    if (title.startsWith('Home Pick-up (Cheques/Documents)')) {
      return 'Schedule safe home collection of cheques or documents via our partnered banks.';
    }
    return '';
  };

  // Access guard: only for mobility users
  if (!user || user.accessibilityMode !== 'mobility') {
    return (
      <Box sx={{ minHeight: '100vh', display: 'flex', alignItems: 'center', justifyContent: 'center', bgcolor: '#0b1326' }}>
        <Box sx={{ textAlign: 'center', p: 4, maxWidth: 520 }}>
          <Typography variant="h4" sx={{ color: '#fff', mb: 2, fontWeight: 800 }}>
            512 Access Restricted
          </Typography>
          <Typography variant="h6" sx={{ color: 'rgba(255,255,255,0.85)', mb: 3 }}>
            Mobility Assistance is only available for users with Mobility accessibility mode.
          </Typography>
          <Button
            variant="contained"
            onClick={() => navigate('/dashboard')}
            sx={{ px: 4, py: 1.5 }}
          >
            Go to Dashboard
          </Button>
        </Box>
      </Box>
    );
  }

  const options = [
    {
      title: 'Doorstep Banking Request',
      description: 'Request bank representative for cash pickup/drop, KYC and document verification, and more — no branch visit needed.',
      icon: <Accessibility sx={{ fontSize: '3rem', color: '#10b981' }} />,
      onClick: () => startDoorFlow()
    },
    {
      title: 'Home Pick-up (Cheques/Documents)',
      description: 'Schedule safe home collection of cheques or documents via our partnered banks.',
      icon: <Assignment sx={{ fontSize: '3rem', color: '#8b5cf6' }} />,
      onClick: () => { setPickupOpen(true); setPickupType(''); setPickupStep('type'); setBankName(''); setChequeNumber(''); setPickupAmount(''); setNumDocs(''); setDocList([]); setPickupAddress(''); }
    },
    {
      title: 'Recent Requests',
      description: 'View your recent doorstep service requests and status updates.',
      icon: <Accessibility sx={{ fontSize: '3rem', color: '#f59e0b' }} />,
      onClick: () => setRecentOpen(true)
    },
    {
      title: 'Open Savings Bank Account',
      description: 'Start a new savings account application — guided and fully accessible.',
      icon: <AccountBalance sx={{ fontSize: '3rem', color: '#06b6d4' }} />,
      onClick: () => {
        try { localStorage.setItem('triggerOpenSavings', '1'); } catch {}
        navigate('/dashboard'); // Dashboard (mapped to Hearing) will open the savings dialog automatically.
      }
    }
  ];

  return (
    <Box sx={{ minHeight: '100vh', position: 'relative', overflow: 'hidden' }}>
      {/* App Bar */}
      <AppBar position="static" elevation={0} className="appbar-glass" sx={{ borderRadius: 0 }}>
        <Toolbar>
          <IconButton
            onClick={() => navigate(-1)}
            aria-label="Go back"
            sx={{ mr: 2 }}
          >
            <ArrowBack />
          </IconButton>
          <Typography variant="h6" sx={{ flexGrow: 1, fontWeight: 800, color: '#ffffff' }}>
            Mobility Assistance
          </Typography>
        </Toolbar>
      </AppBar>

      <Container maxWidth="lg" sx={{ mt: 4, pb: 8 }}>
        <Box sx={{ mb: 4, textAlign: 'center' }}>
          <Typography variant="h4" sx={{ color: '#ffffff', fontWeight: 800, mb: 1 }}>
            Mobility Assistance
          </Typography>
          <Typography variant="h6" sx={{ color: 'rgba(255,255,255,0.85)' }}>
            Doorstep services and simplified access for immobile users
          </Typography>
        </Box>

        <Grid container spacing={4}>
          {options.map((opt, idx) => (
            <Grid item xs={12} md={6} key={idx}>
              <Card
                className="glass-card"
                onClick={opt.onClick || undefined}
                sx={{
                  height: '100%',
                  cursor: opt.onClick ? 'pointer' : 'default',
                  minHeight: 200,
                  backgroundColor: 'rgba(255,255,255,0.9)',
                  backdropFilter: 'blur(10px)'
                }}
              >
                <CardContent sx={{ textAlign: 'center', p: 4 }}>
                  <Box sx={{ mb: 2 }}>{opt.icon}</Box>
                  <Typography variant="h6" sx={{ fontWeight: 700, color: '#111827', mb: 1 }}>
                    {opt.title}
                  </Typography>
                  <Typography variant="body1" sx={{ color: '#374151' }}>
                    {opt.description}
                  </Typography>
                </CardContent>
              </Card>
            </Grid>
          ))}
        </Grid>

        {/* Recent Requests Dialog */}
        <Dialog
          open={recentOpen}
          onClose={() => setRecentOpen(false)}
          maxWidth="sm"
          fullWidth
          PaperProps={{ sx: { backgroundColor: '#0f172a', color: '#e5e7eb' } }}
          BackdropProps={{ sx: { backgroundColor: 'rgba(0,0,0,0.6)' } }}
        >
          <DialogTitle>Recent Requests</DialogTitle>
          <DialogContent>
            {requests.length === 0 ? (
              <Typography variant="body2" sx={{ color: 'rgba(255,255,255,0.85)' }}>
                No requests yet. Use the options on the Mobility Assistance page to create one.
              </Typography>
            ) : (
              <List>
                {requests.map((r) => (
                  <ListItem key={r.id} sx={{ px: 0 }}>
                    <ListItemText
                      primary={r.title}
                      primaryTypographyProps={{ sx: { fontWeight: 600, color: '#ffffff' } }}
                      secondary={
                        <Box>
                          <Typography variant="body2" sx={{ color: 'rgba(255,255,255,0.85)' }}>
                            {getDescriptionForTitle(r.title)}
                          </Typography>
                          <Typography variant="caption" sx={{ color: 'rgba(255,255,255,0.7)' }}>
                            {new Date(r.createdAt).toLocaleString()}
                          </Typography>
                        </Box>
                      }
                    />
                    <Chip label={getStatus(r.createdAt)} color="primary" variant="outlined" />
                  </ListItem>
                ))}
              </List>
            )}
          </DialogContent>
          <DialogActions>
            <Button variant="contained" onClick={() => setRecentOpen(false)}>Close</Button>
          </DialogActions>
        </Dialog>

        {/* Home Pick-up (Cheques/Documents) Flow */}
        <Dialog
          open={pickupOpen}
          onClose={() => { setPickupOpen(false); setPickupType(''); setPickupStep('type'); setBankName(''); setChequeNumber(''); setPickupAmount(''); setNumDocs(''); setDocList([]); setPickupAddress(''); }}
          maxWidth="sm"
          fullWidth
          PaperProps={{ sx: { backgroundColor: '#0f172a', color: '#e5e7eb' } }}
          BackdropProps={{ sx: { backgroundColor: 'rgba(0,0,0,0.6)' } }}
        >
          <DialogTitle>Home Pick-up (Cheques/Documents)</DialogTitle>
          <DialogContent>
            {pickupStep === 'type' && (
              <Box sx={{ display: 'grid', gap: 2 }}>
                <Typography variant="body2" sx={{ mb: 1 }}>Choose what to collect:</Typography>
                <Button variant={pickupType === 'Cheques' ? 'contained' : 'outlined'} onClick={() => setPickupType('Cheques')}>Cheques</Button>
                <Button variant={pickupType === 'Documents' ? 'contained' : 'outlined'} onClick={() => setPickupType('Documents')}>Documents</Button>
              </Box>
            )}
            {pickupStep === 'details' && (
              <Box sx={{ mt: 1, display: 'grid', gap: 2 }}>
                {pickupType === 'Cheques' ? (
                  <>
                    <TextField label="Bank Name" value={bankName} onChange={(e) => setBankName(e.target.value)} fullWidth variant="filled" InputProps={{ disableUnderline: true }} />
                    <TextField label="Cheque Number" value={chequeNumber} onChange={(e) => setChequeNumber(e.target.value)} fullWidth variant="filled" InputProps={{ disableUnderline: true }} />
                    <TextField label="Amount (₹)" type="number" value={pickupAmount} onChange={(e) => setPickupAmount(e.target.value)} fullWidth variant="filled" InputProps={{ disableUnderline: true }} />
                    <TextField label="Address" value={pickupAddress} onChange={(e) => setPickupAddress(e.target.value)} fullWidth variant="filled" InputProps={{ disableUnderline: true }} />
                  </>
                ) : (
                  <>
                    <TextField
                      label="Number of Documents"
                      type="number"
                      value={numDocs}
                      onChange={(e) => {
                        const v = e.target.value;
                        setNumDocs(v);
                        const n = Math.max(0, Number(v) || 0);
                        setDocList((prev) => {
                          const next = [...prev];
                          if (n > next.length) {
                            while (next.length < n) next.push('');
                          } else if (n < next.length) {
                            next.length = n;
                          }
                          return next;
                        });
                      }}
                      fullWidth
                      variant="filled"
                      InputProps={{ disableUnderline: true }}
                    />
                    {Array.from({ length: Math.max(0, Number(numDocs) || 0) }).map((_, idx) => (
                      <TextField
                        key={idx}
                        label={`Document ${idx + 1} Name/Type`}
                        placeholder="e.g., Aadhaar, PAN, Agreement..."
                        value={docList[idx] || ''}
                        onChange={(e) => {
                          const val = e.target.value;
                          setDocList((prev) => {
                            const next = [...prev];
                            next[idx] = val;
                            return next;
                          });
                        }}
                        fullWidth
                        variant="filled"
                        InputProps={{ disableUnderline: true }}
                      />
                    ))}
                    <TextField label="Address" value={pickupAddress} onChange={(e) => setPickupAddress(e.target.value)} fullWidth variant="filled" InputProps={{ disableUnderline: true }} />
                  </>
                )}
              </Box>
            )}
            {pickupStep === 'agent' && (
              <Box sx={{ mt: 1 }}>
                <Typography variant="subtitle1" sx={{ fontWeight: 700, mb: 1 }}>Assigned Agent</Typography>
                {agent && (
                  <>
                    <Typography variant="body2">Name: {agent.name}</Typography>
                    <Typography variant="body2">ID: {agent.id}</Typography>
                    <Typography variant="body2" sx={{ mb: 2 }}>Phone: {agent.phone}</Typography>
                  </>
                )}
                <Typography variant="body2" sx={{ color: 'rgba(255,255,255,0.85)' }}>
                  Service details will be shared over SMS as well.
                </Typography>
              </Box>
            )}
          </DialogContent>
          <DialogActions>
            {pickupStep === 'type' && (
              <>
                <Button variant="outlined" onClick={() => { setPickupOpen(false); setPickupType(''); setPickupStep('type'); }}>Cancel</Button>
                <Button variant="contained" disabled={!pickupType} onClick={() => setPickupStep('details')}>Next</Button>
              </>
            )}
            {pickupStep === 'details' && (
              <>
                <Button variant="outlined" onClick={() => setPickupStep('type')}>Back</Button>
                <Button
                  variant="contained"
                  disabled={pickupType === 'Cheques'
                    ? !(bankName.trim() && chequeNumber.trim() && Number(pickupAmount) > 0 && pickupAddress.trim())
                    : !(Number(numDocs) > 0 && (docList.length === Number(numDocs)) && docList.every((d) => (d || '').trim()) && pickupAddress.trim())}
                  onClick={() => { assignRandomAgent(); setPickupStep('agent'); }}
                >
                  Assign Agent
                </Button>
              </>
            )}
            {pickupStep === 'agent' && (
              <>
                <Button variant="outlined" onClick={() => setPickupStep('details')}>Back</Button>
                <Button
                  variant="contained"
                  onClick={() => {
                    const suffix = pickupType ? ` - ${pickupType}` : '';
                    addRequest(`Home Pick-up (Cheques/Documents)${suffix}`);
                    setPickupOpen(false);
                    setPickupType('');
                    setPickupStep('type');
                    setBankName(''); setChequeNumber(''); setPickupAmount(''); setNumDocs(''); setDocList([]); setPickupAddress('');
                    setRecentOpen(true);
                  }}
                >
                  Confirm & Record
                </Button>
              </>
            )}
          </DialogActions>
        </Dialog>

        {/* Confirm Create Request Dialog */}
        <Dialog
          open={confirmOpen}
          onClose={() => { setConfirmOpen(false); setPendingTitle(''); }}
          maxWidth="xs"
          fullWidth
          PaperProps={{ sx: { backgroundColor: '#0f172a', color: '#e5e7eb' } }}
          BackdropProps={{ sx: { backgroundColor: 'rgba(0,0,0,0.6)' } }}
        >
          <DialogTitle>Confirm Request</DialogTitle>
          <DialogContent>
            <Typography variant="body2" sx={{ color: 'rgba(255,255,255,0.85)' }}>
              Do you want to create this request now?
            </Typography>
            {pendingTitle && (
              <Box sx={{ mt: 2 }}>
                <Typography variant="subtitle1" sx={{ fontWeight: 700 }}>{pendingTitle}</Typography>
                <Typography variant="body2" sx={{ color: 'rgba(255,255,255,0.85)' }}>
                  {getDescriptionForTitle(pendingTitle)}
                </Typography>
              </Box>
            )}
          </DialogContent>
          <DialogActions>
            <Button variant="outlined" onClick={() => { setConfirmOpen(false); setPendingTitle(''); }}>Cancel</Button>
            <Button
              variant="contained"
              onClick={() => {
                if (pendingTitle) {
                  addRequest(pendingTitle);
                }
                setConfirmOpen(false);
                setPendingTitle('');
              }}
            >
              Create
            </Button>
          </DialogActions>
        </Dialog>

        {/* Doorstep Banking Request Flow */}
        <Dialog
          open={doorOpen}
          onClose={() => { setDoorOpen(false); resetDoorFlow(); }}
          maxWidth="sm"
          fullWidth
          PaperProps={{ sx: { backgroundColor: '#0f172a', color: '#e5e7eb' } }}
          BackdropProps={{ sx: { backgroundColor: 'rgba(0,0,0,0.6)' } }}
        >
          <DialogTitle>Doorstep Banking Request</DialogTitle>
          <DialogContent>
            {doorStep === 'type' && (
              <Box sx={{ display: 'grid', gap: 2 }}>
                <Typography variant="body2" sx={{ mb: 1 }}>Choose a service:</Typography>
                <Button variant={doorType === 'Cash Collection' ? 'contained' : 'outlined'} onClick={() => setDoorType('Cash Collection')}>Cash Collection</Button>
                <Button variant={doorType === 'Cash Delivery' ? 'contained' : 'outlined'} onClick={() => setDoorType('Cash Delivery')}>Cash Delivery</Button>
                <Button variant={doorType === 'KYC' ? 'contained' : 'outlined'} onClick={() => setDoorType('KYC')}>Doorstep KYC</Button>
              </Box>
            )}
            {doorStep === 'details' && (
              <Box sx={{ mt: 1, display: 'grid', gap: 2 }}>
                {doorType !== 'KYC' ? (
                  <>
                    <TextField
                      label="Amount (₹)"
                      type="number"
                      value={amount}
                      onChange={(e) => setAmount(e.target.value)}
                      fullWidth
                      variant="filled"
                      InputProps={{ disableUnderline: true }}
                    />
                    <TextField
                      label="Address"
                      value={address}
                      onChange={(e) => setAddress(e.target.value)}
                      fullWidth
                      variant="filled"
                      InputProps={{ disableUnderline: true }}
                    />
                    <TextField
                      label="Preferred Date"
                      type="date"
                      value={prefDate}
                      onChange={(e) => setPrefDate(e.target.value)}
                      fullWidth
                      variant="filled"
                      InputLabelProps={{ shrink: true }}
                      InputProps={{ disableUnderline: true }}
                    />
                    <Select
                      displayEmpty
                      value={prefTime}
                      onChange={(e) => setPrefTime(e.target.value)}
                      fullWidth
                      variant="filled"
                      inputProps={{ 'aria-label': 'Preferred Time Slot' }}
                    >
                      <MenuItem value="" disabled>
                        <em>Select Preferred Time Slot</em>
                      </MenuItem>
                      {timeSlots.map(slot => (
                        <MenuItem key={slot} value={slot}>{slot}</MenuItem>
                      ))}
                    </Select>
                  </>
                ) : (
                  <>
                    <TextField
                      label="Full Name"
                      value={fullName}
                      onChange={(e) => setFullName(e.target.value)}
                      fullWidth
                      variant="filled"
                      InputProps={{ disableUnderline: true }}
                    />
                    <TextField
                      label="Address"
                      value={address}
                      onChange={(e) => setAddress(e.target.value)}
                      fullWidth
                      variant="filled"
                      InputProps={{ disableUnderline: true }}
                    />
                    <TextField
                      label="Preferred Date"
                      type="date"
                      value={prefDate}
                      onChange={(e) => setPrefDate(e.target.value)}
                      fullWidth
                      variant="filled"
                      InputLabelProps={{ shrink: true }}
                      InputProps={{ disableUnderline: true }}
                    />
                    <Select
                      displayEmpty
                      value={prefTime}
                      onChange={(e) => setPrefTime(e.target.value)}
                      fullWidth
                      variant="filled"
                      inputProps={{ 'aria-label': 'Preferred Time Slot' }}
                    >
                      <MenuItem value="" disabled>
                        <em>Select Preferred Time Slot</em>
                      </MenuItem>
                      {timeSlots.map(slot => (
                        <MenuItem key={slot} value={slot}>{slot}</MenuItem>
                      ))}
                    </Select>
                    <TextField
                      label="Aadhaar Number"
                      placeholder="12-digit Aadhaar"
                      value={aadhaar}
                      onChange={(e) => setAadhaar(e.target.value)}
                      fullWidth
                      variant="filled"
                      InputProps={{ disableUnderline: true }}
                    />
                    <TextField
                      label="PAN Number"
                      placeholder="ABCDE1234F"
                      value={pan}
                      onChange={(e) => setPan(e.target.value)}
                      fullWidth
                      variant="filled"
                      InputProps={{ disableUnderline: true }}
                    />
                  </>
                )}
              </Box>
            )}
            {doorStep === 'agent' && (
              <Box sx={{ mt: 1 }}>
                <Typography variant="subtitle1" sx={{ fontWeight: 700, mb: 1 }}>Assigned Agent</Typography>
                {agent && (
                  <>
                    <Typography variant="body2">Name: {agent.name}</Typography>
                    <Typography variant="body2">ID: {agent.id}</Typography>
                    <Typography variant="body2" sx={{ mb: 2 }}>Phone: {agent.phone}</Typography>
                  </>
                )}
                <Typography variant="body2" sx={{ color: 'rgba(255,255,255,0.85)' }}>
                  Service details will be shared over SMS as well.
                </Typography>
              </Box>
            )}
          </DialogContent>
          <DialogActions>
            {doorStep === 'type' && (
              <>
                <Button variant="outlined" onClick={() => { setDoorOpen(false); resetDoorFlow(); }}>Cancel</Button>
                <Button
                  variant="contained"
                  disabled={!doorType}
                  onClick={() => setDoorStep('details')}
                >
                  Next
                </Button>
              </>
            )}
            {doorStep === 'details' && (
              <>
                <Button variant="outlined" onClick={() => setDoorStep('type')}>Back</Button>
                <Button
                  variant="contained"
                  disabled={
                    doorType !== 'KYC'
                      ? !(Number(amount) > 0 && address.trim() && prefDate && prefTime)
                      : !(fullName.trim() && address.trim() && prefDate && prefTime && aadhaar.trim() && pan.trim())
                  }
                  onClick={() => { assignRandomAgent(); setDoorStep('agent'); }}
                >
                  Assign Agent
                </Button>
              </>
            )}
            {doorStep === 'agent' && (
              <>
                <Button variant="outlined" onClick={() => setDoorStep('details')}>Back</Button>
                <Button
                  variant="contained"
                  onClick={() => {
                    const suffix = doorType ? ` - ${doorType}` : '';
                    addRequest(`Doorstep Banking Request${suffix}`);
                    setDoorOpen(false);
                    resetDoorFlow();
                    setRecentOpen(true);
                  }}
                >
                  Confirm & Record
                </Button>
              </>
            )}
          </DialogActions>
        </Dialog>
      </Container>
    </Box>
  );
}
;

export default MobilityAssistance;
