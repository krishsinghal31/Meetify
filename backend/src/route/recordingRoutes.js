import express from 'express';
import {
  uploadRecording,
  getRecordings,
  deleteRecording,
  downloadRecording
} from '../controllers/recordingController.js';
import { protect } from '../middlewares/authMiddleware.js';
import { uploadFile ,uploadVideo } from '../middlewares/uploadMiddleware.js';

const router = express.Router();

router.use(protect);

router.post('/:meetingCode/upload', uploadVideo.single('recording'), uploadRecording);
router.get('/:meetingCode', getRecordings);
router.delete('/:recordingId', deleteRecording);
router.get('/:recordingId/download', downloadRecording);

export default router;