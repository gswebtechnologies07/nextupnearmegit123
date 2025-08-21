import nodemailer from 'nodemailer';

// Gmail email configuration with debugging
const gmailUser = process.env.GMAIL_USER;
const gmailPass = process.env.GMAIL_APP_PASSWORD;

console.log('Gmail config check:', {
  user: gmailUser ? 'SET' : 'NOT SET',
  pass: gmailPass ? `SET (${gmailPass.length} chars)` : 'NOT SET'
});

if (!gmailUser || !gmailPass) {
  console.warn("Gmail credentials not set - email functionality will be disabled");
}

// Try different Gmail SMTP configurations
const transporter = nodemailer.createTransport({
  host: 'smtp.gmail.com',
  port: 587,
  secure: false,
  auth: {
    user: gmailUser,
    pass: gmailPass,
  },
  tls: {
    rejectUnauthorized: false
  }
});

interface EmailParams {
  to: string;
  from: string;
  subject: string;
  text?: string;
  html?: string;
}

export async function sendEmail(params: EmailParams): Promise<boolean> {
  try {
    if (!gmailUser || !gmailPass) {
      console.error('Gmail credentials are not configured - skipping email send');
      return false;
    }
    
    const mailOptions = {
      from: `"NextUpNearMe" <${params.from}>`,
      to: params.to,
      subject: params.subject,
      text: params.text,
      html: params.html,
    };
    
    await transporter.sendMail(mailOptions);
    console.log(`Successfully sent email to ${params.to}: ${params.subject}`);
    return true;
  } catch (error) {
    console.error('Gmail email error:', error);
    
    // Check for common Gmail errors
    if (error && typeof error === 'object') {
      const errorObj = error as any;
      if (errorObj.code === 'EAUTH') {
        console.log('Authentication failed. Please check your Gmail credentials and ensure 2FA + App Password are set up.');
      } else if (errorObj.code === 'ECONNECTION') {
        console.log('Connection failed. Please check your network and Gmail SMTP settings.');
      }
    }
    
    return false;
  }
}

// Test email function for verifying email setup
export async function sendTestEmail(toEmail: string): Promise<boolean> {
  const html = `
    <!DOCTYPE html>
    <html>
    <head>
      <meta charset="utf-8">
      <title>NextUpNearMe Email Test</title>
      <style>
        body { font-family: Arial, sans-serif; line-height: 1.6; color: #333; }
        .container { max-width: 600px; margin: 0 auto; padding: 20px; }
        .header { background: #00BFA6; color: white; padding: 20px; text-align: center; border-radius: 8px 8px 0 0; }
        .content { padding: 20px; background: #f9f9f9; }
        .success { background: #d4edda; border: 1px solid #c3e6cb; color: #155724; padding: 15px; border-radius: 5px; margin: 20px 0; }
        .footer { text-align: center; color: #666; font-size: 12px; margin-top: 20px; }
      </style>
    </head>
    <body>
      <div class="container">
        <div class="header">
          <h1>🎉 Email System Test</h1>
          <p>NextUpNearMe - Gmail Email Service</p>
        </div>
        
        <div class="content">
          <div class="success">
            <strong>✅ Email System Working!</strong><br>
            Your Gmail email configuration is working correctly.
          </div>
          
          <p>This is a test email to confirm your NextUpNearMe email notifications are set up properly.</p>
          
          <p><strong>Email Capabilities Ready:</strong></p>
          <ul>
            <li>Business submission confirmations</li>
            <li>Approval notifications</li>
            <li>Weekly performance reports</li>
            <li>Password reset emails</li>
            <li>Admin notifications</li>
            <li>User alerts and notifications</li>
          </ul>
          
          <p>If you're seeing this email, your Gmail email system is ready to send notifications to users and businesses!</p>
          
          <p><strong>Configuration:</strong> Using Gmail SMTP with full email delivery capabilities to any email address.</p>
        </div>
        
        <div class="footer">
          <p>NextUpNearMe Email System Test<br>
          Generated on ${new Date().toLocaleString()}</p>
        </div>
      </div>
    </body>
    </html>
  `;

  const text = `
    NextUpNearMe Email System Test
    
    ✅ Email System Working!
    Your Gmail email configuration is working correctly.
    
    This is a test email to confirm your NextUpNearMe email notifications are set up properly.
    
    Email Capabilities Ready:
    - Business submission confirmations
    - Approval notifications  
    - Weekly performance reports
    - Password reset emails
    - Admin notifications
    - User alerts and notifications
    
    If you're seeing this email, your email system is ready to send notifications to users and businesses!
    
    Configuration: Using Gmail SMTP with full email delivery capabilities to any email address.
    
    Generated on ${new Date().toLocaleString()}
  `;

  return sendEmail({
    to: toEmail,
    from: 'hello@nextupnearme.com',
    subject: '✅ NextUpNearMe Email System Test - Working!',
    html,
    text,
  });
}

// ADMIN EMAILS

// Admin Password Reset
export async function sendAdminPasswordResetEmail(
  adminEmail: string,
  resetLink: string,
  username: string
): Promise<boolean> {
  const html = `
    <!DOCTYPE html>
    <html>
    <head>
      <meta charset="utf-8">
      <title>NextUpNearMe Admin Password Reset</title>
      <style>
        body { font-family: Arial, sans-serif; line-height: 1.6; color: #333; }
        .container { max-width: 600px; margin: 0 auto; padding: 20px; }
        .header { background: #00BFA6; color: white; padding: 20px; text-align: center; }
        .content { padding: 20px; background: #f9f9f9; }
        .button { 
          display: inline-block; 
          background: #00BFA6; 
          color: white; 
          padding: 12px 24px; 
          text-decoration: none; 
          border-radius: 5px; 
          margin: 20px 0;
        }
        .footer { padding: 20px; text-align: center; color: #666; font-size: 12px; }
      </style>
    </head>
    <body>
      <div class="container">
        <div class="header">
          <h1>NextUpNearMe Admin</h1>
        </div>
        
        <div class="content">
          <h2>Password Reset Request</h2>
          
          <p>Hello ${username},</p>
          
          <p>We received a request to reset your admin password for NextUpNearMe. If you made this request, click the button below to reset your password:</p>
          
          <p style="text-align: center;">
            <a href="${resetLink}" class="button">Reset Password</a>
          </p>
          
          <p>Or copy and paste this link into your browser:</p>
          <p style="word-break: break-all; background: #fff; padding: 10px; border: 1px solid #ddd;">
            ${resetLink}
          </p>
          
          <p><strong>Security Notes:</strong></p>
          <ul>
            <li>This link will expire in 1 hour for security</li>
            <li>If you didn't request this reset, you can safely ignore this email</li>
            <li>Only use this link if you initiated the password reset</li>
          </ul>
          
          <p>If you have any questions, contact the system administrator.</p>
        </div>
        
        <div class="footer">
          <p>NextUpNearMe Admin Console<br>
          This is an automated message, please do not reply.</p>
        </div>
      </div>
    </body>
    </html>
  `;

  const text = `
    NextUpNearMe Admin Password Reset
    
    Hello ${username},
    
    We received a request to reset your admin password. If you made this request, use this link to reset your password:
    
    ${resetLink}
    
    This link will expire in 1 hour for security.
    
    If you didn't request this reset, you can safely ignore this email.
    
    NextUpNearMe Admin Console
  `;

  return await sendEmail({
    to: adminEmail,
    from: 'admin@nextupnearme.com',
    subject: 'NextUpNearMe Admin Password Reset',
    html,
    text
  });
}

// 1. FREE LISTING EMAILS

