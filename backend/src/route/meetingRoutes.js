import express from 'express';
import {
  createMeeting,
  joinMeeting,
  getMyMeetings,
  getMeeting,
  updateMeeting,
  deleteMeeting,
  endMeeting,
  removeParticipant,
  leaveMeeting,
  generateInviteLink,
  validateInviteLink,
  revokeInviteLink,
  promoteToHost,
  demoteFromHost,
  validateMeetingCode,
  addParticipantByEmail,
  admitParticipant,
  toggleLockMeeting,
  getParticipants
} from '../controllers/meetingController.js';
import { protect } from '../middlewares/authMiddleware.js';

const router = express.Router();

// All routes are protected
router.use(protect);

router.post('/create', createMeeting);
router.get('/', getMyMeetings);
router.get('/invite/:token', validateInviteLink);
router.get('/:id', getMeeting);
router.post('/join/:meetingCode', joinMeeting);
router.put('/:id', updateMeeting);
router.delete('/:id', deleteMeeting);
router.put('/:id/end', endMeeting);
router.get('/validate/:meetingCode', validateMeetingCode);
router.post('/:id/invite-by-email', addParticipantByEmail);
router.put('/:id/remove-participant', removeParticipant);
router.put('/:id/leave', leaveMeeting);
router.put('/:id/lock', toggleLockMeeting);
router.get('/:id/participants', getParticipants);
router.post('/:id/invite-link', generateInviteLink);
router.delete('/:id/invite-link', revokeInviteLink);
router.put('/:id/promote/:userId', promoteToHost);
router.put('/:id/demote/:userId', demoteFromHost);
router.put('/:id/admit/:userId', admitParticipant);

export default router;