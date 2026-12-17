import jwt from 'jsonwebtoken';

export const getJwtSecret = () =>
  process.env.JWT_SECRET || 'inkwell_mern_blog_super_secret_key_2026';

/**
 * Extract JWT from either the httpOnly `token` cookie or an Authorization Bearer header.
 */
export function verifyToken(req, res, next) {
  const cookieToken = req.cookies?.token;
  const authHeader = req.headers.authorization;
  const bearerToken =
    authHeader && authHeader.startsWith('Bearer ')
      ? authHeader.slice(7).trim()
      : null;

  const token = cookieToken || bearerToken;

  if (!token) {
    return res.status(401).json({ message: 'You are not authenticated.' });
  }

  try {
    const decoded = jwt.verify(token, getJwtSecret());
    req.userId = decoded._id;
    req.username = decoded.username;
    next();
  } catch {
    return res.status(403).json({ message: 'Token is invalid or expired.' });
  }
}
