// models/user.js

import mongoose from 'mongoose';
import bcrypt from 'bcryptjs';  // Import bcryptjs for password hashing

// Define the User schema
const userSchema = mongoose.Schema({
  email: {
    type: String,
    required: true,
    unique: true,
  },
  firstName: {
    type: String,
    required: true,
  },
  lastName: {
    type: String,
    required: true,
  },
  password: {
    type: String,
    required: true,
  },
  isBlocked: {
    type: Boolean,
    default: false,
  },
  type: {
    type: String,
    enum: ['admin', 'farmer', 'customer'],
    default: 'customer',  // Default user type is customer
  },
  profilePicture: {
    type: String,
    default: 'https://img.freepik.com/free-vector/user-blue-gradient_78370-4692.jpg',
  },
});

// Hash the password before saving the user
userSchema.pre('save', async function (next) {
  if (this.isModified('password')) {
    this.password = await bcrypt.hash(this.password, 10);  // Hash the password using bcryptjs
  }
  next();
});

// Method to compare passwords during login
userSchema.methods.comparePassword = function (password) {
  return bcrypt.compare(password, this.password);  // Compare entered password with stored hashed password
};

// Create the User model from the schema
const User = mongoose.model('users', userSchema);

export default User;
