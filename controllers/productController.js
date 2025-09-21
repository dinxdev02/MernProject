// controllers/productController.js

import Products from '../models/product.js';  // Import the Products model

// Route to add a new product (farmer adding product)
export async function newProducts(req, res) {
  // Check if the user is authenticated and is a farmer
  if (!req.user || req.user.type !== 'farmer') {
    return res.json({
      message: "You are not authorized to add a product",
    });
  }

  // Destructure the product details from the request body
  const { productName, price, description, quantityInStock, expiryDate, images } = req.body;

  // Check if all required fields are provided
  if (!productName || !price || !description || !quantityInStock || !expiryDate || !images) {
    return res.json({
      message: "Missing required fields: name, price, description, stock, expiry date, and images are required.",
    });
  }

  // Create a new product instance with the logged-in farmer as the owner
  const product = new Products({
    productName,
    price,
    lastPrice: price,  // Assuming last price is the same as the current price for new products
    description,
    quantityInStock,
    expiryDate,
    images,
    owner: req.user._id,  // Link the product to the logged-in farmer
  });

  try {
    // Save the new product to the database
    await product.save();
    res.json({
      message: "Product added successfully to the system and is visible to customers.",
    });
  } catch (error) {
    res.status(403).json({
      message: "Error adding product to the database: " + error,
    });
  }
}

// Route to list all products (admins can see all, farmers can see their own)
export async function listProducts(req, res) {
  try {
    // If the user is an admin, show all products
    if (req.user.type === 'admin') {
      const productsList = await Products.find();  // Admin sees all products
      res.json({
        list: productsList,
      });
    } else if (req.user.type === 'farmer') {
      // If the user is a farmer, show only their products
      const productsList = await Products.find({ owner: req.user._id });  // Filter by owner (farmer's ID)
      res.json({
        list: productsList,
      });
    } else {
      res.status(403).json({
        message: "You are not authorized to view the product list",
      });
    }
  } catch (error) {
    res.json({
      message: "Error fetching the product list: " + error,
    });
  }
}

// Route to update a product's details (farmers can update their own products, admins can update any product)
export async function updateProducts(req, res) {
  const { productId } = req.params;
  const updateData = req.body;
  const { id: userId, type: role } = req.user; // Get user info from JWT token

  try {
    // First, find the product to check ownership
    const existingProduct = await Products.findById(productId);

    // If the product is not found
    if (!existingProduct) {
      return res.status(404).json({
        message: "The product with ID " + productId + " was not found",
      });
    }

    // Check authorization:
    // 1. Admins can update any product
    // 2. Farmers can only update their own products
    // 3. Customers cannot update any products
    
    if (role === 'customer') {
      return res.status(403).json({
        message: "Customers are not authorized to update products"
      });
    }

    if (role === 'farmer' && existingProduct.owner.toString() !== userId) {
      return res.status(403).json({
        message: "Farmers can only update their own products"
      });
    }

    // If we reach here, user is authorized to update
    const updatedProduct = await Products.findByIdAndUpdate(
      productId,  // Use MongoDB's _id
      updateData,
      { new: true, runValidators: true }
    );

    // Respond with the updated product
    res.json({
      message: "Product updated successfully",
      updatedProduct,
    });
  } catch (error) {
    console.error('Update error:', error);
    res.status(500).json({
      message: "Product update failed due to an error: " + error,
    });
  }
}

// Route to delete a product (farmers can delete their own products, admins can delete any product)
export async function delProducts(req, res) {
  const { productId } = req.params;
  const { id: userId, type: role } = req.user; // Get user info from JWT token

  try {
    // First, find the product to check ownership
    const existingProduct = await Products.findById(productId);

    // If the product is not found
    if (!existingProduct) {
      return res.status(404).json({
        message: "Product not found with ID: " + productId,
      });
    }

    // Check authorization:
    // 1. Admins can delete any product
    // 2. Farmers can only delete their own products
    // 3. Customers cannot delete any products
    
    if (role === 'customer') {
      return res.status(403).json({
        message: "Customers are not authorized to delete products"
      });
    }

    if (role === 'farmer' && existingProduct.owner.toString() !== userId) {
      return res.status(403).json({
        message: "Farmers can only delete their own products"
      });
    }

    // If we reach here, user is authorized to delete
    const result = await Products.findByIdAndDelete(productId);

    // Respond with success message
    res.json({
      message: "Product deleted successfully",
    });
  } catch (error) {
    console.error('Delete error:', error);
    res.status(500).json({
      message: "Product deletion failed due to an error: " + error,
    });
  }
}

// Route to reduce stock when an order is placed
export async function reduceStock(req, res) {
  const { productId, quantity } = req.body;

  try {
    // Find the product by MongoDB _id
    const product = await Products.findById(productId);

    // If the product is not found
    if (!product) {
      return res.status(404).json({
        message: "Product not found with ID: " + productId,
      });
    }

    // If there's not enough stock available
    if (product.quantityInStock < quantity) {
      return res.status(400).json({
        message: "Not enough stock available for product " + product.productName,
      });
    }

    // Reduce stock by the ordered quantity
    product.quantityInStock -= quantity;
    await product.save();  // Save the updated product to the database

    // Respond with success message
    res.json({ 
      message: "Stock updated successfully",
      product: {
        id: product._id,
        name: product.productName,
        newStock: product.quantityInStock
      }
    });
  } catch (error) {
    console.error('Stock reduction error:', error);
    res.status(500).json({ message: "Error reducing stock: " + error });
  }
}
