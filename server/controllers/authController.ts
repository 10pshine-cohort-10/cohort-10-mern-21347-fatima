import { Request, Response } from "express";
import jwt from "jsonwebtoken";
import User from "../models/User";

const MAX_PASSWORD_BYTES = 72;

const createToken = (userId: string): string => {
  const secret = process.env.JWT_SECRET;
  if (!secret) {
    throw new Error("JWT_SECRET is not defined");
  }
  return jwt.sign({ id: userId }, secret, { expiresIn: "7d" });
};

const MAX_EMAIL_LENGTH = 254;
const EMAIL_REGEX = /^[^\s@]+@[^\s@.]+(?:\.[^\s@.]+)+$/;

const isValidEmail = (email: string): boolean =>
  email.length <= MAX_EMAIL_LENGTH && EMAIL_REGEX.test(email);

const isTooLongPassword = (password: string): boolean =>
  Buffer.byteLength(password, "utf8") > MAX_PASSWORD_BYTES;

const isDuplicateKeyError = (error: unknown): boolean =>
  typeof error === "object" &&
  error !== null &&
  (error as { code?: number }).code === 11000;

export const signup = async (req: Request, res: Response): Promise<void> => {
  try {
    const { name, email, password } = (req.body ?? {}) as Record<string, unknown>;

    if (
      typeof name !== "string" ||
      typeof email !== "string" ||
      typeof password !== "string" ||
      !name.trim() ||
      !email ||
      !password
    ) {
      res.status(400).json({ message: "Name, email and password are required" });
      return;
    }
    if (!isValidEmail(email)) {
      res.status(400).json({ message: "Please enter a valid email" });
      return;
    }
    if (password.length < 6) {
      res.status(400).json({ message: "Password must be at least 6 characters" });
      return;
    }
    if (isTooLongPassword(password)) {
      res.status(400).json({ message: "Password is too long" });
      return;
    }

    const existingUser = await User.findOne({ email: email.toLowerCase() });
    if (existingUser) {
      res.status(409).json({ message: "This email is already registered" });
      return;
    }

    const user = await User.create({ name, email, password });

    res.status(201).json({
      token: createToken(user._id.toString()),
      user: { id: user._id, name: user.name, email: user.email },
    });
  } catch (error) {
    if (isDuplicateKeyError(error)) {
      res.status(409).json({ message: "This email is already registered" });
      return;
    }
    console.error("Signup error:", error instanceof Error ? error.message : error);
    res.status(500).json({ message: "Something went wrong, please try again" });
  }
};

export const login = async (req: Request, res: Response): Promise<void> => {
  try {
    const { email, password } = (req.body ?? {}) as Record<string, unknown>;

    if (typeof email !== "string" || typeof password !== "string" || !email || !password) {
      res.status(400).json({ message: "Email and password are required" });
      return;
    }
    if (isTooLongPassword(password)) {
      res.status(401).json({ message: "Invalid email or password" });
      return;
    }

    const user = await User.findOne({ email: email.toLowerCase() }).select("+password");
    const passwordMatches = user !== null && (await user.comparePassword(password));

    if (!user || !passwordMatches) {
      res.status(401).json({ message: "Invalid email or password" });
      return;
    }

    res.json({
      token: createToken(user._id.toString()),
      user: { id: user._id, name: user.name, email: user.email },
    });
  } catch (error) {
    console.error("Login error:", error instanceof Error ? error.message : error);
    res.status(500).json({ message: "Something went wrong, please try again" });
  }
};

export const getMe = (req: Request, res: Response): void => {
  res.json({ user: req.user });
};
