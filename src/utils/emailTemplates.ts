const year = () => new Date().getFullYear();

const wrapper = (content: string) => `
  <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto; background: #f5f7fa; padding: 40px 20px;">
    <div style="background: white; border-radius: 12px; padding: 40px; box-shadow: 0 2px 8px rgba(0,0,0,0.06);">
      ${content}
      <hr style="margin: 28px 0; border: none; border-top: 1px solid #e5e7eb;">
      <p style="font-size: 12px; color: #9ca3af; text-align: center; margin: 0;">© ${year()} Association of Cybersecurity Practitioners. All rights reserved.</p>
    </div>
  </div>
`;

const logo = (icon: string, heading: string) => `
  <div style="text-align: center; margin-bottom: 32px;">
    <div style="display: inline-flex; align-items: center; justify-content: center; width: 56px; height: 56px; background: #0A1A4A; border-radius: 12px;">
      <span style="color: #1DB954; font-size: 28px;">${icon}</span>
    </div>
    <h2 style="color: #0A1A4A; margin: 16px 0 4px;">${heading}</h2>
    <p style="color: #6b7280; font-size: 14px; margin: 0;">Association of Cybersecurity Practitioners</p>
  </div>
`;

const otpBox = (otp: string) => `
  <div style="text-align: center; margin: 32px 0;">
    <div style="display: inline-block; background: #f5f7fa; border: 2px dashed #1DB954; border-radius: 12px; padding: 20px 40px;">
      <span style="font-size: 40px; font-weight: 900; letter-spacing: 12px; color: #0A1A4A; font-family: monospace;">${otp}</span>
    </div>
  </div>
`;

export const verificationEmailTemplate = (name: string, otp: string) =>
  wrapper(`
    ${logo('🔐', 'Verify Your Email')}
    <p style="color: #374151;">Hello <strong>${name}</strong>,</p>
    <p style="color: #374151;">Welcome to ACSP! Use the 6-digit code below to verify your email address. It expires in <strong>15 minutes</strong>.</p>
    ${otpBox(otp)}
    <p style="color: #6b7280; font-size: 13px;">Enter this code on the registration page to activate your account. Do not share this code with anyone.</p>
    <p style="color: #6b7280; font-size: 13px;">If you did not create an ACSP account, you can safely ignore this email.</p>
  `);

export const resendVerificationEmailTemplate = (otp: string) =>
  wrapper(`
    <h2 style="color: #0A1A4A; text-align: center;">New Verification Code</h2>
    <p style="color: #374151;">Here is your new 6-digit code (expires in 15 minutes):</p>
    ${otpBox(otp)}
  `);

export const passwordResetEmailTemplate = (name: string, otp: string) =>
  wrapper(`
    ${logo('🔒', 'Password Reset Code')}
    <p style="color: #374151;">Hello <strong>${name}</strong>,</p>
    <p style="color: #374151;">Use the code below to reset your password. It expires in <strong>10 minutes</strong>.</p>
    ${otpBox(otp)}
    <p style="color: #6b7280; font-size: 13px;">Enter this code on the password reset page. Do not share this code with anyone.</p>
    <p style="color: #6b7280; font-size: 13px;">If you didn't request a password reset, you can safely ignore this email.</p>
  `);
