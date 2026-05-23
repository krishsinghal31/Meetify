import mongoose from 'mongoose';
import bcrypt from 'bcryptjs';
import crypto from 'crypto';

const UserSchema = new mongoose.Schema({
  name: {
    type: String,
    required: true,
    trim: true
  },
  email: {
    type: String,
    required: [true, 'Please add an Email'],
    unique: true,
    lowercase : true
  },
  password: {
    type: String,
    minlength : 6,
    select : false,
    required: true
  },
  avatar:{
   type:String,
   default : ''
  },
  isGoogleUser :{
    type : Boolean,
    default : false
  },
  googleId :{
   type:String,
   default : null
  },
  isVerified :{
    type : Boolean,
    default : false
  },
  emailVerificationToken : String,
  emailVerificationExpire : Date,
  resetPasswordToken : String,
  resetPasswordExpire : Date
}, {
  timestamps: true
});

UserSchema.pre('save', async function() {
  if (!this.isModified('password') || !this.password) {
    return;
  }

  const salt = await bcrypt.genSalt(10);
  this.password = await bcrypt.hash(this.password, salt);
});

UserSchema.methods.matchPassword = async function(enteredPassword) {
  return await bcrypt.compare(enteredPassword, this.password);
};

UserSchema.methods.getVerificationToken = function() {
  const verificationToken = crypto.randomBytes(20).toString('hex');
  this.emailVerificationToken = crypto.createHash('sha256').update(verificationToken).digest('hex');
  this.emailVerificationExpire = Date.now() + 10 * 60 * 1000; // for 10 minutes;

  return verificationToken;
};

UserSchema.methods.getResetPasswordToken = function() {
  const resetToken = crypto.randomBytes(20).toString('hex');
  this.resetPasswordToken = crypto.createHash('sha256').update(resetToken).digest('hex');
  this.resetPasswordExpire = Date.now() + 10 * 60 * 1000; // for 10 minutes;

  return resetToken;
};

export default mongoose.model('User', UserSchema);