const express = require('express');
const mongoose = require('mongoose');
const cors = require('cors');
const dotenv = require('dotenv');
const taskRoutes = require('./routes/taskRoutes');

// Load environment variables
dotenv.config();

const app = express();
const PORT = process.env.PORT || 5000;
const rawMongoUri = (process.env.MONGO_URI || '').trim().replace(/^['"]|['"]$/g, '');
const MONGO_URI = rawMongoUri || 'mongodb://127.0.0.1:27017/todo-app';

let lastDbError = null;

const sanitizeDbError = (err) => {
  if (!err?.message) return 'Unknown database connection error';
  return err.message.replace(/mongodb(\+srv)?:\/\/[^\s]+/gi, '[redacted-uri]');
};

// Middleware
app.use(cors());
app.use(express.json());

// Health check routes
app.get('/', (req, res) => {
  res.json({
    status: 'ok',
    service: 'todo-api',
    dbConnected: mongoose.connection.readyState === 1,
  });
});

app.get('/health', (req, res) => {
  const isConnected = mongoose.connection.readyState === 1;
  res.status(isConnected ? 200 : 503).json({
    status: isConnected ? 'ok' : 'degraded',
    dbConnected: isConnected,
    mongoUriConfigured: Boolean(rawMongoUri),
    dbError: isConnected ? null : lastDbError,
  });
});

// Routes
app.use('/api/tasks', taskRoutes);

mongoose.connection.on('connected', () => {
  lastDbError = null;
});

mongoose.connection.on('error', (err) => {
  lastDbError = sanitizeDbError(err);
});

const connectWithRetry = () => {
  if (!rawMongoUri) {
    lastDbError = 'MONGO_URI environment variable is not set';
    console.warn('MONGO_URI is not set; falling back to local MongoDB URI.');
  }

  mongoose
    .connect(MONGO_URI, { serverSelectionTimeoutMS: 10000 })
    .then(() => {
      lastDbError = null;
      console.log('Connected to MongoDB');
    })
    .catch((err) => {
      lastDbError = sanitizeDbError(err);
      console.error('Failed to connect to MongoDB. Retrying in 5s...', lastDbError);
      setTimeout(connectWithRetry, 5000);
    });
};

app.listen(PORT, () => {
  console.log(`Server is running on port ${PORT}`);
  connectWithRetry();
});
