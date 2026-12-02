import bcrypt from 'bcryptjs';
import jwt from 'jsonwebtoken';
import { UserModel } from '../models/dbStore.js';
import { JWT_COOKIE_NAME } from '../middleware/authMiddleware.js';

const generateToken = (id) => {
  const secret = process.env.JWT_SECRET || 'travelnest_secret_key_123';
  return jwt.sign({ id: id.toString() }, secret, { expiresIn: '30d' });
};

const attachAuthCookie = (res, token) => {
  res.cookie(JWT_COOKIE_NAME, token, {
    httpOnly: true,
    secure: process.env.NODE_ENV === 'production',
    sameSite: process.env.NODE_ENV === 'production' ? 'none' : 'lax',
    maxAge: 30 * 24 * 60 * 60 * 1000 // 30 days
  });
};

const formatUserResponse = (user, token) => ({
  _id: user._id.toString(),
  id: user._id.toString(),
  name: user.name,
  email: user.email,
  avatar: user.avatar || '',
  phone: user.phone || '',
  role: user.isHost || user.role === 'host' ? 'host' : 'guest',
  isHost: Boolean(user.isHost || user.role === 'host'),
  createdAt: user.createdAt,
  ...(token ? { token } : {})
});

// @desc    Register new user
// @route   POST /api/auth/register
// @access  Public
export const registerUser = async (req, res) => {
  try {
    const { name, email, password, role, isHost, phone, avatar } = req.body;

    if (!name || !email || !password) {
      return res.status(400).json({ message: 'Please provide name, email, and password' });
    }

    if (password.length < 6) {
      return res.status(400).json({ message: 'Password must be at least 6 characters long' });
    }

    const normalizedEmail = email.trim().toLowerCase();
    const userExists = await UserModel.findOne({ email: normalizedEmail });
    if (userExists) {
      return res.status(400).json({ message: 'An account with this email already exists' });
    }

    const salt = await bcrypt.genSalt(10);
    const hashedPassword = await bcrypt.hash(password, salt);

    const hostFlag = Boolean(isHost || role === 'host');
    const user = await UserModel.create({
      name: name.trim(),
      email: normalizedEmail,
      password: hashedPassword,
      avatar: avatar || '',
      phone: phone ? phone.trim() : '',
      role: hostFlag ? 'host' : 'guest',
      isHost: hostFlag
    });

    const token = generateToken(user._id);
    attachAuthCookie(res, token);

    res.status(201).json(formatUserResponse(user, token));
  } catch (error) {
    console.error('Registration error:', error);
    res.status(500).json({ message: 'Server error during registration' });
  }
};

// @desc    Authenticate user
// @route   POST /api/auth/login
// @access  Public
export const loginUser = async (req, res) => {
  try {
    const { email, password } = req.body;

    if (!email || !password) {
      return res.status(400).json({ message: 'Please provide email and password' });
    }

    const user = await UserModel.findOne({ email: email.trim().toLowerCase() });
    if (!user) {
      return res.status(401).json({ message: 'Invalid email or password' });
    }

    const isMatch = await bcrypt.compare(password, user.password);
    if (!isMatch) {
      return res.status(401).json({ message: 'Invalid email or password' });
    }

    const token = generateToken(user._id);
    attachAuthCookie(res, token);

    res.json(formatUserResponse(user, token));
  } catch (error) {
    console.error('Login error:', error);
    res.status(500).json({ message: 'Server error during login' });
  }
};

// @desc    Logout user & clear HTTP-only cookie
// @route   POST /api/auth/logout
// @access  Public
export const logoutUser = async (req, res) => {
  res.clearCookie(JWT_COOKIE_NAME, {
    httpOnly: true,
    secure: process.env.NODE_ENV === 'production',
    sameSite: process.env.NODE_ENV === 'production' ? 'none' : 'lax'
  });
  res.json({ message: 'Logged out successfully' });
};

// @desc    Get current logged-in user
// @route   GET /api/auth/me
// @access  Private
export const getMe = async (req, res) => {
  try {
    res.json(req.user);
  } catch (error) {
    res.status(500).json({ message: 'Server error fetching profile' });
  }
};

// @desc    Enable Host Mode for any logged-in user
// @route   PATCH /api/auth/become-host
// @access  Private
export const switchToHostMode = async (req, res) => {
  try {
    const updatedUser = await UserModel.findByIdAndUpdate(
      req.user.id,
      { isHost: true, role: 'host' },
      { new: true }
    );

    if (!updatedUser) {
      return res.status(404).json({ message: 'User not found' });
    }

    res.json(formatUserResponse(updatedUser));
  } catch (error) {
    console.error('Switch to host error:', error);
    res.status(500).json({ message: 'Server error switching to host mode' });
  }
};
