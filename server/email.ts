import sgMail from '@sendgrid/mail';
import { db } from './db';
import { emailLogs } from '../shared/schema';

// SendGrid email configuration
const sendgridApiKey = process.env.SENDGRID_API_KEY;

console.log('SendGrid config check:', {
  apiKey: sendgridApiKey ? 'SET' : 'NOT SET'
});

if (!sendgridApiKey) {
  console.warn("SendGrid API key not set - email functionality will be disabled");
} else {
  sgMail.setApiKey(sendgridApiKey);
}

interface EmailParams {
  to: string;
  from: string;
  subject: string;
  text?: string;
  html?: string;
}

export async function sendEmail(params: EmailParams): Promise<boolean> {
  try {
    if (!sendgridApiKey) {
      console.error('SendGrid API key not configured - skipping email send');
      return false;
    }
    
    const mailOptions: any = {
      to: params.to,
      from: {
        email: params.from.includes('@') ? params.from : `contact@nextupnearme.com`,
        name: "NextUpNearMe"
      },
      subject: params.subject,
    };

    // Add content based on what's provided
    if (params.html) {
      mailOptions.html = params.html;
    }
    if (params.text) {
      mailOptions.text = params.text;
    }
    
    // Ensure at least one content type is provided
    if (!params.html && !params.text) {
      mailOptions.text = params.subject; // Fallback to subject as text
    }
    
    console.log(`[DEBUG] Attempting to send email:`, {
      to: params.to,
      from: mailOptions.from.email,
      subject: params.subject,
      hasHtml: !!params.html,
      hasText: !!params.text
    });
    
    const response = await sgMail.send(mailOptions);
    console.log(`[SUCCESS] Email sent to ${params.to}: ${params.subject}`);
    console.log(`[DEBUG] SendGrid response:`, JSON.stringify(response[0]?.statusCode || 'No status'));
    
    // Log successful email send to database
    try {
      await db.insert(emailLogs).values({
        emailType: 'system',
        recipientEmail: params.to,
        subject: params.subject,
        status: 'sent',
        sentAt: new Date(),
        templateUsed: 'system_generated'
      });
      console.log(`📝 Email logged to database: ${params.to}`);
    } catch (logError) {
      console.error('[WARNING] Failed to log email to database:', logError);
      // Don't fail email send if logging fails
    }
    
    return true;
  } catch (error) {
    console.error('[ERROR] SendGrid email failed:', error);
    
    // Check for common SendGrid errors
    if (error && typeof error === 'object') {
      const errorObj = error as any;
      console.log(`[ERROR DETAILS] Code: ${errorObj.code}, Message: ${errorObj.message}`);
      
      if (errorObj.response?.body) {
        console.log(`[ERROR BODY]`, errorObj.response.body);
      }
      
      if (errorObj.code === 403) {
        console.log('[ERROR] SendGrid API key authentication failed. Please check your SENDGRID_API_KEY.');
      } else if (errorObj.code === 401) {
        console.log('[ERROR] SendGrid API key is invalid or expired.');
      }
    }
    
    return false;
  }
}