// A. Free Listing Confirmation
export async function sendFreeListingConfirmationEmail(
  businessEmail: string,
  businessName: string,
  businessType: string
): Promise<boolean> {
  const html = `
    <!DOCTYPE html>
    <html>
    <head>
      <meta charset="utf-8">
      <title>Your business has been added to NextUpNearMe!</title>
      <style>
        body { font-family: Arial, sans-serif; line-height: 1.6; color: #333; }
        .container { max-width: 600px; margin: 0 auto; padding: 20px; }
        .header { background: #1e40af; color: white; padding: 20px; text-align: center; }
        .content { padding: 20px; }
        .preview { background: #f8fafc; border: 2px solid #e5e7eb; padding: 15px; margin: 20px 0; border-radius: 8px; }
        .button { display: inline-block; background: #059669; color: white; padding: 12px 24px; text-decoration: none; border-radius: 6px; margin: 10px 0; }
        .footer { text-align: center; color: #666; font-size: 0.9em; margin-top: 30px; }
      </style>
    </head>
    <body>
      <div class="container">
        <div class="header">
          <h1>Thank you for submitting to NextUpNearMe!</h1>
        </div>
        
        <div class="content">
          <p>Hi there!</p>
          
          <p>Thanks for adding <strong>${businessName}</strong> to NextUpNearMe. Your ${businessType} listing is now in our review queue.</p>
          
          <div class="preview">
            <h4>Preview of your listing:</h4>
            <p><strong>${businessName}</strong></p>
            <p>Category: ${businessType}</p>
            <p><em>⚠️ Limited visibility: Only business name and city shown to customers</em></p>
            <p><em>📱 Contact details (phone, email, website) are hidden from customers</em></p>
          </div>
          
          <p>Your listing is pending admin approval before going live. We'll notify you once it's approved!</p>
          
          <p><strong>💡 Important:</strong> Your free listing has limited customer reach. Most successful businesses upgrade to get found.</p>
          
          <div class="preview" style="background: #e0f2fe; border-color: #0369a1;">
            <h4 style="color: #0369a1;">🚀 Unlock Customer Contact for $9.99/month</h4>
            <p>✅ Show your phone, email & website to customers<br>
            ✅ Full address with interactive map<br>
            ✅ Social media links<br>
            ✅ Launch promotions & special offers</p>
            <a href="https://www.nextupnearme.com/list-business?upgrade=basic" class="button" style="background: #0369a1;">Upgrade to Basic - $9.99</a>
          </div>
          
          <p><strong>Want to be the ONLY featured business in your category?</strong></p>
          <a href="https://www.nextupnearme.com/list-business?upgrade=featured" class="button">Get Featured Status ($29.99) — Exclusive placement + Dashboard access</a>
        </div>
        
        <div class="footer">
          <p>NextUpNearMe - Connecting communities with new businesses</p>
        </div>
      </div>
    </body>
    </html>
  `;

  return sendEmail({
    to: businessEmail,
    from: 'hello@nextupnearme.com',
    subject: 'Your business has been added to NextUpNearMe!',
    html,
  });
}

// B. Free Listing Approval
export async function sendFreeListingApprovalEmail(
  businessEmail: string,
  businessName: string,
  profileUrl: string
): Promise<boolean> {
  const html = `
    <!DOCTYPE html>
    <html>
    <head>
      <meta charset="utf-8">
      <title>Your listing is now live on NextUpNearMe!</title>
      <style>
        body { font-family: Arial, sans-serif; line-height: 1.6; color: #333; }
        .container { max-width: 600px; margin: 0 auto; padding: 20px; }
        .header { background: #059669; color: white; padding: 20px; text-align: center; }
        .content { padding: 20px; }
        .button { display: inline-block; background: #1e40af; color: white; padding: 12px 24px; text-decoration: none; border-radius: 6px; margin: 10px 0; }
        .upgrade-button { background: #059669; }
        .footer { text-align: center; color: #666; font-size: 0.9em; margin-top: 30px; }
      </style>
    </head>
    <body>
      <div class="container">
        <div class="header">
          <h1>🎉 Your listing is now live!</h1>
        </div>
        
        <div class="content">
          <p>Great news! <strong>${businessName}</strong> has been approved and is now live on NextUpNearMe.</p>
          
          <a href="${profileUrl}" class="button">View Your Live Listing</a>
          
          <p><strong>⚠️ Current Status:</strong> Your free listing shows limited information to customers. They can see your business name and city, but cannot contact you directly.</p>
          
          <div style="background: #fef3c7; border: 2px solid #f59e0b; padding: 15px; margin: 20px 0; border-radius: 8px;">
            <h4 style="color: #92400e; margin-top: 0;">📞 Customers Can't Reach You Yet</h4>
            <p style="color: #92400e; margin-bottom: 0;">Your phone, email, and website are hidden. Upgrade to let customers contact you:</p>
          </div>
          
          <p><strong>🚀 Unlock Customer Contact - Basic Listing ($9.99)</strong></p>
          <a href="https://www.nextupnearme.com/list-business?upgrade=basic&id=${profileUrl.split('/').pop()}" class="button" style="background: #0369a1;">Show My Contact Info ($9.99/month)</a>
          
          <p style="font-size: 0.9em; color: #666;">Basic includes: Phone • Email • Website • Full Address • Interactive Map • Social Links • Promotions</p>
          
          <hr style="margin: 30px 0; border: none; border-top: 1px solid #e5e7eb;">
          
          <p><strong>Want to be the #1 business in your category?</strong></p>
          <a href="https://www.nextupnearme.com/list-business?upgrade=featured&id=${profileUrl.split('/').pop()}" class="button upgrade-button">Get Featured Status ($29.99) - Exclusive top placement + Dashboard</a>
        </div>
        
        <div class="footer">
          <p>NextUpNearMe - Connecting communities with new businesses</p>
        </div>
      </div>
    </body>
    </html>
  `;

  return sendEmail({
    to: businessEmail,
    from: 'hello@nextupnearme.com',
    subject: 'Your listing is now live on NextUpNearMe!',
    html,
  });
}

// 2. FEATURED (TIER 2) LISTING EMAILS

// A. Featured Listing Confirmation
export async function sendFeaturedListingConfirmationEmail(
  businessEmail: string,
  businessName: string,
  dashboardUrl: string
): Promise<boolean> {
  const html = `
    <!DOCTYPE html>
    <html>
    <head>
      <meta charset="utf-8">
      <title>Your Featured Listing is live on NextUpNearMe!</title>
      <style>
        body { font-family: Arial, sans-serif; line-height: 1.6; color: #333; }
        .container { max-width: 600px; margin: 0 auto; padding: 20px; }
        .header { background: #059669; color: white; padding: 20px; text-align: center; }
        .featured-badge { background: #fbbf24; color: #92400e; padding: 4px 12px; border-radius: 20px; font-size: 0.8em; font-weight: bold; }
        .content { padding: 20px; }
        .benefits { background: #f0fdf4; border: 2px solid #059669; padding: 20px; margin: 20px 0; border-radius: 8px; }
        .button { display: inline-block; background: #059669; color: white; padding: 12px 24px; text-decoration: none; border-radius: 6px; margin: 10px 0; }
        .footer { text-align: center; color: #666; font-size: 0.9em; margin-top: 30px; }
      </style>
    </head>
    <body>
      <div class="container">
        <div class="header">
          <h1>🌟 Welcome to Featured Status!</h1>
          <div class="featured-badge">FEATURED BUSINESS</div>
        </div>
        
        <div class="content">
          <p>Congratulations! <strong>${businessName}</strong> is now a Featured listing on NextUpNearMe.</p>
          
          <p>Your listing has been automatically published and is already live with premium placement!</p>
          
          <div class="benefits">
            <h3>Your Featured Benefits:</h3>
            <ul>
              <li><strong>Exclusive Top Spot:</strong> Only featured business in your category/subcategory</li>
              <li><strong>Opening Day Spotlight:</strong> City-wide homepage feature during your opening week</li>
              <li><strong>Business Dashboard:</strong> Real-time analytics and listing management</li>
              <li><strong>Renewal Options:</strong> Keep your exclusive placement anytime</li>
            </ul>
          </div>
          
          <a href="${dashboardUrl}" class="button">Access Your Business Dashboard</a>
          
          <p>Your Featured listing will remain active for 30 days. You can renew anytime to maintain your exclusive placement.</p>
        </div>
        
        <div class="footer">
          <p>NextUpNearMe - Connecting communities with new businesses</p>
        </div>
      </div>
    </body>
    </html>
  `;

  return sendEmail({
    to: businessEmail,
    from: 'hello@nextupnearme.com',
    subject: 'Your Featured Listing is live on NextUpNearMe!',
    html,
  });
}

