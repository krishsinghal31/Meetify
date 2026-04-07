import express from 'express';
import recordingController from '../controllers/recordingController.js';
import { protect } from '../middleware/authMiddleware.js';
import { uploadFile ,uploadVideo } from '../middleware/uploadMiddleware.js';

const router = express.Router();

router.use(protect);

router.post('/:meetingCode/upload', uploadVideo.single('recording'), uploadRecording);
router.get('/:meetingCode', recordingController.getRecordings);
router.delete('/:recordingId', recordingController.deleteRecording);
router.get('/:recordingId/download', recordingController.downloadRecording);

export default router;