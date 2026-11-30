const express = require('express');
const cors = require('cors');
const dotenv = require('dotenv');
const taskRoutes = require('./routes/taskRoutes');
const { connectToDatabase, getDbStatus } = require('./db');

// Load environment variables
dotenv.config();

const app = express();
const PORT = process.env.PORT || 5000;

// Middleware
app.use(cors());
app.use(express.json());

// Health check routes
app.get('/', (req, res) => {
  const status = getDbStatus();
  res.json({
    status: 'ok',
    service: 'todo-api',
    dbConnected: status.dbConnected,
  });
});

app.get('/health', async (req, res) => {
  if (!getDbStatus().dbConnected) {
    try {
      await connectToDatabase();
    } catch {
      // Status will reflect the latest connection error below
    }
  }

  const status = getDbStatus();
  res.status(status.dbConnected ? 200 : 503).json({
    status: status.dbConnected ? 'ok' : 'degraded',
    ...status,
  });
});

// Routes
app.use('/api/tasks', taskRoutes);

const startWithRetry = () => {
  connectToDatabase()
    .then(() => {
      console.log('Connected to MongoDB');
    })
    .catch((err) => {
      console.error('Failed to connect to MongoDB. Retrying in 5s...', err.message);
      setTimeout(startWithRetry, 5000);
    });
};

if (require.main === module) {
  app.listen(PORT, () => {
    console.log(`Server is running on port ${PORT}`);
    startWithRetry();
  });
}

module.exports = app;
