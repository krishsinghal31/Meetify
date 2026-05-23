import nodemailer from 'nodemailer';

const createTransporter = () => {
  return nodemailer.createTransporter({
    host: process.env.EMAIL_HOST,
    port: process.env.EMAIL_PORT,
    secure: false,
    auth: {
      user: process.env.EMAIL_USER,
      pass: process.env.EMAIL_PASS,
    },
  });
};

export const sendEmail = async (to, subject, html) => {
  try {
    const transporter = createTransporter();
    await transporter.sendMail({
      from: process.env.EMAIL_USER,
      to,
      subject,
      html,
    });
    console.log('Email sent successfully');
  } catch (error) {
    console.error('Error sending email:', error);
    throw error;
  }
};

export const sendMeetingInviteEmail = async (userEmail, meetingTitle, meetingCode, scheduledAt) => {
  const subject = `Meeting Invitation: ${meetingTitle}`;
  const html = `
    <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto;">
      <h2 style="color: #3b82f6;">Meeting Invitation</h2>
      <p>You have been invited to a meeting:</p>
      <div style="background: #f3f4f6; padding: 20px; border-radius: 8px; margin: 20px 0;">
        <h3 style="margin: 0 0 10px 0; color: #1f2937;">${meetingTitle}</h3>
        <p style="margin: 5px 0; color: #6b7280;"><strong>Meeting Code:</strong> ${meetingCode}</p>
        <p style="margin: 5px 0; color: #6b7280;"><strong>Scheduled for:</strong> ${new Date(scheduledAt).toLocaleString()}</p>
      </div>
      <p style="color: #6b7280;">Use the meeting code to join when the meeting starts.</p>
      <hr style="border: none; border-top: 1px solid #e5e7eb; margin: 30px 0;">
      <p style="color: #9ca3af; font-size: 12px;">This is an automated message from Meetify.</p>
    </div>
  `;
  
  await sendEmail(userEmail, subject, html);
};

export const sendMeetingReminderEmail = async (userEmail, meetingTitle, meetingCode, scheduledAt) => {
  const subject = `Meeting Reminder: ${meetingTitle}`;
  const html = `
    <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto;">
      <h2 style="color: #f59e0b;">Meeting Reminder</h2>
      <p>Your meeting is starting soon:</p>
      <div style="background: #fef3c7; padding: 20px; border-radius: 8px; margin: 20px 0; border-left: 4px solid #f59e0b;">
        <h3 style="margin: 0 0 10px 0; color: #92400e;">${meetingTitle}</h3>
        <p style="margin: 5px 0; color: #78350f;"><strong>Meeting Code:</strong> ${meetingCode}</p>
        <p style="margin: 5px 0; color: #78350f;"><strong>Starts in:</strong> ${new Date(scheduledAt).toLocaleString()}</p>
      </div>
      <p style="color: #6b7280;">Be ready to join with the meeting code.</p>
      <hr style="border: none; border-top: 1px solid #e5e7eb; margin: 30px 0;">
      <p style="color: #9ca3af; font-size: 12px;">This is an automated reminder from Meetify.</p>
    </div>
  `;
  
  await sendEmail(userEmail, subject, html);
};

export const sendWelcomeEmail = async (userEmail, userName) => {
  const subject = 'Welcome to Meetify!';
  const html = `
    <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto;">
      <h2 style="color: #10b981;">Welcome to Meetify!</h2>
      <p>Hi ${userName},</p>
      <p>Welcome to Meetify! We're excited to have you on board.</p>
      <div style="background: #d1fae5; padding: 20px; border-radius: 8px; margin: 20px 0;">
        <h3 style="margin: 0 0 10px 0; color: #065f46;">Get Started:</h3>
        <ul style="color: #047857; margin: 0; padding-left: 20px;">
          <li>Create your first meeting</li>
          <li>Invite participants</li>
          <li>Start video conferencing</li>
        </ul>
      </div>
      <p style="color: #6b7280;">If you have any questions, feel free to reach out to our support team.</p>
      <hr style="border: none; border-top: 1px solid #e5e7eb; margin: 30px 0;">
      <p style="color: #9ca3af; font-size: 12px;">This is an automated message from Meetify.</p>
    </div>
  `;
  
  await sendEmail(userEmail, subject, html);
};
