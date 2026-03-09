/**
 * Server Module
 * Main Express application setup
 * OOSE Implementation: Online Banking System
 */

const express = require('express');
const cors = require('cors');
const bodyParser = require('body-parser');
require('dotenv').config();

// Import modules
const config = require('./config');
const routes = require('./routes');
const { ErrorHandler } = require('./middleware');

const app = express();

// ==================== MIDDLEWARE SETUP ====================

// Enable CORS
app.use(cors());

// Body parser middleware
app.use(bodyParser.json());
app.use(bodyParser.urlencoded({ extended: true }));

// Custom logging middleware
app.use((req, res, next) => {
  console.log(`[${new Date().toISOString()}] ${req.method} ${req.path}`);
  next();
});

// ==================== API ROUTES ====================

app.use('/api', routes);

// ==================== ERROR HANDLING ====================

// 404 handler
app.use((req, res) => {
  res.status(404).json({ message: 'Endpoint not found' });
});

// Global error handler
app.use(ErrorHandler.handle);

// ==================== SERVER INITIALIZATION ====================

const PORT = process.env.PORT || 5000;

async function startServer() {
  try {
    // Connect to MongoDB
    await config.connect();

    // Start Express server
    app.listen(PORT, () => {
      console.log(`
      ╔════════════════════════════════════════════════════════════════╗
      ║         Online Banking System - OOSE Implementation            ║
      ║                    Server Running                              ║
      ╚════════════════════════════════════════════════════════════════╝
      
      🚀 Server: http://localhost:${PORT}
      📊 API: http://localhost:${PORT}/api
      ✓ Status: Ready for connections
      
      Press CTRL+C to stop the server
      `);
    });
  } catch (error) {
    console.error('Failed to start server:', error.message);
    process.exit(1);
  }
}

// Handle graceful shutdown
process.on('SIGINT', async () => {
  console.log('\n\n🛑 Shutting down server...');
  await config.disconnect();
  process.exit(0);
});

// Start the server
startServer();
