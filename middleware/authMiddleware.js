// middleware/authMiddleware.js

import jwt from 'jsonwebtoken';
import dotenv from 'dotenv';

dotenv.config();  // Load environment variables from .env file

export function authenticate(req, res, next) {
  const token = req.header('Authorization')?.replace('Bearer ', '');  // Get the token from the Authorization header

  if (!token) {
    return res.status(401).json({ message: 'Unauthorized: No token provided' });
  }

  try {
    const decoded = jwt.verify(token, process.env.JWT_SECRET_KEY);  // Verify the token using the secret key
    req.user = decoded;  // Attach decoded user info to the request object
    next();  // Proceed to the next route handler
  } catch (error) {
    return res.status(401).json({ message: 'Unauthorized: Invalid token' });
  }
}
