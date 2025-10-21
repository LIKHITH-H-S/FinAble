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
import { ArrowBack, Email, Lock, Visibility, VisibilityOff, Mic } from '@mui/icons-material';
import { useAccessibility } from '../contexts/AccessibilityContext';

const Login = () => {
  const navigate = useNavigate();
  const { preferences, speak } = useAccessibility();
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
      speak("Login successful! Welcome back to FinAble.");

      // Store user data in localStorage while preserving existing signup info
      const existing = (() => {
        try { return JSON.parse(localStorage.getItem('user') || '{}'); } catch { return {}; }
      })();
      const fallbackName = (formData.email || '').split('@')[0] || 'User';
      const mergedUser = {
        ...existing,
        name: existing.name || fallbackName,
        email: formData.email,
        phoneNumber: existing.phoneNumber || '9876543210',
        upiId: existing.upiId || `${(existing.name || fallbackName).toLowerCase().replace(/\s+/g, '')}@finable`,
        accessibilityMode: existing.accessibilityMode || 'visual'
      };
      localStorage.setItem('user', JSON.stringify(mergedUser));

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
    <Container maxWidth="sm" sx={{ mt: 4 }}>
      <Button
        startIcon={<ArrowBack />}
        onClick={() => navigate('/')}
        sx={{ mb: 2 }}
        aria-label="Back to home"
      >
        Back to Home
      </Button>

      <Card>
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
              InputProps={{
                startAdornment: (
                  <InputAdornment position="start">
                    <Email sx={{ color: 'text.secondary' }} />
                  </InputAdornment>
                )
              }}
              aria-label="Email address"
              sx={{
                mb: 3,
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
              InputProps={{
                startAdornment: (
                  <InputAdornment position="start">
                    <Lock sx={{ color: 'text.secondary' }} />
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

            <Box sx={{ display: 'flex', justifyContent: 'space-between', mb: 2 }}>
              <Link
                component="button"
                variant="body2"
                onClick={() => {
                  // Handle forgot password
                  speak("Forgot password feature will be available soon.");
                }}
              >
                Forgot Password?
              </Link>
              <Link
                component="button"
                variant="body2"
                onClick={() => {
                  // Handle voice login
                  speak("Voice login feature will be available soon.");
                }}
              >
                <Mic sx={{ mr: 0.5, fontSize: 16 }} />
                Voice Login
              </Link>
            </Box>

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
    </Container>
  );
};

export default Login;
