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
  resetPasswordToken : String,
  resetPasswordExpire : Date
}, {
  timestamps: true
});

UserSchema.pre('save', async function(next) {
  if (!this.isModified('password') || !this.password) {
    return next();
  }

  const salt = await bcrypt.genSalt(10);
  this.password = await bcrypt.hash(this.password, salt);
  next();
});

UserSchema.methods.matchPassword = async function(enteredPassword) {
  return await bcrypt.compare(enteredPassword, this.password);
};

UserSchema.methods.getResetPasswordToken = function() {
  const resetToken = crypto.randomBytes(20).toString('hex');
  this.resetPasswordToken = crypto.createHash('sha256').update(resetToken).digest('hex');
  this.resetPasswordExpire = Date.now() + 10 * 60 * 1000; // for 10 minutes;

  return resetToken;
};

export default mongoose.model('User', UserSchema);