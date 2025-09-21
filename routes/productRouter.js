// routes/productRouter.js

import express from 'express';
import { listProducts, newProducts, delProducts, updateProducts, reduceStock } from '../controllers/productController.js';  // Import product controller methods
import { authenticate } from '../middleware/authMiddleware.js';  // Import authenticate middleware

const router = express.Router();

// Route to list all products (no authentication required)
router.get('/', listProducts);

// Route to create a new product (only farmers can add products)
router.post('/', authenticate, newProducts);

// Route to delete a product (only admins can delete products)
router.delete('/:productId', authenticate, delProducts);

// Route to update a product (only admins can update products)
router.put('/update/:productId', authenticate, updateProducts);

// Route to reduce stock when an order is placed
router.post('/reduce-stock', authenticate, reduceStock);

export default router;
