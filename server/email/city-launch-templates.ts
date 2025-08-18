// City launch email templates for MailerSend

export function getCityLaunchEmailTemplate(name: string, cityName: string, state?: string): string {
  const cityDisplay = state ? `${cityName}, ${state}` : cityName;
  
  return `
<!DOCTYPE html>
<html>
<head>
  <meta charset="utf-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0">
  <title>NextUpNearMe is Now Live in ${cityDisplay}!</title>
</head>
<body style="margin: 0; padding: 0; font-family: Arial, sans-serif; line-height: 1.6; background-color: #f5f5f5;">
  <div style="max-width: 600px; margin: 0 auto; background-color: #ffffff; border-radius: 8px; overflow: hidden; box-shadow: 0 4px 6px rgba(0, 0, 0, 0.1);">
    
    <!-- Header -->
    <div style="background: linear-gradient(135deg, #000000 0%, #333333 100%); color: white; padding: 40px 30px; text-align: center;">
      <h1 style="margin: 0 0 10px 0; font-size: 32px; font-weight: bold;">🎉 We're Live!</h1>
      <p style="margin: 0; font-size: 18px; opacity: 0.9;">NextUpNearMe has officially launched in ${cityDisplay}</p>
    </div>

    <!-- Main Content -->
    <div style="padding: 40px 30px;">
      <p style="margin: 0 0 20px 0; font-size: 16px; color: #333;">Hi ${name},</p>
      
      <p style="margin: 0 0 20px 0; font-size: 16px; color: #333;">
        Great news! NextUpNearMe is now officially live in <strong>${cityDisplay}</strong>. 
        You were one of our first supporters who joined our waitlist, and we wanted to give you 
        the first look at all the exciting businesses and events coming to your city.
      </p>

      <div style="background-color: #00BFA6; color: white; padding: 20px; border-radius: 6px; margin: 30px 0; text-align: center;">
        <h3 style="margin: 0 0 10px 0; font-size: 20px;">What's Available Now</h3>
        <p style="margin: 0; font-size: 16px;">
          ✨ Discover upcoming businesses and events<br>
          🏪 See what's opening soon in your neighborhood<br>
          📅 Get notified about grand openings<br>
          🎯 Find exactly what you're looking for
        </p>
      </div>

      <div style="text-align: center; margin: 30px 0;">
        <a href="https://nextupnearme.com/${cityName.toLowerCase().replace(/\s+/g, '-')}" 
           style="display: inline-block; background-color: #00BFA6; color: white; text-decoration: none; padding: 15px 30px; border-radius: 6px; font-weight: bold; font-size: 16px; transition: background-color 0.3s;">
          Explore ${cityDisplay} Now
        </a>
      </div>

      <div style="border-top: 1px solid #eee; padding-top: 30px; margin-top: 30px;">
        <h4 style="margin: 0 0 15px 0; color: #333; font-size: 18px;">What's Next?</h4>
        <ul style="margin: 0; padding-left: 20px; color: #666;">
          <li style="margin-bottom: 8px;">Bookmark your city page for easy access</li>
          <li style="margin-bottom: 8px;">Follow businesses you're excited about</li>
          <li style="margin-bottom: 8px;">Share discoveries with friends and family</li>
          <li style="margin-bottom: 8px;">Sign up for our weekly digest to stay updated</li>
        </ul>
      </div>

      <p style="margin: 30px 0 0 0; font-size: 16px; color: #333;">
        Thank you for your patience and support as we built something special for ${cityDisplay}. 
        We can't wait to see what you discover!
      </p>

      <p style="margin: 20px 0 0 0; font-size: 16px; color: #333;">
        Best,<br>
        <strong>The NextUpNearMe Team</strong>
      </p>
    </div>

    <!-- Footer -->
    <div style="background-color: #f8f9fa; padding: 30px; text-align: center; border-top: 1px solid #eee;">
      <p style="margin: 0 0 15px 0; font-size: 14px; color: #666;">
        You're receiving this because you joined the waitlist for ${cityDisplay}
      </p>
      
      <div style="margin-bottom: 20px;">
        <a href="https://nextupnearme.com" style="color: #00BFA6; text-decoration: none; margin: 0 10px; font-size: 14px;">Visit Website</a>
        <a href="https://nextupnearme.com/about" style="color: #00BFA6; text-decoration: none; margin: 0 10px; font-size: 14px;">About Us</a>
        <a href="https://nextupnearme.com/contact" style="color: #00BFA6; text-decoration: none; margin: 0 10px; font-size: 14px;">Contact</a>
      </div>
      
      <p style="margin: 0; font-size: 12px; color: #999;">
        NextUpNearMe<br>
        Discovering what's next in your neighborhood
      </p>
    </div>
  </div>
</body>
</html>
`;
}

export function getCityWaitlistConfirmationTemplate(name: string, cityName: string): string {
  return `
<!DOCTYPE html>
<html>
<head>
  <meta charset="utf-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0">
  <title>You're on the ${cityName} Waitlist!</title>
</head>
<body style="margin: 0; padding: 0; font-family: Arial, sans-serif; line-height: 1.6; background-color: #f5f5f5;">
  <div style="max-width: 600px; margin: 0 auto; background-color: #ffffff; border-radius: 8px; overflow: hidden; box-shadow: 0 4px 6px rgba(0, 0, 0, 0.1);">
    
    <!-- Header -->
    <div style="background: linear-gradient(135deg, #000000 0%, #333333 100%); color: white; padding: 30px; text-align: center;">
      <h1 style="margin: 0 0 10px 0; font-size: 28px; font-weight: bold;">You're In! 🎯</h1>
      <p style="margin: 0; font-size: 16px; opacity: 0.9;">Welcome to the ${cityName} waitlist</p>
    </div>

    <!-- Main Content -->
    <div style="padding: 30px;">
      <p style="margin: 0 0 20px 0; font-size: 16px; color: #333;">Hi ${name},</p>
      
      <p style="margin: 0 0 20px 0; font-size: 16px; color: #333;">
        Thanks for joining the waitlist for <strong>${cityName}</strong>! You'll be among the first to know 
        when NextUpNearMe launches in your city.
      </p>

      <div style="background-color: #f8f9fa; padding: 20px; border-left: 4px solid #00BFA6; margin: 20px 0;">
        <h4 style="margin: 0 0 10px 0; color: #333;">What happens next?</h4>
        <ul style="margin: 0; padding-left: 20px; color: #666;">
          <li style="margin-bottom: 5px;">We'll notify you as soon as ${cityName} goes live</li>
          <li style="margin-bottom: 5px;">You'll get first access to discover local businesses</li>
          <li style="margin-bottom: 5px;">No spam - just one email when we launch</li>
        </ul>
      </div>

      <p style="margin: 20px 0 0 0; font-size: 16px; color: #333;">
        We're working hard to bring the best upcoming businesses and events to ${cityName}. 
        Thanks for your patience!
      </p>

      <p style="margin: 20px 0 0 0; font-size: 16px; color: #333;">
        Best,<br>
        <strong>The NextUpNearMe Team</strong>
      </p>
    </div>

    <!-- Footer -->
    <div style="background-color: #f8f9fa; padding: 20px; text-align: center; border-top: 1px solid #eee;">
      <p style="margin: 0; font-size: 12px; color: #999;">
        NextUpNearMe - Discovering what's next in your neighborhood
      </p>
    </div>
  </div>
</body>
</html>
`;
}