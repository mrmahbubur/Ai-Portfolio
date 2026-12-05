import { Request, Response, NextFunction } from 'express';
import { adminAuth } from '../lib/firebase-admin.ts';
import { DecodedIdToken } from 'firebase-admin/auth';
import { extractBearerToken } from '../server/authTokens.ts';

export interface AuthRequest extends Request {
  user?: DecodedIdToken;
}

export const requireAuth = async (
  req: AuthRequest,
  res: Response,
  next: NextFunction
) => {
  const rawAuthHeader = req.headers.authorization;
  if (rawAuthHeader === undefined || (typeof rawAuthHeader === 'string' && !rawAuthHeader.trim())) {
    return res.status(200).json({ authenticated: false, user: null });
  }
  const token = extractBearerToken(rawAuthHeader);
  if (!token) {
    return res.status(401).json({ error: 'Unauthorized: Invalid authorization header' });
  }
  try {
    const decodedToken = await adminAuth.verifyIdToken(token);
    req.user = decodedToken;
    next();
  } catch (error) {
    console.error('Error verifying Firebase ID token:', error);
    return res.status(401).json({ error: 'Unauthorized: Invalid token' });
  }
};
