import asyncHandler from 'express-async-handler';
import crypto from 'crypto';
import Meeting from '../models/Meeting.js';
import { sendMeetingInviteEmail, sendMeetingReminderEmail } from '../utils/notification.js';
import sendEmail from '../utils/sendEmail.js';
import { meetingInviteTemplate } from '../utils/emailTemplates.js';
import User from '../models/User.js';


export const createMeeting = asyncHandler(async (req, res) => {
  const { title, scheduledAt, duration, password, waitingRoomEnabled } = req.body;
 
  const meeting = await Meeting.create({
    title,
    host: req.user._id,
    scheduledAt : scheduledAt || null,
    duration: duration || 60,
    password: password || null,
    waitingRoomEnabled: waitingRoomEnabled ?? true,
    participants: [{
      user: req.user._id,
      role: 'host',
    }],
  });
  res.status(201).json(meeting);
});

export const joinMeeting = asyncHandler(async (req, res) => {
 const {password} = req.body;

 const meeting = await Meeting.findOne({ meetingCode: req.params.meetingCode })
 .select('+password')
 .populate('host', 'name email avatar')
 .populate('participants.user', 'name email avatar');

 if(!meeting)return res.status(404).json({ message: 'Meeting not found' });

 if(meeting.status =='ended') return res.status(400).json({ message: 'Meeting has already ended' });

 if (meeting.isLocked)
    return res.status(403).json({ message: 'This meeting is locked by the host' });

 if(meeting.password){
   if(!password) return res.status(400).json({ message: 'Password is required to join this meeting' });

   const isMatch = await meeting.matchPassword(password);
   if(!isMatch) return res.status(401).json({ message: 'Incorrect password' });
 }

 const alreadyJoined = meeting.participants.some(p => p.user._id.toString() === req.user._id.toString());
 if(alreadyJoined) return res.status(400).json({ message: 'You have already joined this meeting' });

  if (!alreadyJoined) {
    if (meeting.waitingRoomEnabled) {
      // Add to waiting room instead of directly joining
      const alreadyWaiting = meeting.waitingRoom.some(
        (id) => id.toString() === req.user._id.toString()
      );
      if (!alreadyWaiting) meeting.waitingRoom.push(req.user._id);
      await meeting.save();
      return res.json({ status: 'waiting', message: 'You are in the waiting room' });
    }

    meeting.participants.push({ user: req.user._id, role: 'attendee' });
    await meeting.save();
  }

 meeting.password = undefined;
 res.json(meeting);
});

export const getMyMeetings = asyncHandler(async (req, res) => {
  const meetings = await Meeting.find({
   $or: [
    { host: req.user._id },
     {'participants.user': req.user._id },
   ],
  })
  .populate('host', 'name email avatar')
  .sort({ createdAt : -1});

  res.json(meetings);
});

export const getMeeting = asyncHandler(async (req, res) => {
  const meeting = await Meeting.findById(req.params.id)
  .populate('host', 'name email avatar')
  .populate('participants.user', 'name email avatar');

  if(!meeting) return res.status(404).json({ message: 'Meeting not found' });

  res.json(meeting);
});

export const updateMeeting = asyncHandler(async (req, res) => {
  const meeting = await Meeting.findById(req.params.id);
  if(!meeting) return res.status(404).json({ message: 'Meeting not found' });

  if(meeting.host.toString() !== req.user._id.toString()) return res.status(403).json({ message: 'Only host can update the meeting' });
  
  const { title, scheduledAt, duration, waitingRoomEnabled, status } = req.body;

  if(title)meeting.title = title;
  if(scheduledAt) meeting.scheduledAt = scheduledAt;
  if(duration) meeting.duration = duration;
  if(waitingRoomEnabled !== undefined) meeting.waitingRoomEnabled = waitingRoomEnabled;
  if(status && ['scheduled', 'active', 'ended'].includes(status)) meeting.status = status;

  await meeting.save();
  res.json(meeting);
});

export const deleteMeeting = asyncHandler(async (req, res) => {
  const meeting = await Meeting.findById(req.params.id);
  if(!meeting) return res.status(404).json({ message: 'Meeting not found' });
  if(meeting.host.toString() !== req.user._id.toString()) return res.status(403).json({ message: 'Only host can delete the meeting' });

  await meeting.deleteOne();
  res.json({ message: 'Meeting deleted successfully' });
});

export const endMeeting = asyncHandler(async (req, res) => {
  const meeting = await Meeting.findById(req.params.id);
  if(!meeting) return res.status(404).json({ message: 'Meeting not found' });
  if(meeting.host.toString() !== req.user._id.toString()) return res.status(403).json({ message: 'Only host can end this meeting' });

  meeting.status = 'ended';
  meeting.endedAt     = new Date();
  meeting.waitingRoom = []; 
  await meeting.save();
  res.json({ message: 'Meeting ended successfully'});
});

