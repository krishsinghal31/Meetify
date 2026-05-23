import cron from 'node-cron';
import Meeting from '../models/Meeting.js';
import { sendMeetingReminderEmail } from './notification.js';

export const startMeetingReminderCron = () => {
  // Run every 5 minutes to check for meetings that need reminders
  cron.schedule('*/5 * * * *', async () => {
    try {
      const now = new Date();
      const fiveMinutesFromNow = new Date(now.getTime() + 5 * 60 * 1000);
      
      // Check if MongoDB is available
      try {
        // Find meetings that are scheduled in the next 5 minutes and haven't had reminders sent
        const meetings = await Meeting.find({
          scheduledAt: {
            $gte: now,
            $lte: fiveMinutesFromNow
          },
          reminderSent: false,
          status: 'scheduled'
        }).populate('host', 'name email');

        for (const meeting of meetings) {
          // Send reminder to host
          if (meeting.host && meeting.host.email) {
            await sendMeetingReminderEmail(
              meeting.host.email,
              meeting.title,
              meeting.meetingCode,
              meeting.scheduledAt
            );
            
            // Mark reminder as sent
            meeting.reminderSent = true;
            await meeting.save();
            
            console.log(`Reminder sent for meeting: ${meeting.title}`);
          }
        }
      } catch (dbError) {
        console.log('⚠️  Database not available for meeting reminders');
      }
    } catch (error) {
      console.error('Meeting reminder cron error:', error.message);
    }
  });

  console.log('Meeting reminder cron started');
};
