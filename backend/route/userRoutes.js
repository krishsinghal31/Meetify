import express from 'express';
import controller from '../controllers/userController.js';
import { protect, isAdmin } from '../middleware/authMiddleware.js';
import { uploadImage } from '../middleware/uploadMiddleware.js';

const router = express.Router();

router.use(protect);

router.get('/profile', controller.getUserProfile);
router.put('/profile', controller.updateUserProfile);
router.put('/avatar', uploadImage.single('avatar'), controller.updateAvatar);
router.delete('/account', controller.deleteUserAccount);
router.get('/dashboard', controller.getUserDashboard);
router.get('/search', controller.searchUsers);

// ─── Admin Routes ────────>
router.get('/admin/all', isAdmin, controller.getAllUsers);
router.get('/admin/stats', isAdmin, controller.getDashboardStats);
router.put('/admin/ban/:id', isAdmin, controller.banUser);
router.put('/admin/unban/:id', isAdmin, controller.unbanUser);
router.get('/admin/meetings', isAdmin, controller.getAllMeetings);
router.delete('/admin/meetings/:id', isAdmin, controller.deleteAnyMeeting);
router.put('/admin/make-admin/:id', isAdmin, controller.makeUserAdmin);

export default router;