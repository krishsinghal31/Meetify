import mongoose from 'mongoose';

const recordingSchema = new mongoose.Schema({
    meeting:{
        type: mongoose.Schema.Types.ObjectId,
        ref: 'Meeting',
        required: true
    },
    url:{
        type: String,
        required: true
    },
    recordedBy:{
        type: mongoose.Schema.Types.ObjectId,
        ref: 'User',
        required: true
    },
    duration: {
        type: Number, // in seconds
    },
    size:{
     type : Number,
    }
},{timestamps: true});

export default mongoose.model('Recording', recordingSchema);