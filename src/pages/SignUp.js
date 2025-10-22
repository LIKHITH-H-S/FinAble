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
  Grid,
  Link,
  Alert,
  Stepper,
  Step,
  StepLabel,
  FormControlLabel,
  Checkbox,
  LinearProgress
} from '@mui/material';
import { ArrowBack, Person, Email, Phone, Lock, CheckCircle, Visibility, Hearing, Accessible, Psychology, Elderly, Settings } from '@mui/icons-material';
import { useAccessibility } from '../contexts/AccessibilityContext';
import { authAPI } from '../services/api';

const SignUp = () => {
  const navigate = useNavigate();
  const { preferences, speak } = useAccessibility();
  const [activeStep, setActiveStep] = useState(0);
  const [formData, setFormData] = useState({
    fullName: '',
    phoneNumber: '',
    email: '',
    password: '',
    confirmPassword: '',
    agreedToTerms: false
  });
  const [errors, setErrors] = useState({});
  const [success, setSuccess] = useState(false);
  const [loading, setLoading] = useState(false);

  const steps = ['Personal Information', 'Accessibility Preferences'];

  const handleInputChange = (field) => (event) => {
    console.log('Input changed:', field, event.target.value); // Debug log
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

  const validateStep1 = () => {
    const newErrors = {};

    if (!formData.fullName.trim()) {
      newErrors.fullName = 'Full name is required';
    }

    if (!formData.phoneNumber.trim()) {
      newErrors.phoneNumber = 'Phone number is required';
    } else if (!/^\d{10}$/.test(formData.phoneNumber.trim())) {
      newErrors.phoneNumber = 'Please enter a valid 10-digit phone number';
    }

    if (!formData.email.trim()) {
      newErrors.email = 'Email is required';
    } else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(formData.email)) {
      newErrors.email = 'Please enter a valid email address';
    }

    if (!formData.password) {
      newErrors.password = 'Password is required';
    } else if (formData.password.length < 6) {
      newErrors.password = 'Password must be at least 6 characters long';
    }

    if (!formData.confirmPassword) {
      newErrors.confirmPassword = 'Please confirm your password';
    } else if (formData.password !== formData.confirmPassword) {
      newErrors.confirmPassword = 'Passwords do not match';
    }

    if (!formData.agreedToTerms) {
      newErrors.agreedToTerms = 'You must agree to the terms and conditions';
    }

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleNext = () => {
    console.log('Next button clicked, activeStep:', activeStep, 'formData:', formData);
    if (activeStep === 0) {
      const isValid = validateStep1();
      console.log('Validation result:', isValid, 'errors:', errors);
      if (isValid) {
        setActiveStep(1);
      }
    } else if (activeStep === 1) {
      // Validate that an accessibility option is selected
      if (!formData.accessibilityMode) {
        console.log('No accessibility mode selected');
        return;
      }
      // Handle final submission
      handleSubmit();
    }
  };

  const handleBack = () => {
    setActiveStep(0);
  };

  const handleSubmit = async () => {
    setLoading(true);
    try {
      const signupData = {
        name: formData.fullName,
        mobile: formData.phoneNumber,
        email: formData.email,
        password: formData.password,
        accessibilityMode: formData.accessibilityMode || 'visual',
        preferences: {}
      };

      const response = await authAPI.signup(signupData);

      // Store token and user data (namespaced per email and mark active user)
      const baseName = response.data.user.name || (response.data.user.email || '').split('@')[0] || 'User';
      const userData = {
        name: baseName,
        email: response.data.user.email,
        phoneNumber: formData.phoneNumber,
        upiId: `${String(baseName).toLowerCase().replace(/\s+/g, '')}@finable`,
        accessibilityMode: formData.accessibilityMode || 'visual',
        accountNumber: 'FIN' + Math.floor(Math.random() * 1000000000),
        memberSince: new Date().toLocaleDateString()
      };
      localStorage.setItem('token', response.data.token);
      localStorage.setItem('user', JSON.stringify(userData));
      try {
        localStorage.setItem(`user:${userData.email}`, JSON.stringify(userData));
        localStorage.setItem('currentUserEmail', userData.email);
      } catch {}

      setSuccess(true);
      speak("Account created successfully! Redirecting to dashboard.");

      setTimeout(() => {
        navigate('/dashboard');
      }, 2000);
    } catch (error) {
      console.error('Signup error:', error);
      if (error.response?.status === 401) {
        // Token expired or invalid, redirect to login
        navigate('/login');
        return;
      }
      setErrors({
        submit: error.response?.data?.error || 'Failed to create account. Please try again.'
      });
    } finally {
      setLoading(false);
    }
  };

  const renderStepContent = (step) => {
    switch (step) {
      case 0:
        return (
          <Grid container spacing={3}>
            <Grid item xs={12}>
              <TextField
                fullWidth
                placeholder="Full Name"
                value={formData.fullName}
                onChange={handleInputChange('fullName')}
                error={!!errors.fullName}
                helperText={errors.fullName}
                InputProps={{
                  startAdornment: <Person sx={{ mr: 1, color: '#1e293b' }} />
                }}
                aria-label="Full name"
                className="glass-input"
                sx={{
                  '& .MuiOutlinedInput-root': {
                    '& fieldset': {
                      border: 'none',
                    },
                  },
                  '& .MuiInputBase-input': {
                    paddingLeft: '48px !important'
                  },
                  '& .MuiFormHelperText-root': {
                    color: '#d32f2f !important', // Explicit red color
                    fontSize: '0.875rem',
                    fontWeight: 400
                  }
                }}
              />
            </Grid>
            <Grid item xs={12}>
              <TextField
                fullWidth
                placeholder="Phone Number"
                value={formData.phoneNumber}
                onChange={handleInputChange('phoneNumber')}
                error={!!errors.phoneNumber}
                helperText={errors.phoneNumber}
                InputProps={{
                  startAdornment: <Phone sx={{ mr: 1, color: '#1e293b' }} />
                }}
                aria-label="Phone number"
                className="glass-input"
                sx={{
                  '& .MuiOutlinedInput-root': {
                    '& fieldset': {
                      border: 'none',
                    },
                  },
                  '& .MuiInputBase-input': {
                    paddingLeft: '48px !important'
                  },
                  '& .MuiFormHelperText-root': {
                    color: '#d32f2f !important', // Explicit red color
                    fontSize: '0.875rem',
                    fontWeight: 400
                  }
                }}
              />
            </Grid>
            <Grid item xs={12}>
              <TextField
                fullWidth
                placeholder="Email"
                type="email"
                value={formData.email}
                onChange={handleInputChange('email')}
                error={!!errors.email}
                helperText={errors.email}
                InputProps={{
                  startAdornment: <Email sx={{ mr: 1, color: '#1e293b' }} />
                }}
                aria-label="Email address"
                className="glass-input"
                sx={{
                  '& .MuiOutlinedInput-root': {
                    '& fieldset': {
                      border: 'none',
                    },
                  },
                  '& .MuiInputBase-input': {
                    paddingLeft: '48px !important'
                  },
                  '& .MuiFormHelperText-root': {
                    color: '#d32f2f !important', // Explicit red color
                    fontSize: '0.875rem',
                    fontWeight: 400
                  }
                }}
              />
            </Grid>
            <Grid item xs={12}>
              <TextField
                fullWidth
                placeholder="Password"
                type="password"
                value={formData.password}
                onChange={handleInputChange('password')}
                error={!!errors.password}
                helperText={errors.password}
                InputProps={{
                  startAdornment: <Lock sx={{ mr: 1, color: '#1e293b' }} />
                }}
                aria-label="Password"
                className="glass-input"
                sx={{
                  '& .MuiOutlinedInput-root': {
                    '& fieldset': {
                      border: 'none',
                    },
                  },
                  '& .MuiInputBase-input': {
                    paddingLeft: '48px !important'
                  },
                  '& .MuiFormHelperText-root': {
                    color: '#d32f2f !important', // Explicit red color
                    fontSize: '0.875rem',
                    fontWeight: 400
                  }
                }}
              />
            </Grid>
            <Grid item xs={12}>
              <TextField
                fullWidth
                placeholder="Confirm Password"
                type="password"
                value={formData.confirmPassword}
                onChange={handleInputChange('confirmPassword')}
                error={!!errors.confirmPassword}
                helperText={errors.confirmPassword}
                InputProps={{
                  startAdornment: <Lock sx={{ mr: 1, color: '#1e293b' }} />
                }}
                aria-label="Confirm password"
                className="glass-input"
                sx={{
                  '& .MuiOutlinedInput-root': {
                    '& fieldset': {
                      border: 'none',
                    },
                  },
                  '& .MuiInputBase-input': {
                    paddingLeft: '48px !important'
                  },
                  '& .MuiFormHelperText-root': {
                    color: '#d32f2f !important', // Explicit red color
                    fontSize: '0.875rem',
                    fontWeight: 400
                  }
                }}
              />
            </Grid>
            <Grid item xs={12}>
              <FormControlLabel
                control={
                  <Checkbox
                    checked={formData.agreedToTerms}
                    onChange={(e) => setFormData(prev => ({ ...prev, agreedToTerms: e.target.checked }))}
                    color="primary"
                    sx={{
                      '&.Mui-checked': {
                        color: '#667eea',
                        '& .MuiSvgIcon-root': {
                          color: '#667eea',
                        }
                      },
                      '& .MuiSvgIcon-root': {
                        fontSize: '1.5rem',
                        background: 'rgba(255, 255, 255, 0.9)',
                        borderRadius: '4px',
                        padding: '2px',
                        boxShadow: '0 2px 8px rgba(0, 0, 0, 0.1)',
                      },
                      '&:hover .MuiSvgIcon-root': {
                        background: 'rgba(102, 126, 234, 0.1)',
                        boxShadow: '0 4px 12px rgba(102, 126, 234, 0.2)',
                      }
                    }}
                  />
                }
                label="I agree to the Terms of Service and Privacy Policy"
                sx={{
                  '& .MuiFormControlLabel-label': {
                    fontSize: preferences.fontSize === 'large' ? '1.1rem' : '1rem'
                  }
                }}
              />
              {errors.agreedToTerms && (
                <Typography variant="caption" color="error" sx={{ display: 'block', mt: 1 }}>
                  {errors.agreedToTerms}
                </Typography>
              )}
            </Grid>
          </Grid>
        );
      case 1:
        return (
          <Box>
            <Typography variant="h6" gutterBottom sx={{ fontWeight: 600 }}>
              Choose Your Accessibility Preferences
            </Typography>
            <Typography variant="body2" color="text.secondary" sx={{ mb: 4 }}>
              Select the accessibility option that best suits your needs. You can change this later in your profile.
            </Typography>

            <Grid container spacing={3}>
              {[
                {
                  id: 'visual',
                  title: 'Visual Assistance',
                  description: 'Voice-first interface with screen reader support and high contrast modes',
                  icon: <Visibility fontSize="large" />,
                  color: '#667eea',
                  bgColor: 'rgba(102, 126, 234, 0.1)',
                  borderColor: 'rgba(102, 126, 234, 0.3)'
                },
                {
                  id: 'hearing',
                  title: 'Hearing Assistance',
                  description: 'Text-based communication, captions, and visual banking alternatives',
                  icon: <Hearing fontSize="large" />,
                  color: '#ec4899',
                  bgColor: 'rgba(236, 72, 153, 0.1)',
                  borderColor: 'rgba(236, 72, 153, 0.3)'
                },
                {
                  id: 'motor',
                  title: 'Motor Assistance',
                  description: 'Gesture controls, voice commands, and adaptive interface',
                  icon: <Accessible fontSize="large" />,
                  color: '#10b981',
                  bgColor: 'rgba(16, 185, 129, 0.1)',
                  borderColor: 'rgba(16, 185, 129, 0.3)'
                },
                {
                  id: 'cognitive',
                  title: 'Simplified Interface',
                  description: 'Streamlined design with clear instructions and reduced complexity',
                  icon: <Psychology fontSize="large" />,
                  color: '#f59e0b',
                  bgColor: 'rgba(245, 158, 11, 0.1)',
                  borderColor: 'rgba(245, 158, 11, 0.3)'
                },
                {
                  id: 'mobility',
                  title: 'Mobility Assistance',
                  description: 'Simplified online banking with larger buttons, easier navigation, and reduced complexity for motor impairments',
                  icon: <Elderly fontSize="large" />,
                  color: '#8b5cf6',
                  bgColor: 'rgba(139, 92, 246, 0.1)',
                  borderColor: 'rgba(139, 92, 246, 0.3)'
                },
                {
                  id: 'custom',
                  title: 'Custom Preferences',
                  description: 'Personalized settings tailored to your specific accessibility needs',
                  icon: <Settings fontSize="large" />,
                  color: '#6b7280',
                  bgColor: 'rgba(107, 114, 128, 0.1)',
                  borderColor: 'rgba(107, 114, 128, 0.3)'
                }
              ].map((option) => (
                <Grid item xs={12} sm={6} md={4} key={option.id}>
                  <Card
                    className="glass-card"
                    onClick={() => setFormData(prev => ({ ...prev, accessibilityMode: option.id }))}
                    sx={{
                      height: '100%',
                      cursor: 'pointer',
                      position: 'relative',
                      border: 'none',
                      transition: 'all 0.3s cubic-bezier(0.4, 0, 0.2, 1)',
                      '&:hover': {
                        transform: 'translateY(-4px)'
                      }
                    }}
                  >
                    <CardContent sx={{ textAlign: 'center', p: 3 }}>
                      <Box
                        sx={{
                          mb: 2,
                          p: 2,
                          borderRadius: '50%',
                          background: 'rgba(255, 255, 255, 0.9)',
                          color: option.color,
                          width: 80,
                          height: 80,
                          display: 'flex',
                          alignItems: 'center',
                          justifyContent: 'center',
                          mx: 'auto',
                          boxShadow: '0 8px 32px rgba(0, 0, 0, 0.1)',
                          transition: 'all 0.3s ease',
                          '&:hover': {
                            transform: 'scale(1.1)',
                            background: 'rgba(255, 255, 255, 0.95)',
                            boxShadow: '0 12px 40px rgba(0, 0, 0, 0.15)'
                          }
                        }}
                      >
                        {option.icon}
                      </Box>
                      <Typography
                        variant="h6"
                        gutterBottom
                        sx={{
                          fontSize: preferences.fontSize === 'large' ? '1.2rem' : '1.1rem',
                          fontWeight: 700,
                          color: '#ffffff'
                        }}
                      >
                        {option.title}
                      </Typography>
                      <Typography
                        variant="body2"
                        sx={{
                          fontSize: preferences.fontSize === 'large' ? '1rem' : '0.9rem',
                          lineHeight: 1.5,
                          color: 'rgba(255,255,255,0.9)'
                        }}
                      >
                        {option.description}
                      </Typography>
                    </CardContent>
                  </Card>
                </Grid>
              ))}
            </Grid>

            {formData.accessibilityMode && (
              <Alert
                severity="info"
                sx={{
                  mt: 3,
                  background: 'rgba(102, 126, 234, 0.1)',
                  border: '1px solid rgba(102, 126, 234, 0.3)',
                  borderRadius: 2
                }}
              >
                Selected: <strong>{[
                  'Visual Assistance',
                  'Hearing Assistance',
                  'Motor Assistance',
                  'Simplified Interface',
                  'Mobility Assistance',
                  'Custom Preferences'
                ][['visual', 'hearing', 'motor', 'cognitive', 'mobility', 'custom'].indexOf(formData.accessibilityMode)]}</strong>
                <br />
                Based on your selection, we'll customize the interface and features to best suit your needs.
              </Alert>
            )}
          </Box>
        );
      default:
        return null;
    }
  };

  if (success) {
    return (
      <Container maxWidth="md" sx={{ mt: 8 }}>
        <Card className="glass-card" sx={{ textAlign: 'center', p: 4, border: 'none' }}>
          <CheckCircle sx={{ fontSize: 80, color: 'success.main', mb: 3 }} />
          <Typography variant="h4" gutterBottom sx={{ fontWeight: 600 }}>
            Account Created Successfully! 🎉
          </Typography>
          <Typography variant="body1" color="text.secondary" sx={{ mb: 3 }}>
            Welcome to FinAble! Redirecting to your dashboard...
          </Typography>
          <LinearProgress sx={{ borderRadius: 2, mb: 2 }} />
        </Card>
      </Container>
    );
  }

  return (
    <Container maxWidth="md" sx={{ mt: 4 }}>
      <Button
        startIcon={<ArrowBack />}
        onClick={() => navigate('/')}
        sx={{ mb: 2 }}
        aria-label="Back to home"
        className="glass-button"
      >
        Back to Home
      </Button>

      <Card className="glass-card" sx={{ maxWidth: 720, width: '100%', mx: 'auto', border: 'none' }}>
        <CardContent>
          <Box sx={{ textAlign: 'center', mb: 4 }}>
            <Typography
              variant="h3"
              component="h1"
              gutterBottom
              sx={{
                fontSize: preferences.fontSize === 'large' ? '2.5rem' : '2rem',
                fontWeight: 800,
                color: '#ffffff'
              }}
            >
              Create Your FinAble Account
            </Typography>
            <Typography variant="body1" sx={{ color: 'rgba(255,255,255,0.9)' }}>
              Join the accessible banking revolution
            </Typography>
          </Box>

          <Stepper activeStep={activeStep} sx={{ mb: 4, color: '#ffffff',
            '& .MuiStepIcon-root': { color: 'rgba(255,255,255,0.6)' },
            '& .MuiStepIcon-root.Mui-active': { color: '#ffffff' },
            '& .MuiStepIcon-root.Mui-completed': { color: '#10b981' },
            '& .MuiStepConnector-line': { borderColor: 'rgba(255,255,255,0.3)' }
          }}>
            {steps.map((label) => (
              <Step key={label}>
                <StepLabel sx={{
                  '& .MuiStepLabel-label': {
                    fontSize: preferences.fontSize === 'large' ? '1.1rem' : '1rem',
                    fontWeight: 600,
                    color: '#ffffff'
                  }
                }}>
                  {label}
                </StepLabel>
              </Step>
            ))}
          </Stepper>

          <Box sx={{ mt: 4, mb: 4, minHeight: '400px', p: 3, position: 'relative', zIndex: 1, pointerEvents: 'auto' }}>
            {loading && (
              <Box sx={{ mb: 3 }}>
                <LinearProgress sx={{ borderRadius: 2 }} />
                <Typography variant="body2" sx={{ mt: 1, color: 'rgba(255,255,255,0.8)' }}>
                  Creating your account...
                </Typography>
              </Box>
            )}
            {renderStepContent(activeStep)}
          </Box>

          {errors.submit && (
            <Alert
              severity="error"
              sx={{
                mb: 2,
                background: 'rgba(211, 47, 47, 0.1)',
                border: '1px solid rgba(211, 47, 47, 0.3)',
                borderRadius: 2
              }}
            >
              {errors.submit}
            </Alert>
          )}

          <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', position: 'relative', zIndex: 5 }}>
            <Button
              disabled={activeStep === 0 || loading}
              onClick={handleBack}
              variant="outlined"
              className="glass-button"
              sx={{
                borderRadius: 2,
                position: 'relative',
                zIndex: 10
              }}
            >
              Back
            </Button>
            <Button
              variant="contained"
              onClick={() => {
                console.log('Next button clicked manually');
                handleNext();
              }}
              disabled={loading}
              className="glass-button"
              sx={{
                minWidth: 150,
                background: 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)',
                borderRadius: 2,
                fontWeight: 600,
                position: 'relative',
                zIndex: 10,
                '&:hover': {
                  background: 'linear-gradient(135deg, #5a67d8 0%, #805ad5 100%)',
                }
              }}
            >
              {loading ? 'Creating...' : (activeStep === steps.length - 1 ? 'Create Account' : 'Next')}
            </Button>
          </Box>

          <Box sx={{ mt: 3, textAlign: 'center' }}>
            <Typography variant="body2">
              Already have an account?{' '}
              <Link
                component="button"
                variant="body2"
                onClick={() => navigate('/login')}
                sx={{
                  color: 'primary.main',
                  textDecoration: 'none',
                  fontWeight: 600,
                  cursor: 'pointer',
                  pointerEvents: 'auto',
                  zIndex: 10,
                  '&:hover': {
                    textDecoration: 'underline'
                  }
                }}
              >
                Sign In
              </Link>
            </Typography>
          </Box>
        </CardContent>
      </Card>
    </Container>
  );
};

export default SignUp;