// Weekly performance email for Enhanced tier businesses
export async function sendWeeklyPerformanceEmail(
  businessEmail: string,
  businessName: string,
  stats: {
    views: number;
    clicks: number;
    follows: number;
    weeklyGrowth: number;
  }
): Promise<boolean> {
  const html = `
    <!DOCTYPE html>
    <html>
    <head>
      <meta charset="utf-8">
      <title>Weekly Performance Report - ${businessName}</title>
      <style>
        body { font-family: Arial, sans-serif; line-height: 1.6; color: #333; }
        .container { max-width: 600px; margin: 0 auto; padding: 20px; }
        .header { background: #1e40af; color: white; padding: 20px; text-align: center; }
        .stats { background: #f8fafc; padding: 20px; margin: 20px 0; border-radius: 8px; }
        .stat-item { display: inline-block; width: 45%; margin: 10px 2%; text-align: center; }
        .stat-number { font-size: 2em; font-weight: bold; color: #1e40af; }
        .footer { text-align: center; color: #666; font-size: 0.9em; margin-top: 30px; }
      </style>
    </head>
    <body>
      <div class="container">
        <div class="header">
          <h1>Weekly Performance Report</h1>
          <p>Your ${businessName} listing on NextUpNearMe</p>
        </div>
        
        <div class="stats">
          <h2>This Week's Performance</h2>
          <div class="stat-item">
            <div class="stat-number">${stats.views}</div>
            <div>Total Views</div>
          </div>
          <div class="stat-item">
            <div class="stat-number">${stats.clicks}</div>
            <div>Profile Clicks</div>
          </div>
          <div class="stat-item">
            <div class="stat-number">${stats.follows}</div>
            <div>New Followers</div>
          </div>
          <div class="stat-item">
            <div class="stat-number">${stats.weeklyGrowth > 0 ? '+' : ''}${stats.weeklyGrowth}%</div>
            <div>Weekly Growth</div>
          </div>
        </div>
        
        <p>Keep up the great work! Your enhanced listing is helping customers discover your business.</p>
        
        <p><strong>Want even more visibility?</strong> Consider upgrading to our Featured tier for exclusive placement in your business category.</p>
        
        <div class="footer">
          <p>NextUpNearMe - Connecting communities with new businesses</p>
          <p>To unsubscribe from these reports, contact support at hello@nextupnearme.com</p>
        </div>
      </div>
    </body>
    </html>
  `;

  return sendEmail({
    to: businessEmail,
    from: 'hello@nextupnearme.com',
    subject: `Weekly Performance Report - ${businessName}`,
    html,
  });
}

// Account creation email for Featured tier businesses
export async function sendBusinessAccountCreatedEmail(
  businessEmail: string,
  businessName: string,
  loginPassword: string
): Promise<boolean> {
  const html = `
    <!DOCTYPE html>
    <html>
    <head>
      <meta charset="utf-8">
      <title>Your Business Dashboard Access - ${businessName}</title>
      <style>
        body { font-family: Arial, sans-serif; line-height: 1.6; color: #333; }
        .container { max-width: 600px; margin: 0 auto; padding: 20px; }
        .header { background: #059669; color: white; padding: 20px; text-align: center; }
        .credentials { background: #f0fdf4; border: 2px solid #059669; padding: 20px; margin: 20px 0; border-radius: 8px; }
        .button { display: inline-block; background: #059669; color: white; padding: 12px 24px; text-decoration: none; border-radius: 6px; margin: 10px 0; }
        .footer { text-align: center; color: #666; font-size: 0.9em; margin-top: 30px; }
      </style>
    </head>
    <body>
      <div class="container">
        <div class="header">
          <h1>🎉 Welcome to Featured Status!</h1>
          <p>${businessName} is now featured on NextUpNearMe</p>
        </div>
        
        <p>Congratulations! Your business has been upgraded to Featured status and you now have exclusive access to your business dashboard.</p>
        
        <div class="credentials">
          <h3>Your Dashboard Login Credentials:</h3>
          <p><strong>Email:</strong> ${businessEmail}</p>
          <p><strong>Password:</strong> ${loginPassword}</p>
          <p><strong>Login URL:</strong> https://www.nextupnearme.com/business/login</p>
        </div>
        
        <p>With your dashboard, you can:</p>
        <ul>
          <li>View real-time analytics and engagement metrics</li>
          <li>Manage your listing information and photos</li>
          <li>Track your featured placement performance</li>
          <li>Receive notifications about customer interactions</li>
        </ul>
        
        <a href="https://www.nextupnearme.com/business/login" class="button">Access Your Dashboard</a>
        
        <p><strong>Remember:</strong> You are the ONLY featured business in your category in your city. Make the most of this exclusive placement!</p>
        
        <div class="footer">
          <p>NextUpNearMe - Connecting communities with new businesses</p>
          <p>For support, contact us at hello@nextupnearme.com</p>
        </div>
      </div>
    </body>
    </html>
  `;

  return sendEmail({
    to: businessEmail,
    from: 'hello@nextupnearme.com',
    subject: `Your Featured Business Dashboard Access - ${businessName}`,
    html,
  });
}

// Admin notification for new business submissions
export async function sendAdminNotificationEmail(
  businessData: {
    name: string;
    type: string;
    tier: string;
    city: string;
    email: string;
  }
): Promise<boolean> {
  const html = `
    <!DOCTYPE html>
    <html>
    <head>
      <meta charset="utf-8">
      <title>New Business Submission - ${businessData.name}</title>
      <style>
        body { font-family: Arial, sans-serif; line-height: 1.6; color: #333; }
        .container { max-width: 600px; margin: 0 auto; padding: 20px; }
        .header { background: #1e40af; color: white; padding: 20px; text-align: center; }
        .details { background: #f8fafc; padding: 20px; margin: 20px 0; border-radius: 8px; }
      </style>
    </head>
    <body>
      <div class="container">
        <div class="header">
          <h1>New Business Submission</h1>
        </div>
        
        <div class="details">
          <h3>Business Details:</h3>
          <p><strong>Name:</strong> ${businessData.name}</p>
          <p><strong>Type:</strong> ${businessData.type}</p>
          <p><strong>Tier:</strong> ${businessData.tier}</p>
          <p><strong>City:</strong> ${businessData.city}</p>
          <p><strong>Email:</strong> ${businessData.email}</p>
        </div>
        
        <p>A new business has been submitted to NextUpNearMe. Please review and approve when appropriate.</p>
        
        <p><a href="https://nextupnearme.com/admin">Review in Admin Console</a></p>
      </div>
    </body>
    </html>
  `;

  return sendEmail({
    to: 'admin@nextupnearme.com',
    from: 'hello@nextupnearme.com',
    subject: `New Business Submission: ${businessData.name}`,
    html,
  });
}

