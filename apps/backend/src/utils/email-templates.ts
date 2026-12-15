export function getEmailVerificationTemplate(
  firstName: string,
  code: string,
  baseUrl: string
): string {
  const verifyLink = `${baseUrl}/verify-email?code=${code}`;
  return `
    <!DOCTYPE html>
    <html>
    <head>
      <meta charset="UTF-8">
      <style>
        body { font-family: Arial, sans-serif; line-height: 1.6; color: #333; }
        .container { max-width: 600px; margin: 0 auto; padding: 20px; }
        .header { background: linear-gradient(135deg, #667eea 0%, #764ba2 100%); color: white; padding: 30px; text-align: center; border-radius: 5px 5px 0 0; }
        .body { background: #f9f9f9; padding: 30px; }
        .footer { background: #333; color: white; padding: 20px; text-align: center; border-radius: 0 0 5px 5px; font-size: 12px; }
        .button { background: #667eea; color: white; padding: 12px 30px; text-decoration: none; border-radius: 5px; display: inline-block; }
      </style>
    </head>
    <body>
      <div class="container">
        <div class="header">
          <h1>Verify Your Email</h1>
        </div>
        <div class="body">
          <p>Hi ${firstName},</p>
          <p>Welcome to OpenHire! Please verify your email address to complete your registration.</p>
          <p style="text-align: center;">
            <a href="${verifyLink}" class="button">Verify Email</a>
          </p>
          <p>Or use this code: <strong>${code}</strong></p>
          <p style="color: #666; font-size: 12px;">This link expires in 15 minutes.</p>
        </div>
        <div class="footer">
          <p>&copy; ${new Date().getFullYear()} OpenHire. All rights reserved.</p>
        </div>
      </div>
    </body>
    </html>
  `;
}

export function getPasswordResetTemplate(
  firstName: string,
  code: string,
  baseUrl: string
): string {
  const resetLink = `${baseUrl}/reset-password?code=${code}`;
  return `
    <!DOCTYPE html>
    <html>
    <head>
      <meta charset="UTF-8">
      <style>
        body { font-family: Arial, sans-serif; line-height: 1.6; color: #333; }
        .container { max-width: 600px; margin: 0 auto; padding: 20px; }
        .header { background: linear-gradient(135deg, #f093fb 0%, #f5576c 100%); color: white; padding: 30px; text-align: center; border-radius: 5px 5px 0 0; }
        .body { background: #f9f9f9; padding: 30px; }
        .footer { background: #333; color: white; padding: 20px; text-align: center; border-radius: 0 0 5px 5px; font-size: 12px; }
        .button { background: #f5576c; color: white; padding: 12px 30px; text-decoration: none; border-radius: 5px; display: inline-block; }
      </style>
    </head>
    <body>
      <div class="container">
        <div class="header">
          <h1>Reset Your Password</h1>
        </div>
        <div class="body">
          <p>Hi ${firstName},</p>
          <p>We received a request to reset your password. Click the button below to set a new password.</p>
          <p style="text-align: center;">
            <a href="${resetLink}" class="button">Reset Password</a>
          </p>
          <p>Or use this code: <strong>${code}</strong></p>
          <p style="color: #666; font-size: 12px;">This link expires in 15 minutes. If you didn't request this, ignore this email.</p>
        </div>
        <div class="footer">
          <p>&copy; ${new Date().getFullYear()} OpenHire. All rights reserved.</p>
        </div>
      </div>
    </body>
    </html>
  `;
}

export function getApplicationReceivedTemplate(
  candidateName: string,
  jobTitle: string,
  companyName: string
): string {
  return `
    <!DOCTYPE html>
    <html>
    <head>
      <meta charset="UTF-8">
      <style>
        body { font-family: Arial, sans-serif; line-height: 1.6; color: #333; }
        .container { max-width: 600px; margin: 0 auto; padding: 20px; }
        .header { background: linear-gradient(135deg, #667eea 0%, #764ba2 100%); color: white; padding: 30px; text-align: center; border-radius: 5px 5px 0 0; }
        .body { background: #f9f9f9; padding: 30px; }
        .footer { background: #333; color: white; padding: 20px; text-align: center; border-radius: 0 0 5px 5px; font-size: 12px; }
      </style>
    </head>
    <body>
      <div class="container">
        <div class="header">
          <h1>Application Received</h1>
        </div>
        <div class="body">
          <p>Hi ${candidateName},</p>
          <p>Thank you for applying for the <strong>${jobTitle}</strong> position at <strong>${companyName}</strong>.</p>
          <p>We have received your application and will review it shortly. You will be notified of any updates.</p>
          <p>Best of luck!</p>
        </div>
        <div class="footer">
          <p>&copy; ${new Date().getFullYear()} OpenHire. All rights reserved.</p>
        </div>
      </div>
    </body>
    </html>
  `;
}

