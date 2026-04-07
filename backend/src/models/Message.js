import mongoose from 'mongoose';

const messageSchema = new mongoose.Schema({
  meeting: { 
    type: mongoose.Schema.Types.ObjectId, 
    ref: 'Meeting', 
    required: true 
  },
  sender: { 
    type: mongoose.Schema.Types.ObjectId, 
    ref: 'User', 
    required: true 
  },
  content: { 
    type: String, 
    required: true 
  },
  type: { 
    type: String, 
    enum: ['text', 'file', 'emoji','image'], 
    default: 'text' 
  },
  isPrivate: {
    type: Boolean,
    default: false        
  },
  recipient: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    default: null   
  },
  fileMetaData:{
    originalName : String,  // we will use it for files and images
    mimeType : String,
    size : Number,
    publicId: String, // cloudinary public_id
  }
}, { timestamps: true });

export default mongoose.model('Message', messageSchema);