import jwt from 'jsonwebtoken';
import { UserModel } from '../models/dbStore.js';

export const JWT_COOKIE_NAME = 'travelnest_jwt';

export const protect = async (req, res, next) => {
  let token = null;

  if (req.cookies && req.cookies[JWT_COOKIE_NAME]) {
    token = req.cookies[JWT_COOKIE_NAME];
  } else if (req.headers.authorization && req.headers.authorization.startsWith('Bearer ')) {
    token = req.headers.authorization.split(' ')[1];
  }

  if (!token) {
    return res.status(401).json({ message: 'Not authorized, please sign in' });
  }

  try {
    const JWT_SECRET = process.env.JWT_SECRET || 'travelnest_secret_key_123';
    const decoded = jwt.verify(token, JWT_SECRET);

    const user = await UserModel.findById(decoded.id);
    if (!user) {
      return res.status(401).json({ message: 'Not authorized, user not found' });
    }

    req.user = {
      id: user._id.toString(),
      _id: user._id.toString(),
      name: user.name,
      email: user.email,
      avatar: user.avatar || '',
      phone: user.phone || '',
      role: user.isHost || user.role === 'host' ? 'host' : 'guest',
      isHost: Boolean(user.isHost || user.role === 'host'),
      createdAt: user.createdAt
    };

    next();
  } catch (error) {
    console.error('JWT validation error:', error.message);
    return res.status(401).json({ message: 'Not authorized, token expired or invalid' });
  }
};

export const authorize = (...roles) => {
  return (req, res, next) => {
    if (!req.user || !roles.includes(req.user.role)) {
      return res.status(403).json({
        message: `Role (${req.user?.role || 'guest'}) is not authorized to access this resource`
      });
    }
    next();
  };
};
