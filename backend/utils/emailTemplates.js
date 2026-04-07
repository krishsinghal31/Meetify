export const resetPasswordTemplate = (resetUrl, name) => `
  <div style="font-family: Arial, sans-serif; max-width: 600px; margin: auto; padding: 20px;">
    <h2 style="color: #2563eb;">Meetify</h2>
    <p>Hi <strong>${name}</strong>,</p>
    <p>You requested to reset your password. Click the button below to reset it:</p>
    <a href="${resetUrl}" 
       style="display: inline-block; padding: 12px 24px; background-color: #2563eb; 
              color: white; text-decoration: none; border-radius: 6px; margin: 16px 0;">
      Reset Password
    </a>
    <p>This link will expire in <strong>10 minutes</strong>.</p>
    <p>If you didn't request this, please ignore this email.</p>
    <hr />
    <small style="color: #888;">Meetify &copy; 2026</small>
  </div>
`;

export const meetingReminderTemplate = (name, title, meetingCode, scheduledAt) => `
  <div style="font-family:Arial,sans-serif;max-width:600px;margin:auto;padding:20px;">
    <h2 style="color:#2563eb;">Meeting starting soon!</h2>
    <p>Hi <strong>${name}</strong>,</p>
    <p>Your meeting <strong>${title}</strong> starts in <strong>30 minutes</strong>.</p>
    <p>Scheduled at: <strong>${new Date(scheduledAt).toLocaleString()}</strong></p>
    <a href="${process.env.CLIENT_URL}/join/${meetingCode}"
       style="display:inline-block;padding:12px 24px;background:#2563eb;color:white;
              text-decoration:none;border-radius:6px;margin:16px 0;">
      Join Meeting
    </a>
    <hr/><small style="color:#888;">Meetify &copy; 2026</small>
  </div>
`;

export const welcomeTemplate = (name) => `
  <div style="font-family: Arial, sans-serif; max-width: 600px; margin: auto; padding: 20px;">
    <h2 style="color: #2563eb;">Welcome to Meetify</h2>
    <p>Hi <strong>${name}</strong>,</p>
    <p>Your account has been created successfully.</p>
    <p>You can now create and join meetings instantly.</p>
    <a href="${process.env.CLIENT_URL}/login"
       style="display: inline-block; padding: 12px 24px; background-color: #2563eb;
              color: white; text-decoration: none; border-radius: 6px; margin: 16px 0;">
      Go to Meetify
    </a>
    <hr />
    <small style="color: #888;">Meetify &copy; 2026</small>
  </div>
`;

export const verifyEmailTemplate = (verifyUrl, name ) =>`
  <div style="font-family: Arial, sans-serif; max-width: 600px; margin: auto; padding: 20px;">
    <h2 style="color: #2563eb;">Verify Your Email</h2>
    <p>Hi <strong>${name}</strong>, please verify your email address :</p>
    <a href="${verifyUrl}" style="display:inline-block;padding:12px 24px;background:#2563eb;color:white;text-decoration:none;border-radius:6px;margin:16px 0;">Verify Email</a>
    <p>This link expires in <strong>24 hours</strong>.</p>
    <hr/><small style="color:#888;">Meetify &copy; 2026</small>
  </div>
  `;

  export const meetingInviteTemplate = (inviteUrl, name, hostName, meetingTitle)=>`
  <div style="font-family:Arial,sans-serif;max-width:600px;margin:auto;padding:20px;">
    <h2 style="color:#2563eb;">You're invited to a meeting!</h2>
    <p>Hi <strong>${name}</strong>,</p>
    <p><strong>${hostName}</strong> has invited you to join <strong>${meetingTitle}</strong>.</p>
    <a href="${inviteUrl}" style="display:inline-block;padding:12px 24px;background:#2563eb;color:white;text-decoration:none;border-radius:6px;margin:16px 0;">Join Meeting</a>
    <hr/><small style="color:#888;">Meetify &copy; 2026</small>
  </div>
  `
   