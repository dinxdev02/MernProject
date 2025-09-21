// routes/userRouter.js

import express from 'express';
import { userLogin, registerUser, getUser, logoutUser } from '../controllers/userController.js';
import { authenticate } from '../middleware/authMiddleware.js';

const userRouter = express.Router();

// Route for registration (POST /api/users/register)
userRouter.post('/register', registerUser);  // This should be defined

// Route for login (POST /api/users/login)
userRouter.post('/login', userLogin);

// Route to get the logged-in user's details (GET /api/users/me)
userRouter.get('/me', authenticate, getUser);

// Route to log out (POST /api/users/logout)
userRouter.post('/logout', logoutUser);

export default userRouter;
