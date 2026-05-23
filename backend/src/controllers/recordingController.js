import asyncHandler from 'express-async-handler';
import Recording from '../models/Recording.js';
import Meeting from '../models/Meeting.js';
import cloudinary from '../config/cloudinary.js';
import { uploadToCloudinary } from '../middlewares/uploadMiddleware.js';

export const uploadRecording = asyncHandler(async (req, res) => {
  const { meetingCode } = req.params;

  if (!req.file) return res.status(400).json({ message: 'No recording uploaded' });

  const meeting = await Meeting.findOne({ meetingCode });
  if (!meeting) return res.status(404).json({ message: 'Meeting not found' });

  const result = await uploadToCloudinary(req.file.buffer, 'recordings', 'video');

  const recording = await Recording.create({
    meeting: meeting._id,
    recordedBy: req.user._id,
    url: result.secure_url,
    publicId: result.public_id,
    duration: result.duration || 0,
    status: 'ready',
    size: result.bytes,
  });

  meeting.isRecorded = true;
  await meeting.save();
  res.status(201).json(recording);
});

export const getRecordings = asyncHandler(async (req, res) => {
  const meeting = await Meeting.findOne({ meetingCode: req.params.meetingCode });
  if (!meeting) return res.status(404).json({ message: 'Meeting not found' });

  const recordings = await Recording.find({ meeting: meeting._id })
    .populate('recordedBy', 'name avatar')
    .sort({ createdAt: -1 });

  res.json(recordings);
});

export const deleteRecording = asyncHandler(async (req, res) => {
  const recording = await Recording.findById(req.params.recordingId);
  if (!recording) return res.status(404).json({ message: 'Recording not found' });

  if (recording.recordedBy.toString() !== req.user._id.toString())
    return res.status(403).json({ message: 'Not authorized to delete this recording' });

  await cloudinary.uploader.destroy(recording.publicId, { resource_type: 'video' });
  await recording.deleteOne();

  res.json({ message: 'Recording deleted successfully' });
});

export const downloadRecording = asyncHandler(async (req, res) => {
  const recording = await Recording.findById(req.params.recordingId);
  if (!recording) return res.status(404).json({ message: 'Recording not found' });

  const downloadUrl = cloudinary.utils.private_download_url(
    recording.publicId,
    'mp4',
    { expires_at: Math.floor(Date.now() / 1000) + 300 }  // 5 minutes
  );

  res.json({ downloadUrl });
});