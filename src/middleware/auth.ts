import type { Request, Response, NextFunction } from 'express';
import { verifyAdminToken } from '../db/adminAuth.ts';
import type { AdminUserPayload } from '../db/adminAuth.ts';

export interface AuthRequest extends Request {
  adminUser?: AdminUserPayload;
}

export const requireAuth = async (
  req: AuthRequest,
  res: Response,
  next: NextFunction
) => {
  const authHeader = req.headers.authorization;
  if (!authHeader || !authHeader.startsWith('Bearer ')) {
    res.status(401).json({ error: 'Unauthorized: Missing authentication token' });
    return;
  }

  const token = authHeader.slice('Bearer '.length).trim();
  if (!token) {
    res.status(401).json({ error: 'Unauthorized: Empty authentication token' });
    return;
  }

  try {
    const adminUser = await verifyAdminToken(token);
    if (!adminUser) {
      res.status(401).json({ error: 'Unauthorized: Invalid or expired session token' });
      return;
    }
    req.adminUser = adminUser;
    next();
  } catch (error) {
    console.error('Error verifying admin session token:', error);
    res.status(401).json({ error: 'Unauthorized: Invalid or expired session token' });
  }
};

export const requireAdmin = (
  req: AuthRequest,
  res: Response,
  next: NextFunction
) => {
  if (!req.adminUser || req.adminUser.role !== 'admin') {
    res.status(403).json({
      error: 'Forbidden: Administrator privileges are required to access this resource.',
    });
    return;
  }
  next();
};
