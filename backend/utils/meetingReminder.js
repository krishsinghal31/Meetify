import cron from 'node-cron';
import Meeting from '../models/Meeting.js';
import sendEmail from './sendEmail.js';
import { meetingReminderTemplate } from './emailTemplates.js';


export const startMeetingReminderCron = () => {

  // Runs every minute
  cron.schedule('* * * * *', async () => {
    try {
      const now = new Date();
      const in30Min = new Date(now.getTime() + 30 * 60 * 1000);
      const windowStart = new Date(in30Min.getTime() - 30 * 1000); // 29:30
      const windowEnd   = new Date(in30Min.getTime() + 30 * 1000); // 30:30

      // Find meetings starting in ~30 minutes that haven't sent reminder
      const meetings = await Meeting.find({
        status: 'scheduled',
        scheduledAt: { $gte: windowStart, $lte: windowEnd },
        reminderSent: false,
      }).populate('participants.user', 'name email')
        .populate('host', 'name email');

      for (const meeting of meetings) {
        // Collect all unique participants including host
        const recipients = new Map();

        recipients.set(meeting.host._id.toString(), meeting.host);

        for (const p of meeting.participants) {
          if (p.user) recipients.set(p.user._id.toString(), p.user);
        }

        // Send reminder to each participant
        for (const user of recipients.values()) {
          if (!user.email) continue;
          await sendEmail({
            to: user.email,
            subject: `Reminder: "${meeting.title}" starts in 30 minutes`,
            html: meetingReminderTemplate(
              user.name,
              meeting.title,
              meeting.meetingCode,
              meeting.scheduledAt
            ),
          });
        }

        meeting.reminderSent = true;
        await meeting.save();

        console.log(`Reminder sent for meeting: ${meeting.title}`);
      }

    } catch (error) {
      console.error('Meeting reminder cron error:', error.message);
    }
  });

  console.log('Meeting reminder cron started');
};