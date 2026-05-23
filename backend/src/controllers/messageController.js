import asyncHandler from 'express-async-handler';
import Message from '../models/Message.js';
import Meeting from '../models/Meeting.js';
import cloudinary from '../config/cloudinary.js';
import { uploadToCloudinary } from '../middlewares/uploadMiddleware.js';

export const sendTextMessage = asyncHandler(async (req, res) => {
   const {content, recipientId} =req.body;
   const {meetingCode} = req.params;

   const meeting = await Meeting.findOne({ meetingCode });
   if (!meeting) return res.status(404).json({ message: 'Meeting not found' });

   const message = await Message.create({
    meeting: meeting._id,
    sender: req.user._id,
    content,
    type: 'text',
    isPrivate: !!recipientId,
    recipient: recipientId || null,
  });

  const populated = await message.populate('sender', 'name avatar');

  res.status(201).json(populated);
});

export const sendImageMessage = asyncHandler(async (req, res) => {
  const { meetingCode } = req.params;
  const { recipientId } = req.body;
 
  if(!req.file)return res.status(400).json({ message: 'No image uploaded' });
   const meeting = await Meeting.findOne({ meetingCode });
   if (!meeting) return res.status(404).json({ message: 'Meeting not found' });

    const result = await uploadToCloudinary(req.file.buffer, 'chat/images', 'image');

   const message = await Message.create({
    meeting : meeting._id,
    recepient : recipientId || null,
    sender : req.user._id,
    content : result.secure_url,
    type:'image',
    isPrivate :!!recipientId || null,
    fileMetaData :{
      originalName : req.file.originalname,
      mimeType : req.file.mimetype,
      size : result.bytes,
      publicId: result.public_id,
    },
   });

   const populated = await message.populate('sender', 'name avatar');

   res.status(201).json(populated);
});

export const sendFileMessage = asyncHandler(async (req, res) => {
  const { meetingCode } = req.params;
  const { recipientId } = req.body;
 
  if(!req.file)return res.status(400).json({ message: 'No file uploaded' });
   const meeting = await Meeting.findOne({ meetingCode });
   if (!meeting) return res.status(404).json({ message: 'Meeting not found' });

     const result = await uploadToCloudinary(req.file.buffer, 'chat/files', 'raw');

    const message = await Message.create({
      meeting : meeting._id,
      recepient : recipientId || null,
      sender : req.user._id,
      content : result.secure_url,
      type:'file',
      isPrivate : !!recipientId,
      fileMetaData :{
        originalName : req.file.originalname,
        mimeType : req.file.mimetype,
        size : result.bytes,
        publicId: result.public_id,
      },
   });

   const populated = await message.populate('sender', 'name avatar');

   res.status(201).json(populated);
});

export const getMessages = asyncHandler(async (req, res) => {
  const { meetingCode } = req.params;

  const meeting = await Meeting.findOne({ meetingCode });
  if (!meeting) return res.status(404).json({ message: 'Meeting not found' });

  const messages = await Message.find({
    meeting: meeting._id,
    isPrivate : false,
   })
    .populate('sender', 'name avatar')
    .sort({ createdAt: -1 })

  res.json(messages);
});

export const editMessage = asyncHandler(async (req, res) => {
  const message = await Message.findById(req.params.messageId);
  if (!message) return res.status(404).json({ message: 'Message not found' });

  if (message.sender.toString() !== req.user._id.toString())
    return res.status(403).json({ message: 'Not authorized to edit this message' });

  if (message.type !== 'text') return res.status(400).json({ message: 'Only text messages can be edited' });

  message.content = req.body.content;
  message.isEdited = true;
  message.editedAt = new Date();
  await message.save();

  const populated = await message.populate('sender', 'name avatar');
  res.json(populated);
});

export const markMessageAsRead = asyncHandler(async (req, res) => {
  const { messageId } = req.params;
  const message = await Message.findById(messageId);
  if (!message) return res.status(404).json({ message: 'Message not found' });

  const alreadyRead = message.readBy.some(
    (r) => r.user.toString() === req.user._id.toString()
  );

  if (!alreadyRead) {
    message.readBy.push({ user: req.user._id });
    await message.save();
  }

  res.json({ message: 'Marked as read' });
});

export const deleteMessage = asyncHandler(async (req, res) => {
  const { messageId } = req.params;

  const message = await Message.findById(messageId);
  if (!message) return res.status(404).json({ message: 'Message not found' });

  if(message.sender.toString() !== req.user._id.toString()){
    return res.status(403).json({ message: 'Not Authorized to delete this message' });
  }

  if(message.fileMetaData?.publicId){
    const resourceType = message.type === 'file' ? 'raw' : 'image';
    await cloudinary.uploader.destroy(message.fileMetaData.publicId, { resource_type: resourceType });
  }

  await message.deleteOne();
  res.json({ message: 'Message deleted successfully' });
});