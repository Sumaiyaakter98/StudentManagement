import { Router } from "express";
import {
  register,
  login,
  refreshAccessToken,
  logout,
} from "../controllers/authController.js";

// Create an Express router instance for authentication endpoints
const router = Router();

// Register a new user account
router.post("/register", register);

// Authenticate user and return access + refresh tokens
router.post("/login", login);

// Issue a new access token using a valid refresh token
router.post("/refresh", refreshAccessToken);

// Revoke refresh token and clear cookie on logout
router.post("/logout", logout);

export default router;    
