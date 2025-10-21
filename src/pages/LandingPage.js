import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  Box,
  Container,
  Typography,
  Button,
  Card,
  CardContent,
  Grid,
  IconButton,
  AppBar,
  Toolbar,
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
  Fab
} from '@mui/material';
import {
  Accessibility,
  VolumeUp,
  Contrast,
  TextFields,
  Mic,
  Payment,
  Support,
  Star,
  Visibility,
  Accessible,
  Elderly,
  Hearing,
  Help,
  Info
} from '@mui/icons-material';
import { useAccessibility } from '../contexts/AccessibilityContext';

const LandingPage = () => {
  const navigate = useNavigate();
  const { preferences, updatePreference, speak } = useAccessibility();
  const [helpDialogOpen, setHelpDialogOpen] = useState(false);
  const [aboutDialogOpen, setAboutDialogOpen] = useState(false);

  const handleNarratePage = () => {
    speak("Welcome to FinAble. FinAble is an inclusive digital banking assistant designed for differently-abled users. We provide voice-driven, accessible banking operations with features like visual assistance, mobility assistance, elderly assistance, and hearing assistance. Get started by clicking the Get Started button or Sign In if you already have an account.");
  };

  const toggleHighContrast = () => {
    updatePreference('highContrast', !preferences.highContrast);
  };

  const features = [
    {
      icon: <Visibility fontSize="large" />,
      title: "Visual Assistance",
      description: "Voice-first interface with screen reader support and high contrast modes",
      gradient: "linear-gradient(135deg, #667eea 0%, #764ba2 100%)"
    },
    {
      icon: <Accessible fontSize="large" />,
      title: "Mobility Assistance",
      description: "Doorstep banking services and remote support for mobility challenges",
      gradient: "linear-gradient(135deg, #f093fb 0%, #f5576c 100%)"
    },
    {
      icon: <Elderly fontSize="large" />,
      title: "Elderly Assistance",
      description: "Simplified interface with larger text, voice guidance, and patience mode",
      gradient: "linear-gradient(135deg, #4facfe 0%, #00f2fe 100%)"
    },
    {
      icon: <Hearing fontSize="large" />,
      title: "Hearing Assistance",
      description: "Text-based communication, captions, and visual banking alternatives",
      gradient: "linear-gradient(135deg, #43e97b 0%, #38f9d7 100%)"
    }
  ];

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
          overflow: 'hidden'
        }}
      >
        {/* Enhanced floating particles */}
        <Box
          className="floating-element"
          sx={{
            position: 'absolute',
            top: '15%',
            left: '8%',
            width: 120,
            height: 120,
            borderRadius: '50%',
            background: 'radial-gradient(circle, rgba(102, 126, 234, 0.15) 0%, rgba(147, 51, 234, 0.1) 50%, transparent 100%)',
            filter: 'blur(40px)',
            animation: 'float 6s ease-in-out infinite'
          }}
        />
        <Box
          className="floating-element"
          sx={{
            position: 'absolute',
            top: '25%',
            right: '12%',
            width: 80,
            height: 80,
            borderRadius: '50%',
            background: 'radial-gradient(circle, rgba(16, 185, 129, 0.15) 0%, rgba(59, 130, 246, 0.1) 50%, transparent 100%)',
            filter: 'blur(30px)',
            animation: 'float 8s ease-in-out infinite reverse'
          }}
        />
        <Box
          className="floating-element"
          sx={{
            position: 'absolute',
            top: '45%',
            left: '15%',
            width: 100,
            height: 100,
            borderRadius: '50%',
            background: 'radial-gradient(circle, rgba(245, 158, 11, 0.15) 0%, rgba(236, 72, 153, 0.1) 50%, transparent 100%)',
            filter: 'blur(35px)',
            animation: 'float 7s ease-in-out infinite'
          }}
        />
        <Box
          className="floating-element"
          sx={{
            position: 'absolute',
            bottom: '25%',
            right: '20%',
            width: 90,
            height: 90,
            borderRadius: '50%',
            background: 'radial-gradient(circle, rgba(139, 92, 246, 0.15) 0%, rgba(16, 185, 129, 0.1) 50%, transparent 100%)',
            filter: 'blur(25px)',
            animation: 'float 9s ease-in-out infinite reverse'
          }}
        />
        <Box
          className="floating-element"
          sx={{
            position: 'absolute',
            bottom: '15%',
            left: '25%',
            width: 110,
            height: 110,
            borderRadius: '50%',
            background: 'radial-gradient(circle, rgba(236, 72, 153, 0.15) 0%, rgba(245, 158, 11, 0.1) 50%, transparent 100%)',
            filter: 'blur(45px)',
            animation: 'float 5s ease-in-out infinite'
          }}
        />

        {/* Geometric shapes for extra visual interest */}
        <Box
          sx={{
            position: 'absolute',
            top: '35%',
            right: '5%',
            width: 60,
            height: 60,
            background: 'linear-gradient(45deg, rgba(102, 126, 234, 0.1), rgba(147, 51, 234, 0.05))',
            transform: 'rotate(45deg)',
            borderRadius: 2,
            animation: 'rotate 15s linear infinite'
          }}
        />
        <Box
          sx={{
            position: 'absolute',
            bottom: '40%',
            left: '5%',
            width: 40,
            height: 40,
            background: 'linear-gradient(45deg, rgba(16, 185, 129, 0.1), rgba(59, 130, 246, 0.05))',
            borderRadius: '50%',
            animation: 'pulse 4s ease-in-out infinite'
          }}
        />
        <Box
          sx={{
            position: 'absolute',
            top: '55%',
            left: '45%',
            width: 50,
            height: 50,
            background: 'linear-gradient(45deg, rgba(245, 158, 11, 0.1), rgba(236, 72, 153, 0.05))',
            transform: 'rotate(30deg)',
            borderRadius: 1,
            animation: 'floatRotate 12s ease-in-out infinite'
          }}
        />
      </Box>

      {/* Accessibility Controls */}
      <AppBar
        position="fixed"
        elevation={0}
        className="appbar-glass"
        sx={{
          borderRadius: 0,
          '&:hover': {
            transform: 'none',
            backgroundColor: 'transparent'
          }
        }}
      >
        <Toolbar>
          <Typography
            variant="h6"
            component="div"
            sx={{
              flexGrow: 1,
              fontWeight: 800,
              color: '#ffffff'
            }}
          >
            FinAble
          </Typography>
          <Box sx={{ display: 'flex', gap: 1 }}>
            <IconButton
              className="glass-accessibility-toggle"
              onClick={() => setHelpDialogOpen(true)}
              aria-label="Help and Contact Information"
            >
              <Help />
            </IconButton>
            <IconButton
              className="glass-accessibility-toggle"
              onClick={() => setAboutDialogOpen(true)}
              aria-label="About FinAble"
            >
              <Info />
            </IconButton>
          </Box>
        </Toolbar>
      </AppBar>

      {/* Hero Section */}
      <Container maxWidth="lg" sx={{ mt: 12, pt: 4 }}>
        <Box sx={{ textAlign: 'center', py: 8, position: 'relative' }}>
          {/* Animated Hero Background */}
          <Box
            sx={{
              position: 'absolute',
              top: '-50%',
              left: '-50%',
              width: '200%',
              height: '200%',
              background: 'radial-gradient(circle, rgba(102, 126, 234, 0.1) 0%, rgba(147, 51, 234, 0.05) 50%, transparent 100%)',
              animation: 'heroPulse 4s ease-in-out infinite',
              borderRadius: '50%',
              zIndex: -1
            }}
          />

          <Box className="glass-fade-in">
            {/* Animated Title */}
            <Box sx={{ position: 'relative', mb: 4 }}>
              <Typography
                variant="h1"
                component="h1"
                gutterBottom
                sx={{
                  fontSize: preferences.fontSize === 'large' ? '4.5rem' : '3.5rem',
                  mb: 4,
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  gap: 3,
                  fontWeight: 900,
                  color: '#ffffff',
                  textShadow: '0 4px 10px rgba(0, 0, 0, 0.35)',
                  animation: 'titleFloat 3s ease-in-out infinite'
                }}
              >
                <Accessibility sx={{
                  fontSize: 'inherit',
                  color: '#667eea',
                  filter: 'drop-shadow(0 4px 8px rgba(102, 126, 234, 0.3))',
                  animation: 'iconBounce 2s ease-in-out infinite'
                }} />
                FinAble
              </Typography>

              {/* Animated subtitle */}
              <Typography
                variant="h2"
                component="p"
                sx={{
                  mb: 6,
                  fontSize: preferences.fontSize === 'large' ? '2.2rem' : '1.7rem',
                  maxWidth: 900,
                  mx: 'auto',
                  fontWeight: 500,
                  color: 'rgba(255,255,255,0.95)',
                  lineHeight: 1.3,
                  textShadow: '0 2px 6px rgba(0,0,0,0.35)',
                  animation: 'subtitleFadeIn 2s ease-out 0.5s both'
                }}
              >
                Revolutionary <Box component="span" sx={{ color: 'rgba(255,255,255,1)', fontWeight: 700 }}>accessible banking</Box> for <strong style={{ color: '#ffffff' }}>everyone</strong>, designed with ❤️ for differently-abled users
              </Typography>
            </Box>

            {/* Enhanced CTA Buttons */}
            <Box sx={{ display: 'flex', gap: 3, justifyContent: 'center', flexWrap: 'wrap', mb: 4 }}>
              <Button
                variant="contained"
                size="large"
                onClick={() => navigate('/signup')}
                className="glass-button"
                sx={{
                  minWidth: 220,
                  py: 2.5,
                  fontSize: preferences.fontSize === 'large' ? '1.3rem' : '1.1rem',
                  position: 'relative',
                  overflow: 'hidden',
                  background: 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)',
                  borderRadius: 4,
                  fontWeight: 700,
                  boxShadow: '0 8px 25px rgba(102, 126, 234, 0.4)',
                  transition: 'all 0.3s cubic-bezier(0.4, 0, 0.2, 1)',
                  '&::before': {
                    content: '""',
                    position: 'absolute',
                    top: 0,
                    left: '-100%',
                    width: '100%',
                    height: '100%',
                    background: 'linear-gradient(90deg, transparent, rgba(255,255,255,0.3), transparent)',
                    transition: 'left 0.5s',
                  },
                  '&:hover::before': {
                    left: '100%',
                  },
                  '&:hover': {
                    background: 'linear-gradient(135deg, #5a67d8 0%, #6b46c1 100%)',
                    transform: 'translateY(-3px) scale(1.02)',
                    boxShadow: '0 15px 35px rgba(102, 126, 234, 0.5)',
                  },
                  '&:active': {
                    transform: 'translateY(-1px) scale(0.98)',
                    boxShadow: '0 8px 20px rgba(102, 126, 234, 0.4)',
                  }
                }}
              >
                Get started free
              </Button>
              <Button
                variant="outlined"
                size="large"
                onClick={() => navigate('/login')}
                className="glass-button"
                sx={{
                  minWidth: 220,
                  py: 2.5,
                  fontSize: preferences.fontSize === 'large' ? '1.3rem' : '1.1rem',
                  border: '2px solid',
                  borderColor: 'rgba(102, 126, 234, 0.7)',
                  borderRadius: 4,
                  fontWeight: 600,
                  color: '#667eea',
                  background: 'rgba(255, 255, 255, 0.05)',
                  backdropFilter: 'blur(20px)',
                  transition: 'all 0.3s cubic-bezier(0.4, 0, 0.2, 1)',
                  position: 'relative',
                  overflow: 'hidden',
                  '&::after': {
                    content: '""',
                    position: 'absolute',
                    top: 0,
                    left: 0,
                    width: '100%',
                    height: '100%',
                    background: 'linear-gradient(135deg, rgba(102, 126, 234, 0.1), rgba(118, 75, 162, 0.1))',
                    opacity: 0,
                    transition: 'opacity 0.3s',
                  },
                  '&:hover::after': {
                    opacity: 1,
                  },
                  '&:hover': {
                    borderColor: '#667eea',
                    background: 'rgba(102, 126, 234, 0.1)',
                    color: '#5a67d8',
                    transform: 'translateY(-3px)',
                    boxShadow: '0 12px 30px rgba(102, 126, 234, 0.3)',
                  },
                  '&:active': {
                    transform: 'translateY(-1px)',
                  }
                }}
              >
                Sign in
              </Button>
            </Box>

            {/* Trust indicators */}
            <Box sx={{
              display: 'flex',
              justifyContent: 'center',
              alignItems: 'center',
              gap: 4,
              mt: 4,
              opacity: 0.95,
              animation: 'trustFadeIn 2s ease-out 1s both'
            }}>
              <Box sx={{ textAlign: 'center' }}>
                <Typography variant="h4" sx={{ fontWeight: 800, color: '#ffffff' }}>10K+</Typography>
                <Typography variant="body2" sx={{ color: 'rgba(255,255,255,0.9)' }}>Happy Users</Typography>
              </Box>
              <Box sx={{ textAlign: 'center' }}>
                <Typography variant="h4" sx={{ fontWeight: 800, color: '#ffffff' }}>50+</Typography>
                <Typography variant="body2" sx={{ color: 'rgba(255,255,255,0.9)' }}>Partner Banks</Typography>
              </Box>
              <Box sx={{ textAlign: 'center' }}>
                <Typography variant="h4" sx={{ fontWeight: 800, color: '#ffffff' }}>24/7</Typography>
                <Typography variant="body2" sx={{ color: 'rgba(255,255,255,0.9)' }}>Support</Typography>
              </Box>
            </Box>
          </Box>
        </Box>

        {/* Features Section */}
        <Box className="glass-fade-in" sx={{ py: 8 }}>
          <Typography
            variant="h3"
            textAlign="center"
            gutterBottom
            sx={{
              mb: 6,
              fontSize: preferences.fontSize === 'large' ? '2.5rem' : '2rem'
            }}
          >
            Amazing Features
          </Typography>

          <Grid container spacing={4}>
            {features.map((feature, index) => (
              <Grid item xs={12} sm={6} md={3} key={index}>
                <Card
                  className="glass-card"
                  sx={{
                    height: '100%',
                    position: 'relative',
                    overflow: 'hidden',
                    transition: 'all 0.3s cubic-bezier(0.4, 0, 0.2, 1)'
                  }}
                >
                  <CardContent sx={{ flexGrow: 1, textAlign: 'center', p: 4 }}>
                    <Box
                      sx={{
                        mb: 3,
                        p: 2,
                        borderRadius: '50%',
                        background: 'rgba(255, 255, 255, 0.9)',
                        backdropFilter: 'blur(16px)',
                        border: '1px solid rgba(255, 255, 255, 0.3)',
                        color: '#1e293b',
                        width: 80,
                        height: 80,
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'center',
                        mx: 'auto',
                        boxShadow: '0 8px 32px rgba(0, 0, 0, 0.1)',
                        transform: 'scale(1)',
                        transition: 'all 0.3s ease',
                        '&:hover': {
                          transform: 'scale(1.1) rotate(5deg)',
                          background: 'rgba(255, 255, 255, 0.95)',
                          boxShadow: '0 12px 40px rgba(0, 0, 0, 0.15)'
                        }
                      }}
                    >
                      {feature.icon}
                    </Box>
                    <Typography
                      variant="h5"
                      component="h3"
                      gutterBottom
                      sx={{
                        fontSize: preferences.fontSize === 'large' ? '1.5rem' : '1.25rem',
                        fontWeight: 600
                      }}
                    >
                      {feature.title}
                    </Typography>
                    <Typography
                      variant="body1"
                      sx={{
                        fontSize: preferences.fontSize === 'large' ? '1.1rem' : '1rem',
                        lineHeight: 1.6
                      }}
                    >
                      {feature.description}
                    </Typography>
                    <Box sx={{ mt: 2, display: 'flex', justifyContent: 'center' }}>
                      {[...Array(5)].map((_, i) => (
                        <Star key={i} sx={{ color: '#fbbf24', fontSize: 16 }} />
                      ))}
                    </Box>
                  </CardContent>
                </Card>
              </Grid>
            ))}
          </Grid>
        </Box>

        {/* Testimonials Section */}
        <Box className="glass-fade-in" sx={{ py: 8 }}>
          <Typography
            variant="h3"
            textAlign="center"
            gutterBottom
            sx={{
              mb: 6,
              fontSize: preferences.fontSize === 'large' ? '2.5rem' : '2rem',
              fontWeight: 700,
              color: '#ffffff'
            }}
          >
            What Our Users Say
          </Typography>

          <Grid container spacing={4}>
            {[
              {
                name: "Sarah Johnson",
                role: "Visually Impaired User",
                content: "FinAble has completely transformed my banking experience. The voice guidance makes everything so accessible!",
                avatar: "SJ",
                rating: 5
              },
              {
                name: "Michael Chen",
                role: "Mobility Assistance User",
                content: "The doorstep banking service is a game-changer. I can manage my finances without leaving home.",
                avatar: "MC",
                rating: 5
              },
              {
                name: "Margaret Williams",
                role: "Senior Citizen",
                content: "The large text and simple interface make banking stress-free. The patience mode is incredibly helpful.",
                avatar: "MW",
                rating: 5
              }
            ].map((testimonial, index) => (
              <Grid item xs={12} md={4} key={index}>
                <Card
                  className="glass-card"
                  sx={{
                    height: '100%',
                    position: 'relative',
                    transition: 'all 0.3s cubic-bezier(0.4, 0, 0.2, 1)'
                  }}
                >
                  <CardContent sx={{ p: 4, textAlign: 'center' }}>
                    {/* Avatar */}
                    <Box
                      sx={{
                        width: 80,
                        height: 80,
                        borderRadius: '50%',
                        background: 'linear-gradient(135deg, #10b981 0%, #059669 100%)',
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'center',
                        mx: 'auto',
                        mb: 3,
                        fontSize: '2rem',
                        fontWeight: 700,
                        color: 'white'
                      }}
                    >
                      {testimonial.avatar}
                    </Box>

                    {/* Rating */}
                    <Box sx={{ display: 'flex', justifyContent: 'center', mb: 2 }}>
                      {[...Array(testimonial.rating)].map((_, i) => (
                        <Star key={i} sx={{ color: '#fbbf24', fontSize: 20 }} />
                      ))}
                    </Box>

                    {/* Testimonial Content */}
                    <Typography
                      variant="body1"
                      sx={{
                        mb: 3,
                        fontSize: preferences.fontSize === 'large' ? '1.1rem' : '1rem',
                        lineHeight: 1.6,
                        fontStyle: 'italic',
                        color: 'rgba(255,255,255,0.9)'
                      }}
                    >
                      "{testimonial.content}"
                    </Typography>

                    {/* Name and Role */}
                    <Box>
                      <Typography
                        variant="h6"
                        sx={{
                          fontSize: preferences.fontSize === 'large' ? '1.2rem' : '1.1rem',
                          fontWeight: 600,
                          color: '#ffffff',
                          mb: 1
                        }}
                      >
                        {testimonial.name}
                      </Typography>
                      <Typography
                        variant="body2"
                        sx={{
                          color: 'rgba(255,255,255,0.8)',
                          fontSize: preferences.fontSize === 'large' ? '1rem' : '0.9rem'
                        }}
                      >
                        {testimonial.role}
                      </Typography>
                    </Box>
                  </CardContent>
                </Card>
              </Grid>
            ))}
          </Grid>
        </Box>

        {/* CTA Section */}
        <Box className="glass-fade-in" sx={{ textAlign: 'center', py: 8 }}>
          <Card className="glass-card" sx={{ maxWidth: 600, mx: 'auto', p: 4 }}>
            <Typography
              variant="h4"
              component="h2"
              gutterBottom
              sx={{
                fontSize: preferences.fontSize === 'large' ? '2.5rem' : '2rem',
                mb: 3
              }}
            >
              Ready to Experience the Future?
            </Typography>
            <Typography
              variant="h6"
              component="p"
              sx={{
                mb: 4,
                fontSize: preferences.fontSize === 'large' ? '1.5rem' : '1.25rem',
                color: 'text.secondary'
              }}
            >
              Join thousands of users who trust FinAble for their accessible banking needs
            </Typography>
            <Button
              variant="contained"
              size="large"
              onClick={() => navigate('/signup')}
              sx={{
                minWidth: 250,
                py: 2,
                fontSize: preferences.fontSize === 'large' ? '1.2rem' : '1rem',
                background: 'linear-gradient(135deg, #10b981 0%, #059669 100%)',
                borderRadius: 3,
                position: 'relative',
                overflow: 'hidden',
                '&::after': {
                  content: '""',
                  position: 'absolute',
                  top: 0,
                  left: '-100%',
                  width: '100%',
                  height: '100%',
                  background: 'linear-gradient(90deg, transparent, rgba(255,255,255,0.3), transparent)',
                  animation: 'slide 2s infinite'
                }
              }}
            >
              Start Your Journey
            </Button>
          </Card>
        </Box>
      </Container>

      {/* Footer */}
      <Box sx={{ bgcolor: 'rgba(255, 255, 255, 0.1)', py: 6, mt: 8, backdropFilter: 'blur(16px)' }}>
        <Container maxWidth="lg">
          <Grid container spacing={4}>
            <Grid item xs={12} sm={6} md={3}>
              <Typography variant="h6" gutterBottom sx={{ fontWeight: 700, color: '#ffffff' }}>
                FinAble
              </Typography>
              <Typography variant="body2" sx={{ opacity: 0.9, color: 'rgba(255,255,255,0.9)' }}>
                Making digital banking accessible to everyone, regardless of ability. Built with love and innovation.
              </Typography>
            </Grid>
            <Grid item xs={12} sm={6} md={3}>
              <Typography variant="h6" gutterBottom sx={{ fontWeight: 700, color: '#ffffff' }}>
                Features
              </Typography>
              <Typography variant="body2" sx={{ opacity: 0.9, color: 'rgba(255,255,255,0.9)' }}>
                • Visual Assistance<br />
                • Mobility Assistance<br />
                • Elderly Assistance<br />
                • Hearing Assistance
              </Typography>
            </Grid>
            <Grid item xs={12} sm={6} md={3}>
              <Typography variant="h6" gutterBottom sx={{ fontWeight: 700, color: '#ffffff' }}>
                Support
              </Typography>
              <Typography variant="body2" sx={{ opacity: 0.9, color: 'rgba(255,255,255,0.9)' }}>
                • Help Center<br />
                • Contact Us<br />
                • Accessibility Guide<br />
                • Privacy Policy
              </Typography>
            </Grid>
            <Grid item xs={12} sm={6} md={3}>
              <Typography variant="h6" gutterBottom sx={{ fontWeight: 700, color: '#ffffff' }}>
                Partners
              </Typography>
              <Typography variant="body2" sx={{ opacity: 0.9, color: 'rgba(255,255,255,0.9)' }}>
                • Banking Partners<br />
                • NGO Collaborations<br />
                • Accessibility Organizations
              </Typography>
            </Grid>
          </Grid>
        </Container>
      </Box>

      {/* Floating Accessibility Button */}
      <Fab
        color="primary"
        aria-label="Accessibility settings"
        className="glass"
        sx={{
          position: 'fixed',
          bottom: 24,
          right: 24,
          width: 56,
          height: 56,
          boxShadow: '0 8px 32px rgba(99, 102, 241, 0.3)'
        }}
        onClick={() => navigate('/signup')}
      >
        <Accessibility sx={{ fontSize: 28 }} />
      </Fab>

      {/* Help/Contact Dialog */}
      <Dialog
        open={helpDialogOpen}
        onClose={() => setHelpDialogOpen(false)}
        maxWidth="sm"
        fullWidth
        PaperProps={{
          className: 'glass-dialog'
        }}
      >
        <DialogTitle sx={{ fontWeight: 700, color: '#ffffff' }}>
          <Box sx={{ display: 'flex', alignItems: 'center', gap: 2 }}>
            <Help sx={{ color: '#667eea' }} />
            Help & Contact Information
          </Box>
        </DialogTitle>
        <DialogContent>
          <Box sx={{ py: 2 }}>
            <Typography variant="h6" gutterBottom sx={{ color: '#ffffff', fontWeight: 700 }}>
              Get in Touch
            </Typography>
            <Box sx={{ mb: 3 }}>
              <Typography variant="body1" sx={{ mb: 1 }}>
                <strong>Email:</strong> support@finable.com
              </Typography>
              <Typography variant="body1" sx={{ mb: 1 }}>
                <strong>Phone:</strong> +1 (555) 123-4567
              </Typography>
              <Typography variant="body1" sx={{ mb: 1 }}>
                <strong>Hours:</strong> 24/7 Support Available
              </Typography>
            </Box>

            <Typography variant="h6" gutterBottom sx={{ color: '#ffffff', fontWeight: 700 }}>
              Support Options
            </Typography>
            <Box sx={{ mb: 2 }}>
              <Typography variant="body2" sx={{ mb: 1 }}>
                • Live Chat Support
              </Typography>
              <Typography variant="body2" sx={{ mb: 1 }}>
                • Phone Support with Accessibility Features
              </Typography>
              <Typography variant="body2" sx={{ mb: 1 }}>
                • Email Support with Priority Response
              </Typography>
              <Typography variant="body2">
                • Video Call Support (Sign Language Available)
              </Typography>
            </Box>
          </Box>
        </DialogContent>
        <DialogActions>
          <Button
            onClick={() => setHelpDialogOpen(false)}
            variant="outlined"
            className="glass-button"
          >
            Close
          </Button>
        </DialogActions>
      </Dialog>

      {/* About Dialog */}
      <Dialog
        open={aboutDialogOpen}
        onClose={() => setAboutDialogOpen(false)}
        maxWidth="md"
        fullWidth
        PaperProps={{
          className: 'glass-dialog'
        }}
      >
        <DialogTitle sx={{ fontWeight: 700, color: '#ffffff' }}>
          <Box sx={{ display: 'flex', alignItems: 'center', gap: 2 }}>
            <Info sx={{ color: '#667eea' }} />
            About FinAble
          </Box>
        </DialogTitle>
        <DialogContent>
          <Box sx={{ py: 2 }}>
            <Typography variant="h6" gutterBottom sx={{ color: '#ffffff', fontWeight: 700 }}>
              Our Mission
            </Typography>
            <Typography variant="body1" sx={{ mb: 3 }}>
              FinAble is revolutionizing digital banking by making it accessible to everyone, regardless of their abilities. We believe that financial services should be inclusive, intuitive, and empowering for all users.
            </Typography>

            <Typography variant="h6" gutterBottom sx={{ color: '#ffffff', fontWeight: 700 }}>
              What We Offer
            </Typography>
            <Box sx={{ mb: 3 }}>
              <Typography variant="body2" sx={{ mb: 1 }}>
                • <strong>Visual Assistance:</strong> Voice-first interface with screen reader support
              </Typography>
              <Typography variant="body2" sx={{ mb: 1 }}>
                • <strong>Mobility Assistance:</strong> Doorstep banking and remote accessibility support
              </Typography>
              <Typography variant="body2" sx={{ mb: 1 }}>
                • <strong>Elderly Assistance:</strong> Simplified interface with larger text and patience mode
              </Typography>
              <Typography variant="body2">
                • <strong>Hearing Assistance:</strong> Text-based communication and visual alternatives
              </Typography>
            </Box>

            <Typography variant="h6" gutterBottom sx={{ color: '#ffffff', fontWeight: 700 }}>
              Technology Partners
            </Typography>
            <Typography variant="body2" sx={{ color: 'rgba(255,255,255,0.9)' }}>
              Built with cutting-edge accessibility technologies and AI-powered assistance features.
              Compatible with all major screen readers and assistive devices.
            </Typography>
          </Box>
        </DialogContent>
        <DialogActions>
          <Button
            onClick={() => setAboutDialogOpen(false)}
            variant="outlined"
            className="glass-button"
          >
            Close
          </Button>
        </DialogActions>
      </Dialog>
    </Box>
  );
};

export default LandingPage;
