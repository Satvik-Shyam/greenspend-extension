// server.js - Main Backend Server
const express = require('express');
const cors = require('cors');
const helmet = require('helmet');
const rateLimit = require('express-rate-limit');
const mongoose = require('mongoose');
const dotenv = require('dotenv');

// Load environment variables
dotenv.config();

const app = express();
const PORT = process.env.PORT || 3000;

// Middleware
app.use(helmet());
app.use(cors({
  origin: ['https://greenspend.vercel.app', 'http://localhost:3000', 'chrome-extension://*'],
  credentials: true
}));
app.use(express.json({ limit: '10mb' }));
app.use(express.urlencoded({ extended: true }));

// Rate limiting
const limiter = rateLimit({
  windowMs: 15 * 60 * 1000, // 15 minutes
  max: 100, // limit each IP to 100 requests per windowMs
  message: {
    error: 'Too many requests from this IP, please try again later.'
  }
});
app.use('/api/', limiter);

// MongoDB connection (using mock data for demo)
// mongoose.connect(process.env.MONGODB_URI || 'mongodb://localhost:27017/greenspend');

// Mock database for demo
const mockDatabase = {
  products: new Map(),
  users: new Map(),
  analytics: [],
  alternatives: new Map()
};

// Routes
app.get('/', (req, res) => {
  res.json({
    message: 'GreenSpend API Server',
    version: '1.0.0',
    status: 'running',
    endpoints: [
      'GET /api/health',
      'POST /api/products/analyze',
      'GET /api/products/:id/alternatives',
      'POST /api/analytics/track',
      'GET /api/user/stats',
      'POST /api/user/stats'
    ]
  });
});

// Health check
app.get('/api/health', (req, res) => {
  res.json({
    status: 'healthy',
    timestamp: new Date().toISOString(),
    uptime: process.uptime(),
    memory: process.memoryUsage()
  });
});

// Product Analysis Endpoint
app.post('/api/products/analyze', async (req, res) => {
  try {
    const { barcode, productName, url } = req.body;
    
    // Simulate processing delay
    await new Promise(resolve => setTimeout(resolve, 1000));
    
    // Generate mock analysis
    const analysis = generateProductAnalysis(barcode, productName, url);
    
    // Store in mock database
    mockDatabase.products.set(barcode || productName, analysis);
    
    res.json({
      success: true,
      data: analysis
    });
    
  } catch (error) {
    console.error('Product analysis error:', error);
    res.status(500).json({
      success: false,
      error: 'Failed to analyze product'
    });
  }
});

// Get Product Alternatives
app.get('/api/products/:id/alternatives', async (req, res) => {
  try {
    const productId = req.params.id;
    const { category, priceRange, ecoScore } = req.query;
    
    // Simulate processing delay
    await new Promise(resolve => setTimeout(resolve, 800));
    
    // Generate mock alternatives
    const alternatives = generateAlternatives(productId, {
      category,
      priceRange: priceRange ? JSON.parse(priceRange) : null,
      minEcoScore: ecoScore ? parseFloat(ecoScore) : 7
    });
    
    res.json({
      success: true,
      data: alternatives,
      count: alternatives.length
    });
    
  } catch (error) {
    console.error('Alternatives error:', error);
    res.status(500).json({
      success: false,
      error: 'Failed to find alternatives'
    });
  }
});

// Analytics Tracking
app.post('/api/analytics/track', (req, res) => {
  try {
    const { event, data, timestamp, userAgent } = req.body;
    
    // Store analytics event
    const analyticsEvent = {
      id: generateId(),
      event,
      data,
      timestamp: timestamp || new Date().toISOString(),
      userAgent,
      ip: req.ip
    };
    
    mockDatabase.analytics.push(analyticsEvent);
    
    // Log for demo purposes
    console.log('Analytics Event:', analyticsEvent);
    
    res.json({
      success: true,
      eventId: analyticsEvent.id
    });
    
  } catch (error) {
    console.error('Analytics error:', error);
    res.status(500).json({
      success: false,
      error: 'Failed to track event'
    });
  }
});

// User Stats Endpoints
app.get('/api/user/stats', (req, res) => {
  try {
    const userId = req.query.userId || 'demo-user';
    
    // Get user stats from mock database
    const userStats = mockDatabase.users.get(userId) || generateDefaultUserStats();
    
    res.json({
      success: true,
      data: userStats
    });
    
  } catch (error) {
    console.error('Get user stats error:', error);
    res.status(500).json({
      success: false,
      error: 'Failed to get user stats'
    });
  }
});

app.post('/api/user/stats', (req, res) => {
  try {
    const userId = req.body.userId || 'demo-user';
    const statsUpdate = req.body.stats;
    
    // Update user stats in mock database
    const currentStats = mockDatabase.users.get(userId) || generateDefaultUserStats();
    const updatedStats = { ...currentStats, ...statsUpdate, lastUpdated: new Date().toISOString() };
    
    mockDatabase.users.set(userId, updatedStats);
    
    res.json({
      success: true,
      data: updatedStats
    });
    
  } catch (error) {
    console.error('Update user stats error:', error);
    res.status(500).json({
      success: false,
      error: 'Failed to update user stats'
    });
  }
});

