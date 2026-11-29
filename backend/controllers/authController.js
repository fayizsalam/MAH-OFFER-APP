// backend/controllers/authController.js
import jwt from 'jsonwebtoken';
import User from '../models/User.js';

const signToken = (user) =>
  jwt.sign(
    { id: user._id, role: user.role },
    process.env.JWT_SECRET,
    { expiresIn: process.env.JWT_EXPIRES_IN || '7d' }
  );

export const seedCommitteeUsers = async (req, res) => {
  try {
    const accounts = [
      {
        name: 'Masjid Admin',
        username: String(process.env.ADMIN_USERNAME || 'admin').trim().toLowerCase(),
        password: process.env.ADMIN_PASSWORD || 'Admin@12345',
        role: 'admin',
      },
      {
        name: 'Committee Viewer',
        username: String(process.env.VIEWER_USERNAME || 'viewer').trim().toLowerCase(),
        password: process.env.VIEWER_PASSWORD || 'Viewer@12345',
        role: 'viewer',
      },
    ];

    for (const acc of accounts) {
      const exists = await User.findOne({ username: acc.username });
      if (!exists) {
        await User.create(acc);
      }
    }

    return res.status(200).json({ message: 'Admin and viewer accounts ready' });
  } catch (error) {
    return res.status(500).json({ message: error.message });
  }
};

export const loginUser = async (req, res) => {
  try {
    const username = String(req.body?.username || '')
      .trim()
      .toLowerCase();
    const password = req.body?.password || '';

    if (!username || !password) {
      return res
        .status(400)
        .json({ message: 'Username and password are required' });
    }

    const user = await User.findOne({ username });
    if (!user || !(await user.matchPassword(password))) {
      return res.status(401).json({ message: 'Invalid username or password' });
    }

    const token = signToken(user);

    return res.status(200).json({
      token,
      user: {
        id: user._id,
        name: user.name,
        username: user.username,
        role: user.role,
      },
    });
  } catch (error) {
    return res.status(500).json({ message: error.message });
  }
};

export const getMe = async (req, res) => {
  return res.status(200).json({ user: req.user });
};

// @desc    List all admin and viewer accounts (Admin only)
// @route   GET /api/auth/users
export const getUsers = async (req, res) => {
  try {
    const users = await User.find()
      .select('-password')
      .sort({ createdAt: -1 });
    return res.status(200).json(users);
  } catch (error) {
    return res.status(500).json({ message: error.message });
  }
};

// @desc    Create an admin or viewer account (Admin only)
// @route   POST /api/auth/users
export const createUserAccount = async (req, res) => {
  try {
    const name = String(req.body?.name || '').trim();
    const username = String(req.body?.username || '')
      .trim()
      .toLowerCase();
    const password = String(req.body?.password || '');
    const role = req.body?.role === 'admin' ? 'admin' : 'viewer';

    if (!name || !username || !password) {
      return res
        .status(400)
        .json({ message: 'Name, username, and password are required' });
    }

    if (password.length < 6) {
      return res
        .status(400)
        .json({ message: 'Password must be at least 6 characters' });
    }

    const existing = await User.findOne({ username });
    if (existing) {
      return res
        .status(409)
        .json({ message: `Username "${username}" already exists` });
    }

    const created = await User.create({ name, username, password, role });

    return res.status(201).json({
      id: created._id,
      name: created.name,
      username: created.username,
      role: created.role,
      createdAt: created.createdAt,
    });
  } catch (error) {
    return res.status(400).json({ message: error.message });
  }
};

// @desc    Reset a user's password (Admin only)
// @route   PATCH /api/auth/users/:id/password
export const updateUserPassword = async (req, res) => {
  try {
    const password = String(req.body?.password || '');
    if (password.length < 6) {
      return res
        .status(400)
        .json({ message: 'New password must be at least 6 characters' });
    }

    const user = await User.findById(req.params.id);
    if (!user) {
      return res.status(404).json({ message: 'User account not found' });
    }

    user.password = password;
    await user.save();

    return res.status(200).json({ message: 'Password updated successfully' });
  } catch (error) {
    return res.status(400).json({ message: error.message });
  }
};

// @desc    Delete a user account (Admin only)
// @route   DELETE /api/auth/users/:id
export const deleteUserAccount = async (req, res) => {
  try {
    if (String(req.user?._id) === String(req.params.id)) {
      return res
        .status(400)
        .json({ message: 'You cannot delete your own active admin account' });
    }

    const user = await User.findById(req.params.id);
    if (!user) {
      return res.status(404).json({ message: 'User account not found' });
    }

    await user.deleteOne();
    return res.status(200).json({ message: 'User account deleted', id: req.params.id });
  } catch (error) {
    return res.status(500).json({ message: error.message });
  }
};