import express from 'express';
import meetcontroller from '../controllers/meetingController.js';
import { protect } from '../middleware/authMiddleware.js';

const router = express.Router();

// All routes are protected
router.use(protect);

router.post('/create', meetcontroller.createMeeting);
router.get('/', meetcontroller.getMyMeetings);
router.get('/invite/:token', meetcontroller.validateInviteLink);
router.get('/:id', meetcontroller.getMeeting);
router.post('/join/:meetingCode', meetcontroller.joinMeeting);
router.put('/:id', meetcontroller.updateMeeting);
router.delete('/:id', meetcontroller.deleteMeeting);
router.put('/:id/end', meetcontroller.endMeeting);
router.get('/validate/:meetingCode', meetcontroller.validateMeetingCode);
router.post('/:id/invite-by-email', meetcontroller.addParticipantByEmail);
router.put('/:id/remove-participant', meetcontroller.removeParticipant);
router.put('/:id/leave', meetcontroller.leaveMeeting);
router.put('/:id/lock', meetcontroller.toggleLockMeeting);
router.get('/:id/participants', meetcontroller.getParticipants);
router.post('/:id/invite-link', meetcontroller.generateInviteLink);
router.delete('/:id/invite-link', meetcontroller.revokeInviteLink);
router.put('/:id/promote/:userId', meetcontroller.promoteToHost);
router.put('/:id/demote/:userId', meetcontroller.demoteFromHost);
router.put('/:id/admit/:userId', meetcontroller.admitParticipant);

export default router;