// Monthly digest confirmation email
export async function sendMonthlyDigestConfirmationEmail(
  subscriberEmail: string,
  subscriberName: string,
  cityName: string
): Promise<boolean> {
  const html = `
    <!DOCTYPE html>
    <html>
    <head>
      <meta charset="utf-8">
      <title>Welcome to NextUpNearMe Monthly Newsletter!</title>
      <style>
        body { font-family: Arial, sans-serif; line-height: 1.6; color: #333; }
        .container { max-width: 600px; margin: 0 auto; padding: 20px; }
        .header { background: #00BFA6; color: white; padding: 20px; text-align: center; }
        .content { padding: 20px 0; }
        .highlight { background: #E0F7F4; padding: 15px; border-radius: 8px; margin: 20px 0; }
        .footer { text-align: center; color: #666; font-size: 0.9em; margin-top: 30px; }
        .button { display: inline-block; background: #00BFA6; color: white; padding: 12px 24px; text-decoration: none; border-radius: 6px; margin: 10px 0; }
      </style>
    </head>
    <body>
      <div class="container">
        <div class="header">
          <h1>🎉 Welcome to NextUpNearMe!</h1>
          <p>You're now subscribed to our monthly newsletter</p>
        </div>
        
        <div class="content">
          <p>Hi ${subscriberName},</p>
          
          <p>Thank you for subscribing to the NextUpNearMe monthly newsletter for <strong>${cityName}</strong>!</p>
          
          <div class="highlight">
            <h3>What to expect each month:</h3>
            <ul>
              <li>📍 New businesses opening in ${cityName}</li>
              <li>🎉 Monthly events and special promotions</li>
              <li>🏪 Business relocations and expansions</li>
              <li>⭐ Featured business spotlights</li>
              <li>📈 Monthly city growth highlights</li>
            </ul>
          </div>
          
          <p>Your monthly newsletter will be delivered on the 1st of every month, keeping you informed about all the new and exciting things happening in your community.</p>
          
          <p>In the meantime, feel free to explore what's already opening near you:</p>
          
          <a href="https://nextupnearme.com/${cityName.toLowerCase().replace(/\s+/g, '-')}" class="button">Explore ${cityName}</a>
        </div>
        
        <div class="footer">
          <p>NextUpNearMe - Connecting communities with new businesses</p>
          <p><a href="#">Unsubscribe</a> | <a href="#">Update Preferences</a></p>
          <p>Questions? Reply to this email or contact hello@nextupnearme.com</p>
        </div>
      </div>
    </body>
    </html>
  `;

  return sendEmail({
    to: subscriberEmail,
    from: 'hello@nextupnearme.com',
    subject: `Welcome to NextUpNearMe - ${cityName} Monthly Newsletter`,
    html,
  });
}

// Newsletter digest email
export async function sendMonthlyDigestEmail(
  subscriberEmail: string,
  cityName: string,
  monthYear: string,
  businesses: Array<{
    name: string;
    category: string;
    description: string;
    openingDate?: string;
    tier: string;
  }>,
  events: Array<{
    name: string;
    description: string;
    eventDate: string;
  }>
): Promise<boolean> {
  const businessList = businesses.map(business => `
    <div style="border-bottom: 1px solid #e5e7eb; padding: 15px 0;">
      <h3 style="margin: 0 0 5px 0; color: #1e40af;">${business.name} ${business.tier === 'tier3' ? '⭐' : ''}</h3>
      <p style="margin: 0 0 5px 0; font-weight: bold; color: #059669;">${business.category}</p>
      <p style="margin: 0; color: #666;">${business.description}</p>
      ${business.openingDate ? `<p style="margin: 5px 0 0 0; font-size: 0.9em; color: #666;">Opening: ${business.openingDate}</p>` : ''}
    </div>
  `).join('');

  const eventList = events.map(event => `
    <div style="border-bottom: 1px solid #e5e7eb; padding: 15px 0;">
      <h3 style="margin: 0 0 5px 0; color: #e91e63;">${event.name}</h3>
      <p style="margin: 0; color: #666;">${event.description}</p>
      <p style="margin: 5px 0 0 0; font-size: 0.9em; color: #666;">Event Date: ${event.eventDate}</p>
    </div>
  `).join('');

  const html = `
    <!DOCTYPE html>
    <html>
    <head>
      <meta charset="utf-8">
      <title>What's Opening This Month in ${cityName}</title>
      <style>
        body { font-family: Arial, sans-serif; line-height: 1.6; color: #333; }
        .container { max-width: 600px; margin: 0 auto; padding: 20px; }
        .header { background: #00BFA6; color: white; padding: 20px; text-align: center; }
        .section { margin: 30px 0; }
        .section h2 { color: #1e40af; border-bottom: 2px solid #00BFA6; padding-bottom: 10px; }
        .footer { text-align: center; color: #666; font-size: 0.9em; margin-top: 30px; }
        .stats { background: #f8fafc; padding: 15px; border-radius: 8px; margin: 20px 0; }
      </style>
    </head>
    <body>
      <div class="container">
        <div class="header">
          <h1>What's Opening This Month</h1>
          <p>Your ${monthYear} newsletter for ${cityName}</p>
        </div>
        
        <p>Hello! Here's what's new and exciting in ${cityName} this month:</p>
        
        <div class="stats">
          <p><strong>This Month's Highlights:</strong></p>
          <ul>
            <li>${businesses.length} new businesses opening</li>
            <li>${events.length} special events happening</li>
            <li>⭐ Featured businesses marked with star</li>
          </ul>
        </div>
        
        ${businesses.length > 0 ? `
        <div class="section">
          <h2>🏪 New Businesses Opening</h2>
          <div>
            ${businessList}
          </div>
        </div>
        ` : ''}
        
        ${events.length > 0 ? `
        <div class="section">
          <h2>🎉 Special Events This Month</h2>
          <div>
            ${eventList}
          </div>
        </div>
        ` : ''}
        
        <p>Don't miss out on these exciting new additions to your community!</p>
        
        <div class="footer">
          <p>NextUpNearMe - Connecting communities with new businesses</p>
          <p><a href="#">Unsubscribe</a> | <a href="#">Update Preferences</a></p>
          <p>This newsletter is sent on the 1st of every month</p>
        </div>
      </div>
    </body>
    </html>
  `;

  return sendEmail({
    to: subscriberEmail,
    from: 'hello@nextupnearme.com',
    subject: `What's Opening This Month in ${cityName} - ${monthYear}`,
    html,
  });
}

// Final Performance Report (end of Featured cycle)
export async function sendFinalPerformanceEmail(
  businessEmail: string,
  businessName: string,
  stats: {
    totalViews: number;
    totalClicks: number;
    totalFollows: number;
    daysActive: number;
  }
): Promise<boolean> {
  const html = `
    <!DOCTYPE html>
    <html>
    <head>
      <meta charset="utf-8">
      <title>Your Featured Listing Performance Summary</title>
      <style>
        body { font-family: Arial, sans-serif; line-height: 1.6; color: #333; }
        .container { max-width: 600px; margin: 0 auto; padding: 20px; }
        .header { background: #1e40af; color: white; padding: 20px; text-align: center; }
        .stats { background: #f8fafc; padding: 20px; margin: 20px 0; border-radius: 8px; }
        .stat-item { display: inline-block; width: 45%; margin: 10px 2%; text-align: center; }
        .stat-number { font-size: 2em; font-weight: bold; color: #1e40af; }
        .button { display: inline-block; background: #059669; color: white; padding: 12px 24px; text-decoration: none; border-radius: 6px; margin: 10px 0; }
        .footer { text-align: center; color: #666; font-size: 0.9em; margin-top: 30px; }
      </style>
    </head>
    <body>
      <div class="container">
        <div class="header">
          <h1>Featured Listing Performance Summary</h1>
          <p>${businessName} - ${stats.daysActive} Days Active</p>
        </div>
        
        <div class="stats">
          <h2>Your Featured Performance</h2>
          <div class="stat-item">
            <div class="stat-number">${stats.totalViews}</div>
            <div>Total Views</div>
          </div>
          <div class="stat-item">
            <div class="stat-number">${stats.totalClicks}</div>
            <div>Profile Clicks</div>
          </div>
          <div class="stat-item">
            <div class="stat-number">${stats.totalFollows}</div>
            <div>New Followers</div>
          </div>
        </div>
        
        <p>Your Featured listing reached <strong>${stats.totalViews} views</strong> and <strong>${stats.totalClicks} clicks</strong> in ${stats.daysActive} days. Great work building your community presence!</p>
        
        <a href="https://nextupnearme.com/list-business?renew=featured" class="button">Keep your business at the top — renew Featured today</a>
        
        <p>Renewing your Featured status maintains your exclusive placement and ensures continued visibility as the only featured business in your category.</p>
        
        <div class="footer">
          <p>NextUpNearMe - Connecting communities with new businesses</p>
        </div>
      </div>
    </body>
    </html>
  `;

  return sendEmail({
    to: businessEmail,
    from: 'hello@nextupnearme.com',
    subject: `Your Featured Listing reached ${stats.totalViews} views in ${stats.daysActive} days`,
    html,
  });
}

