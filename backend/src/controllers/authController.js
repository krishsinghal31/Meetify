import crypto from 'crypto';
import asyncHandler from 'express-async-handler';
import jwt from 'jsonwebtoken';
import User from '../models/User.js';
import { generateAccessToken, generateRefreshToken } from '../utils/generateToken.js';
import sendEmail from '../utils/sendEmail.js';
import { resetPasswordTemplate, verifyEmailTemplate, welcomeTemplate } from '../utils/emailTemplates.js';

export const register = asyncHandler(async (req, res) => {
  try {
    const { name, email, password } = req.body;

    if(!name || !email || !password)return res.status(400).json({message: "All fields are required"});
    const exist = await User.findOne({email});
    if(exist)return res.status(400).json({message: "User already exists"});

    const user = await User.create({name, email, password});

    const plainVerifyToken = user.getVerificationToken();
    await user.save({ validateBeforeSave: false });

    const verifyUrl = `${process.env.CLIENT_URL}/verify-email/${plainVerifyToken}`;

    let emailSent = false;
    try {
      await sendEmail({
        to: user.email,
        subject: "Welcome to Meetify- Please verify your email",
        html: verifyEmailTemplate(verifyUrl, user.name),
      });
      emailSent = true;
    } catch (err) {
      console.error('Verification email failed (user was still created):', err.message);
    }

    res.status(201).json({
      message: emailSent
        ? 'Registration successful, please check your email to verify your account'
        : 'Registration successful. We could not send the verification email (check server email settings). You can still sign in.',
      _id: user._id,
      name: user.name,
      email: user.email,
      accessToken: generateAccessToken(user._id),
      refreshToken: generateRefreshToken(user._id),
    });
  } catch (error) {
    console.error('Registration error:', error);
    res.status(500).json({ message: 'Registration failed', error: error.message });
  }
});

export const login = asyncHandler(async (req, res) => {
   const { email, password } = req.body;
   if(!email || !password)return res.status(400).json({message: "All fields are required"});
  
    const user = await User.findOne({ email }).select('+password');

  if (!user || !(await user.matchPassword(password)))
    return res.status(401).json({ message: 'Invalid email or password' });

  if(user.isBanned) return res.status(403).json({ message: 'Your account has been banned. Please contact support.' });

    const accessToken = generateAccessToken(user._id);
    const refreshToken = generateRefreshToken(user._id);

    user.refreshToken = refreshToken;
    await user.save({ validateBeforeSave: false });

   res.json({
    _id: user._id,
    name: user.name,
    email: user.email,
    avatar: user.avatar,
   role: user.role,
   isVerified: user.isVerified,
   accessToken,
   refreshToken,
   });
});

export const verifyEmail = asyncHandler(async (req, res) => {
  const hashedToken = crypto.createHash('sha256').update(req.params.token).digest('hex');
  const user = await User.findOne({
    emailVerificationToken: hashedToken,
    emailVerificationExpire: { $gt: Date.now() },
  });
  if (!user) return res.status(400).json({ message: 'Invalid or expired token' });

  user.isVerified = true;
  user.emailVerificationToken = undefined;
  user.emailVerificationExpire = undefined;
  await user.save({ validateBeforeSave: false });

  try {
    await sendEmail({
      to: user.email,
      subject: 'Welcome to Meetify!',
      html: welcomeTemplate(user.name),
    });
  } catch (err) {
    console.error('Welcome email failed:', err.message);
  }

  res.json({ message: 'Email verified successfully' });
});

export const resendVerificationEmail = asyncHandler(async (req, res) => {
  const user = await User.findById(req.user._id);

  if (user.isVerified)
    return res.status(400).json({ message: 'Email is already verified' });

  const plainVerifyToken = user.getVerificationToken();
  await user.save({ validateBeforeSave: false });

  const verifyUrl = `${process.env.CLIENT_URL}/verify-email/${plainVerifyToken}`;

  try {
    await sendEmail({
      to: user.email,
      subject: 'Meetify — Verify your email',
      html: verifyEmailTemplate(verifyUrl, user.name),
    });
  } catch (err) {
    console.error('Resend verification email failed:', err.message);
    return res.status(503).json({
      message: 'Could not send email. Check SMTP configuration (EMAIL_HOST, EMAIL_USER, etc.).',
    });
  }

  res.json({ message: 'Verification email resent successfully' });
});

export const refreshAccessToken = asyncHandler(async (req, res) => {
  const { refreshToken } = req.body;
  if (!refreshToken) return res.status(400).json({ message: 'Refresh token is required' });
  
  try{
    const decoded = jwt.verify(refreshToken, process.env.JWT_SECRET);
    const user = await User.findById(decoded.id);
    if (!user || user.refreshToken !== refreshToken) return res.status(401).json({ message: 'Invalid refresh token' });

    const newAccessToken = generateAccessToken(user._id);
    const newRefreshToken = generateRefreshToken(user._id);

    user.refreshToken = newRefreshToken;
    await user.save({ validateBeforeSave: false });

    res.json({ accessToken: newAccessToken, refreshToken: newRefreshToken });

  }catch(error){
    return res.status(401).json({ message: 'Invalid refresh token' });
  }
});

export const getMe = asyncHandler(async (req, res) => {
  const user = await User.findById(req.user._id);
  if (!user) return res.status(404).json({ message: 'User not found' });
  res.json(user);
});

export const forgotPassword = asyncHandler(async (req, res) => {
  const { email } = req.body;
  if(!email)return res.status(400).json({message: "Email is required"});

  const user = await User.findOne({ email });
  if (!user) return res.status(404).json({ message: 'User not found' });

  const resetToken = user.getResetPasswordToken();
  await user.save({ validateBeforeSave: false });//to save time from unnecessary validation

  const resetUrl = `${process.env.CLIENT_URL}/reset-password/${resetToken}`;

  try{
     await sendEmail({
      to: user.email,
      subject: "Meetify -Password Reset Request",
      html: resetPasswordTemplate(user.name, resetUrl),
     });

     res.json({ message: 'Password reset email sent' });
  }catch{
    user.resetPasswordToken = undefined;
    user.resetPasswordExpire = undefined;
    await user.save({ validateBeforeSave: false });

    res.status(500).json({ message: 'Email could not be sent' });
  }
});

export const resetPassword = asyncHandler(async (req, res) => {
  const resetPasswordToken = crypto.createHash('sha256').update(req.params.token).digest('hex');
  const user = await User.findOne({
    resetPasswordToken,
    resetPasswordExpire: { $gt: Date.now() },
  });
  if (!user) return res.status(400).json({ message: 'Invalid or expired token' });

  user.password = req.body.password;
  user.resetPasswordToken = undefined;
  user.resetPasswordExpire = undefined;
  await user.save();
  res.json({ message: 'Password reset successful'});
});

export const changePassword = asyncHandler(async (req, res) => {
  const { currentPassword, newPassword } = req.body;

  const user = await User.findById(req.user._id).select('+password');
  if (!user.password) return res.status(400).json({ message: 'Use Google OAuth to manage your password' });
  
  if (!(await user.matchPassword(currentPassword))) return res.status(401).json({ message: 'Current password is incorrect' });

  user.password = newPassword;
  await user.save();
  res.json({ message: 'Password changed successfully' });
});

export const logout = asyncHandler(async (req, res) => {
  const user = await User.findById(req.user._id).select('+refreshToken');
  user.refreshToken = null;
  await user.save({ validateBeforeSave: false });
  res.json({ message: 'Logged out successfully' });
});

