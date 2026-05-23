import express from 'express';
import {
  getUserProfile,
  updateUserProfile,
  updateAvatar,
  deleteUserAccount,
  searchUsers,
  getUserDashboard,
  getAllUsers,
  banUser,
  unbanUser,
  getAllMeetings,
  deleteAnyMeeting,
  makeUserAdmin,
  getDashboardStats
} from '../controllers/userController.js';
import { protect, isAdmin } from '../middlewares/authMiddleware.js';
import { uploadImage } from '../middlewares/uploadMiddleware.js';

const router = express.Router();

router.use(protect);

router.get('/profile', getUserProfile);
router.put('/profile', updateUserProfile);
router.put('/avatar', uploadImage.single('avatar'), updateAvatar);
router.delete('/account', deleteUserAccount);
router.get('/dashboard', getUserDashboard);
router.get('/search', searchUsers);

// ─── Admin Routes ────────>
router.get('/admin/all', isAdmin, getAllUsers);
router.get('/admin/stats', isAdmin, getDashboardStats);
router.put('/admin/ban/:id', isAdmin, banUser);
router.put('/admin/unban/:id', isAdmin, unbanUser);
router.get('/admin/meetings', isAdmin, getAllMeetings);
router.delete('/admin/meetings/:id', isAdmin, deleteAnyMeeting);
router.put('/admin/make-admin/:id', isAdmin, makeUserAdmin);

export default router;