// 3. TIER 3 (UNLOCK BASIC INFO) EMAILS

// Upgrade Prompt for limited free listings
export async function sendTier1UpgradePromptEmail(
  businessEmail: string,
  businessName: string,
  profileUrl: string,
  daysSinceListing: number
): Promise<boolean> {
  const html = `
    <!DOCTYPE html>
    <html>
    <head>
      <meta charset="utf-8">
      <title>Customers are looking for ${businessName} - Unlock Contact Info</title>
      <style>
        body { font-family: Arial, sans-serif; line-height: 1.6; color: #333; }
        .container { max-width: 600px; margin: 0 auto; padding: 20px; }
        .header { background: #f59e0b; color: white; padding: 20px; text-align: center; }
        .content { padding: 20px; }
        .stats-box { background: #fef3c7; border: 2px solid #f59e0b; padding: 20px; margin: 20px 0; border-radius: 8px; }
        .hidden-info { background: #f3f4f6; border: 2px dashed #9ca3af; padding: 15px; margin: 15px 0; border-radius: 8px; opacity: 0.6; }
        .upgrade-box { background: #e0f2fe; border: 2px solid #0369a1; padding: 20px; margin: 20px 0; border-radius: 8px; }
        .button { display: inline-block; background: #0369a1; color: white; padding: 12px 24px; text-decoration: none; border-radius: 6px; margin: 10px 0; font-weight: bold; }
        .footer { text-align: center; color: #666; font-size: 0.9em; margin-top: 30px; }
      </style>
    </head>
    <body>
      <div class="container">
        <div class="header">
          <h1>📞 Customers Can't Contact ${businessName}</h1>
          <p>Your listing has been live for ${daysSinceListing} days</p>
        </div>
        
        <div class="content">
          <p>Hi there!</p>
          
          <p>Your <strong>${businessName}</strong> listing is getting attention, but customers can't reach you directly.</p>
          
          <div class="stats-box">
            <h3 style="color: #92400e; margin-top: 0;">⚠️ What customers currently see:</h3>
            <div class="hidden-info">
              <p><strong>${businessName}</strong></p>
              <p>📍 Your City, State</p>
              <p>📱 Phone: <em>Hidden</em></p>
              <p>✉️ Email: <em>Hidden</em></p>
              <p>🌐 Website: <em>Hidden</em></p>
              <p>📍 Full Address: <em>Hidden</em></p>
            </div>
            <p style="color: #92400e; font-weight: bold;">Customers can see your business exists, but they can't contact you!</p>
          </div>
          
          <div class="upgrade-box">
            <h3 style="color: #0369a1; margin-top: 0;">🚀 Unlock Customer Contact - $9.99/month</h3>
            <p>Show customers how to reach you:</p>
            <ul>
              <li>✅ <strong>Phone number</strong> - Let customers call you directly</li>
              <li>✅ <strong>Email address</strong> - Receive customer inquiries</li>
              <li>✅ <strong>Website link</strong> - Drive traffic to your site</li>
              <li>✅ <strong>Full address</strong> - Help customers find your location</li>
              <li>✅ <strong>Interactive map</strong> - Easy directions and GPS navigation</li>
              <li>✅ <strong>Social media links</strong> - Grow your online following</li>
              <li>✅ <strong>Launch promotions</strong> - Announce special offers</li>
            </ul>
            
            <div style="text-align: center; margin: 20px 0;">
              <a href="https://www.nextupnearme.com/list-business?upgrade=basic&claim=${profileUrl.split('/').pop()}" class="button">Claim & Upgrade My Listing - $9.99</a>
            </div>
            
            <p style="font-size: 0.9em; color: #0369a1; text-align: center;">
              <strong>Most successful businesses upgrade within their first week</strong>
            </p>
          </div>
          
          <a href="${profileUrl}" class="button" style="background: #6b7280;">View My Current Listing</a>
          
          <p style="font-size: 0.9em; color: #666; margin-top: 30px;">
            <strong>Questions?</strong> Reply to this email and we'll help you get set up.
          </p>
        </div>
        
        <div class="footer">
          <p>NextUpNearMe - Connecting communities with new businesses</p>
          <p>Don't want these emails? <a href="#unsubscribe">Unsubscribe here</a></p>
        </div>
      </div>
    </body>
    </html>
  `;

  return sendEmail({
    to: businessEmail,
    from: 'hello@nextupnearme.com',
    subject: `📞 Customers can't contact ${businessName} - Unlock contact info`,
    html,
  });
}

export async function sendUpgradePromptEmail(
  businessEmail: string,
  businessName: string,
  businessId: string
): Promise<boolean> {
  const html = `
    <!DOCTYPE html>
    <html>
    <head>
      <meta charset="utf-8">
      <title>Want more people to discover your business?</title>
      <style>
        body { font-family: Arial, sans-serif; line-height: 1.6; color: #333; }
        .container { max-width: 600px; margin: 0 auto; padding: 20px; }
        .header { background: #1e40af; color: white; padding: 20px; text-align: center; }
        .comparison { background: #f8fafc; padding: 20px; margin: 20px 0; border-radius: 8px; }
        .button { display: inline-block; background: #059669; color: white; padding: 12px 24px; text-decoration: none; border-radius: 6px; margin: 10px 0; }
        .footer { text-align: center; color: #666; font-size: 0.9em; margin-top: 30px; }
      </style>
    </head>
    <body>
      <div class="container">
        <div class="header">
          <h1>Want more people to discover your business?</h1>
        </div>
        
        <div class="content">
          <p>Hi there!</p>
          
          <p>Your <strong>${businessName}</strong> listing is live on NextUpNearMe, but potential customers can't see your full story yet.</p>
          
          <div class="comparison">
            <h3>What visitors currently see:</h3>
            <ul>
              <li>Business name and category only</li>
              <li>No description or details</li>
              <li>No contact information</li>
              <li>No social media links</li>
            </ul>
            
            <h3>What they could see with Enhanced:</h3>
            <ul>
              <li>Full business description</li>
              <li>Contact details and hours</li>
              <li>Social media links</li>
              <li>Photos and gallery</li>
              <li>Weekly performance emails</li>
            </ul>
          </div>
          
          <a href="https://nextupnearme.com/list-business?upgrade=enhanced&id=${businessId}" class="button">Unlock full details for $9.99</a>
          
          <p>Make it easy for customers to find and connect with your business. Unlock your full profile today!</p>
        </div>
        
        <div class="footer">
          <p>NextUpNearMe - Connecting communities with new businesses</p>
        </div>
      </div>
    </body>
    </html>
  `;

  return sendEmail({
    to: businessEmail,
    from: 'hello@nextupnearme.com',
    subject: 'Want more people to discover your business?',
    html,
  });
}

// 4. EVENT-SPECIFIC EMAILS

