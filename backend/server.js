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

// Connect to MongoDB Atlas (required)
const mongoUri = process.env.MONGODB_URI;
const jwtSecret = process.env.JWT_SECRET || 'fallback-secret-key-for-development-only';

if (!process.env.MONGODB_URI) {
  console.error('❌ MONGODB_URI not set. Please set MONGODB_URI in .env file to connect to MongoDB Atlas.');
  console.error('   Example: MONGODB_URI=mongodb+srv://username:password@cluster.mongodb.net/finable?retryWrites=true&w=majority');
  process.exit(1);
}

if (!process.env.JWT_SECRET) {
  console.warn('⚠️  JWT_SECRET not set. Using fallback key. For production, please set JWT_SECRET in .env file.');
}

// Connect to MongoDB Atlas
mongoose.connect(mongoUri, {
  useNewUrlParser: true,
  useUnifiedTopology: true,
})
.then(() => {
  console.log('✅ Connected to MongoDB Atlas');
  startServer();
})
.catch((error) => {
  console.error('❌ MongoDB Atlas connection error:', error.message);
  console.error('   Please check your MONGODB_URI in .env file');
  console.error('   Make sure your IP address is whitelisted in MongoDB Atlas');
  process.exit(1);
});

function startServer() {
  const server = app.listen(PORT, () => {
    console.log(`🚀 FinAble Backend running on port ${PORT}`);
  });

  server.on('error', (error) => {
    if (error.code === 'EADDRINUSE') {
      console.error(`❌ Port ${PORT} is already in use.`);
      console.error(`   Please either:`);
      console.error(`   1. Stop the other process using port ${PORT}`);
      console.error(`   2. Change PORT in .env file`);
      console.error(`   3. On Windows, run: netstat -ano | findstr :${PORT} to find the process ID`);
      console.error(`      Then run: taskkill /PID <process_id> /F to kill it`);
      process.exit(1);
    } else {
      console.error('❌ Server error:', error);
      process.exit(1);
    }
  });
}

module.exports = app;
