import { Request, Response, NextFunction } from 'express';
import jwt from 'jsonwebtoken';

import { isTokenBlacklisted } from '../utils/tokenBlacklist'; // import this

const JWT_SECRET = process.env.JWT_SECRET || 'your_jwt_secret';

export interface AuthRequest extends Request {
  userId?: number;
}

export function authenticateToken(req: AuthRequest, res: Response, next: NextFunction) {
  const authHeader = req.headers['authorization'];
  const token = authHeader && authHeader.split(' ')[1];
  
  if (!token) {
    return res.status(401).json({ message: 'Access token missing' });
  }

  if (isTokenBlacklisted(token)) {
    return res.status(401).json({ message: 'Token has been invalidated. Please log in again.' });
  }

  jwt.verify(token, JWT_SECRET, (err: any, decoded: any) => {
    if (err) {
      return res.status(403).json({ message: 'Invalid or expired token' });
    }
    req.userId = decoded.userId;
    next();
  });
}
