import {socketAuthMiddleware} from './socketMiddleware.js';
import Meeting from '../models/Meeting.js';
import Message from '../models/Message.js';

const roomParticipants = {};

export const initSocket = (io) => {
  io.use(socketAuthMiddleware);
 
 io.on('connection', (socket) => {
    console.log(`Socket connected: ${socket.id} — user: ${socket.user.name}`);

  // join meeting room
   socket.on('join-room', async ({ meetingCode }) => {
      try {
        const meeting = await Meeting.findOne({ meetingCode });
        if (!meeting) return socket.emit('error', { message: 'Meeting not found' });
        if (meeting.status === 'ended') return socket.emit('error', { message: 'Meeting has ended' });

        socket.join(meetingCode);
        socket.meetingCode = meetingCode;

        // Add to room participants tracker
        if (!roomParticipants[meetingCode]) roomParticipants[meetingCode] = [];

        // Remove if already exists (reconnect case)
        roomParticipants[meetingCode] = roomParticipants[meetingCode].filter(
          (p) => p.userId !== socket.user._id.toString()
        );

        roomParticipants[meetingCode].push({
          socketId: socket.id,
          userId: socket.user._id.toString(),
          name: socket.user.name,
          avatar: socket.user.avatar,
        });

        // Send current participants list to the joining user
        socket.emit('room-participants', roomParticipants[meetingCode]);

        // Notify everyone else in the room
        socket.to(meetingCode).emit('participant-joined', {
          userId: socket.user._id,
          name: socket.user.name,
          avatar: socket.user.avatar,
          socketId: socket.id,
        });

        console.log(`${socket.user.name} joined room: ${meetingCode}`);

      } catch (error) {
        socket.emit('error', { message: error.message });
      }
    });

 // sending message in meeting
   socket.on('send-message', async ({ meetingCode, content, type = 'text', recipientId = null }) => {
      try {
        const meeting = await Meeting.findOne({ meetingCode });
        if (!meeting) return socket.emit('error', { message: 'Meeting not found' });

        const message = await Message.create({
          meeting: meeting._id,
          sender: socket.user._id,
          content,
          type,
          isPrivate: !!recipientId,
          recipient: recipientId,
        });

        const populated = await message.populate('sender', 'name avatar');

        if (recipientId) {
          // Private message
           const recipient = roomParticipants[meetingCode]?.find( (p) => p.userId === recipientId );
           if (recipient) io.to(recipient.socketId).emit('receive-private-message', populated);
           socket.emit('receive-private-message', populated);
        } else {
           io.to(meetingCode).emit('receive-message', populated);
        }
      } catch (error) {
        socket.emit('error', { message: error.message });
      }
    });


 //send message in private chat
     socket.on('send-private-message', async ({ meetingCode, content, recipientId }) => {
      try {
        const meeting = await Meeting.findOne({ meetingCode });
        if (!meeting) return socket.emit('error', { message: 'Meeting not found' });

        const message = await Message.create({
          meeting: meeting._id,
          sender: socket.user._id,
          content,
          type: 'text',
          isPrivate: true,
          recipient: recipientId,
        });

        const populatedMessage = await message.populate('sender', 'name avatar');

        const recipient = roomParticipants[meetingCode]?.find( (p) => p.userId === recipientId );

        if (recipient) { io.to(recipient.socketId).emit('receive-private-message', populatedMessage) }

        // Send back to sender as confirmation
        socket.emit('receive-private-message', populatedMessage);

      } catch (error) {
        socket.emit('error', { message: error.message });
      }
    });

 //getting chat history
     socket.on('get-messages', async ({ meetingCode }) => {
      try {
        const meeting = await Meeting.findOne({ meetingCode });
        if (!meeting) return socket.emit('error', { message: 'Meeting not found' });

        const messages = await Message.find({
          meeting: meeting._id,
          isPrivate: false,
        })
          .populate('sender', 'name avatar')
          .sort({ createdAt: 1 });

        socket.emit('chat-history', messages);

      } catch (error) {
        socket.emit('error', { message: error.message });
      }
    });

 //mute/video controls
     socket.on('media-toggle', ({ meetingCode, audio, video }) => {
      // Broadcast media state to others in room
      socket.to(meetingCode).emit('participant-media-update', {
        userId: socket.user._id,
        name: socket.user.name,
        audio,
        video,
      });
    });

 //raise hand feature
     socket.on('raise-hand', ({ meetingCode, raised }) => {
      io.to(meetingCode).emit('hand-raised', {
        userId: socket.user._id,
        name: socket.user.name,
        raised,
      });
    });

 //emoji reactions
     socket.on('send-reaction', ({ meetingCode, emoji }) => {
      io.to(meetingCode).emit('receive-reaction', {
        userId: socket.user._id,
        name: socket.user.name,
        emoji,
      });
    });

 //host removing participant
    socket.on('kick-participant', async ({ meetingCode, userId }) => {
       try{
           const meeting = await Meeting.findOne({ meetingCode });
           if (!meeting) return socket.emit('error', { message: 'Meeting not found' });

           if (meeting.host.toString() !== socket.user._id.toString()) return socket.emit('error', { message: 'Only host can remove participants' });

        const participant = roomParticipants[meetingCode]?.find( (p) => p.userId === userId );

        if (participant) {
           io.to(participant.socketId).emit('you-were-kicked');   
           
           const kickedSocket = io.sockets.sockets.get(participant.socketId);
           if (kickedSocket) kickedSocket.leave(meetingCode);
            // Remove from tracker
            roomParticipants[meetingCode] = roomParticipants[meetingCode].filter( (p) => p.userId !== userId );
        }

        io.to(meetingCode).emit('participant-removed', { userId });//informing everyone in the room

       }catch(error){
         socket.emit('error', { message: error.message });
       }
    });

 // host ending meeting
    socket.on('end-meeting', async ({ meetingCode }) => {
      try {
        const meeting = await Meeting.findOne({ meetingCode });
        if (!meeting) return socket.emit('error', { message: 'Meeting not found' });

        if (meeting.host.toString() !== socket.user._id.toString()) return socket.emit('error', { message: 'Only host can end the meeting' });

        meeting.status = 'ended';
        await meeting.save();

        io.to(meetingCode).emit('meeting-ended', { message: 'Host has ended the meeting' });//informing all participants

        // Clear room participants
        delete roomParticipants[meetingCode];

      } catch (error) {
        socket.emit('error', { message: error.message });
      }
    });

 //leave room
     socket.on('leave-room', ({ meetingCode }) => {
       handleLeave(socket, io, meetingCode);
     });

 //handle disconnect
     socket.on('disconnect', () => {
       console.log(`Socket disconnected: ${socket.id}`);
       if (socket.meetingCode) {
         handleLeave(socket, io, socket.meetingCode);
       }
     });

//WebRTC -sending offer
    socket.on('webrtc-offer', ({ meetingCode, offer, targetSocketId }) => {
      io.to(targetSocketId).emit('webrtc-offer', {
        offer,
        fromSocketId: socket.id,
        fromUser: {
          userId: socket.user._id,
          name: socket.user.name,
          avatar: socket.user.avatar,
        },
      });
    });

//WebRTC -sending answer
    socket.on('webrtc-answer', ({ meetingCode, answer, targetSocketId }) => {
      io.to(targetSocketId).emit('webrtc-answer', {
        answer,
        fromSocketId: socket.id,
      });
    });

//WebRTC - ICE candidates (both side exchange)
    socket.on('ice-candidate', ({ candidate, targetSocketId }) => {
      io.to(targetSocketId).emit('ice-candidate', {
        candidate,
        fromSocketId: socket.id,
      });
    });

//WebRTC - screen-sharing started
    socket.on('screen-share-started', ({ meetingCode }) => {
      socket.to(meetingCode).emit('user-screen-sharing', {
        userId: socket.user._id,
        name: socket.user.name,
        socketId: socket.id,
        sharing: true,
      });
    });

//WebRTC - screen-sharing stopped
    socket.on('screen-share-stopped', ({ meetingCode }) => {
      socket.to(meetingCode).emit('user-screen-sharing', {
        userId: socket.user._id,
        name: socket.user.name,
        socketId: socket.id,
        sharing: false,
      });
    });

//waiting room - user requests to join the room
    socket.on('request-to-join', async ({ meetingCode }) => {
      try {
        const meeting = await Meeting.findOne({ meetingCode })
        .populate('host', 'name');
        if (!meeting) return socket.emit('error', { message: 'Meeting not found' });

        const waiting = meeting.waitingRoom || [];
        const alreadyWaiting = waiting.some(
          (id) => id.toString() === socket.user._id.toString()
        );
        if(!alreadyWaiting){
          if (!meeting.waitingRoom) meeting.waitingRoom = [];
          meeting.waitingRoom.push(socket.user._id);
          await meeting.save();
        }
        //notify host about new join request
        const host = roomParticipants[meetingCode]?.find( (p) => p.userId === meeting.host._id.toString() );
        if (host) {
          io.to(host.socketId).emit('waiting-room-request', {
            userId: socket.user._id,
            name: socket.user.name,
            avatar: socket.user.avatar,
          });
        }

        socket.emit('waiting-room-status', { status : 'waiting'});
      } catch (error){
        socket.emit('error', { message: error.message });
      }
    });

//admit participant via socket
    socket.on('admit-participant', async ({ meetingCode, userId }) => {
      try{
          const meeting = await Meeting.findOne({ meetingCode });
          if (!meeting) return socket.emit('error', { message: 'Meeting not found' });

          const isHostorCohost = meeting.participants.some(
            (p)=> p.user.toString() === socket.user._id.toString() && ['host', 'co-host'].includes(p.role)
          );

          if(!isHostorCohost) return socket.emit('error', { message: 'Only host or co-host can admit participants' });

          meeting.waitingRoom = meeting.waitingRoom.filter( (id) => id.toString() !== userId );

          const alreadyIn = meeting.participants.some( (p) => p.user.toString() === userId );
          if(!alreadyIn){
            meeting.participants.push({ user: userId, role: 'attendee' });
          }
          await meeting.save();

          const admittedSocket = roomParticipants[meetingCode]?.find( (p) => p.userId === userId );
          if (admittedSocket) {
             io.to(admittedSocket.socketId).emit('you-were-admitted', { meetingCode });
          }

          io.to(meetingCode).emit('participant-admitted', {userId});

      }catch(error){
          socket.emit('error', { message: error.message });
      }
    });

//informing everyone about message edited
socket.on('message-edited', ({ meetingCode, messageId, newContent }) => {
  io.to(meetingCode).emit('message-updated', {
    messageId,
    newContent,
    editedBy: socket.user._id,
    editedAt: new Date(),
  });
});

//real time notification handling
socket.on('send-notification', ({ recipientId, type, title, body, data }) => {
  try {
    const notification = {
      sender: socket.user._id,
      recipient: recipientId,
      type,
      title,
      body,
      data: data || {},
      createdAt: new Date(),
    };

    const recipientSocket = [...io.sockets.sockets.values()].find(
      (s) => s.user && s.user._id.toString() === recipientId
    );

    if (recipientSocket) {
      recipientSocket.emit('new-notification', notification);
    }

  } catch (error) {
    socket.emit('error', { message: error.message });
  }
});

 });
};

//helper functions used in between the functions to avoid code repetition
const handleLeave = (socket, io, meetingCode) => {
  socket.leave(meetingCode);

  if (roomParticipants[meetingCode]) {
    roomParticipants[meetingCode] = roomParticipants[meetingCode].filter(
      (p) => p.socketId !== socket.id
    );

    // Notify others
    socket.to(meetingCode).emit('participant-left', {
      userId: socket.user._id,
      name: socket.user.name,
    });

    if (roomParticipants[meetingCode].length === 0) {
      delete roomParticipants[meetingCode];//deleting empty rooms to get save space in memory
    }
  }
};