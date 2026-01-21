/**
 * Talk to Your Repo - Backend Server
 * 
 * This server provides an API that bridges Embabel Hub frontend
 * with your codebase, enabling "talk to docs" functionality.
 */

const express = require('express');
const cors = require('cors');
const path = require('path');
const fs = require('fs').promises;

const app = express();
const PORT = process.env.PORT || 8080;

// Middleware
app.use(cors());
app.use(express.json());

// Load configuration
let config = {};
try {
  const configPath = path.join(__dirname, 'config.yaml');
  // In production, you'd want to use a YAML parser
  // For now, this is a placeholder
  config = require('./config-loader');
} catch (error) {
  console.warn('Could not load config.yaml, using defaults');
  config = {
    codebase: { path: './' },
    server: { port: PORT }
  };
}

// Health check endpoint
app.get('/health', (req, res) => {
  res.json({ status: 'ok', service: 'talk-to-your-repo' });
});

// Chat endpoint - compatible with Embabel Hub frontend expectations
app.post('/api/v1/chat', async (req, res) => {
  try {
    const { message, context } = req.body;
    
    // TODO: Integrate with Embabel backend to:
    // 1. Search your codebase using semantic search
    // 2. Retrieve relevant code chunks
    // 3. Generate response with references
    
    // Placeholder response
    res.json({
      response: `Received your message about the codebase: "${message}". This endpoint will be integrated with Embabel's RAG system to search your codebase.`,
      references: [],
      metadata: {
        timestamp: new Date().toISOString()
      }
    });
  } catch (error) {
    console.error('Error processing chat request:', error);
    res.status(500).json({ error: 'Internal server error' });
  }
});

// Codebase search endpoint
app.post('/api/v1/search', async (req, res) => {
  try {
    const { query, limit = 10 } = req.body;
    
    // TODO: Implement semantic search over indexed codebase
    // This should use the same search operations as Embabel Guide
    
    res.json({
      results: [],
      query,
      limit
    });
  } catch (error) {
    console.error('Error in codebase search:', error);
    res.status(500).json({ error: 'Internal server error' });
  }
});

// Serve static files (if embedding frontend)
const frontendPath = config.embabel_hub?.frontend_path;
if (frontendPath) {
  app.use(express.static(frontendPath));
}

app.listen(PORT, () => {
  console.log(`Talk to Your Repo server running on http://localhost:${PORT}`);
  console.log(`Health check: http://localhost:${PORT}/health`);
  if (frontendPath) {
    console.log(`Serving frontend from: ${frontendPath}`);
  }
});
