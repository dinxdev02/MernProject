// controllers/userController.js

import User from '../models/user.js';  // Import the User model
import jwt from 'jsonwebtoken';  // Import JWT for token generation
import dotenv from 'dotenv';  // Import dotenv for environment variables

dotenv.config();  // Load environment variables from .env file

// Function to generate JWT token
const generateToken = (user) => {
  return jwt.sign(
    {
      id: user._id,
      email: user.email,
      firstName: user.firstName,
      lastName: user.lastName,
      type: user.type,
    },
    process.env.JWT_SECRET_KEY,  // Secret key from .env file
    { expiresIn: '1h' }  // Token expiration time (1 hour)
  );
};

// Register a new user (admin can create farmers and customers)
export async function registerUser(req, res) {
  const { email, firstName, lastName, password, type } = req.body;

  // Check if the user already exists
  const existingUser = await User.findOne({ email });
  if (existingUser) {
    return res.status(400).json({ message: 'User already exists' });
  }

  // Create a new user instance
  const newUser = new User({
    email,
    firstName,
    lastName,
    password,  // This password will be hashed automatically
    type,
  });

  try {
    // Save the new user to the database
    await newUser.save();
    res.status(201).json({ message: 'User registered successfully' });
  } catch (error) {
    res.status(500).json({ message: 'Error registering user: ' + error.message });
  }
}

// User login (admin, farmer, or customer login)
export async function userLogin(req, res) {
  const { email, password } = req.body;

  try {
    // Find the user by email
    const user = await User.findOne({ email });

    if (!user) {
      return res.status(400).json({ message: 'User not found' });
    }

    // Check if the user is blocked
    if (user.isBlocked) {
      return res.status(403).json({ message: 'Your account is blocked' });
    }

    // Compare the password
    const isPasswordCorrect = await user.comparePassword(password);

    if (!isPasswordCorrect) {
      return res.status(400).json({ message: 'Incorrect password' });
    }

    // Generate a JWT token after successful login
    const token = generateToken(user);

    // Send the login response with the token and user data
    res.json({
      message: 'Login successful',
      token,
      user: {
        email: user.email,
        firstName: user.firstName,
        lastName: user.lastName,
        type: user.type,
        profilePicture: user.profilePicture,
      },
    });
  } catch (error) {
    res.status(500).json({ message: 'Login failed due to an error: ' + error.message });
  }
}

// Logout the user (optional if you want to implement logout functionality)
export async function logoutUser(req, res) {
  // Handle logout logic (e.g., invalidate token, clear session)
  res.json({ message: 'Logout successful' });
}

// Get the current logged-in user details
export async function getUser(req, res) {
  if (!req.user) {
    return res.json({
      message: 'Please login to view user details',
    });
  }
  res.json(req.user);  // Return the user details
}