// Barcode Lookup Endpoint
app.get('/api/products/lookup/:barcode', async (req, res) => {
  try {
    const barcode = req.params.barcode;
    
    // Simulate external API call delay
    await new Promise(resolve => setTimeout(resolve, 1200));
    
    // Mock product lookup
    const product = mockProductLookup(barcode);
    
    res.json({
      success: true,
      data: product
    });
    
  } catch (error) {
    console.error('Barcode lookup error:', error);
    res.status(500).json({
      success: false,
      error: 'Product not found'
    });
  }
});

// AI Analysis Endpoint (Mock OpenAI integration)
app.post('/api/ai/analyze', async (req, res) => {
  try {
    const { productName, description, category } = req.body;
    
    // Simulate AI processing delay
    await new Promise(resolve => setTimeout(resolve, 1500));
    
    // Mock AI analysis
    const aiAnalysis = generateAIAnalysis(productName, description, category);
    
    res.json({
      success: true,
      data: aiAnalysis
    });
    
  } catch (error) {
    console.error('AI analysis error:', error);
    res.status(500).json({
      success: false,
      error: 'AI analysis failed'
    });
  }
});

// Helper Functions
function generateProductAnalysis(barcode, productName, url) {
  const categories = ['Electronics', 'Clothing', 'Food', 'Home & Garden', 'Beauty', 'Sports'];
  const brands = ['EcoFriendly Co.', 'Green Choice', 'Sustainable Living', 'Earth First', 'Natural Way'];
  
  return {
    id: generateId(),
    barcode,
    name: productName || generateProductName(),
    brand: brands[Math.floor(Math.random() * brands.length)],
    category: categories[Math.floor(Math.random() * categories.length)],
    price: Math.floor(Math.random() * 5000) + 500,
    sustainabilityScore: parseFloat((Math.random() * 4 + 6).toFixed(1)),
    carbonFootprint: parseFloat((Math.random() * 5 + 1).toFixed(1)),
    ecoFeatures: generateEcoFeatures(),
    certifications: generateCertifications(),
    recyclability: Math.floor(Math.random() * 100) + 1,
    locallySourced: Math.random() > 0.5,
    packaging: generatePackagingInfo(),
    alternatives: Math.floor(Math.random() * 8) + 2,
    url,
    analyzedAt: new Date().toISOString()
  };
}

function generateAlternatives(productId, filters = {}) {
  const count = Math.floor(Math.random() * 5) + 3;
  const alternatives = [];
  
  for (let i = 0; i < count; i++) {
    alternatives.push({
      id: generateId(),
      name: generateProductName() + ' - Eco Alternative',
      brand: ['EcoChoice', 'GreenWay', 'Sustainable Co.', 'Earth Brand'][Math.floor(Math.random() * 4)],
      price: Math.floor(Math.random() * 3000) + 800,
      sustainabilityScore: parseFloat((Math.random() * 2 + 8).toFixed(1)),
      carbonSaving: parseFloat((Math.random() * 3 + 0.5).toFixed(1)),
      rating: parseFloat((Math.random() * 1.5 + 3.5).toFixed(1)),
      reviews: Math.floor(Math.random() * 5000) + 100,
      features: generateEcoFeatures().slice(0, 3),
      image: `https://via.placeholder.com/200x200/4CAF50/white?text=ECO${i+1}`,
      url: `https://eco-marketplace.com/product/${generateId()}`,
      inStock: Math.random() > 0.1,
      shipping: Math.random() > 0.3 ? 'Free' : '₹50',
      deliveryDays: Math.floor(Math.random() * 5) + 1
    });
  }
  
  return alternatives.sort((a, b) => b.sustainabilityScore - a.sustainabilityScore);
}

function generateDefaultUserStats() {
  return {
    carbonSaved: parseFloat((Math.random() * 10 + 5).toFixed(1)),
    ecoScore: parseFloat((Math.random() * 2 + 8).toFixed(1)),
    moneySaved: Math.floor(Math.random() * 2000) + 500,
    productsScanned: Math.floor(Math.random() * 50) + 10,
    alternativesFound: Math.floor(Math.random() * 30) + 5,
    streakDays: Math.floor(Math.random() * 30) + 1,
    totalImpact: parseFloat((Math.random() * 50 + 20).toFixed(1)),
    joinedDate: new Date(Date.now() - Math.random() * 30 * 24 * 60 * 60 * 1000).toISOString(),
    lastActive: new Date().toISOString()
  };
}

function generateProductName() {
  const adjectives = ['Eco-Friendly', 'Sustainable', 'Organic', 'Natural', 'Biodegradable', 'Recycled'];
  const products = ['T-Shirt', 'Water Bottle', 'Phone Case', 'Backpack', 'Shoes', 'Notebook', 'Headphones'];
  
  return `${adjectives[Math.floor(Math.random() * adjectives.length)]} ${products[Math.floor(Math.random() * products.length)]}`;
}

