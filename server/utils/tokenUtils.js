import jwt from 'jsonwebtoken';
import crypto from 'crypto';

// In production a real secret is enforced at startup (see server.js). In
// development use a strong random secret per process, never a public constant.
const devFallbackSecret = crypto.randomBytes(32).toString('hex');

export const getJwtSecret = () => process.env.JWT_SECRET || devFallbackSecret;

export const generateToken = (userId) => {
  const expiresIn = process.env.JWT_EXPIRES_IN || '7d';

  return jwt.sign({ id: userId }, getJwtSecret(), { expiresIn });
};

export const setAuthCookie = (res, token) => {
  const isProduction = process.env.NODE_ENV === 'production';
  const maxAge = 7 * 24 * 60 * 60 * 1000; // 7 days

  res.cookie('token', token, {
    httpOnly: true,
    secure: isProduction,
    sameSite: isProduction ? 'strict' : 'lax',
    maxAge,
  });
};

export const clearAuthCookie = (res) => {
  const isProduction = process.env.NODE_ENV === 'production';
  res.clearCookie('token', {
    httpOnly: true,
    secure: isProduction,
    sameSite: isProduction ? 'strict' : 'lax',
  });
};
