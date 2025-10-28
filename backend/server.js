const express = require('express');
const mongoose = require('mongoose');
const cors = require('cors');
const helmet = require('helmet');
const morgan = require('morgan');
const rateLimit = require('express-rate-limit');
require('dotenv').config();

const authRoutes = require('./routes/auth');
const userRoutes = require('./routes/users');
const transactionRoutes = require('./routes/transactions');
const trustedContactRoutes = require('./routes/trustedContacts');

const app = express();
const PORT = process.env.PORT || 5000;

// Security middleware
app.use(helmet());

// Rate limiting
const limiter = rateLimit({
  windowMs: 15 * 60 * 1000, // 15 minutes
  max: 100, // limit each IP to 100 requests per windowMs
  message: 'Too many requests from this IP, please try again later.'
});
app.use(limiter);

// CORS configuration (allow localhost dev by default)
app.use(cors({
  origin: process.env.FRONTEND_URL ? [process.env.FRONTEND_URL] : ['http://localhost:3000', 'http://127.0.0.1:3000'],
  credentials: true
}));

// Body parsing middleware
app.use(express.json({ limit: '10mb' }));
app.use(express.urlencoded({ extended: true }));

// Logging
app.use(morgan('combined'));

// Routes
app.use('/api/auth', authRoutes);
app.use('/api/users', userRoutes);
app.use('/api/transactions', transactionRoutes);
app.use('/api/trusted-contacts', trustedContactRoutes);

// Health check
app.get('/api/health', (req, res) => {
  res.json({ status: 'OK', timestamp: new Date().toISOString() });
});

// Error handling middleware
app.use((err, req, res, next) => {
  console.error(err.stack);
  res.status(500).json({ error: 'Something went wrong!' });
});

// 404 handler
app.use('*', (req, res) => {
  res.status(404).json({ error: 'Route not found' });
});

// Connect to MongoDB (Atlas) - Optional for development
const mongoUri = process.env.MONGODB_URI || 'mongodb://localhost:27017/finable';
const jwtSecret = process.env.JWT_SECRET || 'fallback-secret-key-for-development-only';

if (!process.env.MONGODB_URI) {
  console.warn('⚠️  MONGODB_URI not set. Using local MongoDB fallback. For production, please set MONGODB_URI in .env file.');
}

if (!process.env.JWT_SECRET) {
  console.warn('⚠️  JWT_SECRET not set. Using fallback key. For production, please set JWT_SECRET in .env file.');
}

// Try to connect to MongoDB, but don't fail if it's not available
if (process.env.MONGODB_URI) {
  mongoose.connect(mongoUri, {
    useNewUrlParser: true,
    useUnifiedTopology: true,
  })
  .then(() => {
    console.log('✅ Connected to MongoDB');
    startServer();
  })
  .catch((error) => {
    console.error('❌ MongoDB connection error:', error);
    console.log('🚀 Starting server in development mode without database...');
    startServer();
  });
} else {
  console.log('🚀 Starting server in development mode without database...');
  startServer();
}

function startServer() {
  app.listen(PORT, () => {
    console.log(`🚀 FinAble Backend running on port ${PORT}`);
  });
}

module.exports = app;
