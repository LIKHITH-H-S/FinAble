import React, { useEffect, useMemo, useState } from 'react';
import { Box, Container, Typography, Card, CardContent, Grid, Chip, Avatar, Divider, Button, Dialog, DialogTitle, DialogContent, DialogActions, TextField } from '@mui/material';
import { AccountCircle, Email, Phone, CreditCard, Lock } from '@mui/icons-material';
import { useNavigate } from 'react-router-dom';
import { authAPI } from '../services/api';

const Profile = () => {
  const navigate = useNavigate();
  const [pinOpen, setPinOpen] = useState(false);
  const [pin, setPin] = useState('');
  const [confirmPin, setConfirmPin] = useState('');
  const [user, setUser] = useState(() => {
    const currentEmail = (() => { try { return localStorage.getItem('currentUserEmail') || ''; } catch { return ''; } })();
    const saved = (() => {
      try {
        if (currentEmail) {
          const byEmail = localStorage.getItem(`user:${currentEmail}`);
          if (byEmail) return byEmail;
        }
        return localStorage.getItem('user');
      } catch { return null; }
    })();
    if (saved) {
      const u = JSON.parse(saved);
      const upi = u.upiId || `${(u.name || u.email || 'user').toLowerCase().replace(/\s+/g, '')}@finable`;
      const accountNumber = u.accountNumber || 'FIN' + Math.floor(Math.random() * 1000000000);
      const memberSince = u.memberSince || new Date().toLocaleString('en-US', { month: 'long', year: 'numeric' });
      return {
        name: u.name || 'User',
        email: u.email || 'user@example.com',
        phoneNumber: u.phoneNumber || u.mobile || '9876543210',
        upiId: upi,
        accountNumber,
        accessibilityMode: u.accessibilityMode || 'visual',
        memberSince
      };
    }
    return {
      name: 'User',
      email: 'user@example.com',
      phoneNumber: '9876543210',
      upiId: 'user@finable',
      accountNumber: 'FIN' + Math.floor(Math.random() * 1000000000),
      accessibilityMode: 'visual',
      memberSince: new Date().toLocaleString('en-US', { month: 'long', year: 'numeric' })
    };
  });

  useEffect(() => {
    const token = (() => { try { return localStorage.getItem('token') || ''; } catch { return ''; } })();
    if (!token) return;
    let cancelled = false;
    (async () => {
      try {
        const res = await authAPI.getProfile();
        const srv = (res && res.data && res.data.user) ? res.data.user : {};
        if (cancelled) return;
        const preferredMode = (user && user.accessibilityMode) || srv.accessibilityMode || 'visual';
        setUser(prev => {
          const merged = {
            ...prev,
            name: srv.name || prev.name,
            email: srv.email || prev.email,
            phoneNumber: srv.mobile || srv.phoneNumber || prev.phoneNumber,
            accessibilityMode: preferredMode
          };
          try {
            if (merged.email) {
              localStorage.setItem('user', JSON.stringify({
                ...(JSON.parse(localStorage.getItem('user') || '{}')),
                ...merged
              }));
              localStorage.setItem(`user:${merged.email}`, JSON.stringify(merged));
              localStorage.setItem('currentUserEmail', merged.email);
            }
          } catch {}
          return merged;
        });
        if ((srv.accessibilityMode || 'visual') !== preferredMode) {
          try { await authAPI.updateProfile({ accessibilityMode: preferredMode }); } catch {}
        }
      } catch {}
    })();
    return () => { cancelled = true; };
  }, []);

  const modeLabel = ({
    visual: 'Visual Assistance',
    hearing: 'Hearing Assistance',
    motor: 'Motor Assistance',
    cognitive: 'Simplified Interface',
    mobility: 'Mobility Assistance',
    custom: 'Custom Preferences'
  }[user.accessibilityMode]) || user.accessibilityMode;

  return (
    <Box sx={{ minHeight: '100vh' }}>
      <Box sx={{ py: 6, background: 'linear-gradient(135deg, rgba(102,126,234,0.2) 0%, rgba(118,75,162,0.2) 100%)' }}>
        <Container maxWidth="lg">
          <Typography variant="h2" sx={{ fontWeight: 900, color: '#ffffff', textAlign: 'center' }}>My Profile</Typography>
          <Typography variant="h6" sx={{ color: 'rgba(255,255,255,0.9)', textAlign: 'center', mt: 1 }}>Manage your account and view your activity</Typography>
        </Container>
      </Box>

      <Container maxWidth="lg" sx={{ py: 6 }}>
        <Card className="glass-card" sx={{ mb: 4, border: 'none' }}>
          <CardContent>
            <Grid container spacing={3} alignItems="center">
              <Grid item>
                <Avatar sx={{ width: 80, height: 80, bgcolor: 'rgba(255,255,255,0.9)', color: '#1e293b' }}>
                  <AccountCircle sx={{ fontSize: 60 }} />
                </Avatar>
              </Grid>
              <Grid item xs>
                <Typography variant="h4" sx={{ fontWeight: 800, color: '#ffffff' }}>{user.name}</Typography>
                <Typography variant="body1" sx={{ color: 'rgba(255,255,255,0.9)' }}>FinAble User</Typography>
              </Grid>
              <Grid item xs={12} md={4} sx={{ textAlign: { xs: 'left', md: 'right' } }}>
                <Typography variant="body2" sx={{ color: 'rgba(255,255,255,0.9)' }}>Username:</Typography>
                <Typography variant="body1" sx={{ fontWeight: 700, color: '#ffffff' }}>{user.name}</Typography>
                <Divider sx={{ my: 1, borderColor: 'rgba(255,255,255,0.2)' }} />
                <Typography variant="body2" sx={{ color: 'rgba(255,255,255,0.9)' }}>Member Since:</Typography>
                <Typography variant="body1" sx={{ fontWeight: 700, color: '#ffffff' }}>{user.memberSince}</Typography>
                <Divider sx={{ my: 1, borderColor: 'rgba(255,255,255,0.2)' }} />
                <Typography variant="body2" sx={{ color: 'rgba(255,255,255,0.9)' }}>Accessibility Mode:</Typography>
                <Typography variant="body1" sx={{ fontWeight: 700, color: '#ffffff' }}>{modeLabel}</Typography>
              </Grid>
            </Grid>

            <Divider sx={{ my: 3, borderColor: 'rgba(255,255,255,0.2)' }} />

            <Grid container spacing={3}>
              <Grid item xs={12} md={6}>
                <Card variant="outlined" sx={{ height: '100%', border: '1px solid rgba(255,255,255,0.28)' }}>
                  <CardContent>
                    <Typography variant="overline" sx={{ letterSpacing: 1, color: 'rgba(255,255,255,0.9)' }}>UPI ID</Typography>
                    <Typography variant="h6" sx={{ fontWeight: 700, mt: 0.5, color: '#ffffff' }}>{user.upiId}</Typography>
                    <Box sx={{ mt: 2, display: 'flex', gap: 1 }}>
                      <Button variant="contained" startIcon={<Lock />} onClick={() => { setPin(''); setConfirmPin(''); setPinOpen(true); }}>
                        Set UPI PIN
                      </Button>
                    </Box>
                  </CardContent>
                </Card>
              </Grid>
              <Grid item xs={12} md={6}>
                <Card variant="outlined" sx={{ height: '100%', border: '1px solid rgba(255,255,255,0.28)' }}>
                  <CardContent>
                    <Typography variant="overline" sx={{ letterSpacing: 1, color: 'rgba(255,255,255,0.9)' }}>Account Number</Typography>
                    <Typography variant="h6" sx={{ fontWeight: 700, mt: 0.5, color: '#ffffff' }}>{user.accountNumber}</Typography>
                    <Box sx={{ mt: 2 }}>
                      <Chip icon={<CreditCard />} label="Fin Card Enabled" color="primary" variant="outlined" />
                    </Box>
                  </CardContent>
                </Card>
              </Grid>
            </Grid>

            <Box sx={{ mt: 3, display: 'flex', gap: 2, flexWrap: 'wrap' }}>
              <Chip icon={<Email />} label={user.email} variant="outlined" />
              <Chip icon={<Phone />} label={user.phoneNumber} variant="outlined" />
              <Button variant="contained" onClick={() => navigate('/dashboard')}>Back to Home</Button>
            </Box>
          </CardContent>
        </Card>
        <Dialog
          open={pinOpen}
          onClose={() => setPinOpen(false)}
          maxWidth="xs"
          fullWidth
          PaperProps={{ sx: { backgroundColor: '#0f172a', color: '#e5e7eb' } }}
          BackdropProps={{ sx: { backgroundColor: 'rgba(0,0,0,0.6)' } }}
        >
          <DialogTitle>Set UPI PIN</DialogTitle>
          <DialogContent>
            <Typography variant="body2" sx={{ mb: 2 }}>
              This PIN will be required to authorize payments, recharges, and viewing sensitive info.
            </Typography>
            <TextField
              fullWidth
              variant="filled"
              InputProps={{ disableUnderline: true }}
              label="Enter PIN"
              type="password"
              value={pin}
              onChange={(e) => setPin(e.target.value)}
              inputProps={{ maxLength: 6 }}
              sx={{ mb: 2, backgroundColor: 'rgba(255,255,255,0.06)', borderRadius: 1 }}
            />
            <TextField
              fullWidth
              variant="filled"
              InputProps={{ disableUnderline: true }}
              label="Confirm PIN"
              type="password"
              value={confirmPin}
              onChange={(e) => setConfirmPin(e.target.value)}
              inputProps={{ maxLength: 6 }}
              sx={{ backgroundColor: 'rgba(255,255,255,0.06)', borderRadius: 1 }}
            />
          </DialogContent>
          <DialogActions>
            <Button variant="outlined" onClick={() => setPinOpen(false)}>Cancel</Button>
            <Button
              variant="contained"
              onClick={() => {
                const email = (() => { try { return localStorage.getItem('currentUserEmail') || user.email || ''; } catch { return user.email || ''; } })();
                const isValid = /^\d{4,6}$/.test(pin) && pin === confirmPin;
                if (!isValid) return;
                try {
                  if (email) {
                    localStorage.setItem(`upiPin:${email}`, pin);
                  } else {
                    localStorage.setItem('upiPin', pin);
                  }
                } catch {}
                setPinOpen(false);
              }}
              disabled={!pin || !confirmPin || pin !== confirmPin || !/^\d{4,6}$/.test(pin)}
            >
              Save PIN
            </Button>
          </DialogActions>
        </Dialog>
      </Container>
    </Box>
  );
};

export default Profile;
