import express from 'express';
import dotenv from 'dotenv';
import connectDB from './config/db.js';
import cors from 'cors';
import cookieParser from 'cookie-parser';
import passport from './config/passport.js';
import { createServer } from 'http';
import { Server } from 'socket.io';
import { generalLimiter } from './src/middleware/rateLimiter.js';
import { startMeetingReminderCron } from './src/utils/meetingReminder.js';


import authRoutes from './src/routes/authRoutes.js';
import userRoutes from './src/routes/userRoutes.js';
import meetingRoutes from './src/routes/meetingRoutes.js';
import messageRoutes from './src/routes/messageRoutes.js';
import recordingRoutes from './src/routes/recordingRoutes.js';
import notificationRoutes from './src/routes/notificationRoutes.js';
import { initSocket } from './src/socket/socket.js';

dotenv.config();
connectDB();
startMeetingReminderCron();

import './src/config/passport.js'; //to Ensure passport strategies are loaded

const app = express();
const httpServer = createServer(app);

export const io = new Server(httpServer, {
    cors: {
    origin: process.env.CLIENT_URL,
    methods: ['GET', 'POST'],
    credentials: true,
  },
});

initSocket(io);

app.use(cors(
 { origin: process.env.CLIENT_URL,
   credentials: true
 }
));
app.use(express.json());
app.use(cookieParser());
app.use(passport.initialize());
app.use(generalLimiter);

app.use('/api/auth', authRoutes);
app.use('/api/users', userRoutes);
app.use('/api/meetings', meetingRoutes);
app.use('/api/messages', messageRoutes);
app.use('/api/recordings', recordingRoutes);
app.use('/api/notifications', notificationRoutes);

app.get('/', (req, res) => res.send('Meetify API is running...'));

app.use((err, req, res, next) => {
  const statusCode = ((res.statusCode === 200 )? 500 : res.statusCode);//error handling
  res.status(statusCode).json({ message: err.message });
});

const PORT = process.env.PORT || 4000;
app.listen(PORT, () => console.log(`Server running on port ${PORT}`));