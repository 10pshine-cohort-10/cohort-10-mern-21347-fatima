import { Request, Response, NextFunction } from "express";
import jwt from "jsonwebtoken";
import User from "../models/User";

const getUserIdFromToken = (token: string, secret: string): string | null => {
  try {
    const decoded = jwt.verify(token, secret);
    if (typeof decoded === "string" || typeof decoded.id !== "string") {
      return null;
    }
    return decoded.id;
  } catch {
    return null;
  }
};

const protect = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
  const header = req.headers.authorization;

  if (!header || !header.startsWith("Bearer ")) {
    res.status(401).json({ message: "Not authorized, token missing" });
    return;
  }

  const secret = process.env.JWT_SECRET;
  if (!secret) {
    console.error("JWT_SECRET is not defined");
    res.status(500).json({ message: "Server configuration error" });
    return;
  }

  const userId = getUserIdFromToken(header.split(" ")[1], secret);
  if (!userId) {
    res.status(401).json({ message: "Not authorized, invalid token" });
    return;
  }

  try {
    const user = await User.findById(userId);
    if (!user) {
      res.status(401).json({ message: "User no longer exists" });
      return;
    }

    req.user = { id: user._id.toString(), name: user.name, email: user.email };
    next();
  } catch (error) {
    console.error("Auth middleware database error:", error instanceof Error ? error.message : error);
    res.status(503).json({ message: "Service temporarily unavailable" });
  }
};

export default protect;
