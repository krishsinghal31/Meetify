import jwt from 'jsonwebtoken';
import User from '../models/User.js';

// Authenticate socket connection using JWT
export const socketAuthMiddleware = async (socket, next) => {
  try {
    const token = socket.handshake.auth?.token || socket.handshake.headers?.authorization?.split(' ')[1];

    if (!token) return next(new Error('Authentication error: No token'));

    const decoded = jwt.verify(token, process.env.JWT_SECRET);
    const user = await User.findById(decoded.id).select('-password');

    if (!user) return next(new Error('Authentication error: User not found'));

    socket.user = user; // attaching user to socket
    next();

  } catch (error) {
    next(new Error('Authentication error: Invalid token'));
  }
};