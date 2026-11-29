import express from 'express';
import {
  loginUser,
  getMe,
  seedCommitteeUsers,
  getUsers,
  createUserAccount,
  updateUserPassword,
  deleteUserAccount,
} from '../controllers/authController.js';
import { protect, authorizeRoles } from '../middleware/authMiddleware.js';

const router = express.Router();

router.post('/seed', seedCommitteeUsers);
router.post('/login', loginUser);
router.get('/me', protect, getMe);

router.get('/users', protect, authorizeRoles('admin'), getUsers);
router.post('/users', protect, authorizeRoles('admin'), createUserAccount);
router.patch('/users/:id/password', protect, authorizeRoles('admin'), updateUserPassword);
router.delete('/users/:id', protect, authorizeRoles('admin'), deleteUserAccount);

export default router;