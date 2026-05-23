import express from 'express';
import * as authcontroller from '../controllers/authController.js';
import { protect } from '../middlewares/authMiddleware.js';
import passport from '../config/passport.js';
import {generateAccessToken, generateRefreshToken } from '../utils/generateToken.js';
import User from '../models/User.js';
import { authLimiter } from '../middlewares/rateLimiter.js';

const router = express.Router();

router.post('/register', authLimiter, authcontroller.register);
router.post('/login', authLimiter, authcontroller.login);
router.get('/me', protect, authcontroller.getMe);
router.post('/refresh-token', authcontroller.refreshAccessToken);
router.get('/verify-email/:token', authcontroller.verifyEmail);
router.post('/resend-verification', protect, authcontroller.resendVerificationEmail);
router.post('/forgot-password', authLimiter, authcontroller.forgotPassword);
router.put('/reset-password/:token', authcontroller.resetPassword);
router.put('/change-password', protect, authcontroller.changePassword);
router.get('/logout', protect, authcontroller.logout);

// ─── Google OAuth ─────────────────>
// Step 1: Redirect user to Google login page
router.get('/google',
  passport.authenticate('google', { scope: ['profile', 'email'] })
);

// Step 2: Google redirects back here after login
router.get('/google/callback',
  passport.authenticate('google', {
     failureRedirect: `${process.env.CLIENT_URL}/login?error=oauth_failed`,
      session: false
 }),
  async (req, res) => {
    const accessToken = generateAccessToken(req.user._id);
    const refreshToken = generateRefreshToken(req.user._id);

    await User.findByIdAndUpdate(req.user._id, { refreshToken });

    res.redirect(
      `${process.env.CLIENT_URL}/oauth-success?accessToken=${accessToken}&refreshToken=${refreshToken}`
    );
  }
);

export default router;