export const removeParticipant = asyncHandler(async (req, res) => {
 const {userId} = req.body;
 const meeting = await Meeting.findById(req.params.id);
  if(!meeting) return res.status(404).json({ message: 'Meeting not found' });
  if(meeting.host.toString() !== req.user._id.toString()) return res.status(403).json({ message: 'Only host can remove participants' });

  meeting.participants = meeting.participants.filter(p => p.user.toString() !== userId);
  await meeting.save();
  res.json({ message: 'Participant removed successfully', meeting });
});

export const leaveMeeting = asyncHandler(async (req, res) => {
 const meeting = await Meeting.findById(req.params.id)
    .populate('participants.user', 'name email');

  if (!meeting)return res.status(404).json({ message: 'Meeting not found' });

  if (meeting.host.toString() === req.user._id.toString()) return res.status(400).json({ message: 'Host cannot leave. Use end meeting instead.' });

  const isParticipant = meeting.participants.some((p) => p.user._id.toString() === req.user._id.toString());

  if (!isParticipant) return res.status(400).json({ message: 'You are not a participant of this meeting' });

  // Remove user from participants
  meeting.participants = meeting.participants.filter(
    (p) => p.user._id.toString() !== req.user._id.toString()
  );

  await meeting.save();

  res.json({ message: 'You have left the meeting successfully' });
});

export const generateInviteLink = asyncHandler(async (req, res) => {
  const meeting = await Meeting.findById(req.params.id);
  if(!meeting) return res.status(404).json({ message: 'Meeting not found' });
  if(meeting.host.toString() !== req.user._id.toString()) return res.status(403).json({ message: 'Only host can generate invite link' });
  
  const inviteToken = crypto.randomBytes(32).toString('hex');
  meeting.inviteToken = crypto.createHash('sha256').update(inviteToken).digest('hex');
  meeting.inviteLinkExpire = Date.now() + 24 * 60 * 60 * 1000;  // 24 hours
  meeting.inviteLinkRevoked = false;
  await meeting.save();

  const inviteUrl = `${process.env.CLIENT_URL}/join/${inviteToken}`;

  res.json({ inviteUrl, expiresAt: meeting.inviteLinkExpire });
});

export const validateInviteLink = asyncHandler(async (req, res) => {
  const token = req.params.token;
  const hashedToken = crypto.createHash('sha256').update(token).digest('hex');

  const meeting = await Meeting.findOne({ inviteToken: hashedToken, inviteLinkExpire: { $gt: Date.now() }, inviteLinkRevoked: false })
  .populate('host', 'name avatar');

  if(!meeting) return res.status(400).json({ message: 'Invalid or expired invite link' });
  if(meeting.status === 'ended') return res.status(400).json({ message: 'Meeting has already ended' });

  res.json({
     meetingCode: meeting.meetingCode,
     title: meeting.title,
     host: meeting.host,
     scheduledAt: meeting.scheduledAt,
  });
});

export const revokeInviteLink = asyncHandler(async (req, res) => {
  const meeting = await Meeting.findById(req.params.id);
  if(!meeting) return res.status(404).json({ message: 'Meeting not found' });
  if(meeting.host.toString() !== req.user._id.toString()) return res.status(403).json({ message: 'Only host can revoke invite link' });

  meeting.inviteLinkRevoked = true;
  await meeting.save();

  res.json({ message: 'Invite link revoked successfully' });
});

export const promoteToHost = asyncHandler(async (req, res) => {
  const meeting = await Meeting.findById(req.params.id);
  if (!meeting) return res.status(404).json({ message: 'Meeting not found' });

  if (meeting.host.toString() !== req.user._id.toString())
    return res.status(403).json({ message: 'Only host can promote participants' });

  const participant = meeting.participants.find( (p) => p.user.toString() === req.params.userId );

  if (!participant) return res.status(404).json({ message: 'Participant not found' });

  participant.role = 'co-host';
  await meeting.save();

  // Send notification
  await Notification.create({
    recipient: req.params.userId,
    sender: req.user._id,
    type: 'promoted_to_cohost',
    title: 'You have been promoted',
    body: `${req.user.name} promoted you to co-host in "${meeting.title}"`,
    data: { meetingId: meeting._id, meetingCode: meeting.meetingCode },
  });

  res.json({ message: 'Participant promoted to co-host' });
});

export const demoteFromHost = asyncHandler(async (req, res) => {
  const meeting = await Meeting.findById(req.params.id);
  if (!meeting) return res.status(404).json({ message: 'Meeting not found' });

  if (meeting.host.toString() !== req.user._id.toString())
    return res.status(403).json({ message: 'Only host can demote participants' });

  const participant = meeting.participants.find( (p) => p.user.toString() === req.params.userId );

  if (!participant) return res.status(404).json({ message: 'Participant not found' });

  participant.role = 'attendee';
  await meeting.save();

  await Notification.create({
    recipient: req.params.userId,
    sender: req.user._id,
    type: 'demoted_from_cohost',
    title: 'Co-host role removed',
    body: `${req.user.name} removed your co-host role in "${meeting.title}"`,
    data: { meetingId: meeting._id, meetingCode: meeting.meetingCode },
  });

  res.json({ message: 'Participant demoted to attendee' });
});