export function getInterviewScheduledTemplate(
  candidateName: string,
  jobTitle: string,
  companyName: string,
  interviewDate: string,
  meetingLink?: string
): string {
  return `
    <!DOCTYPE html>
    <html>
    <head>
      <meta charset="UTF-8">
      <style>
        body { font-family: Arial, sans-serif; line-height: 1.6; color: #333; }
        .container { max-width: 600px; margin: 0 auto; padding: 20px; }
        .header { background: linear-gradient(135deg, #4facfe 0%, #00f2fe 100%); color: white; padding: 30px; text-align: center; border-radius: 5px 5px 0 0; }
        .body { background: #f9f9f9; padding: 30px; }
        .footer { background: #333; color: white; padding: 20px; text-align: center; border-radius: 0 0 5px 5px; font-size: 12px; }
        .button { background: #4facfe; color: white; padding: 12px 30px; text-decoration: none; border-radius: 5px; display: inline-block; }
      </style>
    </head>
    <body>
      <div class="container">
        <div class="header">
          <h1>Interview Scheduled</h1>
        </div>
        <div class="body">
          <p>Hi ${candidateName},</p>
          <p>Great news! Your interview for the <strong>${jobTitle}</strong> position at <strong>${companyName}</strong> has been scheduled.</p>
          <p><strong>Interview Date & Time:</strong> ${interviewDate}</p>
          ${meetingLink ? `<p style="text-align: center;"><a href="${meetingLink}" class="button">Join Interview</a></p>` : ''}
          <p>Please make sure you are available at the scheduled time. If you need to reschedule, please let us know as soon as possible.</p>
        </div>
        <div class="footer">
          <p>&copy; ${new Date().getFullYear()} OpenHire. All rights reserved.</p>
        </div>
      </div>
    </body>
    </html>
  `;
}

export function getOfferReceivedTemplate(
  candidateName: string,
  jobTitle: string,
  companyName: string,
  salary: string
): string {
  return `
    <!DOCTYPE html>
    <html>
    <head>
      <meta charset="UTF-8">
      <style>
        body { font-family: Arial, sans-serif; line-height: 1.6; color: #333; }
        .container { max-width: 600px; margin: 0 auto; padding: 20px; }
        .header { background: linear-gradient(135deg, #84fab0 0%, #8fd3f4 100%); color: white; padding: 30px; text-align: center; border-radius: 5px 5px 0 0; }
        .body { background: #f9f9f9; padding: 30px; }
        .footer { background: #333; color: white; padding: 20px; text-align: center; border-radius: 0 0 5px 5px; font-size: 12px; }
        .highlight { background: #fff3cd; padding: 20px; border-radius: 5px; border-left: 4px solid #ffc107; }
      </style>
    </head>
    <body>
      <div class="container">
        <div class="header">
          <h1>Job Offer</h1>
        </div>
        <div class="body">
          <p>Hi ${candidateName},</p>
          <p>Congratulations! We are pleased to offer you the <strong>${jobTitle}</strong> position at <strong>${companyName}</strong>.</p>
          <div class="highlight">
            <p><strong>Salary Offer:</strong> ${salary}</p>
          </div>
          <p>Please review the complete offer details and get back to us with your response at your earliest convenience.</p>
          <p>Welcome aboard!</p>
        </div>
        <div class="footer">
          <p>&copy; ${new Date().getFullYear()} OpenHire. All rights reserved.</p>
        </div>
      </div>
    </body>
    </html>
  `;
}

