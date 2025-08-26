// New city notification email template for admin notifications
import { sendEmail } from '../email';

export async function sendNewCityNotificationEmail(
  cityName: string,
  state: string,
  businessName: string,
  businessCategory: string,
  ownerEmail: string
): Promise<boolean> {
  const subject = `🏙️ New City Detected: ${cityName}, ${state} - NextUpNearMe Admin Alert`;
  
  const html = `
<!DOCTYPE html>
<html>
<head>
  <meta charset="utf-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0">
  <title>${subject}</title>
</head>
<body style="margin: 0; padding: 0; font-family: Arial, sans-serif; line-height: 1.6; background-color: #f5f5f5;">
  <div style="max-width: 600px; margin: 0 auto; background-color: #ffffff; border-radius: 8px; overflow: hidden; box-shadow: 0 4px 6px rgba(0, 0, 0, 0.1);">
    
    <!-- Header -->
    <div style="background: linear-gradient(135deg, #000000 0%, #333333 100%); color: white; padding: 40px 30px; text-align: center;">
      <h1 style="margin: 0 0 10px 0; font-size: 32px; font-weight: bold;">🏙️ New City Alert</h1>
      <p style="margin: 0; font-size: 18px; opacity: 0.9;">Organic city discovery via business listing</p>
    </div>

    <!-- Main Content -->
    <div style="padding: 40px 30px;">
      <div style="background-color: #00BFA6; color: white; padding: 20px; border-radius: 6px; margin: 0 0 30px 0; text-align: center;">
        <h2 style="margin: 0 0 10px 0; font-size: 24px;">New City: ${cityName}, ${state}</h2>
        <p style="margin: 0; font-size: 16px; opacity: 0.9;">Automatically created from business submission</p>
      </div>

      <div style="background-color: #f9f9f9; border-left: 4px solid #00BFA6; padding: 20px; margin-bottom: 30px; border-radius: 4px;">
        <h3 style="margin: 0 0 15px 0; color: #000000; font-size: 18px;">Business That Triggered This City:</h3>
        <p style="margin: 0 0 8px 0; color: #333; font-size: 16px;">
          <strong>Business:</strong> ${businessName}
        </p>
        <p style="margin: 0 0 8px 0; color: #333; font-size: 16px;">
          <strong>Category:</strong> ${businessCategory}
        </p>
        <p style="margin: 0 0 8px 0; color: #333; font-size: 16px;">
          <strong>Location:</strong> ${cityName}, ${state}
        </p>
        <p style="margin: 0 0 0 0; color: #333; font-size: 16px;">
          <strong>Owner Email:</strong> ${ownerEmail}
        </p>
      </div>

      <div style="background-color: #fff3cd; border: 1px solid #ffc107; border-radius: 8px; padding: 20px; margin-bottom: 30px;">
        <h3 style="margin: 0 0 10px 0; color: #856404; font-size: 18px;">📋 Required Admin Actions:</h3>
        <ol style="margin: 10px 0 0 0; color: #856404;">
          <li style="margin-bottom: 8px;">Review and approve the new city in the admin console</li>
          <li style="margin-bottom: 8px;">Generate custom SEO content for the city page</li>
          <li style="margin-bottom: 8px;">Launch the city when ready</li>
          <li style="margin-bottom: 0;">Notify waitlist subscribers about the city launch</li>
        </ol>
      </div>

      <div style="text-align: center; margin: 30px 0;">
        <a href="https://nextupnearme.com/admin?tab=cities" 
           style="display: inline-block; background-color: #00BFA6; color: white; text-decoration: none; padding: 15px 30px; border-radius: 6px; font-weight: bold; font-size: 16px; margin-right: 15px;">
          Review Cities
        </a>
        <a href="https://nextupnearme.com/admin?tab=submissions" 
           style="display: inline-block; background-color: #333333; color: white; text-decoration: none; padding: 15px 30px; border-radius: 6px; font-weight: bold; font-size: 16px;">
          View Business
        </a>
      </div>

      <div style="border-top: 1px solid #eee; padding-top: 20px; margin-top: 30px; color: #666; font-size: 14px;">
        <p style="margin: 0;">
          This is an automated notification from NextUpNearMe when businesses create listings in new cities.
          <br>This helps us organically expand into new markets based on actual demand.
        </p>
      </div>
    </div>

    <!-- Footer -->
    <div style="background-color: #f8f9fa; padding: 20px 30px; text-align: center; border-top: 1px solid #eee;">
      <p style="margin: 0; color: #666; font-size: 14px;">
        NextUpNearMe Admin Notifications<br>
        <a href="https://nextupnearme.com/admin" style="color: #00BFA6;">Admin Console</a>
      </p>
    </div>
  </div>
</body>
</html>
  `;

  const text = `
NEW CITY DETECTED: ${cityName}, ${state}

A new city has been automatically created from a business listing submission.

BUSINESS DETAILS:
- Business: ${businessName}
- Category: ${businessCategory}
- Location: ${cityName}, ${state}
- Owner Email: ${ownerEmail}

ADMIN ACTIONS REQUIRED:
1. Review and approve the new city in the admin console
2. Generate custom SEO content for the city page
3. Launch the city when ready
4. Notify waitlist subscribers about the city launch

Visit the admin console to manage this new city:
https://nextupnearme.com/admin?tab=cities

---
NextUpNearMe Admin Notifications
This is an automated notification when businesses create listings in new cities.
  `;

  return await sendEmail({
    to: 'nextupnearme@gmail.com',
    from: 'admin@nextupnearme.com',
    subject,
    html,
    text
  });
}