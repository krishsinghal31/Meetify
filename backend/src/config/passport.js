// to add google oAuth
import passport from 'passport';
import { Strategy as GoogleStrategy } from 'passport-google-oauth20';
import User from '../models/User.js';

// Only configure Google OAuth if environment variables are provided
if (process.env.GOOGLE_CLIENT_ID && process.env.GOOGLE_CLIENT_SECRET) {
  passport.use(new GoogleStrategy(
   {
      clientId : process.env.GOOGLE_CLIENT_ID,
      clientSecret : process.env.GOOGLE_CLIENT_SECRET,
      callbackURL : process.env.GOOGLE_CALLBACK_URL
   },
 async (accessToken, refreshToken, profile, done) => {
  try {
    let user = await User.findOne({ googleId: profile.id });
    if (user) return done(null, user);

    user = await User.findOne({ email: profile.emails[0].value });

        if (user) {
          // Linking google account to existing account
          user.googleId = profile.id;
          user.isGoogleUser = true;
          user.isVerified  = true; 
          if (!user.avatar) user.avatar = profile.photos[0].value;
          await user.save({ validateBeforeSave: false });
          return done(null, user);
        }

    user = await User.create({
      googleId: profile.id,
      name: profile.displayName,
      email: profile.emails[0].value,
      avatar: profile.photos[0].value,
      isGoogleUser: true,
      isVerified: true, 
    });
    return done(null, user);
  } catch (error) {
    return done(error, null);
  }
 }
));

passport.serializeUser((user, done) => {
  done(null, user.id);
});

passport.deserializeUser(async (id, done) => {
    const user = await User.findById(id);
    done(null, user);
});

} // End of if statement for Google OAuth configuration

export default passport;