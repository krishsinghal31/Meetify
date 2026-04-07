import express from 'express';
import messageController from '../controllers/messageController.js';
import { protect } from '../middleware/authMiddleware.js';
import { uploadImage, uploadFile } from '../middleware/uploadMiddleware.js';

const router = express.Router();

router.use(protect);

router.get('/:meetingCode', messageController.getMessages);
router.post('/:meetingCode/text', messageController.sendTextMessage);
router.post('/:meetingCode/image', uploadImage.single('image'), messageController.sendImageMessage);
router.post('/:meetingCode/file', uploadFile.single('file'), messageController.sendFileMessage);
router.put('/:messageId', messageController.editMessage);
router.put('/:messageId/read', messageController.markMessageAsRead);
router.delete('/:messageId', messageController.deleteMessage);

export default router;