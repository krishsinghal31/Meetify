import mongoose from 'mongoose';
import { v4 as uuidv4 } from 'uuid';
import bcrypt from 'bcryptjs';

const participantSchema = new mongoose.Schema({
  user: { type: mongoose.Schema.Types.ObjectId, ref: 'User' },
  role: { type: String, enum: ['host', 'co-host', 'attendee'], default: 'attendee' },
  joinedAt: { type: Date, default: Date.now },
}, { _id: false });

const meetingSchema = new mongoose.Schema({
  title: { 
    type: String, 
    required: [true, 'Meeting title is required'] 
  },
  host: { 
    type: mongoose.Schema.Types.ObjectId, 
    ref: 'User', 
    required: true 
  },
  meetingCode: { 
    type: String, 
    unique: true, 
    default: () => uuidv4().slice(0, 10) 
  },
  password: {
    type: String,  // optional password
    default: null,
    select : false
  },
  scheduledAt: { 
    type: Date 
  },
  duration: { 
    type: Number, 
    default: 60   // in minutes
  },
  status: { 
    type: String, 
    enum: ['scheduled', 'active', 'ended'], 
    default: 'scheduled' 
  },
  participants: [participantSchema],// array of all participants
  isRecorded: { 
    type: Boolean, 
    default: false 
  },
  waitingRoomEnabled: { 
    type: Boolean, 
    default: true 
  },
  reminderSent: {
  type: Boolean,
  default: false
  },
  endedAt:{ 
   type: Date,
   default: null
  },
  waitingRoom: {
    type: [{ type: mongoose.Schema.Types.ObjectId, ref: 'User' }],
    default: [],
  },
  isLocked: {
    type: Boolean,
    default: false,
  },
  inviteToken: {
    type: String,
    default: null,
  },
  inviteLinkExpire: {
    type: Date,
    default: null,
  },
  inviteLinkRevoked: {
    type: Boolean,
    default: false,
  },
}, { timestamps: true });

meetingSchema.pre('save', async function() {
  if (!this.isModified('password') || !this.password) return;

  const salt = await bcrypt.genSalt(10);
  this.password = await bcrypt.hash(this.password, salt);
});

meetingSchema.methods.matchPassword = async function(enteredPassword) {
  if (!this.password) return true; // no password required
  return await bcrypt.compare(enteredPassword, this.password);
};

export default mongoose.model('Meeting', meetingSchema);