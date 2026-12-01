import nodemailer from 'nodemailer';
import { env } from '../config/env.js';

let transporter = null;

function getTransporter() {
  if (!transporter && env.mail.user && env.mail.pass) {
    transporter = nodemailer.createTransport({
      host: env.mail.host,
      port: env.mail.port,
      secure: env.mail.port === 465,
      auth: {
        user: env.mail.user,
        pass: env.mail.pass,
      },
    });
  }
  return transporter;
}

export async function sendPasswordResetOtp(toEmail, otp) {
  try {
    const mailer = getTransporter();
    if (!mailer) {
      console.warn(`[EmailService] SMTP not configured. OTP for ${toEmail}: ${otp}`);
      return;
    }

    await mailer.sendMail({
      from: env.mail.from,
      to: toEmail,
      subject: 'MovieTime - Password Reset Verification Code',
      text: [
        'Your password reset verification code is:',
        '',
        otp,
        '',
        'This OTP is valid for 10 minutes. Do not share this code with anyone.',
        '',
        "If you didn't request a password reset, please ignore this email.",
        '',
        '- The MovieTime Team',
      ].join('\n'),
    });
  } catch (err) {
    console.warn(`[EmailService] Failed to send OTP email to ${toEmail}:`, err.message);
  }
}