// Testimonial confirmation email
export async function sendTestimonialConfirmationEmail(
  userEmail: string,
  userName: string,
  userType: string,
  testimonialContent: string,
  businessName?: string
): Promise<boolean> {
  const html = `
    <!DOCTYPE html>
    <html>
    <head>
      <meta charset="utf-8">
      <title>Thank You for Your Testimonial!</title>
      <style>
        body { font-family: Arial, sans-serif; line-height: 1.6; color: #333; margin: 0; padding: 0; }
        .container { max-width: 600px; margin: 0 auto; padding: 20px; }
        .header { background: #00BFA6; color: white; padding: 20px; text-align: center; border-radius: 8px 8px 0 0; }
        .content { padding: 20px; background: #fff; }
        .preview-box { 
          background: #f8f9fa; 
          border: 2px solid #e9ecef; 
          border-radius: 8px; 
          padding: 20px; 
          margin: 20px 0;
          position: relative;
        }
        .preview-label {
          position: absolute;
          top: -12px;
          left: 15px;
          background: #00BFA6;
          color: white;
          padding: 4px 12px;
          border-radius: 4px;
          font-size: 12px;
          font-weight: bold;
        }
        .business-info {
          font-weight: bold;
          color: #00BFA6;
          margin-bottom: 10px;
          line-height: 1.4;
        }
        .testimonial-text {
          font-style: italic;
          color: #333;
          line-height: 1.6;
          font-size: 16px;
        }
        .user-badge {
          display: inline-block;
          background: ${userType === 'business' ? '#e3f2fd' : '#e8f5e8'};
          color: ${userType === 'business' ? '#1976d2' : '#2e7d32'};
          padding: 4px 12px;
          border-radius: 20px;
          font-size: 12px;
          font-weight: bold;
          margin-bottom: 15px;
        }
        .next-steps {
          background: #fff3cd;
          border: 1px solid #ffc107;
          border-radius: 8px;
          padding: 15px;
          margin: 20px 0;
        }
        .footer { text-align: center; color: #666; font-size: 0.9em; margin-top: 30px; padding-top: 20px; border-top: 1px solid #eee; }
        .button { 
          display: inline-block; 
          background: #00BFA6; 
          color: white; 
          padding: 12px 24px; 
          text-decoration: none; 
          border-radius: 6px; 
          margin: 10px 0;
          font-weight: bold;
        }
      </style>
    </head>
    <body>
      <div class="container">
        <div class="header">
          <h1>🎉 Thank You for Your Testimonial!</h1>
        </div>
        
        <div class="content">
          <p>Hi ${userName},</p>
          
          <p>Thank you for sharing your ${userType === 'business' ? 'business experience' : 'discovery story'} with NextUpNearMe! Your testimonial has been received and will be reviewed for publication.</p>
          
          <div class="preview-box">
            <div class="preview-label">Preview - How It Will Appear</div>
            <div class="user-badge">${userType === 'business' ? '🏢 Business Owner' : '👤 Customer'}</div>
            ${businessName && userType === 'business' ? `<div class="business-info">${businessName}</div>` : ''}
            <div class="testimonial-text">"${testimonialContent}"</div>
            <div style="margin-top: 15px; font-size: 14px; color: #666;">
              <strong>- ${userName}</strong>${businessName && userType === 'customer' ? ` (about ${businessName})` : ''}
            </div>
          </div>
          
          <div class="next-steps">
            <h4 style="margin-top: 0; color: #856404;">⏳ What Happens Next?</h4>
            <ul style="margin-bottom: 0;">
              <li>Our team will review your testimonial for publication</li>
              <li>Once approved, it will appear on our testimonials page</li>
              <li>You'll receive another email when it goes live</li>
              <li>Reviews typically take 1-2 business days</li>
            </ul>
          </div>
          
          <p>We appreciate you taking the time to share your experience and help others discover what makes NextUpNearMe special!</p>
          
          <div style="text-align: center; margin: 30px 0;">
            <a href="https://nextupnearme.com/testimonials" class="button">View All Testimonials</a>
          </div>
        </div>
        
        <div class="footer">
          <p>NextUpNearMe Team<br>
          <small>Discover what's next in your city</small></p>
          <p><a href="mailto:hello@nextupnearme.com?subject=Unsubscribe%20Request">Unsubscribe from all emails</a> | <a href="https://nextupnearme.com/contact">Contact Support</a></p>
        </div>
      </div>
    </body>
    </html>
  `;

  return sendEmail({
    to: userEmail,
    from: 'hello@nextupnearme.com',
    subject: 'Thank You for Your NextUpNearMe Testimonial!',
    html,
  });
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
          <p><a href="mailto:hello@nextupnearme.com?subject=Unsubscribe%20Request">Unsubscribe from all emails</a> | <a href="https://nextupnearme.com/contact">Contact Support</a></p>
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
          <p><a href="mailto:hello@nextupnearme.com?subject=Unsubscribe%20Request">Unsubscribe from all emails</a> | <a href="https://nextupnearme.com/contact">Contact Support</a></p>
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
          <p><a href="mailto:hello@nextupnearme.com?subject=Unsubscribe%20Request">Unsubscribe from all emails</a> | <a href="https://nextupnearme.com/contact">Contact Support</a></p>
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

// Monthly performance email for Enhanced/Featured tier businesses (opt-in only)
export async function sendMonthlyPerformanceEmail(
  businessEmail: string,
  businessName: string,
  stats: {
    views: number;
    clicks: number;
    follows: number;
    monthlyGrowth: number;
  }
): Promise<boolean> {
  const html = `
    <!DOCTYPE html>
    <html>
    <head>
      <meta charset="utf-8">
      <title>Monthly Performance Report - ${businessName}</title>
      <style>
        body { font-family: Arial, sans-serif; line-height: 1.6; color: #333; }
        .container { max-width: 600px; margin: 0 auto; padding: 20px; }
        .header { background: #1e40af; color: white; padding: 20px; text-align: center; }
        .stats { background: #f8fafc; padding: 20px; margin: 20px 0; border-radius: 8px; }
        .stat-item { display: inline-block; width: 45%; margin: 10px 2%; text-align: center; }
        .stat-number { font-size: 2em; font-weight: bold; color: #1e40af; }
        .opt-out { background: #fef3c7; border: 1px solid #f59e0b; padding: 15px; margin: 20px 0; border-radius: 6px; font-size: 0.9em; }
        .footer { text-align: center; color: #666; font-size: 0.9em; margin-top: 30px; }
      </style>
    </head>
    <body>
      <div class="container">
        <div class="header">
          <h1>📊 Monthly Performance Report</h1>
          <p>Your ${businessName} listing insights</p>
        </div>
        
        <div class="stats">
          <h2>This Month's Performance</h2>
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
            <div class="stat-number">${stats.monthlyGrowth > 0 ? '+' : ''}${stats.monthlyGrowth}%</div>
            <div>Monthly Growth</div>
          </div>
        </div>
        
        <p>Your Enhanced/Featured listing is performing well! These insights help you understand how customers are discovering your business.</p>
        
        <p><strong>Want even more visibility?</strong> Consider upgrading to our Featured tier for exclusive placement in your business category.</p>
        
        <div class="opt-out">
          <p><strong>📧 Email Preferences:</strong> You're receiving this monthly report as part of your Enhanced/Featured tier benefits. You can opt out anytime by contacting us.</p>
        </div>
        
        <div class="footer">
          <p>NextUpNearMe - Connecting communities with new businesses</p>
          <p><a href="mailto:hello@nextupnearme.com?subject=Unsubscribe%20Monthly%20Reports">Unsubscribe from monthly reports</a> | <a href="https://nextupnearme.com/business/login">Business Dashboard</a></p>
        </div>
      </div>
    </body>
    </html>
  `;

  return sendEmail({
    to: businessEmail,
    from: 'hello@nextupnearme.com',
    subject: `📊 ${businessName} - Monthly Performance Report`,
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
        .security-box { background: #fef3c7; border: 2px solid #f59e0b; padding: 20px; margin: 20px 0; border-radius: 8px; }
        .button { display: inline-block; background: #059669; color: white; padding: 12px 24px; text-decoration: none; border-radius: 6px; margin: 10px 0; font-weight: bold; }
        .button-secondary { display: inline-block; background: #6b7280; color: white; padding: 10px 20px; text-decoration: none; border-radius: 6px; margin: 5px 0; font-size: 14px; }
        .footer { text-align: center; color: #666; font-size: 0.9em; margin-top: 30px; }
        .important-note { background: #eff6ff; border-left: 4px solid #3b82f6; padding: 15px; margin: 15px 0; }
      </style>
    </head>
    <body>
      <div class="container">
        <div class="header">
          <h1>🎉 Welcome to Featured Status!</h1>
          <p>${businessName} is now featured on NextUpNearMe</p>
        </div>
        
        <p>Congratulations! Your business has been upgraded to <strong>Featured status</strong> and you now have exclusive access to your personalized business dashboard.</p>
        
        <div class="credentials">
          <h3>🔐 Your Dashboard Login Credentials</h3>
          <p><strong>Login Email:</strong> ${businessEmail}</p>
          <p><em>This is your personal email address (owner/contact email)</em></p>
          <p><strong>Temporary Password:</strong> <span style="font-family: monospace; background: #e5e7eb; padding: 2px 4px;">${loginPassword}</span></p>
          <p><strong>Dashboard URL:</strong> <a href="https://www.nextupnearme.com/business/login">https://www.nextupnearme.com/business/login</a></p>
        </div>
        
        <div class="security-box">
          <h3>🛡️ Important Security Steps</h3>
          <p><strong>Please complete these actions immediately after your first login:</strong></p>
          <ol>
            <li><strong>Change your password:</strong> The system will prompt you to create a secure password</li>
            <li><strong>Choose a strong password:</strong> At least 8 characters with uppercase, lowercase, and numbers</li>
            <li><strong>Keep your login secure:</strong> Never share your credentials with anyone</li>
          </ol>
        </div>
        
        <div class="important-note">
          <p><strong>📧 Email Address Usage:</strong> We use your personal/owner email for business account access. This ensures secure communication and account management directly with the business owner.</p>
        </div>
        
        <p>With your Featured dashboard, you can:</p>
        <ul>
          <li>📊 View real-time analytics and engagement metrics</li>
          <li>📝 Manage your listing information and upload photos</li>
          <li>🎯 Track your exclusive featured placement performance</li>
          <li>🔔 Receive notifications about customer interactions</li>
          <li>⚙️ Update account settings and change your password</li>
        </ul>
        
        <div style="text-align: center; margin: 25px 0;">
          <a href="https://www.nextupnearme.com/business/login" class="button">Access Your Dashboard Now</a>
        </div>
        
        <div class="important-note">
          <p><strong>🆘 Forgot Your Password?</strong></p>
          <p>If you ever need to reset your password, simply go to the login page and click "Forgot Password?" or visit:</p>
          <p><a href="https://www.nextupnearme.com/business/login" class="button-secondary">Password Reset Page</a></p>
        </div>
        
        <p><strong>🏆 Exclusive Status:</strong> You are the ONLY featured business in your category in your city. Make the most of this exclusive placement that puts you at the top of all search results!</p>
        
        <div class="footer">
          <p>NextUpNearMe - Connecting communities with new businesses</p>
          <p>Questions? Reply to this email or contact us at hello@nextupnearme.com</p>
          <p><a href="mailto:hello@nextupnearme.com?subject=Unsubscribe%20Request">Unsubscribe from all emails</a> | <a href="https://nextupnearme.com/contact">Contact Support</a></p>
          <p style="font-size: 0.8em; color: #999; margin-top: 10px;">
            This email was sent to ${businessEmail} because your business was upgraded to Featured status.
          </p>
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
          <p>You're now subscribed to our free monthly newsletter</p>
        </div>
        
        <div class="content">
          <p>Hi ${subscriberName},</p>
          
          <p>Thank you for subscribing to the NextUpNearMe free monthly newsletter for <strong>${cityName}</strong>!</p>
          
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
          
          <p>Your free monthly newsletter will be delivered on the 1st of every month, keeping you informed about all the new and exciting things happening in your community.</p>
          
          <p>In the meantime, feel free to explore what's already opening near you:</p>
          
          <a href="https://nextupnearme.com/city/${cityName.toLowerCase().replace(/\s+/g, '-')}" class="button">Explore ${cityName}</a>
        </div>
        
        <div class="footer">
          <p>NextUpNearMe - Connecting communities with new businesses</p>
          <p><a href="mailto:hello@nextupnearme.com?subject=Unsubscribe%20Monthly%20Digest">Unsubscribe from free monthly digest</a> | <a href="https://nextupnearme.com/contact">Contact Support</a></p>
          <p>Questions? Reply to this email or contact hello@nextupnearme.com</p>
        </div>
      </div>
    </body>
    </html>
  `;

  return sendEmail({
    to: subscriberEmail,
    from: 'hello@nextupnearme.com',
    subject: `Welcome to NextUpNearMe - ${cityName} Free Monthly Newsletter`,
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
      <title>What's Coming to ${cityName}</title>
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
          <h1>What's Coming to ${cityName}</h1>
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
          <p><a href="mailto:hello@nextupnearme.com?subject=Unsubscribe%20Monthly%20Digest">Unsubscribe from free monthly digest</a> | <a href="https://nextupnearme.com/contact">Contact Support</a></p>
          <p>This newsletter is sent on the 1st of every month</p>
        </div>
      </div>
    </body>
    </html>
  `;

  return sendEmail({
    to: subscriberEmail,
    from: 'hello@nextupnearme.com',
    subject: `What's Coming to ${cityName} ${monthYear}`,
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
          <p><a href="mailto:hello@nextupnearme.com?subject=Unsubscribe%20Request">Unsubscribe from all emails</a> | <a href="https://nextupnearme.com/contact">Contact Support</a></p>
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
          <p><a href="mailto:hello@nextupnearme.com?subject=Unsubscribe%20Request">Unsubscribe from all emails</a> | <a href="https://nextupnearme.com/contact">Contact Support</a></p>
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
              <li>Monthly performance emails</li>
            </ul>
          </div>
          
          <a href="https://nextupnearme.com/list-business?upgrade=enhanced&id=${businessId}" class="button">Unlock full details for $9.99</a>
          
          <p>Make it easy for customers to find and connect with your business. Unlock your full profile today!</p>
        </div>
        
        <div class="footer">
          <p>NextUpNearMe - Connecting communities with new businesses</p>
          <p><a href="mailto:hello@nextupnearme.com?subject=Unsubscribe%20Request">Unsubscribe from all emails</a> | <a href="https://nextupnearme.com/contact">Contact Support</a></p>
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
          <p><a href="mailto:hello@nextupnearme.com?subject=Unsubscribe%20Request">Unsubscribe from all emails</a> | <a href="https://nextupnearme.com/contact">Contact Support</a></p>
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
          <p><a href="mailto:hello@nextupnearme.com?subject=Unsubscribe%20Request">Unsubscribe from all emails</a> | <a href="https://nextupnearme.com/contact">Contact Support</a></p>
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
          <p><a href="mailto:hello@nextupnearme.com?subject=Unsubscribe%20Request">Unsubscribe from all emails</a> | <a href="https://nextupnearme.com/contact">Contact Support</a></p>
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
          <p><a href="mailto:hello@nextupnearme.com?subject=Unsubscribe%20Request">Unsubscribe from all emails</a> | <a href="https://nextupnearme.com/contact">Contact Support</a></p>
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
          <p><a href="mailto:hello@nextupnearme.com?subject=Unsubscribe%20Request">Unsubscribe from all emails</a> | <a href="https://nextupnearme.com/contact">Contact Support</a></p>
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
          <p><a href="mailto:hello@nextupnearme.com?subject=Unsubscribe%20Request">Unsubscribe from all emails</a> | <a href="https://nextupnearme.com/contact">Contact Support</a></p>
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
          <p><a href="mailto:hello@nextupnearme.com?subject=Unsubscribe%20Request">Unsubscribe from all emails</a> | <a href="https://nextupnearme.com/contact">Contact Support</a></p>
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
          <p><a href="mailto:hello@nextupnearme.com?subject=Unsubscribe%20Request">Unsubscribe from all emails</a> | <a href="https://nextupnearme.com/contact">Contact Support</a></p>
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

// ================================
// ADDITIONAL BUSINESS EMAILS (11-25)
// ================================

// 11. Listing Denied (Verification Failed)
export async function sendListingDeniedEmail(
  businessEmail: string,
  businessName: string,
  denialReason: string
): Promise<boolean> {
  const html = `
    <!DOCTYPE html>
    <html>
    <head>
      <meta charset="utf-8">
      <title>Action Required: Your Listing Couldn't Be Approved</title>
      <style>
        body { font-family: Arial, sans-serif; line-height: 1.6; color: #333; }
        .container { max-width: 600px; margin: 0 auto; padding: 20px; }
        .header { background: #dc2626; color: white; padding: 20px; text-align: center; }
        .content { padding: 20px; }
        .issues { background: #fef2f2; border: 1px solid #dc2626; padding: 15px; margin: 20px 0; border-radius: 8px; }
        .button { display: inline-block; background: #059669; color: white; padding: 12px 24px; text-decoration: none; border-radius: 6px; margin: 10px 0; }
        .footer { text-align: center; color: #666; font-size: 0.9em; margin-top: 30px; }
      </style>
    </head>
    <body>
      <div class="container">
        <div class="header">
          <h1>⚠️ Listing Review Required</h1>
        </div>
        
        <div class="content">
          <p>Hello ${businessName},</p>
          
          <p>Thank you for submitting your business to NextUpNearMe. Unfortunately, we could not approve your listing due to incomplete or inaccurate information.</p>
          
          <div class="issues">
            <h4>Issue Identified:</h4>
            <p>${denialReason}</p>
            
            <h4>👉 Common issues to check:</h4>
            <ul>
              <li>Incorrect or missing opening date</li>
              <li>Incomplete address</li>
              <li>Missing business type or description</li>
            </ul>
          </div>
          
          <p>Once corrected, resubmit for approval and our team will review again.</p>
          
          <a href="https://nextupnearme.com/list-business" class="button">Update My Listing</a>
          
          <p>If you have questions about this review, please contact our support team.</p>
        </div>
        
        <div class="footer">
          <p>NextUpNearMe - Connecting communities with new businesses</p>
          <p><a href="mailto:hello@nextupnearme.com?subject=Unsubscribe%20Request">Unsubscribe from all emails</a> | <a href="https://nextupnearme.com/contact">Contact Support</a></p>
        </div>
      </div>
    </body>
    </html>
  `;

  return sendEmail({
    to: businessEmail,
    from: 'hello@nextupnearme.com',
    subject: 'Action Required: Your Listing Couldn\'t Be Approved',
    html,
  });
}

// 12. Listing Expiring Soon (Business)
export async function sendListingExpiringSoonEmail(
  businessEmail: string,
  businessName: string,
  daysUntilExpiry: number
): Promise<boolean> {
  const html = `
    <!DOCTYPE html>
    <html>
    <head>
      <meta charset="utf-8">
      <title>Your Free Listing is Expiring Soon — Don't Lose Visibility</title>
      <style>
        body { font-family: Arial, sans-serif; line-height: 1.6; color: #333; }
        .container { max-width: 600px; margin: 0 auto; padding: 20px; }
        .header { background: #f59e0b; color: white; padding: 20px; text-align: center; }
        .content { padding: 20px; }
        .warning { background: #fef3c7; border: 1px solid #f59e0b; padding: 15px; margin: 20px 0; border-radius: 8px; }
        .upgrade-box { background: #e0f2fe; border: 2px solid #0369a1; padding: 20px; margin: 20px 0; border-radius: 8px; }
        .button { display: inline-block; background: #0369a1; color: white; padding: 12px 24px; text-decoration: none; border-radius: 6px; margin: 10px 0; }
        .footer { text-align: center; color: #666; font-size: 0.9em; margin-top: 30px; }
      </style>
    </head>
    <body>
      <div class="container">
        <div class="header">
          <h1>⏰ Don't Lose Your Visibility</h1>
        </div>
        
        <div class="content">
          <p>Hi ${businessName},</p>
          
          <div class="warning">
            <p><strong>⚠️ Your free listing is set to expire in ${daysUntilExpiry} days.</strong></p>
            <p>Businesses stay visible for 30 days after their opening date.</p>
          </div>
          
          <p>To continue reaching customers in your city:</p>
          <ul>
            <li>Upgrade to Enhanced for extended visibility</li>
            <li>Add your business to the Recently Opened section</li>
          </ul>
          
          <div class="upgrade-box">
            <h4 style="color: #0369a1;">🚀 Keep Growing - Upgrade to Enhanced $9.99</h4>
            <p>✅ Show your phone, email & website to customers<br>
            ✅ Full address with interactive map<br>
            ✅ Social media links<br>
            ✅ Launch promotions & special offers</p>
            <a href="https://nextupnearme.com/list-business?upgrade=basic" class="button">Upgrade to Enhanced - $9.99</a>
          </div>
          
          <p>Don't lose your spot — keep your audience growing!</p>
        </div>
        
        <div class="footer">
          <p>NextUpNearMe Team</p>
          <p><a href="mailto:hello@nextupnearme.com?subject=Unsubscribe%20Request">Unsubscribe from all emails</a> | <a href="https://nextupnearme.com/contact">Contact Support</a></p>
        </div>
      </div>
    </body>
    </html>
  `;

  return sendEmail({
    to: businessEmail,
    from: 'hello@nextupnearme.com',
    subject: 'Your Free Listing is Expiring Soon — Don\'t Lose Visibility',
    html,
  });
}

// 13. Listing Expired (Business Archive Notice)
export async function sendListingExpiredEmail(
  businessEmail: string,
  businessName: string
): Promise<boolean> {
  const html = `
    <!DOCTYPE html>
    <html>
    <head>
      <meta charset="utf-8">
      <title>Your Business Listing Has Expired</title>
      <style>
        body { font-family: Arial, sans-serif; line-height: 1.6; color: #333; }
        .container { max-width: 600px; margin: 0 auto; padding: 20px; }
        .header { background: #6b7280; color: white; padding: 20px; text-align: center; }
        .content { padding: 20px; }
        .archived-notice { background: #f3f4f6; border: 1px solid #6b7280; padding: 15px; margin: 20px 0; border-radius: 8px; }
        .reactivate-box { background: #f0fdf4; border: 2px solid #059669; padding: 20px; margin: 20px 0; border-radius: 8px; }
        .button { display: inline-block; background: #059669; color: white; padding: 12px 24px; text-decoration: none; border-radius: 6px; margin: 10px 0; }
        .footer { text-align: center; color: #666; font-size: 0.9em; margin-top: 30px; }
      </style>
    </head>
    <body>
      <div class="container">
        <div class="header">
          <h1>📁 Listing Archived</h1>
        </div>
        
        <div class="content">
          <p>Hello ${businessName},</p>
          
          <div class="archived-notice">
            <p><strong>Your free listing has now expired and is archived.</strong></p>
            <p>Your business information is preserved but no longer appears in active search results.</p>
          </div>
          
          <p>But good news — you can still:</p>
          <ul>
            <li>Upgrade to Featured for renewed visibility</li>
            <li>Appear in the "Recently Opened" section</li>
            <li>Add new locations or promotions anytime</li>
          </ul>
          
          <div class="reactivate-box">
            <h4 style="color: #059669;">🎯 Reactivate Your Listing</h4>
            <p>Keep your business in front of local customers with enhanced visibility and customer contact features.</p>
            <a href="https://nextupnearme.com/renew" class="button">Reactivate My Listing</a>
          </div>
        </div>
        
        <div class="footer">
          <p>NextUpNearMe Team</p>
          <p><a href="mailto:hello@nextupnearme.com?subject=Unsubscribe%20Request">Unsubscribe from all emails</a> | <a href="https://nextupnearme.com/contact">Contact Support</a></p>
        </div>
      </div>
    </body>
    </html>
  `;

  return sendEmail({
    to: businessEmail,
    from: 'hello@nextupnearme.com',
    subject: 'Your Business Listing Has Expired',
    html,
  });
}

// 14. Featured Slot Claimed Confirmation
export async function sendFeaturedSlotClaimedEmail(
  businessEmail: string,
  businessName: string,
  dashboardUrl: string
): Promise<boolean> {
  const html = `
    <!DOCTYPE html>
    <html>
    <head>
      <meta charset="utf-8">
      <title>You've Secured Your Featured Spot!</title>
      <style>
        body { font-family: Arial, sans-serif; line-height: 1.6; color: #333; }
        .container { max-width: 600px; margin: 0 auto; padding: 20px; }
        .header { background: #059669; color: white; padding: 20px; text-align: center; }
        .content { padding: 20px; }
        .celebration { background: #f0fdf4; border: 2px solid #059669; padding: 20px; margin: 20px 0; border-radius: 8px; text-align: center; }
        .perks { background: #fffbeb; border: 1px solid #f59e0b; padding: 15px; margin: 20px 0; border-radius: 8px; }
        .button { display: inline-block; background: #059669; color: white; padding: 12px 24px; text-decoration: none; border-radius: 6px; margin: 10px 0; }
        .footer { text-align: center; color: #666; font-size: 0.9em; margin-top: 30px; }
      </style>
    </head>
    <body>
      <div class="container">
        <div class="header">
          <h1>🎉 Featured Status Secured!</h1>
        </div>
        
        <div class="content">
          <div class="celebration">
            <h2>Congratulations ${businessName}! 🎉</h2>
            <p>Your Featured Listing is now live and prioritized in search results for your business type.</p>
          </div>
          
          <div class="perks">
            <h4>Perks you now enjoy:</h4>
            <ul>
              <li><strong>Priority placement</strong> within your subcategory</li>
              <li><strong>City-wide spotlight</strong> on your Opening Day</li>
              <li><strong>Exclusive insights</strong> in your dashboard</li>
              <li><strong>Enhanced visibility</strong> for 30 days</li>
            </ul>
          </div>
          
          <a href="${dashboardUrl}" class="button">View My Featured Listing</a>
          
          <p>Thank you for choosing NextUpNearMe — we're excited to showcase your launch!</p>
        </div>
        
        <div class="footer">
          <p>The NextUpNearMe Team</p>
        </div>
      </div>
    </body>
    </html>
  `;

  return sendEmail({
    to: businessEmail,
    from: 'hello@nextupnearme.com',
    subject: 'You\'ve Secured Your Featured Spot!',
    html,
  });
}

// 15. Featured Slot Waitlist Confirmation
export async function sendFeaturedSlotWaitlistEmail(
  businessEmail: string,
  businessName: string
): Promise<boolean> {
  const html = `
    <!DOCTYPE html>
    <html>
    <head>
      <meta charset="utf-8">
      <title>You're on the Priority Notification List</title>
      <style>
        body { font-family: Arial, sans-serif; line-height: 1.6; color: #333; }
        .container { max-width: 600px; margin: 0 auto; padding: 20px; }
        .header { background: #3b82f6; color: white; padding: 20px; text-align: center; }
        .content { padding: 20px; }
        .waitlist-info { background: #eff6ff; border: 2px solid #3b82f6; padding: 20px; margin: 20px 0; border-radius: 8px; }
        .button { display: inline-block; background: #3b82f6; color: white; padding: 12px 24px; text-decoration: none; border-radius: 6px; margin: 10px 0; }
        .footer { text-align: center; color: #666; font-size: 0.9em; margin-top: 30px; }
      </style>
    </head>
    <body>
      <div class="container">
        <div class="header">
          <h1>📋 Priority List Confirmed</h1>
        </div>
        
        <div class="content">
          <p>Hi ${businessName},</p>
          
          <p>All Featured slots in your city are currently filled. You've been added to our Priority Notification List.</p>
          
          <div class="waitlist-info">
            <h4>What happens next:</h4>
            <ul>
              <li><strong>Immediate notification</strong> when a slot opens</li>
              <li><strong>15-minute priority window</strong> to claim before it's released to others</li>
              <li><strong>First in line</strong> for the next available Featured spot</li>
            </ul>
          </div>
          
          <p>As soon as a slot opens, we'll alert you immediately. You'll have a short time window to claim before it's released to others.</p>
          
          <a href="https://nextupnearme.com/waitlist" class="button">Manage My Preferences</a>
          
          <p>Thanks for your patience — you're next in line!</p>
        </div>
        
        <div class="footer">
          <p>NextUpNearMe Team</p>
          <p><a href="mailto:hello@nextupnearme.com?subject=Unsubscribe%20Request">Unsubscribe from all emails</a> | <a href="https://nextupnearme.com/contact">Contact Support</a></p>
        </div>
      </div>
    </body>
    </html>
  `;

  return sendEmail({
    to: businessEmail,
    from: 'hello@nextupnearme.com',
    subject: 'You\'re on the Priority Notification List',
    html,
  });
}

// 16. Featured Slot Available (Waitlist Alert)
export async function sendFeaturedSlotAvailableEmail(
  businessEmail: string,
  businessName: string,
  cityName: string,
  category: string
): Promise<boolean> {
  const html = `
    <!DOCTYPE html>
    <html>
    <head>
      <meta charset="utf-8">
      <title>🚨 Featured Slot Now Open — Claim Yours Fast</title>
      <style>
        body { font-family: Arial, sans-serif; line-height: 1.6; color: #333; }
        .container { max-width: 600px; margin: 0 auto; padding: 20px; }
        .header { background: #dc2626; color: white; padding: 20px; text-align: center; }
        .content { padding: 20px; }
        .urgent { background: #fef2f2; border: 2px solid #dc2626; padding: 20px; margin: 20px 0; border-radius: 8px; text-align: center; }
        .benefits { background: #f0fdf4; border: 1px solid #059669; padding: 15px; margin: 20px 0; border-radius: 8px; }
        .button { display: inline-block; background: #dc2626; color: white; padding: 15px 30px; text-decoration: none; border-radius: 6px; margin: 10px 0; font-weight: bold; }
        .footer { text-align: center; color: #666; font-size: 0.9em; margin-top: 30px; }
      </style>
    </head>
    <body>
      <div class="container">
        <div class="header">
          <h1>🚨 Featured Slot Available!</h1>
        </div>
        
        <div class="content">
          <p>Good news ${businessName}!</p>
          
          <div class="urgent">
            <h3>⏰ URGENT: Limited Time Offer</h3>
            <p><strong>A Featured slot just opened in ${category} for ${cityName}.</strong></p>
            <p>As a waitlisted business, you have priority access to claim it now.</p>
            <p><strong>Act quickly — this spot is only held for 15 minutes.</strong></p>
          </div>
          
          <div class="benefits">
            <h4>Click below to secure your slot:</h4>
            <ul>
              <li><strong>Exclusive placement</strong> in your subcategory</li>
              <li><strong>City-wide opening day blast</strong></li>
              <li><strong>Increased local visibility</strong></li>
            </ul>
          </div>
          
          <div style="text-align: center;">
            <a href="https://nextupnearme.com/upgrade" class="button">Claim My Slot Now</a>
          </div>
          
          <p style="text-align: center; color: #dc2626; font-weight: bold;">Timer expires in 15 minutes!</p>
        </div>
        
        <div class="footer">
          <p>NextUpNearMe Team</p>
          <p><a href="mailto:hello@nextupnearme.com?subject=Unsubscribe%20Request">Unsubscribe from all emails</a> | <a href="https://nextupnearme.com/contact">Contact Support</a></p>
        </div>
      </div>
    </body>
    </html>
  `;

  return sendEmail({
    to: businessEmail,
    from: 'hello@nextupnearme.com',
    subject: '🚨 Featured Slot Now Open — Claim Yours Fast',
    html,
  });
}

// 17. Payment Confirmation (Featured Upgrade)
export async function sendPaymentConfirmationEmail(
  businessEmail: string,
  businessName: string,
  amount: number,
  dashboardUrl: string
): Promise<boolean> {
  const html = `
    <!DOCTYPE html>
    <html>
    <head>
      <meta charset="utf-8">
      <title>Payment Received — Your Featured Listing is Active</title>
      <style>
        body { font-family: Arial, sans-serif; line-height: 1.6; color: #333; }
        .container { max-width: 600px; margin: 0 auto; padding: 20px; }
        .header { background: #059669; color: white; padding: 20px; text-align: center; }
        .content { padding: 20px; }
        .confirmation { background: #f0fdf4; border: 2px solid #059669; padding: 20px; margin: 20px 0; border-radius: 8px; text-align: center; }
        .benefits { background: #fffbeb; border: 1px solid #f59e0b; padding: 15px; margin: 20px 0; border-radius: 8px; }
        .button { display: inline-block; background: #059669; color: white; padding: 12px 24px; text-decoration: none; border-radius: 6px; margin: 10px 0; }
        .footer { text-align: center; color: #666; font-size: 0.9em; margin-top: 30px; }
      </style>
    </head>
    <body>
      <div class="container">
        <div class="header">
          <h1>✅ Payment Confirmed</h1>
        </div>
        
        <div class="content">
          <p>Hello ${businessName},</p>
          
          <div class="confirmation">
            <h3>Payment Successfully Processed</h3>
            <p><strong>Amount: $${amount.toFixed(2)}</strong></p>
            <p>Your Featured Listing is now live and fully active!</p>
          </div>
          
          <div class="benefits">
            <h4>You'll receive:</h4>
            <ul>
              <li><strong>Dashboard performance report</strong></li>
              <li><strong>City-wide blast</strong> on your opening day</li>
              <li><strong>Premium placement</strong> in your business type</li>
            </ul>
          </div>
          
          <a href="${dashboardUrl}" class="button">View My Dashboard</a>
          
          <p>Thank you for your payment. We're excited to help showcase your business launch!</p>
        </div>
        
        <div class="footer">
          <p>NextUpNearMe Team</p>
          <p><a href="mailto:hello@nextupnearme.com?subject=Unsubscribe%20Request">Unsubscribe from all emails</a> | <a href="https://nextupnearme.com/contact">Contact Support</a></p>
        </div>
      </div>
    </body>
    </html>
  `;

  return sendEmail({
    to: businessEmail,
    from: 'hello@nextupnearme.com',
    subject: 'Payment Received — Your Featured Listing is Active',
    html,
  });
}

// 18. Payment Failed / Retry Request
export async function sendPaymentFailedEmail(
  businessEmail: string,
  businessName: string
): Promise<boolean> {
  const html = `
    <!DOCTYPE html>
    <html>
    <head>
      <meta charset="utf-8">
      <title>⚠️ Action Required: Payment Failed</title>
      <style>
        body { font-family: Arial, sans-serif; line-height: 1.6; color: #333; }
        .container { max-width: 600px; margin: 0 auto; padding: 20px; }
        .header { background: #dc2626; color: white; padding: 20px; text-align: center; }
        .content { padding: 20px; }
        .warning { background: #fef2f2; border: 2px solid #dc2626; padding: 20px; margin: 20px 0; border-radius: 8px; }
        .button { display: inline-block; background: #dc2626; color: white; padding: 12px 24px; text-decoration: none; border-radius: 6px; margin: 10px 0; }
        .footer { text-align: center; color: #666; font-size: 0.9em; margin-top: 30px; }
      </style>
    </head>
    <body>
      <div class="container">
        <div class="header">
          <h1>⚠️ Payment Issue</h1>
        </div>
        
        <div class="content">
          <p>Hi ${businessName},</p>
          
          <div class="warning">
            <h4>Payment Could Not Be Processed</h4>
            <p>We attempted to process your Featured Listing upgrade, but the payment did not go through.</p>
            <p><strong>Please update your payment details to secure your slot.</strong></p>
            <p>If left unresolved, your slot will be released to the next business on the waitlist.</p>
          </div>
          
          <p>Common payment issues:</p>
          <ul>
            <li>Insufficient funds</li>
            <li>Expired card</li>
            <li>Incorrect billing information</li>
            <li>Bank security hold</li>
          </ul>
          
          <a href="https://nextupnearme.com/billing" class="button">Retry Payment</a>
          
          <p>Thank you for your prompt attention!</p>
        </div>
        
        <div class="footer">
          <p>NextUpNearMe Team</p>
          <p><a href="mailto:hello@nextupnearme.com?subject=Unsubscribe%20Request">Unsubscribe from all emails</a> | <a href="https://nextupnearme.com/contact">Contact Support</a></p>
        </div>
      </div>
    </body>
    </html>
  `;

  return sendEmail({
    to: businessEmail,
    from: 'hello@nextupnearme.com',
    subject: '⚠️ Action Required: Payment Failed',
    html,
  });
}

// 19. Opening Day Spotlight Email (Featured)
export async function sendOpeningDaySpotlightEmail(
  businessEmail: string,
  businessName: string,
  cityName: string,
  dashboardUrl: string
): Promise<boolean> {
  const html = `
    <!DOCTYPE html>
    <html>
    <head>
      <meta charset="utf-8">
      <title>Today's the Big Day — ${businessName} Opens in ${cityName}!</title>
      <style>
        body { font-family: Arial, sans-serif; line-height: 1.6; color: #333; }
        .container { max-width: 600px; margin: 0 auto; padding: 20px; }
        .header { background: #f59e0b; color: white; padding: 20px; text-align: center; }
        .content { padding: 20px; }
        .celebration { background: #fffbeb; border: 2px solid #f59e0b; padding: 20px; margin: 20px 0; border-radius: 8px; text-align: center; }
        .spotlight { background: #fef3c7; border: 1px solid #f59e0b; padding: 15px; margin: 20px 0; border-radius: 8px; }
        .button { display: inline-block; background: #f59e0b; color: white; padding: 12px 24px; text-decoration: none; border-radius: 6px; margin: 10px 0; }
        .footer { text-align: center; color: #666; font-size: 0.9em; margin-top: 30px; }
      </style>
    </head>
    <body>
      <div class="container">
        <div class="header">
          <h1>🎉 It's Opening Day!</h1>
        </div>
        
        <div class="content">
          <div class="celebration">
            <h2>Congratulations, ${businessName}!</h2>
            <p><strong>Today is your official Opening Day, and your business is being blasted city-wide to our ${cityName} audience.</strong></p>
          </div>
          
          <div class="spotlight">
            <h4>🚀 Your Opening Day Spotlight:</h4>
            <ul>
              <li>Featured prominently on our homepage</li>
              <li>Highlighted in city-wide email alerts</li>
              <li>Priority placement in all search results</li>
              <li>Social media feature (if applicable)</li>
            </ul>
          </div>
          
          <p>You'll see increased clicks, visibility, and customer engagement today. Keep an eye on your dashboard for real-time performance data.</p>
          
          <a href="${dashboardUrl}" class="button">View My Spotlight</a>
          
          <p>Wishing you a successful launch day!</p>
        </div>
        
        <div class="footer">
          <p>The NextUpNearMe Team</p>
        </div>
      </div>
    </body>
    </html>
  `;

  return sendEmail({
    to: businessEmail,
    from: 'hello@nextupnearme.com',
    subject: `Today's the Big Day — ${businessName} Opens in ${cityName}!`,
    html,
  });
}

// 20. Featured Listing Expiring Soon
export async function sendFeaturedListingExpiringSoonEmail(
  businessEmail: string,
  businessName: string,
  daysUntilExpiry: number
): Promise<boolean> {
  const html = `
    <!DOCTYPE html>
    <html>
    <head>
      <meta charset="utf-8">
      <title>Your Featured Listing Ends in ${daysUntilExpiry} Days</title>
      <style>
        body { font-family: Arial, sans-serif; line-height: 1.6; color: #333; }
        .container { max-width: 600px; margin: 0 auto; padding: 20px; }
        .header { background: #f59e0b; color: white; padding: 20px; text-align: center; }
        .content { padding: 20px; }
        .expiry-warning { background: #fef3c7; border: 2px solid #f59e0b; padding: 20px; margin: 20px 0; border-radius: 8px; text-align: center; }
        .renew-box { background: #f0fdf4; border: 2px solid #059669; padding: 20px; margin: 20px 0; border-radius: 8px; }
        .button { display: inline-block; background: #059669; color: white; padding: 12px 24px; text-decoration: none; border-radius: 6px; margin: 10px 0; }
        .footer { text-align: center; color: #666; font-size: 0.9em; margin-top: 30px; }
      </style>
    </head>
    <body>
      <div class="container">
        <div class="header">
          <h1>⏰ Featured Status Ending Soon</h1>
        </div>
        
        <div class="content">
          <p>Hi ${businessName},</p>
          
          <div class="expiry-warning">
            <h3>Your Featured Listing expires in ${daysUntilExpiry} days</h3>
            <p>Don't lose your premium visibility and exclusive placement!</p>
          </div>
          
          <div class="renew-box">
            <h4 style="color: #059669;">🎯 Renew Your Featured Status</h4>
            <p>Keep enjoying:</p>
            <ul>
              <li>Exclusive top placement in your category</li>
              <li>Enhanced visibility to local customers</li>
              <li>Priority in all search results</li>
              <li>Business dashboard with analytics</li>
            </ul>
            <a href="https://nextupnearme.com/renew" class="button">Renew My Featured Listing</a>
          </div>
          
          <p>Don't lose your premium visibility — renew now to stay in the spotlight!</p>
        </div>
        
        <div class="footer">
          <p>NextUpNearMe Team</p>
          <p><a href="mailto:hello@nextupnearme.com?subject=Unsubscribe%20Request">Unsubscribe from all emails</a> | <a href="https://nextupnearme.com/contact">Contact Support</a></p>
        </div>
      </div>
    </body>
    </html>
  `;

  return sendEmail({
    to: businessEmail,
    from: 'hello@nextupnearme.com',
    subject: `Your Featured Listing Ends in ${daysUntilExpiry} Days`,
    html,
  });
}

// 21. Featured Listing Expired
export async function sendFeaturedListingExpiredEmail(
  businessEmail: string,
  businessName: string
): Promise<boolean> {
  const html = `
    <!DOCTYPE html>
    <html>
    <head>
      <meta charset="utf-8">
      <title>Your Featured Listing Has Ended</title>
      <style>
        body { font-family: Arial, sans-serif; line-height: 1.6; color: #333; }
        .container { max-width: 600px; margin: 0 auto; padding: 20px; }
        .header { background: #6b7280; color: white; padding: 20px; text-align: center; }
        .content { padding: 20px; }
        .expired-notice { background: #f3f4f6; border: 1px solid #6b7280; padding: 20px; margin: 20px 0; border-radius: 8px; text-align: center; }
        .renew-box { background: #f0fdf4; border: 2px solid #059669; padding: 20px; margin: 20px 0; border-radius: 8px; }
        .button { display: inline-block; background: #059669; color: white; padding: 12px 24px; text-decoration: none; border-radius: 6px; margin: 10px 0; }
        .footer { text-align: center; color: #666; font-size: 0.9em; margin-top: 30px; }
      </style>
    </head>
    <body>
      <div class="container">
        <div class="header">
          <h1>📁 Featured Period Complete</h1>
        </div>
        
        <div class="content">
          <p>Hello ${businessName},</p>
          
          <div class="expired-notice">
            <h3>Your Featured Listing has now expired</h3>
            <p>Your business is now back to standard listing visibility.</p>
          </div>
          
          <div class="renew-box">
            <h4 style="color: #059669;">🚀 Continue Your Success</h4>
            <p>Easily renew to regain your premium placement and keep driving visibility:</p>
            <ul>
              <li>Exclusive top positioning</li>
              <li>Priority in customer searches</li>
              <li>Enhanced business dashboard</li>
              <li>Continued local prominence</li>
            </ul>
            <a href="https://nextupnearme.com/renew" class="button">Renew My Featured Listing</a>
          </div>
          
          <p>Don't worry — you can easily renew to regain your premium placement and keep driving visibility.</p>
        </div>
        
        <div class="footer">
          <p>NextUpNearMe Team</p>
          <p><a href="mailto:hello@nextupnearme.com?subject=Unsubscribe%20Request">Unsubscribe from all emails</a> | <a href="https://nextupnearme.com/contact">Contact Support</a></p>
        </div>
      </div>
    </body>
    </html>
  `;

  return sendEmail({
    to: businessEmail,
    from: 'hello@nextupnearme.com',
    subject: 'Your Featured Listing Has Ended',
    html,
  });
}

// 22. Recently Opened Tag Notification
export async function sendRecentlyOpenedTagEmail(
  businessEmail: string,
  businessName: string,
  dashboardUrl: string
): Promise<boolean> {
  const html = `
    <!DOCTYPE html>
    <html>
    <head>
      <meta charset="utf-8">
      <title>Your Business is Now Tagged 'Recently Opened'</title>
      <style>
        body { font-family: Arial, sans-serif; line-height: 1.6; color: #333; }
        .container { max-width: 600px; margin: 0 auto; padding: 20px; }
        .header { background: #10b981; color: white; padding: 20px; text-align: center; }
        .content { padding: 20px; }
        .tag-notification { background: #d1fae5; border: 2px solid #10b981; padding: 20px; margin: 20px 0; border-radius: 8px; text-align: center; }
        .benefits { background: #f0fdf4; border: 1px solid #059669; padding: 15px; margin: 20px 0; border-radius: 8px; }
        .button { display: inline-block; background: #10b981; color: white; padding: 12px 24px; text-decoration: none; border-radius: 6px; margin: 10px 0; }
        .footer { text-align: center; color: #666; font-size: 0.9em; margin-top: 30px; }
      </style>
    </head>
    <body>
      <div class="container">
        <div class="header">
          <h1>🎉 Congratulations on Opening!</h1>
        </div>
        
        <div class="content">
          <div class="tag-notification">
            <h3>🏷️ You're Now "Recently Opened"</h3>
            <p><strong>${businessName} has officially opened!</strong></p>
            <p>Your listing is now highlighted with a Recently Opened tag for the next 30 days.</p>
          </div>
          
          <div class="benefits">
            <h4>Special visibility benefits:</h4>
            <ul>
              <li><strong>Fresh & New Badge:</strong> Customers see your business flagged as recently opened</li>
              <li><strong>Priority in "Just Opened" searches</strong></li>
              <li><strong>Enhanced local discovery</strong></li>
              <li><strong>30-day spotlight period</strong></li>
            </ul>
          </div>
          
          <a href="${dashboardUrl}" class="button">View My Listing</a>
          
          <p>Wishing you a successful start and many happy customers!</p>
        </div>
        
        <div class="footer">
          <p>NextUpNearMe Team</p>
          <p><a href="mailto:hello@nextupnearme.com?subject=Unsubscribe%20Request">Unsubscribe from all emails</a> | <a href="https://nextupnearme.com/contact">Contact Support</a></p>
        </div>
      </div>
    </body>
    </html>
  `;

  return sendEmail({
    to: businessEmail,
    from: 'hello@nextupnearme.com',
    subject: 'Your Business is Now Tagged \'Recently Opened\'',
    html,
  });
}

// 23. Customer Reported Incorrect Info
export async function sendCustomerReportedInfoEmail(
  businessEmail: string,
  businessName: string,
  reportReason: string
): Promise<boolean> {
  const html = `
    <!DOCTYPE html>
    <html>
    <head>
      <meta charset="utf-8">
      <title>Customer Feedback: Please Review Your Listing</title>
      <style>
        body { font-family: Arial, sans-serif; line-height: 1.6; color: #333; }
        .container { max-width: 600px; margin: 0 auto; padding: 20px; }
        .header { background: #f59e0b; color: white; padding: 20px; text-align: center; }
        .content { padding: 20px; }
        .report-info { background: #fef3c7; border: 1px solid #f59e0b; padding: 15px; margin: 20px 0; border-radius: 8px; }
        .action-required { background: #eff6ff; border: 2px solid #3b82f6; padding: 20px; margin: 20px 0; border-radius: 8px; }
        .button { display: inline-block; background: #3b82f6; color: white; padding: 12px 24px; text-decoration: none; border-radius: 6px; margin: 10px 0; }
        .footer { text-align: center; color: #666; font-size: 0.9em; margin-top: 30px; }
      </style>
    </head>
    <body>
      <div class="container">
        <div class="header">
          <h1>📝 Customer Feedback Received</h1>
        </div>
        
        <div class="content">
          <p>Hi ${businessName},</p>
          
          <div class="report-info">
            <h4>⚠️ Customer Report</h4>
            <p>A customer has reported that your listing information may not be correct.</p>
            <p><strong>Reported Issue:</strong> ${reportReason}</p>
          </div>
          
          <div class="action-required">
            <h4>Please Review Your Information</h4>
            <p>To maintain trust with customers and keep your business visible:</p>
            <ul>
              <li>Log in to review your listing details</li>
              <li>Verify all information is current and accurate</li>
              <li>Update any outdated details</li>
              <li>Confirm your opening date and hours</li>
            </ul>
          </div>
          
          <a href="https://nextupnearme.com/list-business" class="button">Review My Listing</a>
          
          <p>Accurate info helps build trust with customers and keeps your business visible. Thank you for keeping your listing up to date!</p>
        </div>
        
        <div class="footer">
          <p>NextUpNearMe Team</p>
          <p><a href="mailto:hello@nextupnearme.com?subject=Unsubscribe%20Request">Unsubscribe from all emails</a> | <a href="https://nextupnearme.com/contact">Contact Support</a></p>
        </div>
      </div>
    </body>
    </html>
  `;

  return sendEmail({
    to: businessEmail,
    from: 'hello@nextupnearme.com',
    subject: 'Customer Feedback: Please Review Your Listing',
    html,
  });
}

// 24. Performance Report (End of Featured Period)
export async function sendFeaturedPerformanceReportEmail(
  businessEmail: string,
  businessName: string,
  stats: {
    views: number;
    clicks: number;
    favorites: number;
    shares: number;
  }
): Promise<boolean> {
  const html = `
    <!DOCTYPE html>
    <html>
    <head>
      <meta charset="utf-8">
      <title>Your Featured Performance Report</title>
      <style>
        body { font-family: Arial, sans-serif; line-height: 1.6; color: #333; }
        .container { max-width: 600px; margin: 0 auto; padding: 20px; }
        .header { background: #6366f1; color: white; padding: 20px; text-align: center; }
        .content { padding: 20px; }
        .stats-grid { display: grid; grid-template-columns: 1fr 1fr; gap: 15px; margin: 20px 0; }
        .stat-card { background: #f8fafc; border: 1px solid #e2e8f0; padding: 15px; border-radius: 8px; text-align: center; }
        .stat-number { font-size: 2em; font-weight: bold; color: #6366f1; margin: 0; }
        .stat-label { color: #64748b; font-size: 0.9em; margin: 5px 0 0 0; }
        .summary { background: #f1f5f9; border: 1px solid #cbd5e1; padding: 20px; margin: 20px 0; border-radius: 8px; }
        .renew-box { background: #f0fdf4; border: 2px solid #059669; padding: 20px; margin: 20px 0; border-radius: 8px; }
        .button { display: inline-block; background: #059669; color: white; padding: 12px 24px; text-decoration: none; border-radius: 6px; margin: 10px 0; }
        .footer { text-align: center; color: #666; font-size: 0.9em; margin-top: 30px; }
      </style>
    </head>
    <body>
      <div class="container">
        <div class="header">
          <h1>📊 Your Featured Performance</h1>
        </div>
        
        <div class="content">
          <p>Hi ${businessName},</p>
          
          <div class="summary">
            <h3>📈 Your 30-day Featured Listing has ended. Here's how it performed:</h3>
          </div>
          
          <div class="stats-grid">
            <div class="stat-card">
              <p class="stat-number">${stats.views.toLocaleString()}</p>
              <p class="stat-label">Profile Views</p>
            </div>
            <div class="stat-card">
              <p class="stat-number">${stats.clicks.toLocaleString()}</p>
              <p class="stat-label">Click-Throughs</p>
            </div>
            <div class="stat-card">
              <p class="stat-number">${stats.favorites.toLocaleString()}</p>
              <p class="stat-label">Favorites</p>
            </div>
            <div class="stat-card">
              <p class="stat-number">${stats.shares.toLocaleString()}</p>
              <p class="stat-label">Shares</p>
            </div>
          </div>
          
          <div class="renew-box">
            <h4 style="color: #059669;">🚀 Ready to Keep Growing?</h4>
            <p>Your Featured performance shows customer interest in your business. Renew today to continue this visibility and keep attracting new customers.</p>
            <a href="https://nextupnearme.com/renew" class="button">Renew My Featured Listing</a>
          </div>
          
          <p>Thank you for being a Featured business. We hope these results help your business continue to grow!</p>
        </div>
        
        <div class="footer">
          <p>NextUpNearMe Team</p>
          <p><a href="mailto:hello@nextupnearme.com?subject=Unsubscribe%20Request">Unsubscribe from all emails</a> | <a href="https://nextupnearme.com/contact">Contact Support</a></p>
        </div>
      </div>
    </body>
    </html>
  `;

  return sendEmail({
    to: businessEmail,
    from: 'hello@nextupnearme.com',
    subject: 'Your Featured Performance Report',
    html,
  });
}

// 25. Newsletter Subscription (Business-Facing)
export async function sendBusinessNewsletterSubscriptionEmail(
  businessEmail: string,
  businessName: string
): Promise<boolean> {
  const html = `
    <!DOCTYPE html>
    <html>
    <head>
      <meta charset="utf-8">
      <title>You're Subscribed to Our Business Newsletter</title>
      <style>
        body { font-family: Arial, sans-serif; line-height: 1.6; color: #333; }
        .container { max-width: 600px; margin: 0 auto; padding: 20px; }
        .header { background: #6366f1; color: white; padding: 20px; text-align: center; }
        .content { padding: 20px; }
        .welcome { background: #eef2ff; border: 2px solid #6366f1; padding: 20px; margin: 20px 0; border-radius: 8px; text-align: center; }
        .newsletter-content { background: #f8fafc; border: 1px solid #e2e8f0; padding: 15px; margin: 20px 0; border-radius: 8px; }
        .button { display: inline-block; background: #6366f1; color: white; padding: 12px 24px; text-decoration: none; border-radius: 6px; margin: 10px 0; }
        .footer { text-align: center; color: #666; font-size: 0.9em; margin-top: 30px; }
      </style>
    </head>
    <body>
      <div class="container">
        <div class="header">
          <h1>📧 Welcome to Our Newsletter</h1>
        </div>
        
        <div class="content">
          <div class="welcome">
            <h3>Hi ${businessName}!</h3>
            <p><strong>Thanks for subscribing to the NextUpNearMe Business Newsletter.</strong></p>
          </div>
          
          <div class="newsletter-content">
            <h4>Each month, you'll get:</h4>
            <ul>
              <li><strong>Tips to maximize your listing:</strong> Best practices for visibility and engagement</li>
              <li><strong>Updates on new features:</strong> First access to new tools and capabilities</li>
              <li><strong>Local sponsorship opportunities:</strong> Featured placement and marketing options</li>
              <li><strong>Success stories:</strong> Learn from other local businesses</li>
            </ul>
          </div>
          
          <p>We're excited to share growth strategies and help your business succeed in your local market!</p>
          
          <a href="https://nextupnearme.com/resources" class="button">Explore Business Resources</a>
          
          <p>Your first newsletter will arrive at the beginning of next month. Welcome to the NextUpNearMe business community!</p>
        </div>
        
        <div class="footer">
          <p>NextUpNearMe Team</p>
          <p><a href="mailto:hello@nextupnearme.com?subject=Unsubscribe%20Request">Unsubscribe from all emails</a> | <a href="https://nextupnearme.com/contact">Contact Support</a></p>
        </div>
      </div>
    </body>
    </html>
  `;

  return sendEmail({
    to: businessEmail,
    from: 'hello@nextupnearme.com',
    subject: 'You\'re Subscribed to Our Business Newsletter',
    html,
  });
}

// ================================
// ADMIN EMAILS (1-13)
// ================================

// 1. New Free Listing Submitted
export async function sendAdminNewFreeListingEmail(
  adminEmail: string,
  businessName: string,
  cityName: string,
  category: string,
  listingId: string
): Promise<boolean> {
  const adminConsoleUrl = `https://nextupnearme.com/admin/listings/pending/${listingId}`;
  
  const html = `
    <!DOCTYPE html>
    <html>
    <head>
      <meta charset="utf-8">
      <title>New Free Listing Pending Review: ${businessName}</title>
      <style>
        body { font-family: Arial, sans-serif; line-height: 1.6; color: #333; }
        .container { max-width: 600px; margin: 0 auto; padding: 20px; }
        .header { background: #3b82f6; color: white; padding: 20px; text-align: center; }
        .content { padding: 20px; }
        .listing-info { background: #eff6ff; border: 2px solid #3b82f6; padding: 20px; margin: 20px 0; border-radius: 8px; }
        .button { display: inline-block; background: #3b82f6; color: white; padding: 12px 24px; text-decoration: none; border-radius: 6px; margin: 10px 0; }
        .footer { text-align: center; color: #666; font-size: 0.9em; margin-top: 30px; }
      </style>
    </head>
    <body>
      <div class="container">
        <div class="header">
          <h1>📋 New Listing Review Required</h1>
        </div>
        
        <div class="content">
          <p>A new free listing has been submitted to the platform and is awaiting your review.</p>
          
          <div class="listing-info">
            <h4>Listing Details:</h4>
            <p><strong>Business:</strong> ${businessName}</p>
            <p><strong>City:</strong> ${cityName}</p>
            <p><strong>Category:</strong> ${category}</p>
            <p><strong>Listing ID:</strong> ${listingId}</p>
          </div>
          
          <p>Please log into the Admin Console to review, approve, or reject this listing.</p>
          
          <a href="${adminConsoleUrl}" class="button">Review Listing</a>
        </div>
        
        <div class="footer">
          <p>NextUpNearMe Admin System</p>
        </div>
      </div>
    </body>
    </html>
  `;

  return sendEmail({
    to: adminEmail,
    from: 'admin@nextupnearme.com',
    subject: `New Free Listing Pending Review: ${businessName}`,
    html,
  });
}

// 2. New Featured Listing Purchase
export async function sendAdminNewFeaturedListingEmail(
  adminEmail: string,
  businessName: string,
  cityName: string,
  category: string,
  subcategory: string,
  listingId: string
): Promise<boolean> {
  const adminConsoleUrl = `https://nextupnearme.com/admin/listings/featured/${listingId}`;
  
  const html = `
    <!DOCTYPE html>
    <html>
    <head>
      <meta charset="utf-8">
      <title>New Featured Listing: ${businessName} (Auto-Published)</title>
      <style>
        body { font-family: Arial, sans-serif; line-height: 1.6; color: #333; }
        .container { max-width: 600px; margin: 0 auto; padding: 20px; }
        .header { background: #059669; color: white; padding: 20px; text-align: center; }
        .content { padding: 20px; }
        .featured-info { background: #f0fdf4; border: 2px solid #059669; padding: 20px; margin: 20px 0; border-radius: 8px; }
        .button { display: inline-block; background: #059669; color: white; padding: 12px 24px; text-decoration: none; border-radius: 6px; margin: 10px 0; }
        .footer { text-align: center; color: #666; font-size: 0.9em; margin-top: 30px; }
      </style>
    </head>
    <body>
      <div class="container">
        <div class="header">
          <h1>⭐ New Featured Listing</h1>
        </div>
        
        <div class="content">
          <p>${businessName} has purchased a featured slot and their listing is now live. Please review to ensure compliance and accuracy.</p>
          
          <div class="featured-info">
            <h4>Featured Slot Details:</h4>
            <p><strong>Business:</strong> ${businessName}</p>
            <p><strong>Featured Slot:</strong> ${cityName} / ${category} / ${subcategory}</p>
            <p><strong>Status:</strong> Auto-published, marked Under Review</p>
          </div>
          
          <a href="${adminConsoleUrl}" class="button">Verify Featured Listing</a>
        </div>
        
        <div class="footer">
          <p>NextUpNearMe Admin System</p>
        </div>
      </div>
    </body>
    </html>
  `;

  return sendEmail({
    to: adminEmail,
    from: 'admin@nextupnearme.com',
    subject: `New Featured Listing: ${businessName} (Auto-Published)`,
    html,
  });
}

// 3. Slot Waitlist Join
export async function sendAdminWaitlistJoinEmail(
  adminEmail: string,
  businessName: string,
  cityName: string,
  category: string,
  subcategory: string
): Promise<boolean> {
  const adminConsoleUrl = `https://nextupnearme.com/admin/waitlist/${cityName}/${category}`;
  
  const html = `
    <!DOCTYPE html>
    <html>
    <head>
      <meta charset="utf-8">
      <title>New Waitlist Join: ${businessName}</title>
      <style>
        body { font-family: Arial, sans-serif; line-height: 1.6; color: #333; }
        .container { max-width: 600px; margin: 0 auto; padding: 20px; }
        .header { background: #f59e0b; color: white; padding: 20px; text-align: center; }
        .content { padding: 20px; }
        .waitlist-info { background: #fef3c7; border: 2px solid #f59e0b; padding: 20px; margin: 20px 0; border-radius: 8px; }
        .button { display: inline-block; background: #f59e0b; color: white; padding: 12px 24px; text-decoration: none; border-radius: 6px; margin: 10px 0; }
        .footer { text-align: center; color: #666; font-size: 0.9em; margin-top: 30px; }
      </style>
    </head>
    <body>
      <div class="container">
        <div class="header">
          <h1>📋 New Waitlist Member</h1>
        </div>
        
        <div class="content">
          <p>${businessName} has joined the featured waitlist for:</p>
          
          <div class="waitlist-info">
            <h4>Waitlist Details:</h4>
            <p><strong>Business:</strong> ${businessName}</p>
            <p><strong>City:</strong> ${cityName}</p>
            <p><strong>Category/Subcategory:</strong> ${category} / ${subcategory}</p>
          </div>
          
          <p>Monitor slot availability and system alerts for waitlist management.</p>
          
          <a href="${adminConsoleUrl}" class="button">View Waitlist</a>
        </div>
        
        <div class="footer">
          <p>NextUpNearMe Admin System</p>
        </div>
      </div>
    </body>
    </html>
  `;

  return sendEmail({
    to: adminEmail,
    from: 'admin@nextupnearme.com',
    subject: `New Waitlist Join: ${businessName}`,
    html,
  });
}

// 4. Slot Availability Release
export async function sendAdminSlotAvailableEmail(
  adminEmail: string,
  cityName: string,
  category: string,
  subcategory: string,
  nextBusinessName: string
): Promise<boolean> {
  const adminConsoleUrl = `https://nextupnearme.com/admin/slots/open/${cityName}`;
  
  const html = `
    <!DOCTYPE html>
    <html>
    <head>
      <meta charset="utf-8">
      <title>Featured Slot Now Available in ${cityName}</title>
      <style>
        body { font-family: Arial, sans-serif; line-height: 1.6; color: #333; }
        .container { max-width: 600px; margin: 0 auto; padding: 20px; }
        .header { background: #10b981; color: white; padding: 20px; text-align: center; }
        .content { padding: 20px; }
        .slot-info { background: #d1fae5; border: 2px solid #10b981; padding: 20px; margin: 20px 0; border-radius: 8px; }
        .button { display: inline-block; background: #10b981; color: white; padding: 12px 24px; text-decoration: none; border-radius: 6px; margin: 10px 0; }
        .footer { text-align: center; color: #666; font-size: 0.9em; margin-top: 30px; }
      </style>
    </head>
    <body>
      <div class="container">
        <div class="header">
          <h1>🎯 Featured Slot Available</h1>
        </div>
        
        <div class="content">
          <p>A slot has opened up in ${cityName} for ${category} / ${subcategory}.</p>
          
          <div class="slot-info">
            <h4>Available Slot:</h4>
            <p><strong>City:</strong> ${cityName}</p>
            <p><strong>Category:</strong> ${category} / ${subcategory}</p>
            <p><strong>Next Waitlist Business:</strong> ${nextBusinessName}</p>
          </div>
          
          <p>The system has sent an alert to the waitlist.</p>
          
          <a href="${adminConsoleUrl}" class="button">View Available Slot</a>
        </div>
        
        <div class="footer">
          <p>NextUpNearMe Admin System</p>
        </div>
      </div>
    </body>
    </html>
  `;

  return sendEmail({
    to: adminEmail,
    from: 'admin@nextupnearme.com',
    subject: `Featured Slot Now Available in ${cityName}`,
    html,
  });
}

// 5. Listing Flagged by Customer
export async function sendAdminListingFlaggedEmail(
  adminEmail: string,
  businessName: string,
  flagReason: string,
  listingId: string
): Promise<boolean> {
  const adminConsoleUrl = `https://nextupnearme.com/admin/listings/flagged/${listingId}`;
  
  const html = `
    <!DOCTYPE html>
    <html>
    <head>
      <meta charset="utf-8">
      <title>Flagged Listing Requires Review: ${businessName}</title>
      <style>
        body { font-family: Arial, sans-serif; line-height: 1.6; color: #333; }
        .container { max-width: 600px; margin: 0 auto; padding: 20px; }
        .header { background: #dc2626; color: white; padding: 20px; text-align: center; }
        .content { padding: 20px; }
        .flag-info { background: #fef2f2; border: 2px solid #dc2626; padding: 20px; margin: 20px 0; border-radius: 8px; }
        .button { display: inline-block; background: #dc2626; color: white; padding: 12px 24px; text-decoration: none; border-radius: 6px; margin: 10px 0; }
        .footer { text-align: center; color: #666; font-size: 0.9em; margin-top: 30px; }
      </style>
    </head>
    <body>
      <div class="container">
        <div class="header">
          <h1>🚨 Listing Flagged</h1>
        </div>
        
        <div class="content">
          <p>A customer has reported this listing for review. Please investigate and update if necessary.</p>
          
          <div class="flag-info">
            <h4>Flag Details:</h4>
            <p><strong>Business:</strong> ${businessName}</p>
            <p><strong>Reported Issue:</strong> ${flagReason}</p>
            <p><strong>Listing ID:</strong> ${listingId}</p>
          </div>
          
          <p>Please review and update if necessary.</p>
          
          <a href="${adminConsoleUrl}" class="button">Review Flagged Listing</a>
        </div>
        
        <div class="footer">
          <p>NextUpNearMe Admin System</p>
        </div>
      </div>
    </body>
    </html>
  `;

  return sendEmail({
    to: adminEmail,
    from: 'admin@nextupnearme.com',
    subject: `Flagged Listing Requires Review: ${businessName}`,
    html,
  });
}

// 6. Abandoned Submission
export async function sendAdminAbandonedSubmissionEmail(
  adminEmail: string,
  businessName: string,
  cityName: string
): Promise<boolean> {
  const adminConsoleUrl = `https://nextupnearme.com/admin/submissions/abandoned`;
  
  const html = `
    <!DOCTYPE html>
    <html>
    <head>
      <meta charset="utf-8">
      <title>Business Submission Abandoned: ${businessName}</title>
      <style>
        body { font-family: Arial, sans-serif; line-height: 1.6; color: #333; }
        .container { max-width: 600px; margin: 0 auto; padding: 20px; }
        .header { background: #6b7280; color: white; padding: 20px; text-align: center; }
        .content { padding: 20px; }
        .abandoned-info { background: #f3f4f6; border: 2px solid #6b7280; padding: 20px; margin: 20px 0; border-radius: 8px; }
        .button { display: inline-block; background: #6b7280; color: white; padding: 12px 24px; text-decoration: none; border-radius: 6px; margin: 10px 0; }
        .footer { text-align: center; color: #666; font-size: 0.9em; margin-top: 30px; }
      </style>
    </head>
    <body>
      <div class="container">
        <div class="header">
          <h1>📝 Abandoned Submission</h1>
        </div>
        
        <div class="content">
          <p>A business has abandoned their listing form.</p>
          
          <div class="abandoned-info">
            <h4>Abandoned Details:</h4>
            <p><strong>Business Name:</strong> ${businessName}</p>
            <p><strong>City:</strong> ${cityName}</p>
          </div>
          
          <p>Consider reaching out or triggering automated reminder campaigns.</p>
          
          <a href="${adminConsoleUrl}" class="button">View Abandoned Submissions</a>
        </div>
        
        <div class="footer">
          <p>NextUpNearMe Admin System</p>
        </div>
      </div>
    </body>
    </html>
  `;

  return sendEmail({
    to: adminEmail,
    from: 'admin@nextupnearme.com',
    subject: `Business Submission Abandoned: ${businessName}`,
    html,
  });
}

// 7. City Pre-Launch Interest
export async function sendAdminCityPreLaunchEmail(
  adminEmail: string,
  cityName: string,
  newSignups: number,
  totalSignups: number
): Promise<boolean> {
  const adminConsoleUrl = `https://nextupnearme.com/admin/cities/prelaunch/${cityName}`;
  
  const html = `
    <!DOCTYPE html>
    <html>
    <head>
      <meta charset="utf-8">
      <title>New Pre-Launch Signups in ${cityName}</title>
      <style>
        body { font-family: Arial, sans-serif; line-height: 1.6; color: #333; }
        .container { max-width: 600px; margin: 0 auto; padding: 20px; }
        .header { background: #8b5cf6; color: white; padding: 20px; text-align: center; }
        .content { padding: 20px; }
        .signup-info { background: #f3e8ff; border: 2px solid #8b5cf6; padding: 20px; margin: 20px 0; border-radius: 8px; }
        .button { display: inline-block; background: #8b5cf6; color: white; padding: 12px 24px; text-decoration: none; border-radius: 6px; margin: 10px 0; }
        .footer { text-align: center; color: #666; font-size: 0.9em; margin-top: 30px; }
      </style>
    </head>
    <body>
      <div class="container">
        <div class="header">
          <h1>🚀 Pre-Launch Interest</h1>
        </div>
        
        <div class="content">
          <p>${newSignups} new users signed up for launch notifications in ${cityName}.</p>
          
          <div class="signup-info">
            <h4>Signup Summary:</h4>
            <p><strong>New Signups:</strong> ${newSignups}</p>
            <p><strong>Total Interest:</strong> ${totalSignups}</p>
            <p><strong>City:</strong> ${cityName}</p>
          </div>
          
          <a href="${adminConsoleUrl}" class="button">View Pre-Launch Signups</a>
        </div>
        
        <div class="footer">
          <p>NextUpNearMe Admin System</p>
        </div>
      </div>
    </body>
    </html>
  `;

  return sendEmail({
    to: adminEmail,
    from: 'admin@nextupnearme.com',
    subject: `New Pre-Launch Signups in ${cityName}`,
    html,
  });
}

// 8. City Launch Threshold Reached
export async function sendAdminCityLaunchThresholdEmail(
  adminEmail: string,
  cityName: string,
  totalSignups: number
): Promise<boolean> {
  const adminConsoleUrl = `https://nextupnearme.com/admin/cities/manage/${cityName}`;
  
  const html = `
    <!DOCTYPE html>
    <html>
    <head>
      <meta charset="utf-8">
      <title>Launch Ready: ${cityName} Has Reached Threshold</title>
      <style>
        body { font-family: Arial, sans-serif; line-height: 1.6; color: #333; }
        .container { max-width: 600px; margin: 0 auto; padding: 20px; }
        .header { background: #059669; color: white; padding: 20px; text-align: center; }
        .content { padding: 20px; }
        .launch-ready { background: #f0fdf4; border: 2px solid #059669; padding: 20px; margin: 20px 0; border-radius: 8px; text-align: center; }
        .button { display: inline-block; background: #059669; color: white; padding: 12px 24px; text-decoration: none; border-radius: 6px; margin: 10px 0; }
        .footer { text-align: center; color: #666; font-size: 0.9em; margin-top: 30px; }
      </style>
    </head>
    <body>
      <div class="container">
        <div class="header">
          <h1>🎯 Launch Threshold Reached!</h1>
        </div>
        
        <div class="content">
          <div class="launch-ready">
            <h3>${cityName} now has enough interest (${totalSignups} signups) to launch.</h3>
            <p>Please mark the city as launched in the Admin Console and trigger the launch campaign.</p>
          </div>
          
          <a href="${adminConsoleUrl}" class="button">Mark City Launched</a>
        </div>
        
        <div class="footer">
          <p>NextUpNearMe Admin System</p>
        </div>
      </div>
    </body>
    </html>
  `;

  return sendEmail({
    to: adminEmail,
    from: 'admin@nextupnearme.com',
    subject: `Launch Ready: ${cityName} Has Reached Threshold`,
    html,
  });
}

// 9. Sponsored Category Purchase
export async function sendAdminSponsoredCategoryEmail(
  adminEmail: string,
  businessName: string,
  category: string,
  startDate: string,
  endDate: string
): Promise<boolean> {
  const adminConsoleUrl = `https://nextupnearme.com/admin/sponsorships/${category}`;
  
  const html = `
    <!DOCTYPE html>
    <html>
    <head>
      <meta charset="utf-8">
      <title>New Category Sponsorship: ${businessName}</title>
      <style>
        body { font-family: Arial, sans-serif; line-height: 1.6; color: #333; }
        .container { max-width: 600px; margin: 0 auto; padding: 20px; }
        .header { background: #f59e0b; color: white; padding: 20px; text-align: center; }
        .content { padding: 20px; }
        .sponsorship-info { background: #fef3c7; border: 2px solid #f59e0b; padding: 20px; margin: 20px 0; border-radius: 8px; }
        .button { display: inline-block; background: #f59e0b; color: white; padding: 12px 24px; text-decoration: none; border-radius: 6px; margin: 10px 0; }
        .footer { text-align: center; color: #666; font-size: 0.9em; margin-top: 30px; }
      </style>
    </head>
    <body>
      <div class="container">
        <div class="header">
          <h1>💰 New Category Sponsorship</h1>
        </div>
        
        <div class="content">
          <p>${businessName} has purchased sponsorship for: ${category}.</p>
          
          <div class="sponsorship-info">
            <h4>Sponsorship Details:</h4>
            <p><strong>Business:</strong> ${businessName}</p>
            <p><strong>Category:</strong> ${category}</p>
            <p><strong>Start Date:</strong> ${startDate}</p>
            <p><strong>End Date:</strong> ${endDate}</p>
          </div>
          
          <a href="${adminConsoleUrl}" class="button">Review Sponsorship</a>
        </div>
        
        <div class="footer">
          <p>NextUpNearMe Admin System</p>
        </div>
      </div>
    </body>
    </html>
  `;

  return sendEmail({
    to: adminEmail,
    from: 'admin@nextupnearme.com',
    subject: `New Category Sponsorship: ${businessName}`,
    html,
  });
}

// 10. Sponsorship Renewal Reminder
export async function sendAdminSponsorshipRenewalEmail(
  adminEmail: string,
  businessName: string,
  endDate: string
): Promise<boolean> {
  const adminConsoleUrl = `https://nextupnearme.com/admin/sponsorships/expiring`;
  
  const html = `
    <!DOCTYPE html>
    <html>
    <head>
      <meta charset="utf-8">
      <title>Sponsorship Expiring Soon: ${businessName}</title>
      <style>
        body { font-family: Arial, sans-serif; line-height: 1.6; color: #333; }
        .container { max-width: 600px; margin: 0 auto; padding: 20px; }
        .header { background: #f59e0b; color: white; padding: 20px; text-align: center; }
        .content { padding: 20px; }
        .expiry-warning { background: #fef3c7; border: 2px solid #f59e0b; padding: 20px; margin: 20px 0; border-radius: 8px; }
        .button { display: inline-block; background: #f59e0b; color: white; padding: 12px 24px; text-decoration: none; border-radius: 6px; margin: 10px 0; }
        .footer { text-align: center; color: #666; font-size: 0.9em; margin-top: 30px; }
      </style>
    </head>
    <body>
      <div class="container">
        <div class="header">
          <h1>⏰ Sponsorship Expiring</h1>
        </div>
        
        <div class="content">
          <div class="expiry-warning">
            <h4>Sponsorship Renewal Required</h4>
            <p><strong>Business:</strong> ${businessName}</p>
            <p><strong>Expiration Date:</strong> ${endDate}</p>
            <p>The category sponsorship by ${businessName} will expire on ${endDate}.</p>
          </div>
          
          <p>Consider outreach to confirm renewal.</p>
          
          <a href="${adminConsoleUrl}" class="button">View Expiring Sponsorships</a>
        </div>
        
        <div class="footer">
          <p>NextUpNearMe Admin System</p>
        </div>
      </div>
    </body>
    </html>
  `;

  return sendEmail({
    to: adminEmail,
    from: 'admin@nextupnearme.com',
    subject: `Sponsorship Expiring Soon: ${businessName}`,
    html,
  });
}

// 11. AI Assistant Flow Alert
export async function sendAdminAIFlowErrorEmail(
  adminEmail: string,
  flowName: string
): Promise<boolean> {
  const adminConsoleUrl = `https://nextupnearme.com/admin/ai/logs/${flowName}`;
  
  const html = `
    <!DOCTYPE html>
    <html>
    <head>
      <meta charset="utf-8">
      <title>AI Assistant Flow Error: ${flowName}</title>
      <style>
        body { font-family: Arial, sans-serif; line-height: 1.6; color: #333; }
        .container { max-width: 600px; margin: 0 auto; padding: 20px; }
        .header { background: #dc2626; color: white; padding: 20px; text-align: center; }
        .content { padding: 20px; }
        .error-info { background: #fef2f2; border: 2px solid #dc2626; padding: 20px; margin: 20px 0; border-radius: 8px; }
        .button { display: inline-block; background: #dc2626; color: white; padding: 12px 24px; text-decoration: none; border-radius: 6px; margin: 10px 0; }
        .footer { text-align: center; color: #666; font-size: 0.9em; margin-top: 30px; }
      </style>
    </head>
    <body>
      <div class="container">
        <div class="header">
          <h1>🤖 AI Assistant Error</h1>
        </div>
        
        <div class="content">
          <div class="error-info">
            <h4>Flow Error Detected</h4>
            <p>The AI Assistant encountered an error in the <strong>${flowName}</strong> workflow.</p>
            <p>Logs available for review in the Admin Console.</p>
          </div>
          
          <a href="${adminConsoleUrl}" class="button">Review Flow Logs</a>
        </div>
        
        <div class="footer">
          <p>NextUpNearMe Admin System</p>
        </div>
      </div>
    </body>
    </html>
  `;

  return sendEmail({
    to: adminEmail,
    from: 'admin@nextupnearme.com',
    subject: `AI Assistant Flow Error: ${flowName}`,
    html,
  });
}

// 12. Revenue Report Ready
export async function sendAdminRevenueReportEmail(
  adminEmail: string,
  dateRange: string,
  featuredAmount: number,
  sponsorshipsAmount: number,
  otherAmount: number
): Promise<boolean> {
  const adminConsoleUrl = `https://nextupnearme.com/admin/reports/revenue`;
  
  const html = `
    <!DOCTYPE html>
    <html>
    <head>
      <meta charset="utf-8">
      <title>Weekly Revenue Report – ${dateRange}</title>
      <style>
        body { font-family: Arial, sans-serif; line-height: 1.6; color: #333; }
        .container { max-width: 600px; margin: 0 auto; padding: 20px; }
        .header { background: #059669; color: white; padding: 20px; text-align: center; }
        .content { padding: 20px; }
        .revenue-breakdown { background: #f0fdf4; border: 2px solid #059669; padding: 20px; margin: 20px 0; border-radius: 8px; }
        .revenue-item { display: flex; justify-content: space-between; margin: 10px 0; padding: 8px 0; border-bottom: 1px solid #d1fae5; }
        .button { display: inline-block; background: #059669; color: white; padding: 12px 24px; text-decoration: none; border-radius: 6px; margin: 10px 0; }
        .footer { text-align: center; color: #666; font-size: 0.9em; margin-top: 30px; }
      </style>
    </head>
    <body>
      <div class="container">
        <div class="header">
          <h1>📊 Weekly Revenue Report</h1>
          <p>${dateRange}</p>
        </div>
        
        <div class="content">
          <p>Your revenue breakdown is ready:</p>
          
          <div class="revenue-breakdown">
            <h4>Revenue Summary:</h4>
            <div class="revenue-item">
              <span><strong>Featured Listings:</strong></span>
              <span><strong>$${featuredAmount.toFixed(2)}</strong></span>
            </div>
            <div class="revenue-item">
              <span><strong>Sponsorships:</strong></span>
              <span><strong>$${sponsorshipsAmount.toFixed(2)}</strong></span>
            </div>
            <div class="revenue-item">
              <span><strong>Upsells/Other:</strong></span>
              <span><strong>$${otherAmount.toFixed(2)}</strong></span>
            </div>
            <div class="revenue-item" style="border-top: 2px solid #059669; border-bottom: none; font-size: 1.2em;">
              <span><strong>Total Revenue:</strong></span>
              <span><strong>$${(featuredAmount + sponsorshipsAmount + otherAmount).toFixed(2)}</strong></span>
            </div>
          </div>
          
          <p>Download full CSV or view analytics dashboard.</p>
          
          <a href="${adminConsoleUrl}" class="button">View Revenue Report</a>
        </div>
        
        <div class="footer">
          <p>NextUpNearMe Admin System</p>
        </div>
      </div>
    </body>
    </html>
  `;

  return sendEmail({
    to: adminEmail,
    from: 'admin@nextupnearme.com',
    subject: `Weekly Revenue Report – ${dateRange}`,
    html,
  });
}

// 13. Listing Expiration Alert
export async function sendAdminListingExpirationEmail(
  adminEmail: string,
  businessName: string,
  listingId: string
): Promise<boolean> {
  const adminConsoleUrl = `https://nextupnearme.com/admin/listings/archived`;
  
  const html = `
    <!DOCTYPE html>
    <html>
    <head>
      <meta charset="utf-8">
      <title>Listing Expired: ${businessName}</title>
      <style>
        body { font-family: Arial, sans-serif; line-height: 1.6; color: #333; }
        .container { max-width: 600px; margin: 0 auto; padding: 20px; }
        .header { background: #6b7280; color: white; padding: 20px; text-align: center; }
        .content { padding: 20px; }
        .expiration-info { background: #f3f4f6; border: 2px solid #6b7280; padding: 20px; margin: 20px 0; border-radius: 8px; }
        .button { display: inline-block; background: #6b7280; color: white; padding: 12px 24px; text-decoration: none; border-radius: 6px; margin: 10px 0; }
        .footer { text-align: center; color: #666; font-size: 0.9em; margin-top: 30px; }
      </style>
    </head>
    <body>
      <div class="container">
        <div class="header">
          <h1>📁 Listing Archived</h1>
        </div>
        
        <div class="content">
          <div class="expiration-info">
            <h4>Business Listing Expired</h4>
            <p><strong>Business:</strong> ${businessName}</p>
            <p><strong>Listing ID:</strong> ${listingId}</p>
            <p>${businessName} has been moved to Archived.</p>
          </div>
          
          <p>Archived listings remain SEO-visible with "Archived" status.</p>
          
          <a href="${adminConsoleUrl}" class="button">Review Archived Listings</a>
        </div>
        
        <div class="footer">
          <p>NextUpNearMe Admin System</p>
        </div>
      </div>
    </body>
    </html>
  `;

  return sendEmail({
    to: adminEmail,
    from: 'admin@nextupnearme.com',
    subject: `Listing Expired: ${businessName}`,
    html,
  });
}

// ================================
// ADDITIONAL EMAIL FUNCTIONS
// ================================

// City Waitlist Confirmation Email
export async function sendCityWaitlistConfirmationEmail(
  userEmail: string,
  userName: string,
  cityName: string
): Promise<boolean> {
  const html = `
    <!DOCTYPE html>
    <html>
    <head>
      <meta charset="utf-8">
      <title>You're on the ${cityName} Launch List!</title>
      <style>
        body { font-family: Arial, sans-serif; line-height: 1.6; color: #333; }
        .container { max-width: 600px; margin: 0 auto; padding: 20px; }
        .header { background: #00BFA6; color: white; padding: 20px; text-align: center; }
        .content { padding: 20px; }
        .confirmation-box { background: #f0fdfa; border: 2px solid #00BFA6; padding: 20px; margin: 20px 0; border-radius: 8px; text-align: center; }
        .footer { text-align: center; color: #666; font-size: 0.9em; margin-top: 30px; }
      </style>
    </head>
    <body>
      <div class="container">
        <div class="header">
          <h1>Welcome to the ${cityName} Launch List!</h1>
        </div>
        
        <div class="content">
          <div class="confirmation-box">
            <h3>You're in, ${userName}!</h3>
            <p>You'll be the first to know when NextUpNearMe launches in ${cityName}.</p>
          </div>
          
          <p>We're gathering interest from local residents and businesses. Once we have enough signups, we'll officially launch ${cityName} and send you immediate access.</p>
          
          <p>What to expect:</p>
          <ul>
            <li>Launch notification email when ${cityName} goes live</li>
            <li>Early access to new and upcoming businesses</li>
            <li>Monthly updates on what's opening in your area</li>
          </ul>
          
          <p>Thank you for helping us grow the NextUpNearMe community!</p>
        </div>
        
        <div class="footer">
          <p>NextUpNearMe - Discover what's next in your city</p>
          <p><a href="mailto:hello@nextupnearme.com?subject=Unsubscribe%20Request">Unsubscribe from all emails</a> | <a href="https://nextupnearme.com/contact">Contact Support</a></p>
        </div>
      </div>
    </body>
    </html>
  `;

  return sendEmail({
    to: userEmail,
    from: 'hello@nextupnearme.com',
    subject: `You're on the ${cityName} Launch List!`,
    html,
  });
}

// ================================
// CUSTOMER EMAILS (10 Total)
// ================================

// Customer Email #1: Welcome to Next Up Near Me
export async function sendCustomerWelcomeEmail(
  customerEmail: string,
  firstName: string
): Promise<boolean> {
  const html = `
    <!DOCTYPE html>
    <html>
    <head>
      <meta charset="utf-8">
      <title>Welcome to NextUpNearMe!</title>
      <style>
        body { font-family: Arial, sans-serif; line-height: 1.6; color: #333; }
        .container { max-width: 600px; margin: 0 auto; padding: 20px; }
        .header { background: #00BFA6; color: white; padding: 20px; text-align: center; }
        .content { padding: 20px; }
        .welcome-box { background: #f0fdfa; border: 2px solid #00BFA6; padding: 20px; margin: 20px 0; border-radius: 8px; text-align: center; }
        .cta { background: #00BFA6; color: white; padding: 12px 24px; text-decoration: none; border-radius: 6px; display: inline-block; margin: 20px 0; }
        .footer { text-align: center; color: #666; font-size: 0.9em; margin-top: 30px; }
      </style>
    </head>
    <body>
      <div class="container">
        <div class="header">
          <h1>🎉 Welcome to NextUpNearMe!</h1>
        </div>
        
        <div class="content">
          <div class="welcome-box">
            <h3>Hi ${firstName}!</h3>
            <p>Thanks for joining NextUpNearMe! You'll now be the first to know when new businesses and events launch in your city.</p>
          </div>
          
          <p>Whether it's the latest coffee shop, boutique, or fitness studio—you'll never miss out again.</p>
          
          <p>👉 Browse today's newest openings and start planning your first visit!</p>
          
          <div style="text-align: center;">
            <a href="https://nextupnearme.com/just-opened" class="cta">See What's Opening</a>
          </div>
        </div>
        
        <div class="footer">
          <p>NextUpNearMe - Discover what's next in your city</p>
          <p><a href="mailto:hello@nextupnearme.com?subject=Unsubscribe%20Request">Unsubscribe from all emails</a> | <a href="https://nextupnearme.com/contact">Contact Support</a></p>
        </div>
      </div>
    </body>
    </html>
  `;

  return sendEmail({
    to: customerEmail,
    from: 'hello@nextupnearme.com',
    subject: '🎉 Welcome! Discover new businesses opening near you',
    html,
  });
}

// Customer Email #2: Monthly Newsletter
export async function sendCustomerMonthlyNewsletterEmail(
  customerEmail: string,
  firstName: string,
  city: string,
  businesses: Array<{ name: string; openingDate: string }>
): Promise<boolean> {
  const businessList = businesses.map(b => `<li>${b.name} — Opening ${b.openingDate}</li>`).join('');
  
  const html = `
    <!DOCTYPE html>
    <html>
    <head>
      <meta charset="utf-8">
      <title>New This Month in ${city}</title>
      <style>
        body { font-family: Arial, sans-serif; line-height: 1.6; color: #333; }
        .container { max-width: 600px; margin: 0 auto; padding: 20px; }
        .header { background: #00BFA6; color: white; padding: 20px; text-align: center; }
        .content { padding: 20px; }
        .highlights { background: #f8f9fa; padding: 20px; border-radius: 8px; margin: 20px 0; }
        .cta { background: #00BFA6; color: white; padding: 12px 24px; text-decoration: none; border-radius: 6px; display: inline-block; margin: 20px 0; }
        .footer { text-align: center; color: #666; font-size: 0.9em; margin-top: 30px; }
      </style>
    </head>
    <body>
      <div class="container">
        <div class="header">
          <h1>🗓 New This Month: Businesses Opening in ${city}</h1>
        </div>
        
        <div class="content">
          <p>Hey ${firstName},</p>
          
          <p>Here's your curated list of businesses opening in ${city} this month.</p>
          
          <div class="highlights">
            <h3>Highlights include:</h3>
            <ul>${businessList}</ul>
          </div>
          
          <p>Be one of the first to check them out!</p>
          
          <div style="text-align: center;">
            <a href="https://nextupnearme.com/${city.toLowerCase().replace(' ', '-')}/just-opened" class="cta">Explore All Openings</a>
          </div>
        </div>
        
        <div class="footer">
          <p>NextUpNearMe - Discover what's next in your city</p>
          <p><a href="mailto:hello@nextupnearme.com?subject=Unsubscribe%20Request">Unsubscribe from all emails</a> | <a href="https://nextupnearme.com/contact">Contact Support</a></p>
        </div>
      </div>
    </body>
    </html>
  `;

  return sendEmail({
    to: customerEmail,
    from: 'hello@nextupnearme.com',
    subject: `🗓 New This Month: Businesses Opening in ${city}`,
    html,
  });
}

// Customer Email #3: Notify Me Confirmation
export async function sendCustomerNotifyMeConfirmationEmail(
  customerEmail: string,
  businessName: string,
  city: string
): Promise<boolean> {
  const html = `
    <!DOCTYPE html>
    <html>
    <head>
      <meta charset="utf-8">
      <title>Notification Set for ${businessName}</title>
      <style>
        body { font-family: Arial, sans-serif; line-height: 1.6; color: #333; }
        .container { max-width: 600px; margin: 0 auto; padding: 20px; }
        .header { background: #00BFA6; color: white; padding: 20px; text-align: center; }
        .content { padding: 20px; }
        .confirmation-box { background: #f0fdfa; border: 2px solid #00BFA6; padding: 20px; margin: 20px 0; border-radius: 8px; text-align: center; }
        .cta { background: #00BFA6; color: white; padding: 12px 24px; text-decoration: none; border-radius: 6px; display: inline-block; margin: 20px 0; }
        .footer { text-align: center; color: #666; font-size: 0.9em; margin-top: 30px; }
      </style>
    </head>
    <body>
      <div class="container">
        <div class="header">
          <h1>🔔 We'll remind you when ${businessName} opens!</h1>
        </div>
        
        <div class="content">
          <div class="confirmation-box">
            <p>Thanks for signing up to get notified about <strong>${businessName}</strong>.</p>
          </div>
          
          <p>We'll send you an alert when doors officially open—so you'll be the first in line.</p>
          
          <p>Until then, discover other upcoming businesses in your area.</p>
          
          <div style="text-align: center;">
            <a href="https://nextupnearme.com/${city.toLowerCase().replace(' ', '-')}/coming-soon" class="cta">See More Upcoming Openings</a>
          </div>
        </div>
        
        <div class="footer">
          <p>NextUpNearMe - Discover what's next in your city</p>
          <p><a href="mailto:hello@nextupnearme.com?subject=Unsubscribe%20Request">Unsubscribe from all emails</a> | <a href="https://nextupnearme.com/contact">Contact Support</a></p>
        </div>
      </div>
    </body>
    </html>
  `;

  return sendEmail({
    to: customerEmail,
    from: 'hello@nextupnearme.com',
    subject: `🔔 We'll remind you when ${businessName} opens!`,
    html,
  });
}

// Customer Email #4: Launch Day Alert
export async function sendCustomerLaunchDayAlertEmail(
  customerEmail: string,
  firstName: string,
  businessName: string,
  city: string,
  businessSlug: string
): Promise<boolean> {
  const html = `
    <!DOCTYPE html>
    <html>
    <head>
      <meta charset="utf-8">
      <title>${businessName} is Opening Today!</title>
      <style>
        body { font-family: Arial, sans-serif; line-height: 1.6; color: #333; }
        .container { max-width: 600px; margin: 0 auto; padding: 20px; }
        .header { background: #00BFA6; color: white; padding: 20px; text-align: center; }
        .content { padding: 20px; }
        .opening-alert { background: #fff3cd; border: 2px solid #ffc107; padding: 20px; margin: 20px 0; border-radius: 8px; text-align: center; }
        .cta { background: #00BFA6; color: white; padding: 12px 24px; text-decoration: none; border-radius: 6px; display: inline-block; margin: 20px 0; }
        .footer { text-align: center; color: #666; font-size: 0.9em; margin-top: 30px; }
      </style>
    </head>
    <body>
      <div class="container">
        <div class="header">
          <h1>🎉 It's Opening Day at ${businessName}!</h1>
        </div>
        
        <div class="content">
          <div class="opening-alert">
            <h3>Hi ${firstName},</h3>
            <p>Today's the big day—<strong>${businessName}</strong> is officially open in ${city}!</p>
          </div>
          
          <p>Stop by and support your newest local spot. After your visit, <a href="https://nextupnearme.com/testimonials" style="color: #00BFA6; text-decoration: underline;">share your experience</a> and tag us on social media for a chance to be featured.</p>
          
          <div style="text-align: center;">
            <a href="https://nextupnearme.com/${city.toLowerCase().replace(' ', '-')}/${businessSlug}" class="cta">Visit ${businessName}</a>
          </div>
        </div>
        
        <div class="footer">
          <p>NextUpNearMe - Discover what's next in your city</p>
          <p><a href="mailto:hello@nextupnearme.com?subject=Unsubscribe%20Request">Unsubscribe from all emails</a> | <a href="https://nextupnearme.com/contact">Contact Support</a></p>
        </div>
      </div>
    </body>
    </html>
  `;

  return sendEmail({
    to: customerEmail,
    from: 'hello@nextupnearme.com',
    subject: `🎉 It's Opening Day at ${businessName}!`,
    html,
  });
}

// Customer Email #5: Just Opened Digest (Weekly)
export async function sendCustomerJustOpenedDigestEmail(
  customerEmail: string,
  firstName: string,
  city: string,
  openedBusinesses: Array<{ name: string; category: string }>
): Promise<boolean> {
  const businessList = openedBusinesses.map(b => `<li><strong>${b.name}</strong> - ${b.category}</li>`).join('');
  
  const html = `
    <!DOCTYPE html>
    <html>
    <head>
      <meta charset="utf-8">
      <title>Just Opened This Week in ${city}</title>
      <style>
        body { font-family: Arial, sans-serif; line-height: 1.6; color: #333; }
        .container { max-width: 600px; margin: 0 auto; padding: 20px; }
        .header { background: #00BFA6; color: white; padding: 20px; text-align: center; }
        .content { padding: 20px; }
        .weekly-digest { background: #f8f9fa; padding: 20px; border-radius: 8px; margin: 20px 0; }
        .cta { background: #00BFA6; color: white; padding: 12px 24px; text-decoration: none; border-radius: 6px; display: inline-block; margin: 20px 0; }
        .footer { text-align: center; color: #666; font-size: 0.9em; margin-top: 30px; }
      </style>
    </head>
    <body>
      <div class="container">
        <div class="header">
          <h1>🚀 Just Opened This Week in ${city}</h1>
        </div>
        
        <div class="content">
          <p>Hi ${firstName},</p>
          
          <p>Here's what's new near you this week:</p>
          
          <div class="weekly-digest">
            <ul>${businessList}</ul>
          </div>
          
          <p>These places are waiting for their first customers. Be the first to check them out!</p>
          
          <div style="text-align: center;">
            <a href="https://nextupnearme.com/${city.toLowerCase().replace(' ', '-')}/just-opened" class="cta">See All Just Opened Listings</a>
          </div>
        </div>
        
        <div class="footer">
          <p>NextUpNearMe - Discover what's next in your city</p>
          <p><a href="mailto:hello@nextupnearme.com?subject=Unsubscribe%20Request">Unsubscribe from all emails</a> | <a href="https://nextupnearme.com/contact">Contact Support</a></p>
        </div>
      </div>
    </body>
    </html>
  `;

  return sendEmail({
    to: customerEmail,
    from: 'hello@nextupnearme.com',
    subject: `🚀 Just Opened This Week in ${city}`,
    html,
  });
}

// Customer Email #6: Customer Feedback Request
export async function sendCustomerFeedbackRequestEmail(
  customerEmail: string,
  firstName: string,
  businessName: string,
  businessSlug: string
): Promise<boolean> {
  const html = `
    <!DOCTYPE html>
    <html>
    <head>
      <meta charset="utf-8">
      <title>How was your visit to ${businessName}?</title>
      <style>
        body { font-family: Arial, sans-serif; line-height: 1.6; color: #333; }
        .container { max-width: 600px; margin: 0 auto; padding: 20px; }
        .header { background: #00BFA6; color: white; padding: 20px; text-align: center; }
        .content { padding: 20px; }
        .feedback-box { background: #f0fdfa; border: 2px solid #00BFA6; padding: 20px; margin: 20px 0; border-radius: 8px; }
        .cta { background: #00BFA6; color: white; padding: 12px 24px; text-decoration: none; border-radius: 6px; display: inline-block; margin: 20px 0; }
        .footer { text-align: center; color: #666; font-size: 0.9em; margin-top: 30px; }
      </style>
    </head>
    <body>
      <div class="container">
        <div class="header">
          <h1>💬 How was your visit to ${businessName}?</h1>
        </div>
        
        <div class="content">
          <div class="feedback-box">
            <p>Hi ${firstName},</p>
            <p>You signed up to hear when <strong>${businessName}</strong> opened—and now they're live! Did you get a chance to visit yet?</p>
          </div>
          
          <p>We'd love your feedback to help locals discover the best new businesses.</p>
          
          <div style="text-align: center;">
            <a href="https://nextupnearme.com/testimonials" class="cta">Share Your Experience</a>
          </div>
        </div>
        
        <div class="footer">
          <p>NextUpNearMe - Discover what's next in your city</p>
          <p><a href="mailto:hello@nextupnearme.com?subject=Unsubscribe%20Request">Unsubscribe from all emails</a> | <a href="https://nextupnearme.com/contact">Contact Support</a></p>
        </div>
      </div>
    </body>
    </html>
  `;

  return sendEmail({
    to: customerEmail,
    from: 'hello@nextupnearme.com',
    subject: `💬 How was your visit to ${businessName}?`,
    html,
  });
}

// Customer Email #7: Event Reminder
export async function sendCustomerEventReminderEmail(
  customerEmail: string,
  firstName: string,
  eventName: string,
  city: string,
  eventSlug: string
): Promise<boolean> {
  const html = `
    <!DOCTYPE html>
    <html>
    <head>
      <meta charset="utf-8">
      <title>Event Tomorrow: ${eventName}</title>
      <style>
        body { font-family: Arial, sans-serif; line-height: 1.6; color: #333; }
        .container { max-width: 600px; margin: 0 auto; padding: 20px; }
        .header { background: #00BFA6; color: white; padding: 20px; text-align: center; }
        .content { padding: 20px; }
        .reminder-box { background: #fff3cd; border: 2px solid #ffc107; padding: 20px; margin: 20px 0; border-radius: 8px; text-align: center; }
        .cta { background: #00BFA6; color: white; padding: 12px 24px; text-decoration: none; border-radius: 6px; display: inline-block; margin: 20px 0; }
        .footer { text-align: center; color: #666; font-size: 0.9em; margin-top: 30px; }
      </style>
    </head>
    <body>
      <div class="container">
        <div class="header">
          <h1>🎟 Don't forget: ${eventName} starts tomorrow!</h1>
        </div>
        
        <div class="content">
          <div class="reminder-box">
            <p>Hi ${firstName},</p>
            <p>Just a quick reminder—<strong>${eventName}</strong> kicks off tomorrow in ${city}.</p>
          </div>
          
          <p>Don't miss it! Click below for details, directions, and special offers.</p>
          
          <div style="text-align: center;">
            <a href="https://nextupnearme.com/${city.toLowerCase().replace(' ', '-')}/events/${eventSlug}" class="cta">View Event Details</a>
          </div>
        </div>
        
        <div class="footer">
          <p>NextUpNearMe - Discover what's next in your city</p>
          <p><a href="mailto:hello@nextupnearme.com?subject=Unsubscribe%20Request">Unsubscribe from all emails</a> | <a href="https://nextupnearme.com/contact">Contact Support</a></p>
        </div>
      </div>
    </body>
    </html>
  `;

  return sendEmail({
    to: customerEmail,
    from: 'hello@nextupnearme.com',
    subject: `🎟 Don't forget: ${eventName} starts tomorrow!`,
    html,
  });
}

// Customer Email #8: Event Follow-Up
export async function sendCustomerEventFollowUpEmail(
  customerEmail: string,
  firstName: string,
  eventName: string,
  city: string
): Promise<boolean> {
  const html = `
    <!DOCTYPE html>
    <html>
    <head>
      <meta charset="utf-8">
      <title>Thanks for checking out ${eventName}!</title>
      <style>
        body { font-family: Arial, sans-serif; line-height: 1.6; color: #333; }
        .container { max-width: 600px; margin: 0 auto; padding: 20px; }
        .header { background: #00BFA6; color: white; padding: 20px; text-align: center; }
        .content { padding: 20px; }
        .followup-box { background: #f0fdfa; border: 2px solid #00BFA6; padding: 20px; margin: 20px 0; border-radius: 8px; text-align: center; }
        .cta { background: #00BFA6; color: white; padding: 12px 24px; text-decoration: none; border-radius: 6px; display: inline-block; margin: 20px 0; }
        .footer { text-align: center; color: #666; font-size: 0.9em; margin-top: 30px; }
      </style>
    </head>
    <body>
      <div class="container">
        <div class="header">
          <h1>🙌 Thanks for checking out ${eventName}!</h1>
        </div>
        
        <div class="content">
          <div class="followup-box">
            <p>Hi ${firstName},</p>
            <p>We hope you enjoyed <strong>${eventName}</strong>! Want to see more upcoming events near you?</p>
          </div>
          
          <p>Keep exploring and never miss out on what's next.</p>
          
          <div style="text-align: center;">
            <a href="https://nextupnearme.com/${city.toLowerCase().replace(' ', '-')}/events" class="cta">See Upcoming Events</a>
          </div>
        </div>
        
        <div class="footer">
          <p>NextUpNearMe - Discover what's next in your city</p>
          <p><a href="mailto:hello@nextupnearme.com?subject=Unsubscribe%20Request">Unsubscribe from all emails</a> | <a href="https://nextupnearme.com/contact">Contact Support</a></p>
        </div>
      </div>
    </body>
    </html>
  `;

  return sendEmail({
    to: customerEmail,
    from: 'hello@nextupnearme.com',
    subject: `🙌 Thanks for checking out ${eventName}!`,
    html,
  });
}

// Customer Email #9: City Launch Alert
export async function sendCustomerCityLaunchAlertEmail(
  customerEmail: string,
  firstName: string,
  cityName: string
): Promise<boolean> {
  const html = `
    <!DOCTYPE html>
    <html>
    <head>
      <meta charset="utf-8">
      <title>We've just launched in ${cityName}!</title>
      <style>
        body { font-family: Arial, sans-serif; line-height: 1.6; color: #333; }
        .container { max-width: 600px; margin: 0 auto; padding: 20px; }
        .header { background: #00BFA6; color: white; padding: 20px; text-align: center; }
        .content { padding: 20px; }
        .launch-box { background: #d4edda; border: 2px solid #28a745; padding: 20px; margin: 20px 0; border-radius: 8px; text-align: center; }
        .cta { background: #00BFA6; color: white; padding: 12px 24px; text-decoration: none; border-radius: 6px; display: inline-block; margin: 20px 0; }
        .footer { text-align: center; color: #666; font-size: 0.9em; margin-top: 30px; }
      </style>
    </head>
    <body>
      <div class="container">
        <div class="header">
          <h1>🌆 We've just launched in ${cityName}!</h1>
        </div>
        
        <div class="content">
          <div class="launch-box">
            <p>Hi ${firstName},</p>
            <p>Exciting news—NextUpNearMe is now live in <strong>${cityName}</strong>!</p>
          </div>
          
          <p>Start exploring upcoming businesses, local events, and new openings in your area today.</p>
          
          <div style="text-align: center;">
            <a href="https://nextupnearme.com/${cityName.toLowerCase().replace(' ', '-')}" class="cta">See What's Coming in ${cityName}</a>
          </div>
        </div>
        
        <div class="footer">
          <p>NextUpNearMe - Discover what's next in your city</p>
          <p><a href="mailto:hello@nextupnearme.com?subject=Unsubscribe%20Request">Unsubscribe from all emails</a> | <a href="https://nextupnearme.com/contact">Contact Support</a></p>
        </div>
      </div>
    </body>
    </html>
  `;

  return sendEmail({
    to: customerEmail,
    from: 'hello@nextupnearme.com',
    subject: `🌆 We've just launched in ${cityName}!`,
    html,
  });
}

// Customer Email #10: Win a Gift Card Campaign
export async function sendCustomerGiftCardCampaignEmail(
  customerEmail: string,
  firstName: string
): Promise<boolean> {
  const html = `
    <!DOCTYPE html>
    <html>
    <head>
      <meta charset="utf-8">
      <title>Enter to Win $25 Gift Card</title>
      <style>
        body { font-family: Arial, sans-serif; line-height: 1.6; color: #333; }
        .container { max-width: 600px; margin: 0 auto; padding: 20px; }
        .header { background: #00BFA6; color: white; padding: 20px; text-align: center; }
        .content { padding: 20px; }
        .campaign-box { background: #fff3cd; border: 2px solid #ffc107; padding: 20px; margin: 20px 0; border-radius: 8px; }
        .challenge-steps { background: #f8f9fa; padding: 15px; border-radius: 6px; margin: 15px 0; }
        .cta { background: #00BFA6; color: white; padding: 12px 24px; text-decoration: none; border-radius: 6px; display: inline-block; margin: 20px 0; }
        .footer { text-align: center; color: #666; font-size: 0.9em; margin-top: 30px; }
      </style>
    </head>
    <body>
      <div class="container">
        <div class="header">
          <h1>🎁 Enter to Win $25 Just by Visiting New Businesses</h1>
        </div>
        
        <div class="content">
          <div class="campaign-box">
            <p>Hi ${firstName},</p>
            <p>Love discovering new businesses? Take part in our Opening Day Challenge:</p>
          </div>
          
          <div class="challenge-steps">
            <ul>
              <li>Visit a new business</li>
              <li>Post a photo with the owner</li>
              <li>Tag @NextUpNearMe</li>
            </ul>
          </div>
          
          <p><strong>You could win a $25 gift card!</strong></p>
          
          <div style="text-align: center;">
            <a href="https://nextupnearme.com/opening-day-challenge" class="cta">Join the Challenge</a>
          </div>
        </div>
        
        <div class="footer">
          <p>NextUpNearMe - Discover what's next in your city</p>
          <p><a href="mailto:hello@nextupnearme.com?subject=Unsubscribe%20Request">Unsubscribe from all emails</a> | <a href="https://nextupnearme.com/contact">Contact Support</a></p>
        </div>
      </div>
    </body>
    </html>
  `;

  return sendEmail({
    to: customerEmail,
    from: 'hello@nextupnearme.com',
    subject: '🎁 Enter to Win $25 Just by Visiting New Businesses',
    html,
  });
}

// ================================
// MISSING WORKFLOW EMAILS (7 Total)
// ================================

// Missing Email #1: Business Status Changed to "Under Review"
export async function sendBusinessUnderReviewEmail(
  businessEmail: string,
  businessName: string,
  ownerName: string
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
        .header { background: #00BFA6; color: white; padding: 20px; text-align: center; }
        .content { padding: 20px; }
        .review-box { background: #fff3cd; border: 2px solid #ffc107; padding: 20px; margin: 20px 0; border-radius: 8px; text-align: center; }
        .cta { background: #00BFA6; color: white; padding: 12px 24px; text-decoration: none; border-radius: 6px; display: inline-block; margin: 20px 0; }
        .footer { text-align: center; color: #666; font-size: 0.9em; margin-top: 30px; }
      </style>
    </head>
    <body>
      <div class="container">
        <div class="header">
          <h1>Your listing is under review</h1>
        </div>
        
        <div class="content">
          <div class="review-box">
            <p>Hi ${ownerName},</p>
            <p>Your listing for <strong>${businessName}</strong> is now under review by our team.</p>
          </div>
          
          <p>We're reviewing your submission to ensure all information is accurate and complete. This typically takes 2-3 business days.</p>
          
          <p>You'll receive an email notification once your listing is approved and live on NextUpNearMe.</p>
          
          <div style="text-align: center;">
            <a href="https://nextupnearme.com/business-login" class="cta">Check Status</a>
          </div>
        </div>
        
        <div class="footer">
          <p>NextUpNearMe - Discover what's next in your city</p>
          <p><a href="mailto:hello@nextupnearme.com?subject=Unsubscribe%20Request">Unsubscribe from all emails</a> | <a href="https://nextupnearme.com/contact">Contact Support</a></p>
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

// Missing Email #2: Business Status Changed to "Date Pending"
export async function sendBusinessDatePendingEmail(
  businessEmail: string,
  businessName: string,
  ownerName: string
): Promise<boolean> {
  const html = `
    <!DOCTYPE html>
    <html>
    <head>
      <meta charset="utf-8">
      <title>Opening date clarification needed</title>
      <style>
        body { font-family: Arial, sans-serif; line-height: 1.6; color: #333; }
        .container { max-width: 600px; margin: 0 auto; padding: 20px; }
        .header { background: #00BFA6; color: white; padding: 20px; text-align: center; }
        .content { padding: 20px; }
        .pending-box { background: #f8d7da; border: 2px solid #dc3545; padding: 20px; margin: 20px 0; border-radius: 8px; text-align: center; }
        .cta { background: #00BFA6; color: white; padding: 12px 24px; text-decoration: none; border-radius: 6px; display: inline-block; margin: 20px 0; }
        .footer { text-align: center; color: #666; font-size: 0.9em; margin-top: 30px; }
      </style>
    </head>
    <body>
      <div class="container">
        <div class="header">
          <h1>Opening date clarification needed</h1>
        </div>
        
        <div class="content">
          <div class="pending-box">
            <p>Hi ${ownerName},</p>
            <p>We need to clarify the opening date for <strong>${businessName}</strong>.</p>
          </div>
          
          <p>Your current opening date appears unclear or has passed. Please update your listing with your confirmed opening date so we can promote your business effectively.</p>
          
          <p>Once updated, your listing will be reactivated and visible to customers.</p>
          
          <div style="text-align: center;">
            <a href="https://nextupnearme.com/business-login" class="cta">Update Opening Date</a>
          </div>
        </div>
        
        <div class="footer">
          <p>NextUpNearMe - Discover what's next in your city</p>
          <p><a href="mailto:hello@nextupnearme.com?subject=Unsubscribe%20Request">Unsubscribe from all emails</a> | <a href="https://nextupnearme.com/contact">Contact Support</a></p>
        </div>
      </div>
    </body>
    </html>
  `;

  return sendEmail({
    to: businessEmail,
    from: 'hello@nextupnearme.com',
    subject: 'Opening date clarification needed for your listing',
    html,
  });
}

// Missing Email #3: Business Listing Reactivated
export async function sendBusinessReactivatedEmail(
  businessEmail: string,
  businessName: string,
  ownerName: string,
  newExpirationDate: string
): Promise<boolean> {
  const html = `
    <!DOCTYPE html>
    <html>
    <head>
      <meta charset="utf-8">
      <title>Welcome back! Your listing is reactivated</title>
      <style>
        body { font-family: Arial, sans-serif; line-height: 1.6; color: #333; }
        .container { max-width: 600px; margin: 0 auto; padding: 20px; }
        .header { background: #00BFA6; color: white; padding: 20px; text-align: center; }
        .content { padding: 20px; }
        .reactivated-box { background: #d4edda; border: 2px solid #28a745; padding: 20px; margin: 20px 0; border-radius: 8px; text-align: center; }
        .cta { background: #00BFA6; color: white; padding: 12px 24px; text-decoration: none; border-radius: 6px; display: inline-block; margin: 20px 0; }
        .footer { text-align: center; color: #666; font-size: 0.9em; margin-top: 30px; }
      </style>
    </head>
    <body>
      <div class="container">
        <div class="header">
          <h1>Welcome back!</h1>
        </div>
        
        <div class="content">
          <div class="reactivated-box">
            <p>Hi ${ownerName},</p>
            <p><strong>${businessName}</strong> is now reactivated and live on NextUpNearMe!</p>
          </div>
          
          <p>Your listing is now active and visible to customers searching for new businesses in your area.</p>
          
          <p><strong>Your listing is active until:</strong> ${newExpirationDate}</p>
          
          <p>Start attracting customers and building your local presence today!</p>
          
          <div style="text-align: center;">
            <a href="https://nextupnearme.com/business-login" class="cta">View Your Dashboard</a>
          </div>
        </div>
        
        <div class="footer">
          <p>NextUpNearMe - Discover what's next in your city</p>
          <p><a href="mailto:hello@nextupnearme.com?subject=Unsubscribe%20Request">Unsubscribe from all emails</a> | <a href="https://nextupnearme.com/contact">Contact Support</a></p>
        </div>
      </div>
    </body>
    </html>
  `;

  return sendEmail({
    to: businessEmail,
    from: 'hello@nextupnearme.com',
    subject: 'Welcome back! Your listing is reactivated',
    html,
  });
}

// Missing Email #4: Payment Failed - Retry Notice
export async function sendPaymentFailedRetryEmail(
  businessEmail: string,
  businessName: string,
  ownerName: string,
  tier: string,
  amount: string
): Promise<boolean> {
  const html = `
    <!DOCTYPE html>
    <html>
    <head>
      <meta charset="utf-8">
      <title>Payment failed - Retry within 48 hours</title>
      <style>
        body { font-family: Arial, sans-serif; line-height: 1.6; color: #333; }
        .container { max-width: 600px; margin: 0 auto; padding: 20px; }
        .header { background: #dc3545; color: white; padding: 20px; text-align: center; }
        .content { padding: 20px; }
        .alert-box { background: #f8d7da; border: 2px solid #dc3545; padding: 20px; margin: 20px 0; border-radius: 8px; text-align: center; }
        .cta { background: #dc3545; color: white; padding: 12px 24px; text-decoration: none; border-radius: 6px; display: inline-block; margin: 20px 0; }
        .footer { text-align: center; color: #666; font-size: 0.9em; margin-top: 30px; }
      </style>
    </head>
    <body>
      <div class="container">
        <div class="header">
          <h1>Payment Failed</h1>
        </div>
        
        <div class="content">
          <div class="alert-box">
            <p>Hi ${ownerName},</p>
            <p>Payment failed for your <strong>${tier}</strong> listing upgrade for ${businessName}.</p>
            <p><strong>Amount: $${amount}</strong></p>
          </div>
          
          <p>You have <strong>48 hours</strong> to retry your payment before your listing is downgraded to the free tier.</p>
          
          <p>Retry your payment now to maintain your premium features and visibility.</p>
          
          <div style="text-align: center;">
            <a href="https://nextupnearme.com/business-login/payment-retry" class="cta">Retry Payment Now</a>
          </div>
        </div>
        
        <div class="footer">
          <p>NextUpNearMe - Discover what's next in your city</p>
          <p><a href="mailto:hello@nextupnearme.com?subject=Unsubscribe%20Request">Unsubscribe from all emails</a> | <a href="https://nextupnearme.com/contact">Contact Support</a></p>
        </div>
      </div>
    </body>
    </html>
  `;

  return sendEmail({
    to: businessEmail,
    from: 'billing@nextupnearme.com',
    subject: 'Payment failed - Retry within 48 hours',
    html,
  });
}

// Missing Email #5: Tier Downgrade Warning
export async function sendTierDowngradeWarningEmail(
  businessEmail: string,
  businessName: string,
  ownerName: string,
  currentTier: string,
  amount: string
): Promise<boolean> {
  const html = `
    <!DOCTYPE html>
    <html>
    <head>
      <meta charset="utf-8">
      <title>Final Notice: Listing will be downgraded tomorrow</title>
      <style>
        body { font-family: Arial, sans-serif; line-height: 1.6; color: #333; }
        .container { max-width: 600px; margin: 0 auto; padding: 20px; }
        .header { background: #dc3545; color: white; padding: 20px; text-align: center; }
        .content { padding: 20px; }
        .urgent-box { background: #f8d7da; border: 3px solid #dc3545; padding: 20px; margin: 20px 0; border-radius: 8px; text-align: center; }
        .cta { background: #dc3545; color: white; padding: 15px 30px; text-decoration: none; border-radius: 6px; display: inline-block; margin: 20px 0; font-weight: bold; }
        .footer { text-align: center; color: #666; font-size: 0.9em; margin-top: 30px; }
      </style>
    </head>
    <body>
      <div class="container">
        <div class="header">
          <h1>🚨 FINAL NOTICE</h1>
        </div>
        
        <div class="content">
          <div class="urgent-box">
            <p>Hi ${ownerName},</p>
            <p><strong>URGENT:</strong> Your ${businessName} listing will be downgraded from <strong>${currentTier}</strong> to <strong>Free tier</strong> in 24 hours.</p>
            <p><strong>Amount Due: $${amount}</strong></p>
          </div>
          
          <p>This is your final opportunity to process payment and maintain your premium features including:</p>
          
          <ul>
            <li>Enhanced visibility and placement</li>
            <li>Custom business description</li>
            <li>Contact information display</li>
            <li>Photo gallery</li>
            <li>Performance analytics</li>
          </ul>
          
          <p><strong>Act now to prevent downgrade!</strong></p>
          
          <div style="text-align: center;">
            <a href="https://nextupnearme.com/business-login/payment-urgent" class="cta">Process Payment Now</a>
          </div>
        </div>
        
        <div class="footer">
          <p>NextUpNearMe - Discover what's next in your city</p>
          <p><a href="mailto:hello@nextupnearme.com?subject=Unsubscribe%20Request">Unsubscribe from all emails</a> | <a href="https://nextupnearme.com/contact">Contact Support</a></p>
        </div>
      </div>
    </body>
    </html>
  `;

  return sendEmail({
    to: businessEmail,
    from: 'billing@nextupnearme.com',
    subject: '🚨 FINAL NOTICE: Listing downgrade in 24 hours',
    html,
  });
}

// Missing Email #6: City Pre-Launch Threshold Reached (Admin)
export async function sendAdminCityThresholdReachedEmail(
  adminEmail: string,
  cityName: string,
  state: string,
  waitlistCount: number,
  threshold: number
): Promise<boolean> {
  const html = `
    <!DOCTYPE html>
    <html>
    <head>
      <meta charset="utf-8">
      <title>City Launch Ready: ${cityName}, ${state}</title>
      <style>
        body { font-family: Arial, sans-serif; line-height: 1.6; color: #333; }
        .container { max-width: 600px; margin: 0 auto; padding: 20px; }
        .header { background: #28a745; color: white; padding: 20px; text-align: center; }
        .content { padding: 20px; }
        .launch-ready { background: #d4edda; border: 2px solid #28a745; padding: 20px; margin: 20px 0; border-radius: 8px; text-align: center; }
        .stats { background: #f8f9fa; padding: 15px; border-radius: 6px; margin: 15px 0; }
        .cta { background: #28a745; color: white; padding: 12px 24px; text-decoration: none; border-radius: 6px; display: inline-block; margin: 20px 0; }
        .footer { text-align: center; color: #666; font-size: 0.9em; margin-top: 30px; }
      </style>
    </head>
    <body>
      <div class="container">
        <div class="header">
          <h1>🚀 City Launch Ready!</h1>
        </div>
        
        <div class="content">
          <div class="launch-ready">
            <h3>${cityName}, ${state} is ready for launch!</h3>
            <p>The waitlist has reached the launch threshold.</p>
          </div>
          
          <div class="stats">
            <p><strong>Waitlist Count:</strong> ${waitlistCount} signups</p>
            <p><strong>Launch Threshold:</strong> ${threshold} signups</p>
            <p><strong>Status:</strong> Ready for activation</p>
          </div>
          
          <p>This city has sufficient interest to warrant a full launch. Review and activate when ready.</p>
          
          <div style="text-align: center;">
            <a href="https://nextupnearme.com/admin/cities/launch/${cityName.toLowerCase().replace(' ', '-')}-${state.toLowerCase()}" class="cta">Launch City Now</a>
          </div>
        </div>
        
        <div class="footer">
          <p>NextUpNearMe Admin Console</p>
        </div>
      </div>
    </body>
    </html>
  `;

  return sendEmail({
    to: adminEmail,
    from: 'admin@nextupnearme.com',
    subject: `City Launch Ready: ${cityName}, ${state} (${waitlistCount} signups)`,
    html,
  });
}

// Missing Email #7: Business Opening Date Changed (Customer)
export async function sendCustomerOpeningDateChangedEmail(
  customerEmail: string,
  firstName: string,
  businessName: string,
  oldDate: string,
  newDate: string,
  city: string,
  businessSlug: string
): Promise<boolean> {
  const html = `
    <!DOCTYPE html>
    <html>
    <head>
      <meta charset="utf-8">
      <title>Opening date update for ${businessName}</title>
      <style>
        body { font-family: Arial, sans-serif; line-height: 1.6; color: #333; }
        .container { max-width: 600px; margin: 0 auto; padding: 20px; }
        .header { background: #ffc107; color: #333; padding: 20px; text-align: center; }
        .content { padding: 20px; }
        .update-box { background: #fff3cd; border: 2px solid #ffc107; padding: 20px; margin: 20px 0; border-radius: 8px; text-align: center; }
        .date-change { background: #f8f9fa; padding: 15px; border-radius: 6px; margin: 15px 0; }
        .cta { background: #00BFA6; color: white; padding: 12px 24px; text-decoration: none; border-radius: 6px; display: inline-block; margin: 20px 0; }
        .footer { text-align: center; color: #666; font-size: 0.9em; margin-top: 30px; }
      </style>
    </head>
    <body>
      <div class="container">
        <div class="header">
          <h1>📅 Opening Date Update</h1>
        </div>
        
        <div class="content">
          <div class="update-box">
            <p>Hi ${firstName},</p>
            <p><strong>${businessName}</strong> has updated their opening date.</p>
          </div>
          
          <div class="date-change">
            <p><strong>Previous Date:</strong> ${oldDate}</p>
            <p><strong>New Date:</strong> ${newDate}</p>
          </div>
          
          <p>We'll send you another notification when they officially open. Thanks for your patience!</p>
          
          <div style="text-align: center;">
            <a href="https://nextupnearme.com/${city.toLowerCase().replace(' ', '-')}/${businessSlug}" class="cta">View Updated Listing</a>
          </div>
        </div>
        
        <div class="footer">
          <p>NextUpNearMe - Discover what's next in your city</p>
          <p><a href="mailto:hello@nextupnearme.com?subject=Unsubscribe%20Request">Unsubscribe from all emails</a> | <a href="https://nextupnearme.com/contact">Contact Support</a></p>
        </div>
      </div>
    </body>
    </html>
  `;

  return sendEmail({
    to: customerEmail,
    from: 'hello@nextupnearme.com',
    subject: `Opening date update: ${businessName}`,
    html,
  });
}

// New city detection notification for admin
export { sendNewCityNotificationEmail } from './email/new-city-notification';