import express from 'express';
import {
  sendTextMessage,
  sendImageMessage,
  sendFileMessage,
  getMessages,
  editMessage,
  markMessageAsRead,
  deleteMessage
} from '../controllers/messageController.js';
import { protect } from '../middlewares/authMiddleware.js';
import { uploadImage, uploadFile } from '../middlewares/uploadMiddleware.js';

const router = express.Router();

router.use(protect);

router.get('/:meetingCode', getMessages);
router.post('/:meetingCode/text', sendTextMessage);
router.post('/:meetingCode/image', uploadImage.single('image'), sendImageMessage);
router.post('/:meetingCode/file', uploadFile.single('file'), sendFileMessage);
router.put('/:messageId/edit', editMessage);
router.put('/:messageId/read', markMessageAsRead);
router.delete('/:messageId', deleteMessage);

export default router;