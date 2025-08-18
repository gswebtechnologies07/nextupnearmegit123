import { MailService } from '@sendgrid/mail';

if (!process.env.SENDGRID_API_KEY) {
  throw new Error("SENDGRID_API_KEY environment variable must be set");
}

const mailService = new MailService();
mailService.setApiKey(process.env.SENDGRID_API_KEY);

interface EmailParams {
  to: string;
  from: string;
  subject: string;
  text?: string;
  html?: string;
}

export async function sendEmail(params: EmailParams): Promise<boolean> {
  try {
    await mailService.send({
      to: params.to,
      from: params.from,
      subject: params.subject,
      text: params.text || undefined,
      html: params.html || undefined,
    });
    return true;
  } catch (error) {
    console.error('SendGrid email error:', error);
    return false;
  }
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
    from: 'noreply@nextupnearme.com',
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
          <p><strong>Login URL:</strong> https://nextupnearme.com/business/login</p>
        </div>
        
        <p>With your dashboard, you can:</p>
        <ul>
          <li>View real-time analytics and engagement metrics</li>
          <li>Manage your listing information and photos</li>
          <li>Track your featured placement performance</li>
          <li>Receive notifications about customer interactions</li>
        </ul>
        
        <a href="https://nextupnearme.com/business/login" class="button">Access Your Dashboard</a>
        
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
    from: 'noreply@nextupnearme.com',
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
    from: 'noreply@nextupnearme.com',
    subject: `New Business Submission: ${businessData.name}`,
    html,
  });
}

// Newsletter digest email
export async function sendWeeklyDigestEmail(
  subscriberEmail: string,
  cityName: string,
  businesses: Array<{
    name: string;
    category: string;
    description: string;
    openingDate?: string;
  }>
): Promise<boolean> {
  const businessList = businesses.map(business => `
    <div style="border-bottom: 1px solid #e5e7eb; padding: 15px 0;">
      <h3 style="margin: 0 0 5px 0; color: #1e40af;">${business.name}</h3>
      <p style="margin: 0 0 5px 0; font-weight: bold; color: #059669;">${business.category}</p>
      <p style="margin: 0; color: #666;">${business.description}</p>
      ${business.openingDate ? `<p style="margin: 5px 0 0 0; font-size: 0.9em; color: #666;">Opening: ${business.openingDate}</p>` : ''}
    </div>
  `).join('');

  const html = `
    <!DOCTYPE html>
    <html>
    <head>
      <meta charset="utf-8">
      <title>What's Opening Near You in ${cityName}</title>
      <style>
        body { font-family: Arial, sans-serif; line-height: 1.6; color: #333; }
        .container { max-width: 600px; margin: 0 auto; padding: 20px; }
        .header { background: #1e40af; color: white; padding: 20px; text-align: center; }
        .footer { text-align: center; color: #666; font-size: 0.9em; margin-top: 30px; }
      </style>
    </head>
    <body>
      <div class="container">
        <div class="header">
          <h1>What's Opening Near You</h1>
          <p>Your weekly digest for ${cityName}</p>
        </div>
        
        <p>Here are the newest businesses and events coming to your area:</p>
        
        <div>
          ${businessList}
        </div>
        
        <p>Don't miss out on these exciting new additions to your community!</p>
        
        <div class="footer">
          <p>NextUpNearMe - Connecting communities with new businesses</p>
          <p><a href="#">Unsubscribe</a> | <a href="#">Update Preferences</a></p>
        </div>
      </div>
    </body>
    </html>
  `;

  return sendEmail({
    to: subscriberEmail,
    from: 'noreply@nextupnearme.com',
    subject: `What's Opening Near You in ${cityName}`,
    html,
  });
}