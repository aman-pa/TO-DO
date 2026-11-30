const mongoose = require('mongoose');

const rawMongoUri = (process.env.MONGO_URI || '').trim().replace(/^['"]|['"]$/g, '');
const MONGO_URI = rawMongoUri || 'mongodb://127.0.0.1:27017/todo-app';

let cached = global.__mongooseCache;
if (!cached) {
  cached = global.__mongooseCache = { conn: null, promise: null, lastError: null };
}

const sanitizeDbError = (err) => {
  if (!err?.message) return 'Unknown database connection error';
  return err.message.replace(/mongodb(\+srv)?:\/\/[^\s]+/gi, '[redacted-uri]');
};

const connectToDatabase = async () => {
  if (mongoose.connection.readyState === 1) {
    cached.lastError = null;
    return mongoose.connection;
  }

  if (!rawMongoUri && process.env.VERCEL) {
    const err = new Error('MONGO_URI environment variable is not set');
    cached.lastError = err.message;
    throw err;
  }

  if (!cached.promise) {
    if (!rawMongoUri) {
      console.warn('MONGO_URI is not set; falling back to local MongoDB URI.');
    }

    cached.promise = mongoose
      .connect(MONGO_URI, {
        serverSelectionTimeoutMS: 10000,
        bufferCommands: false,
      })
      .then((mongooseInstance) => {
        cached.conn = mongooseInstance.connection;
        cached.lastError = null;
        return cached.conn;
      })
      .catch((err) => {
        cached.promise = null;
        cached.lastError = sanitizeDbError(err);
        throw err;
      });
  }

  return cached.promise;
};

const getDbStatus = () => ({
  dbConnected: mongoose.connection.readyState === 1,
  mongoUriConfigured: Boolean(rawMongoUri),
  dbError: mongoose.connection.readyState === 1 ? null : cached.lastError,
});

module.exports = {
  connectToDatabase,
  getDbStatus,
  sanitizeDbError,
};
