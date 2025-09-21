// index.js

import express from 'express';
import mongoose from 'mongoose';
import dotenv from 'dotenv';
import cors from 'cors';

// Import the user, product, order, cart, and utility routers
import userRouter from './routes/userRouter.js';
import productsRouter from './routes/productRouter.js';
import orderRouter from './routes/orderRouter.js';
import cartRouter from './routes/cartRouter.js';
import utilityRouter from './routes/utilityRouter.js';

dotenv.config();  // Load environment variables from .env file

const app = express();

// Connect to MongoDB
const connectDB = async () => {
  try {
    await mongoose.connect(process.env.MONGO_URI, { 
      useNewUrlParser: true, 
      useUnifiedTopology: true 
    });
    console.log('✅ Database connected successfully');
  } catch (error) {
    console.error('❌ Database connection failed:', error.message);
    console.log('🔄 Server will continue running without database...');
    console.log('💡 To fix: Install MongoDB locally or update MONGO_URI in .env file');
  }
};

// Connect to database
connectDB();

// Middleware
app.use(cors());  // Enable CORS (Cross-Origin Resource Sharing)
app.use(express.json());  // Parse incoming JSON requests

// Routes
app.use('/api/users', userRouter);  // Mount the user routes at /api/users
app.use('/api/products', productsRouter);  // Mount the product routes
app.use('/api/orders', orderRouter);  // Mount the order routes
app.use('/api/cart', cartRouter);  // Mount the cart routes
app.use('/api/utility', utilityRouter);  // Mount the utility routes

// Basic test route to ensure server is working
app.get('/', (req, res) => {
  res.json({
    message: 'Server is working!',
    routes: ['api/users', 'api/products', 'api/orders', 'api/cart', 'api/utility'],  // List available routes
  });
});

// Debug endpoint to check environment variables
app.get('/debug', (req, res) => {
  res.json({
    PORT: process.env.PORT,
    JWT_SECRET_KEY_EXISTS: !!process.env.JWT_SECRET_KEY,
    JWT_SECRET_KEY_LENGTH: process.env.JWT_SECRET_KEY ? process.env.JWT_SECRET_KEY.length : 0,
    NODE_ENV: process.env.NODE_ENV
  });
});

// Start server
const PORT = process.env.PORT || 5000;
app.listen(PORT, () => {
  console.log(`Server is running on port ${PORT}`);
  console.log(`JWT_SECRET_KEY loaded: ${!!process.env.JWT_SECRET_KEY}`);
});
