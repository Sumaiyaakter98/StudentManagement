import { Request, Response, NextFunction } from "express";
import jwt from "jsonwebtoken";
import bcrypt from "bcryptjs";
import { AppDataSource } from "../config/dataSource.js";
import { User } from "../entities/User.js";

// Helper function to get the TypeORM repository for the User entity
const userRepo = () => AppDataSource.getRepository(User);

/**
 * Generates a short-lived Access Token and a long-lived Refresh Token
 * embedded with the user's unique database ID.
 */
const generateTokens = (userId: number) => {
  const accessToken = jwt.sign(
    { id: userId },
    process.env.ACCESS_TOKEN_SECRET as string,
    {
      expiresIn: (process.env.ACCESS_TOKEN_EXPIRES_IN ||
        "15m") as jwt.SignOptions["expiresIn"],
    }
  );

  const refreshToken = jwt.sign(
    { id: userId },
    process.env.REFRESH_TOKEN_SECRET as string,
    {
      expiresIn: (process.env.REFRESH_TOKEN_EXPIRES_IN ||
        "7d") as jwt.SignOptions["expiresIn"],
    }
  );

  return { accessToken, refreshToken };
};

/**
 * @desc    Register a new user account
 * @route   POST /api/auth/register
 * @access  Public
 */
export const register = async (
  req: Request,
  res: Response,
  next: NextFunction
): Promise<void> => {
  try {
    const { name, email, password } = req.body as {
      name?: string;
      email?: string;
      password?: string;
    };

    // Validate that all required registration fields are provided
    if (!name || !email || !password) {
      res
        .status(400)
        .json({ message: "Name, email, and password are required" });
      return;
    }

    const repo = userRepo();
    const normalizedEmail = email.toLowerCase().trim();

    // Check if an account with the same email already exists
    const existing = await repo.findOneBy({ email: normalizedEmail });
    if (existing) {
      res.status(409).json({ message: "Email already registered" });
      return;
    }

    // Hash the plain-text password with a salt round of 10 before storing
    const hashedPassword = await bcrypt.hash(password, 10);

    // Create a new User entity instance and persist it to PostgreSQL
    const user = repo.create({
      name: name.trim(),
      email: normalizedEmail,
      password: hashedPassword,
    });
    const savedUser = await repo.save(user);

    // Return 201 Created without exposing the hashed password
    res.status(201).json({
      message: "User registered successfully",
      data: { id: savedUser.id, name: savedUser.name, email: savedUser.email },
    });
  } catch (error) {
    // Forward unexpected database or server errors to global error middleware
    next(error);
  }
};

/**
 * @desc    Authenticate user and issue Access + Refresh tokens
 * @route   POST /api/auth/login
 * @access  Public
 */
export const login = async (
  req: Request,
  res: Response,
  next: NextFunction
): Promise<void> => {
  try {
    const { email, password } = req.body as {
      email?: string;
      password?: string;
    };

    // Ensure both email and password are sent in the request body
    if (!email || !password) {
      res.status(400).json({ message: "Email and password are required" });
      return;
    }

    const repo = userRepo();
    const user = await repo.findOneBy({ email: email.toLowerCase().trim() });

    // Verify that the user exists and the provided password matches the stored hash
    if (!user || !(await bcrypt.compare(password, user.password))) {
      res.status(401).json({ message: "Invalid email or password" });
      return;
    }

    // Generate new JWT tokens and store the refresh token in the database
    const { accessToken, refreshToken } = generateTokens(user.id);
    user.refreshToken = refreshToken;
    await repo.save(user);

    // Attach the refresh token as an HTTP-only cookie to mitigate XSS attacks
    res.cookie("refreshToken", refreshToken, {
      httpOnly: true,
      secure: process.env.NODE_ENV === "production",
      sameSite: "strict",
      maxAge: 7 * 24 * 60 * 60 * 1000, // 7 days in milliseconds
    });

    res.status(200).json({
      message: "Login successful",
      accessToken,
      refreshToken,
    });
  } catch (error) {
    next(error);
  }
};

/**
 * @desc    Issue a new Access Token (and rotate Refresh Token) using a valid Refresh Token
 * @route   POST /api/auth/refresh
 * @access  Public (Requires valid Refresh Token)
 */
export const refreshAccessToken = async (
  req: Request,
  res: Response
): Promise<void> => {
  try {
    // Read refresh token from either HTTP-only cookies or JSON request body
    const token: string | undefined =
      (req.cookies?.refreshToken as string | undefined) ||
      (req.body?.refreshToken as string | undefined);

    if (!token) {
      res.status(401).json({ message: "Refresh token required" });
      return;
    }

    // Verify signature and expiration of the incoming refresh token
    const decoded = jwt.verify(
      token,
      process.env.REFRESH_TOKEN_SECRET as string
    ) as {
      id: number;
    };

    const repo = userRepo();
    const user = await repo.findOneBy({ id: decoded.id });

    // Ensure the token matches the active refresh token saved for this user
    if (!user || user.refreshToken !== token) {
      res.status(403).json({ message: "Invalid refresh token" });
      return;
    }

    // Rotate tokens: issue fresh access & refresh tokens and update the DB
    const { accessToken, refreshToken: newRefreshToken } = generateTokens(
      user.id
    );
    user.refreshToken = newRefreshToken;
    await repo.save(user);

    res.cookie("refreshToken", newRefreshToken, {
      httpOnly: true,
      secure: process.env.NODE_ENV === "production",
      sameSite: "strict",
      maxAge: 7 * 24 * 60 * 60 * 1000,
    });

    res.status(200).json({ accessToken, refreshToken: newRefreshToken });
  } catch {
    res.status(403).json({ message: "Expired or invalid refresh token" });
  }
};

/**
 * @desc    Revoke Refresh Token from database and clear cookie
 * @route   POST /api/auth/logout
 * @access  Public
 */
export const logout = async (
  req: Request,
  res: Response,
  next: NextFunction
): Promise<void> => {
  try {
    const token: string | undefined =
      (req.cookies?.refreshToken as string | undefined) ||
      (req.body?.refreshToken as string | undefined);

    // Nullify the stored refresh token in PostgreSQL so it cannot be reused
    if (token) {
      await userRepo().update({ refreshToken: token }, { refreshToken: null });
    }

    res.clearCookie("refreshToken");
    res.status(200).json({ message: "Logged out successfully" });
  } catch (error) {
    next(error);
  }
};
