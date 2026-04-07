import rateLimit from 'express-rate-limit';

export const authLimiter = rateLimit({
  windowMs: 15 * 60 * 1000, // 15 minutes
  max: 100,   // limit each IP to 100 requests per windowMs
  message: 'Too many requests from this IP, please try again after 15 minutes',
  standardHeaders: true, 
  legacyHeaders: false, 
});

export const generalLimiter = rateLimit({
  windowMs: 60 * 1000, // 1 minute
  max: 60,   // limit each IP to 60 requests per windowMs
  message: 'Too many requests, please try again after a minute',
})