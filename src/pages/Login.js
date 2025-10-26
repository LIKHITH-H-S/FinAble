import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  Box,
  Container,
  Typography,
  TextField,
  Button,
  Card,
  CardContent,
  Link,
  Alert,
  IconButton,
  InputAdornment
} from '@mui/material';
import { ArrowBack, Email, Lock, Visibility, VisibilityOff } from '@mui/icons-material';
import { useAccessibility } from '../contexts/AccessibilityContext';

const Login = () => {
  const navigate = useNavigate();
  const { preferences } = useAccessibility();
  const [formData, setFormData] = useState({
    email: '',
    password: '',
    showPassword: false
  });
  const [errors, setErrors] = useState({});
  const [loading, setLoading] = useState(false);
  const [success, setSuccess] = useState(false);

  const handleInputChange = (field) => (event) => {
    setFormData(prev => ({
      ...prev,
      [field]: event.target.value
    }));
    // Clear error when user starts typing
    if (errors[field]) {
      setErrors(prev => ({
        ...prev,
        [field]: ''
      }));
    }
  };

  const validateForm = () => {
    const newErrors = {};

    if (!formData.email.trim()) {
      newErrors.email = 'Email is required';
    } else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(formData.email)) {
      newErrors.email = 'Please enter a valid email address';
    }

    if (!formData.password) {
      newErrors.password = 'Password is required';
    }

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleSubmit = async (event) => {
    event.preventDefault();

    if (!validateForm()) {
      return;
    }

    setLoading(true);
    setErrors({});

    try {
      // Mock API call - replace with real implementation
      console.log('Logging in user:', formData);

      // Simulate API delay
      await new Promise(resolve => setTimeout(resolve, 1500));

      setSuccess(true);

      // For development without backend, load existing user or create new one
      const existingUser = (() => {
        try {
          const currentEmail = localStorage.getItem('currentUserEmail');
          if (currentEmail) {
            const userData = localStorage.getItem(`user:${currentEmail}`);
            if (userData) return JSON.parse(userData);
          }
          const userData = localStorage.getItem('user');
          if (userData) return JSON.parse(userData);
        } catch {}
        return null;
      })();

      const fallbackName = (formData.email || '').split('@')[0] || 'User';
      const isSameUser = existingUser && existingUser.email === formData.email;

      // Preserve existing accessibility mode or default to visual
      const savedAccessibilityMode = existingUser?.accessibilityMode || 'visual';

      const baseName = isSameUser ? (existingUser.name || fallbackName) : fallbackName;
      const freshUser = {
        name: baseName,
        email: formData.email,
        phoneNumber: '9876543210',
        upiId: `${String(baseName).toLowerCase().replace(/\s+/g, '')}@finable`,
        accessibilityMode: savedAccessibilityMode,
        accountNumber: 'FIN' + Math.floor(Math.random() * 1000000000),
        memberSince: new Date().toLocaleDateString()
      };
      const mergedUser = isSameUser ? { ...existingUser, email: formData.email } : freshUser;
      localStorage.setItem('user', JSON.stringify(mergedUser));
      try {
        localStorage.setItem(`user:${formData.email}`, JSON.stringify(mergedUser));
        localStorage.setItem('currentUserEmail', formData.email);
        localStorage.setItem('token', 'mock-jwt-token-for-development');
      } catch {}

      setTimeout(() => {
        navigate('/dashboard');
      }, 1500);
    } catch (error) {
      console.error('Login error:', error);
      setErrors({ submit: 'Invalid email or password. Please try again.' });
    } finally {
      setLoading(false);
    }
  };

  const toggleShowPassword = () => {
    setFormData(prev => ({
      ...prev,
      showPassword: !prev.showPassword
    }));
  };

  if (success) {
    return (
      <Container maxWidth="sm" sx={{ mt: 8 }}>
        <Alert severity="success" sx={{ mb: 2 }}>
          Login successful! Redirecting to dashboard...
        </Alert>
      </Container>
    );
  }

  return (
    <Container maxWidth="sm" sx={{ minHeight: '100vh', display: 'flex', flexDirection: 'column' }}>
      <Box sx={{ flex: 1, display: 'flex', alignItems: 'center', justifyContent: 'center', flexDirection: 'column' }}>
        <Box sx={{ width: '100%', maxWidth: 520, display: 'flex', flexDirection: 'column', alignItems: 'stretch', justifyContent: 'center', margin: '0 auto' }}>
          <Button
            startIcon={<ArrowBack />}
            onClick={() => navigate('/')}
            sx={{ mb: 2, alignSelf: 'flex-start' }}
            aria-label="Back to home"
          >
            Back to Home
          </Button>

          <Card sx={{ maxWidth: 520, width: '100%', border: 'none' }}>
            <CardContent>
              <Box sx={{ textAlign: 'center', mb: 3 }}>
                <Typography
                  variant="h4"
                  component="h1"
                  gutterBottom
                  sx={{ fontSize: preferences.fontSize === 'large' ? '2rem' : '1.5rem' }}
                >
                  Welcome Back to FinAble
                </Typography>
                <Typography variant="body1" color="text.secondary">
                  Sign in to access your accessible banking dashboard
                </Typography>
              </Box>

          <Box component="form" onSubmit={handleSubmit}>
            <TextField
              fullWidth
              type="email"
              value={formData.email}
              onChange={handleInputChange('email')}
              error={!!errors.email}
              helperText={errors.email}
              placeholder="Enter your email address"
              className="glass-input"
              InputProps={{
                startAdornment: (
                  <InputAdornment position="start">
                    <Email sx={{ color: '#1e293b' }} />
                  </InputAdornment>
                )
              }}
              aria-label="Email address"
              sx={{
                mb: 3,
                '& .MuiOutlinedInput-root': {
                  position: 'relative',
                  zIndex: 1
                },
                '& .MuiInputBase-input': {
                  paddingLeft: '48px !important'
                },
                '& .MuiInputAdornment-root': {
                  zIndex: 2,
                  color: '#1e293b'
                },
                '& .MuiFormHelperText-root': {
                  color: '#d32f2f !important', // Explicit red color
                  fontSize: '0.875rem',
                  fontWeight: 400
                }
              }}
            />

            <TextField
              fullWidth
              type={formData.showPassword ? 'text' : 'password'}
              value={formData.password}
              onChange={handleInputChange('password')}
              error={!!errors.password}
              helperText={errors.password}
              placeholder="Enter your password"
              className="glass-input"
              InputProps={{
                startAdornment: (
                  <InputAdornment position="start">
                    <Lock sx={{ color: '#1e293b' }} />
                  </InputAdornment>
                ),
                endAdornment: (
                  <InputAdornment position="end">
                    <IconButton
                      aria-label="toggle password visibility"
                      onClick={toggleShowPassword}
                      edge="end"
                    >
                      {formData.showPassword ? <VisibilityOff /> : <Visibility />}
                    </IconButton>
                  </InputAdornment>
                )
              }}
              aria-label="Password"
              sx={{
                mb: 3,
                '& .MuiOutlinedInput-root': {
                  position: 'relative',
                  zIndex: 1
                },
                '& .MuiInputBase-input': {
                  paddingLeft: '48px !important'
                },
                '& .MuiInputAdornment-root': {
                  zIndex: 2,
                  color: '#1e293b'
                },
                '& .MuiFormHelperText-root': {
                  color: '#d32f2f !important', // Explicit red color
                  fontSize: '0.875rem',
                  fontWeight: 400
                }
              }}
            />

            {errors.submit && (
              <Alert severity="error" sx={{ mb: 2 }}>
                {errors.submit}
              </Alert>
            )}

            <Button
              type="submit"
              fullWidth
              variant="contained"
              size="large"
              disabled={loading}
              sx={{
                py: 2,
                fontSize: preferences.fontSize === 'large' ? '1.1rem' : '1rem',
                mb: 2
              }}
            >
              {loading ? 'Signing In...' : 'Sign In'}
            </Button>

            {/* Removed auxiliary links (Forgot Password, Voice Login) as requested */}

            <Box sx={{ textAlign: 'center' }}>
              <Typography variant="body2">
                Don't have an account?{' '}
                <Link
                  component="button"
                  variant="body2"
                  onClick={() => navigate('/signup')}
                >
                  Sign Up
                </Link>
              </Typography>
            </Box>
          </Box>
          </CardContent>
        </Card>
        </Box>
      </Box>
    </Container>
  );
};

export default Login;