export const validateMeetingCode = asyncHandler(async (req, res) => {
  const meeting = await Meeting.findOne({ meetingCode: req.params.meetingCode })
    .select('+password')
    .populate('host', 'name avatar');

  if (!meeting) return res.status(404).json({ message: 'Invalid meeting code' });

  if (meeting.status === 'ended') return res.status(400).json({ message: 'This meeting has already ended' });

  if (meeting.isLocked) return res.status(403).json({ message: 'This meeting is locked' });

  res.json({
    title: meeting.title,
    host: meeting.host,
    status: meeting.status,
    isPasswordProtected: !!meeting.password,
    waitingRoomEnabled: meeting.waitingRoomEnabled,
    participantCount: meeting.participants.length,
  });
});

export const addParticipantByEmail = asyncHandler(async (req, res) => {
  const { email } = req.body;

  const meeting = await Meeting.findById(req.params.id)
    .populate('host', 'name');

  if (!meeting) return res.status(404).json({ message: 'Meeting not found' });

  if (meeting.host._id.toString() !== req.user._id.toString())
    return res.status(403).json({ message: 'Only host can invite participants' });

  const invitedUser = await User.findOne({ email });

  // Generate invite link
  const rawToken = crypto.randomBytes(32).toString('hex');
  meeting.inviteToken = crypto.createHash('sha256').update(rawToken).digest('hex');
  meeting.inviteLinkExpire = Date.now() + 24 * 60 * 60 * 1000;
  meeting.inviteLinkRevoked = false;
  await meeting.save();

  const inviteUrl = `${process.env.CLIENT_URL}/join/invite/${rawToken}`;

  // Send email (to existing user or external person)
  await sendEmail({
    to: email,
    subject: `${meeting.host.name} invited you to a Meetify meeting`,
    html: meetingInviteTemplate(
      inviteUrl,
      invitedUser?.name || 'there',
      meeting.host.name,
      meeting.title
    ),
  });

  // Create notification if user exists
  if (invitedUser) {
    await Notification.create({
      recipient: invitedUser._id,
      sender: req.user._id,
      type: 'meeting_invite',
      title: 'Meeting invitation',
      body: `${meeting.host.name} invited you to join "${meeting.title}"`,
      data: { meetingId: meeting._id, meetingCode: meeting.meetingCode, inviteUrl },
    });
  }

  res.json({ message: `Invitation sent to ${email}` });
});

//admitting participant from waiting room to meeting
export const admitParticipant = asyncHandler(async (req, res) => {
  const meeting = await Meeting.findById(req.params.id);
  if (!meeting) return res.status(404).json({ message: 'Meeting not found' });

  const isHostOrCohost = meeting.participants.some(
    (p) => p.user.toString() === req.user._id.toString() &&
           ['host', 'co-host'].includes(p.role)
  );

  if (!isHostOrCohost) return res.status(403).json({ message: 'Only host or co-host can admit participants' });

  meeting.waitingRoom = meeting.waitingRoom.filter( (id) => id.toString() !== req.params.userId );

  const alreadyJoined = meeting.participants.some( (p) => p.user.toString() === req.params.userId );
  if (!alreadyJoined) { meeting.participants.push({ user: req.params.userId, role: 'attendee' }); }

  await meeting.save();

  await Notification.create({
    recipient: req.params.userId,
    sender: req.user._id,
    type: 'admitted_to_meeting',
    title: 'You have been admitted',
    body: `${req.user.name} admitted you to "${meeting.title}"`,
    data: { meetingId: meeting._id, meetingCode: meeting.meetingCode },
  });

  res.json({ message: 'Participant admitted successfully' });
});

export const toggleLockMeeting = asyncHandler(async (req, res) => {
  const meeting = await Meeting.findById(req.params.id);
  if (!meeting) return res.status(404).json({ message: 'Meeting not found' });

  if (meeting.host.toString() !== req.user._id.toString())
    return res.status(403).json({ message: 'Only host can lock/unlock meeting' });

  meeting.isLocked = !meeting.isLocked;
  await meeting.save();

  res.json({
    message: meeting.isLocked ? 'Meeting locked' : 'Meeting unlocked',
    isLocked: meeting.isLocked,
  });
});

export const getParticipants = asyncHandler(async (req, res) => {
  const meeting = await Meeting.findById(req.params.id)
    .populate('participants.user', 'name email avatar')
    .populate('waitingRoom', 'name email avatar');

  if (!meeting) return res.status(404).json({ message: 'Meeting not found' });

  res.json({
    participants: meeting.participants,
    waitingRoom: meeting.waitingRoom,
  });
});