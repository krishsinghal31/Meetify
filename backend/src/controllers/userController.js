import asyncHandler from 'express-async-handler';
import User from '../models/User.js';
import Meeting from '../models/Meeting.js';
import Message from '../models/Message.js';
import Recording from '../models/Recording.js';
import cloudinary from '../config/cloudinary.js';
import { uploadToCloudinary } from '../middlewares/uploadMiddleware.js';

export const getUserProfile = asyncHandler(async (req, res) => {
  const user = await User.findById(req.user._id).select('-password');
  if (!user) res.status(404).json({ message: 'User not found' });
    res.json(user);
  });

export const updateUserProfile = asyncHandler(async (req, res) => {
  const {name} = req.body;
  const user = await User.findById(req.user._id);
  if (!user) res.status(404).json({ message: 'User not found' });

if(name)user.name = name;
await User.save();
res.json({
  _id: user._id,
  name: user.name,
  email: user.email,
  avatar: user.avatar,
  isVerified: user.isVerified,
  role: user.role,
});
});

export const updateAvatar = asyncHandler(async (req, res) => {
  if (!req.file)
    return res.status(400).json({ message: 'No image uploaded' });

  const user = await User.findById(req.user._id);

  // Deleting old avatar from Cloudinary
  if (user.avatarPublicId) await cloudinary.uploader.destroy(user.avatarPublicId);

  // Uploading new avatar
  const result = await uploadToCloudinary( req.file.buffer, 'avatars','image');

  user.avatar = result.secure_url;
  user.avatarPublicId = result.public_id;
  await user.save();

  res.json({ avatar: user.avatar });
});

export const deleteUserAccount = asyncHandler(async (req, res) => {
  const user = await User.findById(req.user._id);

  if (user.avatarPublicId) {
    await cloudinary.uploader.destroy(user.avatarPublicId);//deleting avatar from cloudinary to save space
  }

  await user.deleteOne();
  res.json({ message: 'Account deleted successfully' });
});

export const searchUsers = asyncHandler(async (req, res) => {
  const { q } = req.query;

  if (!q || q.trim().length < 2)
    return res.status(400).json({ message: 'Search query too short' });

  const users = await User.find({
    $or: [
      { name: { $regex: q, $options: 'i' } },
      { email: { $regex: q, $options: 'i' } },
    ],
    _id: { $ne: req.user._id },    // exclude self
    isBanned: false,
  }).select('name email avatar isVerified').limit(20);

  res.json(users);
});

export const getUserDashboard = asyncHandler(async (req, res) => {
  const Meeting = (await import('../models/Meeting.js')).default;
  const Recording = (await import('../models/Recording.js')).default;

  const [scheduledMeetings, pastMeetings, recordings] = await Promise.all([

    // Upcoming / scheduled meetings
    Meeting.find({
      $or: [{ host: req.user._id }, { 'participants.user': req.user._id }],
      status: 'scheduled',
      scheduledAt: { $gte: new Date() },
    }).populate('host', 'name avatar').sort({ scheduledAt: 1 }),

    // Past meetings
    Meeting.find({
      $or: [{ host: req.user._id }, { 'participants.user': req.user._id }],
      status: 'ended',
    }).populate('host', 'name avatar').sort({ updatedAt: -1 }).limit(20),

    // User's recordings
    Recording.find({ recordedBy: req.user._id })
      .populate('meeting', 'title meetingCode')
      .sort({ createdAt: -1 }),
  ]);

  // Calculate total hours
  const totalMinutes = pastMeetings.reduce((sum, m) => sum + (m.duration || 0), 0);

  res.json({
    stats: {
      totalMeetings: pastMeetings.length + scheduledMeetings.length,
      scheduled: scheduledMeetings.length,
      recordings: recordings.length,
      hoursInMeetings: Math.round(totalMinutes / 60),
    },
    scheduledMeetings,
    pastMeetings,
    recordings,
  });
});

// below are the admin role controller functions

export const getAllUsers = asyncHandler(async (req, res) => {
  const users = await User.find().select('-password -refreshToken').sort({ createdAt: -1 });
  res.json(users);
});

export const banUser = asyncHandler(async (req, res) => {
   const {reason} = req.body;
  const user = await User.findById(req.params.id);
  if (!user) return res.status(404).json({ message: 'User not found' });
  if(user.role === 'admin') return res.status(403).json({ message: 'Cannot ban an admin user' });
  user.isBanned = true;
  user.banReason = reason || 'Violated terms of service';
  await user.save({validateBeforeSave: false});
  res.json({ message: `User ${user.name} has been banned` });
});

export const unbanUser = asyncHandler(async (req, res) => {
  const user = await User.findById(req.params.id);
  if (!user) return res.status(404).json({ message: 'User not found' });
  user.isBanned = false;
  user.banReason = null;
  await user.save({validateBeforeSave: false});
  res.json({ message: `User ${user.name} has been unbanned` });
});

export const getAllMeetings = asyncHandler(async (req, res) => {
  const Meeting = (await import('../models/Meeting.js')).default;

  const meetings = await Meeting.find()
    .populate('host', 'name email avatar')
    .sort({ createdAt: -1 });

  res.json(meetings);
});

export const deleteAnyMeeting = asyncHandler(async (req, res) => {
  const Meeting = (await import('../models/Meeting.js')).default;

  const meeting = await Meeting.findById(req.params.id);
  if (!meeting) return res.status(404).json({ message: 'Meeting not found' });

  await meeting.deleteOne();
  res.json({ message: 'Meeting deleted by admin' });
});

export const makeUserAdmin = asyncHandler(async (req, res) => {
  const user = await User.findById(req.params.id);
  if (!user) return res.status(404).json({ message: 'User not found' });

  user.role = 'admin';
  await user.save({ validateBeforeSave: false });

  res.json({ message: `${user.name} is now an admin` });
});

export const getDashboardStats = asyncHandler(async (req, res) => {
  const [totalUsers, bannedUsers, verifiedUsers, totalMeetings, activeMeetings, totalMessages, totalRecordings] =
    await Promise.all([
      User.countDocuments(),
      User.countDocuments({ isBanned: true }),
      User.countDocuments({ isVerified: true }),
      Meeting.countDocuments(),
      Meeting.countDocuments({ status: 'active' }),
      Message.countDocuments(),
      Recording.countDocuments(),
    ]);

  res.json({
    users:      { total: totalUsers, banned: bannedUsers, verified: verifiedUsers },
    meetings:   { total: totalMeetings, active: activeMeetings },
    messages:   { total: totalMessages },
    recordings: { total: totalRecordings },
  });
});