// Event Confirmation
export async function sendEventConfirmationEmail(
  organizerEmail: string,
  eventName: string,
  eventDate: string,
  eventType: string
): Promise<boolean> {
  const html = `
    <!DOCTYPE html>
    <html>
    <head>
      <meta charset="utf-8">
      <title>Your event has been added to NextUpNearMe!</title>
      <style>
        body { font-family: Arial, sans-serif; line-height: 1.6; color: #333; }
        .container { max-width: 600px; margin: 0 auto; padding: 20px; }
        .header { background: #7c3aed; color: white; padding: 20px; text-align: center; }
        .event-details { background: #f8fafc; border-left: 4px solid #7c3aed; padding: 15px; margin: 20px 0; }
        .button { display: inline-block; background: #059669; color: white; padding: 12px 24px; text-decoration: none; border-radius: 6px; margin: 10px 0; }
        .footer { text-align: center; color: #666; font-size: 0.9em; margin-top: 30px; }
      </style>
    </head>
    <body>
      <div class="container">
        <div class="header">
          <h1>🎉 Event Added Successfully!</h1>
        </div>
        
        <div class="content">
          <p>Thanks for adding your event to NextUpNearMe!</p>
          
          <div class="event-details">
            <h3>Event Details:</h3>
            <p><strong>Event:</strong> ${eventName}</p>
            <p><strong>Type:</strong> ${eventType}</p>
            <p><strong>Date:</strong> ${eventDate}</p>
          </div>
          
          <p><strong>Important reminder:</strong> Event listings automatically expire the day after your event ends to keep our platform current.</p>
          
          <p><strong>Want maximum visibility before your event?</strong></p>
          <a href="https://nextupnearme.com/list-business?upgrade=featured&type=event" class="button">Apply for Featured Event Spot - Limited availability</a>
          
          <p>Featured events get top placement in event categories and homepage spotlight during the week leading up to your event.</p>
        </div>
        
        <div class="footer">
          <p>NextUpNearMe - Connecting communities with new experiences</p>
        </div>
      </div>
    </body>
    </html>
  `;

  return sendEmail({
    to: organizerEmail,
    from: 'hello@nextupnearme.com',
    subject: 'Your event has been added to NextUpNearMe!',
    html,
  });
}

// Event Expiration
export async function sendEventExpirationEmail(
  organizerEmail: string,
  eventName: string,
  profileUrl: string
): Promise<boolean> {
  const html = `
    <!DOCTYPE html>
    <html>
    <head>
      <meta charset="utf-8">
      <title>Thanks for hosting with NextUpNearMe!</title>
      <style>
        body { font-family: Arial, sans-serif; line-height: 1.6; color: #333; }
        .container { max-width: 600px; margin: 0 auto; padding: 20px; }
        .header { background: #7c3aed; color: white; padding: 20px; text-align: center; }
        .content { padding: 20px; }
        .button { display: inline-block; background: #059669; color: white; padding: 12px 24px; text-decoration: none; border-radius: 6px; margin: 10px 0; }
        .archive-button { background: #1e40af; }
        .footer { text-align: center; color: #666; font-size: 0.9em; margin-top: 30px; }
      </style>
    </head>
    <body>
      <div class="container">
        <div class="header">
          <h1>Thanks for a great event! 🎉</h1>
        </div>
        
        <div class="content">
          <p>We hope <strong>${eventName}</strong> was a huge success!</p>
          
          <p>Your event listing has now been archived since the event has concluded. Thank you for bringing the community together through NextUpNearMe.</p>
          
          <a href="${profileUrl}" class="button archive-button">View Archived Event</a>
          
          <p><strong>Planning another event?</strong></p>
          <a href="https://nextupnearme.com/list-business?suggest=event" class="button">Submit Your Next Event</a>
          
          <p>For future events, consider Featured listing for maximum visibility and attendance!</p>
        </div>
        
        <div class="footer">
          <p>NextUpNearMe - Connecting communities with new experiences</p>
        </div>
      </div>
    </body>
    </html>
  `;

  return sendEmail({
    to: organizerEmail,
    from: 'hello@nextupnearme.com',
    subject: 'Thanks for hosting with NextUpNearMe!',
    html,
  });
}

// 5. LIFECYCLE & STATUS EMAILS

// Pending Approval Notice
export async function sendPendingApprovalEmail(
  businessEmail: string,
  businessName: string
): Promise<boolean> {
  const html = `
    <!DOCTYPE html>
    <html>
    <head>
      <meta charset="utf-8">
      <title>Your listing is under review</title>
      <style>
        body { font-family: Arial, sans-serif; line-height: 1.6; color: #333; }
        .container { max-width: 600px; margin: 0 auto; padding: 20px; }
        .header { background: #f59e0b; color: white; padding: 20px; text-align: center; }
        .footer { text-align: center; color: #666; font-size: 0.9em; margin-top: 30px; }
      </style>
    </head>
    <body>
      <div class="container">
        <div class="header">
          <h1>⏳ Review in Progress</h1>
        </div>
        
        <div class="content">
          <p>Thanks for submitting <strong>${businessName}</strong> to NextUpNearMe!</p>
          
          <p>Your listing is currently under admin review. We typically review submissions within 24-48 hours.</p>
          
          <p>We'll send you a confirmation email as soon as your listing is approved and goes live.</p>
          
          <p>Questions? Reply to this email and we'll get back to you promptly.</p>
        </div>
        
        <div class="footer">
          <p>NextUpNearMe - Connecting communities with new businesses</p>
        </div>
      </div>
    </body>
    </html>
  `;

  return sendEmail({
    to: businessEmail,
    from: 'hello@nextupnearme.com',
    subject: 'Your listing is under review',
    html,
  });
}

// Flagged Listing Notice
export async function sendFlaggedListingEmail(
  businessEmail: string,
  businessName: string,
  reason: string
): Promise<boolean> {
  const html = `
    <!DOCTYPE html>
    <html>
    <head>
      <meta charset="utf-8">
      <title>Action needed on your listing</title>
      <style>
        body { font-family: Arial, sans-serif; line-height: 1.6; color: #333; }
        .container { max-width: 600px; margin: 0 auto; padding: 20px; }
        .header { background: #dc2626; color: white; padding: 20px; text-align: center; }
        .reason-box { background: #fef2f2; border: 2px solid #dc2626; padding: 15px; margin: 20px 0; border-radius: 8px; }
        .footer { text-align: center; color: #666; font-size: 0.9em; margin-top: 30px; }
      </style>
    </head>
    <body>
      <div class="container">
        <div class="header">
          <h1>⚠️ Listing Flagged for Review</h1>
        </div>
        
        <div class="content">
          <p>Your <strong>${businessName}</strong> listing has been flagged and requires attention.</p>
          
          <div class="reason-box">
            <h4>Reason for Flag:</h4>
            <p>${reason}</p>
          </div>
          
          <p>Please review your listing details and contact us to resolve this issue. Common flags include:</p>
          <ul>
            <li>Duplicate business listings</li>
            <li>Incorrect category or location</li>
            <li>Missing required information</li>
            <li>Policy violations</li>
          </ul>
          
          <p>Reply to this email with any questions or corrections needed.</p>
        </div>
        
        <div class="footer">
          <p>NextUpNearMe - Connecting communities with new businesses</p>
        </div>
      </div>
    </body>
    </html>
  `;

  return sendEmail({
    to: businessEmail,
    from: 'hello@nextupnearme.com',
    subject: 'Action needed on your listing',
    html,
  });
}