export function getApplicationStatusTemplate(
  candidateName: string,
  jobTitle: string,
  companyName: string,
  newStatus: string,
  dashboardUrl: string
): string {
  const statusLabel = newStatus.replace(/_/g, ' ').replace(/\b\w/g, (c) => c.toUpperCase());
  return `
    <!DOCTYPE html>
    <html>
    <head>
      <meta charset="UTF-8">
      <style>
        body { font-family: Arial, sans-serif; line-height: 1.6; color: #333; }
        .container { max-width: 600px; margin: 0 auto; padding: 20px; }
        .header { background: linear-gradient(135deg, #667eea 0%, #764ba2 100%); color: white; padding: 30px; text-align: center; border-radius: 5px 5px 0 0; }
        .body { background: #f9f9f9; padding: 30px; }
        .footer { background: #333; color: white; padding: 20px; text-align: center; border-radius: 0 0 5px 5px; font-size: 12px; }
        .button { background: #667eea; color: white; padding: 12px 30px; text-decoration: none; border-radius: 5px; display: inline-block; }
        .status-badge { display: inline-block; padding: 6px 16px; border-radius: 20px; background: #667eea; color: white; font-weight: bold; font-size: 14px; }
      </style>
    </head>
    <body>
      <div class="container">
        <div class="header">
          <h1>Application Status Update</h1>
        </div>
        <div class="body">
          <p>Hi ${candidateName},</p>
          <p>Your application for <strong>${jobTitle}</strong> at <strong>${companyName}</strong> has been updated.</p>
          <p style="text-align: center; margin: 20px 0;">
            <span class="status-badge">${statusLabel}</span>
          </p>
          <p>You can view the full details of your application on your dashboard.</p>
          <p style="text-align: center;">
            <a href="${dashboardUrl}" class="button">View Application</a>
          </p>
        </div>
        <div class="footer">
          <p>&copy; ${new Date().getFullYear()} OpenHire. All rights reserved.</p>
        </div>
      </div>
    </body>
    </html>
  `;
}

export function getNewMessageTemplate(
  recipientName: string,
  senderName: string,
  messagePreview: string,
  messagesUrl: string
): string {
  return `
    <!DOCTYPE html>
    <html>
    <head>
      <meta charset="UTF-8">
      <style>
        body { font-family: Arial, sans-serif; line-height: 1.6; color: #333; }
        .container { max-width: 600px; margin: 0 auto; padding: 20px; }
        .header { background: linear-gradient(135deg, #667eea 0%, #764ba2 100%); color: white; padding: 30px; text-align: center; border-radius: 5px 5px 0 0; }
        .body { background: #f9f9f9; padding: 30px; }
        .footer { background: #333; color: white; padding: 20px; text-align: center; border-radius: 0 0 5px 5px; font-size: 12px; }
        .button { background: #667eea; color: white; padding: 12px 30px; text-decoration: none; border-radius: 5px; display: inline-block; }
        .message-preview { background: #fff; border-left: 4px solid #667eea; padding: 15px; margin: 15px 0; border-radius: 0 5px 5px 0; color: #555; font-style: italic; }
      </style>
    </head>
    <body>
      <div class="container">
        <div class="header">
          <h1>New Message</h1>
        </div>
        <div class="body">
          <p>Hi ${recipientName},</p>
          <p>You have a new message from <strong>${senderName}</strong>:</p>
          <div class="message-preview">
            ${messagePreview}
          </div>
          <p style="text-align: center;">
            <a href="${messagesUrl}" class="button">View Messages</a>
          </p>
        </div>
        <div class="footer">
          <p>&copy; ${new Date().getFullYear()} OpenHire. All rights reserved.</p>
        </div>
      </div>
    </body>
    </html>
  `;
}

export function getWelcomeTemplate(firstName: string): string {
  return `
    <!DOCTYPE html>
    <html>
    <head>
      <meta charset="UTF-8">
      <style>
        body { font-family: Arial, sans-serif; line-height: 1.6; color: #333; }
        .container { max-width: 600px; margin: 0 auto; padding: 20px; }
        .header { background: linear-gradient(135deg, #667eea 0%, #764ba2 100%); color: white; padding: 30px; text-align: center; border-radius: 5px 5px 0 0; }
        .body { background: #f9f9f9; padding: 30px; }
        .footer { background: #333; color: white; padding: 20px; text-align: center; border-radius: 0 0 5px 5px; font-size: 12px; }
      </style>
    </head>
    <body>
      <div class="container">
        <div class="header">
          <h1>Welcome to OpenHire</h1>
        </div>
        <div class="body">
          <p>Hi ${firstName},</p>
          <p>Welcome to OpenHire! We're excited to have you on board.</p>
          <p>Whether you're looking for your next opportunity or building your dream team, we're here to help you succeed.</p>
          <p>Happy job hunting!</p>
        </div>
        <div class="footer">
          <p>&copy; ${new Date().getFullYear()} OpenHire. All rights reserved.</p>
        </div>
      </div>
    </body>
    </html>
  `;
}
