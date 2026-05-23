import { io } from 'socket.io-client';
import toast from 'react-hot-toast';

class SocketService {
  constructor() {
    this.socket = null;
    this.userId = null;
  }

  connect(userId) {
    this.userId = userId;
    const socketUrl = import.meta.env.VITE_SOCKET_URL || 'http://localhost:4000';
    this.socket = io(socketUrl, {
      auth: {
        userId,
      },
    });

    this.socket.on('connect', () => {
      console.log('Connected to server');
      toast.success('Connected to meeting server');
    });

    this.socket.on('disconnect', () => {
      console.log('Disconnected from server');
      toast.error('Disconnected from meeting server');
    });

    this.socket.on('error', (error) => {
      console.error('Socket error:', error);
      toast.error('Connection error');
    });
  }

  disconnect() {
    if (this.socket) {
      this.socket.disconnect();
      this.socket = null;
    }
  }

  joinMeeting(meetingId) {
    if (this.socket) {
      this.socket.emit('join-meeting', { meetingId });
    }
  }

  leaveMeeting() {
    if (this.socket) {
      this.socket.emit('leave-meeting');
    }
  }

  sendMessage(meetingId, message) {
    if (this.socket) {
      this.socket.emit('send-message', {
        meetingId,
        message: {
          content: message,
          senderId: this.userId,
          timestamp: new Date().toISOString(),
        },
      });
    }
  }

  on(event, callback) {
    if (this.socket) {
      this.socket.on(event, callback);
    }
  }

  off(event) {
    if (this.socket) {
      this.socket.off(event);
    }
  }

  // Real-time events
  onUserJoined(callback) {
    this.on('user:joined', callback);
  }

  onUserLeft(callback) {
    this.on('user:left', callback);
  }

  onNewMessage(callback) {
    this.on('message:new', callback);
  }

  onMeetingStarted(callback) {
    this.on('meeting:started', callback);
  }

  onMeetingEnded(callback) {
    this.on('meeting:ended', callback);
  }

  onParticipantJoined(callback) {
    this.on('participant:joined', callback);
  }

  onParticipantLeft(callback) {
    this.on('participant:left', callback);
  }

  onScreenShareStarted(callback) {
    this.on('screen-share:started', callback);
  }

  onScreenShareStopped(callback) {
    this.on('screen-share:stopped', callback);
  }

  onRecordingStarted(callback) {
    this.on('recording:started', callback);
  }

  onRecordingStopped(callback) {
    this.on('recording:stopped', callback);
  }
}

const socketService = new SocketService();
export { socketService };
