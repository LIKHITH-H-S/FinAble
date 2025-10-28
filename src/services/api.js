import axios from 'axios';

// Create axios instance with base configuration
const api = axios.create({
  baseURL: process.env.REACT_APP_API_URL || 'http://localhost:5000/api',
  headers: {
    'Content-Type': 'application/json',
  },
});

// Request interceptor to add auth token
api.interceptors.request.use(
  (config) => {
    const token = localStorage.getItem('token');
    if (token) {
      config.headers.Authorization = `Bearer ${token}`;
    }
    return config;
  },
  (error) => {
    return Promise.reject(error);
  }
);

// Response interceptor to handle errors
api.interceptors.response.use(
  (response) => response,
  (error) => {
    if (error.response?.status === 401) {
      // Token expired or invalid, redirect to login
      localStorage.removeItem('token');
      localStorage.removeItem('user');
      // Use React Router navigation instead of window.location.href
      // We'll handle this in the component level to avoid conflicts
      console.warn('Authentication token expired or invalid');
    }
    return Promise.reject(error);
  }
);

// Auth API calls
export const authAPI = {
  signup: (userData) => api.post('/auth/signup', userData),
  login: (credentials) => api.post('/auth/login', credentials),
  getProfile: () => api.get('/auth/profile'),
  updateProfile: (profileData) => api.put('/auth/profile', profileData),
};

// User API calls
export const userAPI = {
  getAccounts: () => api.get('/users/accounts'),
  linkAccount: (accountData) => api.post('/users/accounts', accountData),
  getBalance: () => api.get('/users/balance'),
};

// Transaction API calls
export const transactionAPI = {
  sendMoney: (transactionData) => api.post('/transactions/send', transactionData),
  receiveMoney: (receiveData) => api.post('/transactions/receive', receiveData),
  getTransactions: (params) => api.get('/transactions', { params }),
  getTransaction: (id) => api.get(`/transactions/${id}`),
  getTransactionStatus: (id) => api.get(`/transactions/${id}/status`),
  getRecentTransactions: (params) => api.get('/transactions/recent', { params }),
  repeatTransaction: (id, repeatData) => api.post(`/transactions/repeat/${id}`, repeatData),
};

// Health check
export const healthAPI = {
  checkHealth: () => api.get('/health'),
};

// Trusted Contacts API calls
export const trustedContactsAPI = {
  getTrustedContacts: () => api.get('/trusted-contacts'),
  addTrustedContact: (contactData) => api.post('/trusted-contacts', contactData),
  removeTrustedContact: (id) => api.delete(`/trusted-contacts/${id}`),
};

export default api;
