import React, { useMemo } from 'react';
import { Box, Container, Typography, Card, CardContent, Grid, Chip, Avatar, Divider, Button } from '@mui/material';
import { AccountCircle, Email, Phone, QrCode2, CreditCard } from '@mui/icons-material';

const Profile = () => {
  const user = useMemo(() => {
    const saved = localStorage.getItem('user');
    if (saved) {
      const u = JSON.parse(saved);
      const upi = u.upiId || `${(u.name || u.email || 'user').toLowerCase().replace(/\s+/g, '')}@finable`;
      const accountNumber = u.accountNumber || 'FIN' + Math.floor(Math.random() * 1000000000);
      return {
        name: u.name || 'User',
        email: u.email || 'user@example.com',
        phoneNumber: u.phoneNumber || u.mobile || '9876543210',
        upiId: upi,
        accountNumber,
        accessibilityMode: u.accessibilityMode || 'visual'
      };
    }
    return {
      name: 'User',
      email: 'user@example.com',
      phoneNumber: '9876543210',
      upiId: 'user@finable',
      accountNumber: 'FIN' + Math.floor(Math.random() * 1000000000),
      accessibilityMode: 'visual'
    };
  }, []);

  return (
    <Box sx={{ minHeight: '100vh' }}>
      <Container maxWidth="md" sx={{ py: 6 }}>
        <Typography variant="h3" sx={{ fontWeight: 800, mb: 4 }}>My Profile</Typography>

        <Card className="glass-card" sx={{ mb: 4 }}>
          <CardContent>
            <Grid container spacing={3} alignItems="center">
              <Grid item>
                <Avatar sx={{ width: 72, height: 72 }}>
                  <AccountCircle sx={{ fontSize: 56 }} />
                </Avatar>
              </Grid>
              <Grid item xs>
                <Typography variant="h5" sx={{ fontWeight: 700 }}>{user.name}</Typography>
                <Box sx={{ display: 'flex', gap: 1, mt: 1, flexWrap: 'wrap' }}>
                  <Chip icon={<Email />} label={user.email} variant="outlined" />
                  <Chip icon={<Phone />} label={user.phoneNumber} variant="outlined" />
                </Box>
              </Grid>
            </Grid>

            <Divider sx={{ my: 3 }} />

            <Grid container spacing={3}>
              <Grid item xs={12} md={6}>
                <Card variant="outlined" sx={{ height: '100%' }}>
                  <CardContent>
                    <Typography variant="overline" sx={{ letterSpacing: 1 }}>UPI ID</Typography>
                    <Typography variant="h6" sx={{ fontWeight: 700, mt: 0.5 }}>{user.upiId}</Typography>
                    <Box sx={{ mt: 2, display: 'flex', gap: 1 }}>
                      <Chip icon={<QrCode2 />} label="Show QR" />
                      <Button variant="outlined" onClick={() => navigator.clipboard.writeText(user.upiId)}>Copy</Button>
                    </Box>
                  </CardContent>
                </Card>
              </Grid>
              <Grid item xs={12} md={6}>
                <Card variant="outlined" sx={{ height: '100%' }}>
                  <CardContent>
                    <Typography variant="overline" sx={{ letterSpacing: 1 }}>Account Number</Typography>
                    <Typography variant="h6" sx={{ fontWeight: 700, mt: 0.5 }}>{user.accountNumber}</Typography>
                    <Box sx={{ mt: 2 }}>
                      <Chip icon={<CreditCard />} label="Fin Card Enabled" color="primary" variant="outlined" />
                    </Box>
                  </CardContent>
                </Card>
              </Grid>
            </Grid>
          </CardContent>
        </Card>

        <Card className="glass-card">
          <CardContent>
            <Typography variant="h6" sx={{ fontWeight: 700, mb: 2 }}>Preferences</Typography>
            <Grid container spacing={2}>
              <Grid item xs={12} md={6}>
                <Typography variant="body1">Accessibility Mode</Typography>
                <Chip label={user.accessibilityMode} />
              </Grid>
              <Grid item xs={12} md={6}>
                <Typography variant="body1">Notifications</Typography>
                <Chip label="Visual Only" />
              </Grid>
            </Grid>
          </CardContent>
        </Card>
      </Container>
    </Box>
  );
};

export default Profile;