// Business Password Reset Email
export async function sendBusinessPasswordResetEmail(
  businessEmail: string,
  businessName: string,
  resetToken: string
): Promise<boolean> {
  const resetLink = `https://nextupnearme.com/business/reset-password?token=${resetToken}`;
  
  const html = `
    <!DOCTYPE html>
    <html>
    <head>
      <meta charset="utf-8">
      <title>Reset Your Business Dashboard Password</title>
      <style>
        body { font-family: Arial, sans-serif; line-height: 1.6; color: #333; }
        .container { max-width: 600px; margin: 0 auto; padding: 20px; }
        .header { background: #00BFA6; color: white; padding: 20px; text-align: center; }
        .content { padding: 20px; }
        .reset-box { background: #f0f9ff; border: 2px solid #00BFA6; padding: 20px; margin: 20px 0; border-radius: 8px; text-align: center; }
        .button { display: inline-block; background: #00BFA6; color: white; padding: 12px 24px; text-decoration: none; border-radius: 6px; margin: 10px 0; font-weight: bold; }
        .footer { text-align: center; color: #666; font-size: 0.9em; margin-top: 30px; }
        .security-note { background: #fef3c7; border: 1px solid #f59e0b; padding: 15px; margin: 20px 0; border-radius: 8px; font-size: 0.9em; }
      </style>
    </head>
    <body>
      <div class="container">
        <div class="header">
          <h1>🔐 Reset Your Dashboard Password</h1>
        </div>
        
        <div class="content">
          <p>Hi there!</p>
          
          <p>We received a request to reset the password for <strong>${businessName}</strong> dashboard access.</p>
          
          <div class="reset-box">
            <h3>Reset Your Password</h3>
            <p>Click the button below to create a new password for your business dashboard:</p>
            <a href="${resetLink}" class="button">Reset My Password</a>
            <p style="margin-top: 15px; font-size: 0.9em; color: #666;">
              This link expires in 1 hour for security.
            </p>
          </div>
          
          <div class="security-note">
            <p><strong>Security Notice:</strong></p>
            <ul style="margin: 10px 0; padding-left: 20px;">
              <li>If you didn't request this reset, you can safely ignore this email</li>
              <li>Your current password remains unchanged until you create a new one</li>
              <li>This reset link can only be used once</li>
            </ul>
          </div>
          
          <p>If you're having trouble with the button above, copy and paste this link into your browser:</p>
          <p style="word-break: break-all; font-family: monospace; background: #f3f4f6; padding: 10px; border-radius: 4px;">
            ${resetLink}
          </p>
          
          <p>Questions? Reply to this email and we'll help you get back into your dashboard.</p>
        </div>
        
        <div class="footer">
          <p>NextUpNearMe - Business Dashboard Support</p>
          <p style="font-size: 0.8em; color: #999;">
            This email was sent because a password reset was requested for ${businessEmail}
          </p>
        </div>
      </div>
    </body>
    </html>
  `;

  return sendEmail({
    to: businessEmail,
    from: 'hello@nextupnearme.com',
    subject: `Reset your ${businessName} dashboard password`,
    html,
  });
}

// Specific Business Notification Confirmation
export async function sendBusinessNotificationConfirmationEmail(
  userEmail: string,
  userName: string,
  businessName: string,
  openingDate?: string,
  businessCategory?: string
): Promise<boolean> {
  const html = `
    <!DOCTYPE html>
    <html>
    <head>
      <meta charset="utf-8">
      <title>You'll be notified when ${businessName} opens!</title>
      <style>
        body { font-family: Arial, sans-serif; line-height: 1.6; color: #333; }
        .container { max-width: 600px; margin: 0 auto; padding: 20px; }
        .header { background: #00BFA6; color: white; padding: 20px; text-align: center; }
        .content { padding: 20px; }
        .business-card { background: #f8fafc; border: 2px solid #e5e7eb; padding: 15px; margin: 20px 0; border-radius: 8px; }
        .footer { text-align: center; color: #666; font-size: 0.9em; margin-top: 30px; }
      </style>
    </head>
    <body>
      <div class="container">
        <div class="header">
          <h1>🔔 Notification Set!</h1>
        </div>
        
        <div class="content">
          <p>Hi ${userName}!</p>
          
          <p>You'll receive an email notification when <strong>${businessName}</strong> opens.</p>
          
          <div class="business-card">
            <h4>${businessName}</h4>
            ${businessCategory ? `<p>Category: ${businessCategory}</p>` : ''}
            ${openingDate ? `<p>Expected Opening: ${openingDate}</p>` : '<p>Opening: Soon</p>'}
          </div>
          
          <p>We'll send you all the details including:</p>
          <ul>
            <li>Opening day announcement</li>
            <li>Contact information and hours</li>
            <li>Any grand opening specials</li>
            <li>Location and directions</li>
          </ul>
          
          <p>Thanks for staying connected with what's opening in your area!</p>
        </div>
        
        <div class="footer">
          <p>NextUpNearMe - Connecting communities with new businesses</p>
          <p><a href="#">Manage notifications</a> | <a href="#">Unsubscribe</a></p>
        </div>
      </div>
    </body>
    </html>
  `;

  return sendEmail({
    to: userEmail,
    from: 'hello@nextupnearme.com',
    subject: `You'll be notified when ${businessName} opens!`,
    html,
  });
}

// Archived Notice (Business)
export async function sendBusinessArchivedEmail(
  businessEmail: string,
  businessName: string,
  profileUrl: string,
  daysActive: number
): Promise<boolean> {
  const html = `
    <!DOCTYPE html>
    <html>
    <head>
      <meta charset="utf-8">
      <title>Your listing has been archived</title>
      <style>
        body { font-family: Arial, sans-serif; line-height: 1.6; color: #333; }
        .container { max-width: 600px; margin: 0 auto; padding: 20px; }
        .header { background: #6b7280; color: white; padding: 20px; text-align: center; }
        .content { padding: 20px; }
        .button { display: inline-block; background: #059669; color: white; padding: 12px 24px; text-decoration: none; border-radius: 6px; margin: 10px 0; }
        .archive-button { background: #1e40af; }
        .footer { text-align: center; color: #666; font-size: 0.9em; margin-top: 30px; }
      </style>
    </head>
    <body>
      <div class="container">
        <div class="header">
          <h1>📁 Listing Archived</h1>
        </div>
        
        <div class="content">
          <p>Your <strong>${businessName}</strong> listing has been automatically archived after ${daysActive} days of being featured on NextUpNearMe.</p>
          
          <p>Thank you for being part of our community during your launch period!</p>
          
          <a href="${profileUrl}" class="button archive-button">View Archived Profile</a>
          
          <p><strong>Want to stay visible?</strong></p>
          <a href="https://nextupnearme.com/list-business?renew=featured" class="button">Reactivate with Featured Status</a>
          
          <p>Archived businesses can still be found in search but won't appear in featured spots or new business highlights.</p>
        </div>
        
        <div class="footer">
          <p>NextUpNearMe - Connecting communities with new businesses</p>
        </div>
      </div>
    </body>
    </html>
  `;

  return sendEmail({
    to: businessEmail,
    from: 'hello@nextupnearme.com',
    subject: 'Your listing has been archived',
    html,
  });
}

// 6. WAITLIST & NOTIFICATION EMAILS

// Waitlist (Featured Slots Full)
export async function sendWaitlistEmail(
  businessEmail: string,
  businessName: string,
  category: string,
  cityName: string
): Promise<boolean> {
  const html = `
    <!DOCTYPE html>
    <html>
    <head>
      <meta charset="utf-8">
      <title>Featured spot currently full — you're on the Priority List</title>
      <style>
        body { font-family: Arial, sans-serif; line-height: 1.6; color: #333; }
        .container { max-width: 600px; margin: 0 auto; padding: 20px; }
        .header { background: #f59e0b; color: white; padding: 20px; text-align: center; }
        .priority-badge { background: #059669; color: white; padding: 4px 12px; border-radius: 20px; font-size: 0.8em; font-weight: bold; }
        .content { padding: 20px; }
        .footer { text-align: center; color: #666; font-size: 0.9em; margin-top: 30px; }
      </style>
    </head>
    <body>
      <div class="container">
        <div class="header">
          <h1>⏰ Priority List Confirmation</h1>
          <div class="priority-badge">PRIORITY WAITLIST</div>
        </div>
        
        <div class="content">
          <p>Thanks for your interest in Featured status for <strong>${businessName}</strong>!</p>
          
          <p>The Featured spot for <strong>${category}</strong> businesses in ${cityName} is currently occupied. But great news — you're now on our Priority List!</p>
          
          <p><strong>What happens next:</strong></p>
          <ul>
            <li>You'll be notified immediately when the Featured spot becomes available</li>
            <li>You'll have a 15-minute priority window to claim the spot</li>
            <li>No other businesses can take the Featured placement during your priority window</li>
          </ul>
          
          <p>Featured spots typically open up every 30 days, and Priority List members always get first access.</p>
          
          <p>We'll email you the moment your Featured spot becomes available!</p>
        </div>
        
        <div class="footer">
          <p>NextUpNearMe - Connecting communities with new businesses</p>
        </div>
      </div>
    </body>
    </html>
  `;

  return sendEmail({
    to: businessEmail,
    from: 'hello@nextupnearme.com',
    subject: 'Featured spot currently full — you\'re on the Priority List',
    html,
  });
}