function generateEcoFeatures() {
  const features = [
    'Recyclable packaging',
    'Carbon neutral shipping',
    'Organic materials',
    'Fair trade certified',
    'Biodegradable components',
    'Renewable energy manufacturing',
    'Water-efficient production',
    'Zero waste packaging',
    'Locally sourced materials',
    'Cruelty-free testing'
  ];
  
  const count = Math.floor(Math.random() * 4) + 2;
  const shuffled = features.sort(() => 0.5 - Math.random());
  return shuffled.slice(0, count);
}

function generateCertifications() {
  const certs = ['ISO 14001', 'ENERGY STAR', 'Forest Stewardship Council', 'EPEAT', 'Cradle to Cradle'];
  const count = Math.floor(Math.random() * 3) + 1;
  const shuffled = certs.sort(() => 0.5 - Math.random());
  return shuffled.slice(0, count);
}

function generatePackagingInfo() {
  const materials = ['Recycled cardboard', 'Biodegradable plastic', 'Compostable materials', 'Minimal packaging'];
  return {
    material: materials[Math.floor(Math.random() * materials.length)],
    recyclable: Math.random() > 0.2,
    plastic: Math.random() > 0.6,
    weight: parseFloat((Math.random() * 200 + 50).toFixed(0)) + 'g'
  };
}

function mockProductLookup(barcode) {
  // Mock external product database lookup
  const products = {
    '123456789012': {
      name: 'Samsung Galaxy Buds Pro',
      brand: 'Samsung',
      category: 'Electronics',
      description: 'Wireless noise-canceling earbuds',
      image: 'https://via.placeholder.com/200x200/1976d2/white?text=Samsung'
    },
    '987654321098': {
      name: 'Nike Air Max Sneakers',
      brand: 'Nike',
      category: 'Footwear',
      description: 'Premium athletic shoes',
      image: 'https://via.placeholder.com/200x200/f44336/white?text=Nike'
    },
    default: {
      name: 'Scanned Product',
      brand: 'Generic Brand',
      category: 'Consumer Goods',
      description: 'Product found via barcode scan',
      image: 'https://via.placeholder.com/200x200/4caf50/white?text=SCAN'
    }
  };
  
  return products[barcode] || products.default;
}

function generateAIAnalysis(productName, description, category) {
  // Mock AI-powered sustainability analysis
  const insights = [
    'This product shows good sustainability practices in manufacturing',
    'Consider alternatives with better packaging efficiency',
    'The carbon footprint could be reduced with local sourcing',
    'Look for similar products with renewable energy manufacturing',
    'This category typically has high recyclability potential'
  ];
  
  const recommendations = [
    'Switch to brands with carbon-neutral commitments',
    'Look for products with minimal packaging',
    'Consider buying second-hand or refurbished',
    'Choose local alternatives to reduce shipping emissions',
    'Check for repair services to extend product life'
  ];
  
  return {
    sustainabilityScore: parseFloat((Math.random() * 4 + 6).toFixed(1)),
    insights: insights.slice(0, Math.floor(Math.random() * 3) + 2),
    recommendations: recommendations.slice(0, Math.floor(Math.random() * 3) + 2),
    improvementAreas: [
      'Packaging efficiency',
      'Supply chain transparency',
      'End-of-life disposal'
    ].slice(0, Math.floor(Math.random() * 2) + 1),
    confidence: parseFloat((Math.random() * 0.3 + 0.7).toFixed(2))
  };
}

function generateId() {
  return Math.random().toString(36).substring(2) + Date.now().toString(36);
}

// Error handling middleware
app.use((err, req, res, next) => {
  console.error('Error:', err);
  res.status(500).json({
    success: false,
    error: 'Internal server error',
    ...(process.env.NODE_ENV === 'development' && { details: err.message })
  });
});

// 404 handler
app.use('*', (req, res) => {
  res.status(404).json({
    success: false,
    error: 'Endpoint not found',
    availableEndpoints: [
      'GET /',
      'GET /api/health',
      'POST /api/products/analyze',
      'GET /api/products/:id/alternatives',
      'POST /api/analytics/track',
      'GET /api/user/stats',
      'POST /api/user/stats',
      'GET /api/products/lookup/:barcode',
      'POST /api/ai/analyze'
    ]
  });
});

// Start server
app.listen(PORT, () => {
  console.log(`🌱 GreenSpend API Server running on port ${PORT}`);
  console.log(`📊 Health check: http://localhost:${PORT}/api/health`);
  console.log(`🚀 API docs: http://localhost:${PORT}/`);
});

// Graceful shutdown
process.on('SIGTERM', () => {
  console.log('SIGTERM received, shutting down gracefully');
  process.exit(0);
});

process.on('SIGINT', () => {
  console.log('SIGINT received, shutting down gracefully');
  process.exit(0);
});

module.exports = app;