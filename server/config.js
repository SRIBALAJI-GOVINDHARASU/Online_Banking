/**
 * Config Module - Singleton Pattern
 * Handles database connection and configuration
 * OOSE Pattern: Singleton - Ensures single instance of DB connection
 */

const mongoose = require('mongoose');
require('dotenv').config();

class DatabaseConfig {
  constructor() {
    if (DatabaseConfig.instance) {
      return DatabaseConfig.instance;
    }
    this.connection = null;
    DatabaseConfig.instance = this;
  }

  async connect() {
    if (this.connection) {
      return this.connection;
    }

    try {
      const mongoURI = process.env.MONGODB_URI || 'mongodb://localhost:27017/online-banking';
      
      console.log('Attempting to connect to MongoDB...');
      console.log('URI:', mongoURI);

      this.connection = await mongoose.connect(mongoURI, {
        useNewUrlParser: true,
        useUnifiedTopology: true,
        maxPoolSize: 10,
        serverSelectionTimeoutMS: 5000,
      });

      console.log('✓ MongoDB Connected Successfully');
      return this.connection;
    } catch (error) {
      console.error('✗ MongoDB Connection Error:', error.message);
      console.log('\n⚠️  MongoDB is not available.');
      console.log('Install MongoDB locally or set MONGODB_URI in .env for MongoDB Atlas.');
      console.log('Server will continue running - API available but database operations will fail until MongoDB is available.\n');
      
      // Don't exit, allow server to run and retry
      this.mongoUnavailable = true;
      return null;
    }
  }

  getConnection() {
    return this.connection;
  }

  async disconnect() {
    if (this.connection) {
      await mongoose.disconnect();
      this.connection = null;
      console.log('✓ MongoDB Disconnected');
    }
  }

  isConnected() {
    return this.connection && mongoose.connection.readyState === 1;
  }
}

module.exports = new DatabaseConfig();