// City Launch Notification
export async function sendCityLaunchEmail(
  userEmail: string,
  cityName: string
): Promise<boolean> {
  const html = `
    <!DOCTYPE html>
    <html>
    <head>
      <meta charset="utf-8">
      <title>NextUpNearMe is now live in ${cityName}!</title>
      <style>
        body { font-family: Arial, sans-serif; line-height: 1.6; color: #333; }
        .container { max-width: 600px; margin: 0 auto; padding: 20px; }
        .header { background: #059669; color: white; padding: 20px; text-align: center; }
        .content { padding: 20px; }
        .button { display: inline-block; background: #1e40af; color: white; padding: 12px 24px; text-decoration: none; border-radius: 6px; margin: 10px 0; }
        .footer { text-align: center; color: #666; font-size: 0.9em; margin-top: 30px; }
      </style>
    </head>
    <body>
      <div class="container">
        <div class="header">
          <h1>🎉 We're Live in ${cityName}!</h1>
        </div>
        
        <div class="content">
          <p>Great news! NextUpNearMe is now officially live in <strong>${cityName}</strong>!</p>
          
          <p>You signed up for notifications when we launched in your city, and today's the day. You can now:</p>
          
          <ul>
            <li>Discover new businesses opening in ${cityName}</li>
            <li>Find upcoming events and grand openings</li>
            <li>Get notified about businesses you're interested in</li>
            <li>Support local entrepreneurs in their launch phase</li>
          </ul>
          
          <a href="https://nextupnearme.com/city/${cityName.toLowerCase().replace(/\s+/g, '-')}" class="button">Explore ${cityName} Listings</a>
          
          <p>Be among the first to discover what's opening near you!</p>
        </div>
        
        <div class="footer">
          <p>NextUpNearMe - Connecting communities with new businesses</p>
        </div>
      </div>
    </body>
    </html>
  `;

  return sendEmail({
    to: userEmail,
    from: 'hello@nextupnearme.com',
    subject: `NextUpNearMe is now live in ${cityName}!`,
    html,
  });
}

// Notify Me (Visitor Alert)
export async function sendVisitorNotificationEmail(
  userEmail: string,
  businessName: string,
  businessType: string,
  openingDate: string,
  profileUrl: string
): Promise<boolean> {
  const html = `
    <!DOCTYPE html>
    <html>
    <head>
      <meta charset="utf-8">
      <title>${businessName} is opening soon!</title>
      <style>
        body { font-family: Arial, sans-serif; line-height: 1.6; color: #333; }
        .container { max-width: 600px; margin: 0 auto; padding: 20px; }
        .header { background: #1e40af; color: white; padding: 20px; text-align: center; }
        .opening-date { background: #fbbf24; color: #92400e; padding: 8px 16px; border-radius: 20px; font-weight: bold; display: inline-block; margin: 10px 0; }
        .content { padding: 20px; }
        .button { display: inline-block; background: #059669; color: white; padding: 12px 24px; text-decoration: none; border-radius: 6px; margin: 10px 0; }
        .footer { text-align: center; color: #666; font-size: 0.9em; margin-top: 30px; }
      </style>
    </head>
    <body>
      <div class="container">
        <div class="header">
          <h1>🚀 Opening Alert!</h1>
        </div>
        
        <div class="content">
          <p>Great news! <strong>${businessName}</strong> is opening soon!</p>
          
          <p>You asked to be notified when this ${businessType} becomes available, and we're excited to let you know:</p>
          
          <div class="opening-date">Opening: ${openingDate}</div>
          
          <a href="${profileUrl}" class="button">View Business Details</a>
          
          <p>Be one of the first to experience what ${businessName} has to offer your community!</p>
          
          <p>Thank you for supporting local businesses through NextUpNearMe.</p>
        </div>
        
        <div class="footer">
          <p>NextUpNearMe - Connecting communities with new businesses</p>
        </div>
      </div>
    </body>
    </html>
  `;

  return sendEmail({
    to: userEmail,
    from: 'hello@nextupnearme.com',
    subject: `${businessName} is opening soon!`,
    html,
  });
}

// 7. ADMIN & CONTACT EMAILS

// Contact Form Submission
export async function sendContactFormEmail(
  name: string,
  email: string,
  subject: string,
  message: string
): Promise<boolean> {
  const html = `
    <!DOCTYPE html>
    <html>
    <head>
      <meta charset="utf-8">
      <title>Contact Form Submission - ${subject}</title>
      <style>
        body { font-family: Arial, sans-serif; line-height: 1.6; color: #333; }
        .container { max-width: 600px; margin: 0 auto; padding: 20px; }
        .header { background: #374151; color: white; padding: 20px; text-align: center; }
        .content { padding: 20px; }
        .contact-info { background: #f3f4f6; padding: 15px; margin: 20px 0; border-radius: 8px; }
        .message-body { background: #ffffff; border: 1px solid #d1d5db; padding: 20px; margin: 15px 0; border-radius: 8px; white-space: pre-line; }
        .footer { text-align: center; color: #666; font-size: 0.9em; margin-top: 30px; }
      </style>
    </head>
    <body>
      <div class="container">
        <div class="header">
          <h1>📧 New Contact Form Submission</h1>
        </div>
        
        <div class="content">
          <div class="contact-info">
            <h3>Contact Information:</h3>
            <p><strong>Name:</strong> ${name}</p>
            <p><strong>Email:</strong> ${email}</p>
            <p><strong>Subject:</strong> ${subject}</p>
            <p><strong>Submitted:</strong> ${new Date().toLocaleString()}</p>
          </div>
          
          <h3>Message:</h3>
          <div class="message-body">${message}</div>
          
          <p><em>Reply directly to this email to respond to the sender.</em></p>
        </div>
        
        <div class="footer">
          <p>NextUpNearMe Contact Form System</p>
        </div>
      </div>
    </body>
    </html>
  `;

  return sendEmail({
    to: 'admin@nextupnearme.com',
    from: 'hello@nextupnearme.com',
    subject: `Contact Form: ${subject}`,
    html,
  });
}

// Contact Form Confirmation (to user)
export async function sendContactFormConfirmationEmail(
  name: string,
  userEmail: string,
  subject: string
): Promise<boolean> {
  const html = `
    <!DOCTYPE html>
    <html>
    <head>
      <meta charset="utf-8">
      <title>Message received - We'll get back to you soon</title>
      <style>
        body { font-family: Arial, sans-serif; line-height: 1.6; color: #333; }
        .container { max-width: 600px; margin: 0 auto; padding: 20px; }
        .header { background: #00BFA6; color: white; padding: 20px; text-align: center; }
        .content { padding: 20px; }
        .footer { text-align: center; color: #666; font-size: 0.9em; margin-top: 30px; }
      </style>
    </head>
    <body>
      <div class="container">
        <div class="header">
          <h1>✅ Message Received</h1>
        </div>
        
        <div class="content">
          <p>Hi ${name},</p>
          
          <p>Thank you for contacting NextUpNearMe! We've received your message about "<strong>${subject}</strong>" and will get back to you within 24 hours.</p>
          
          <p><strong>What happens next:</strong></p>
          <ul>
            <li>Our team will review your message</li>
            <li>We'll respond directly to ${userEmail}</li>
            <li>For urgent matters, expect a response within 2-4 hours during business hours</li>
          </ul>
          
          <p>If you have any additional questions while we're preparing your response, feel free to reply to this email.</p>
          
          <p>Thanks for being part of the NextUpNearMe community!</p>
        </div>
        
        <div class="footer">
          <p>NextUpNearMe - Connecting communities with new businesses</p>
        </div>
      </div>
    </body>
    </html>
  `;

  return sendEmail({
    to: userEmail,
    from: 'hello@nextupnearme.com',
    subject: 'Message received - We\'ll get back to you soon',
    html,
  });
}