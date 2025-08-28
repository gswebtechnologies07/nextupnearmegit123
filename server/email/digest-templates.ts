import { sendEmail } from '../email';
import type { Business, BusinessSpotlight } from '@shared/schema';

interface MonthlyContent {
  newBusinesses: Business[];
  featuredBusinesses: Business[];
  events: Business[];
  justOpened: Business[];
  businessSpotlight: BusinessSpotlight | null;
  month: string;
}

export async function sendMonthlyDigestEmail(
  email: string,
  name: string,
  city: string,
  content: MonthlyContent
): Promise<boolean> {
  const subject = `${content.month} Business Digest for ${city} - NextUpNearMe`;
  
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
      <h1 style="margin: 0 0 10px 0; font-size: 32px; font-weight: bold;">📧 ${content.month} Digest</h1>
      <p style="margin: 0; font-size: 18px; opacity: 0.9;">What's new and upcoming in ${city}</p>
    </div>

    <!-- Main Content -->
    <div style="padding: 40px 30px;">
      <p style="margin: 0 0 20px 0; font-size: 16px; color: #333;">Hi ${name},</p>
      
      <p style="margin: 0 0 30px 0; font-size: 16px; color: #333;">
        Here's your monthly roundup of exciting new businesses and events coming to ${city}. 
        Discover what's opening soon and never miss the next big thing in your neighborhood!
      </p>

      ${content.newBusinesses.length > 0 ? `
      <!-- New Business Listings Section -->
      <div style="margin-bottom: 40px;">
        <h2 style="color: #000000; font-size: 24px; margin-bottom: 20px; border-bottom: 2px solid #00BFA6; padding-bottom: 10px;">
          🏪 New Business Listings This Month
        </h2>
        ${content.newBusinesses.map(business => `
          <div style="background-color: #f9f9f9; border-left: 4px solid #00BFA6; padding: 20px; margin-bottom: 15px; border-radius: 4px; cursor: pointer;">
            <a href="https://nextupnearme.com/business/${business.id}" style="text-decoration: none; color: inherit; display: block;">
              <h3 style="margin: 0 0 8px 0; color: #000000; font-size: 18px; text-decoration: none;">${business.name}</h3>
              <p style="margin: 0 0 8px 0; color: #666; font-size: 14px;">
                📍 ${business.address}, ${business.city}
              </p>
              <p style="margin: 0 0 8px 0; color: #666; font-size: 14px;">
                📂 ${business.category} • ${business.openingDate ? new Date(business.openingDate).toLocaleDateString() : 'Opening Soon'}
              </p>
              ${business.description ? `
                <p style="margin: 8px 0 0 0; color: #555; font-size: 14px; line-height: 1.4;">
                  ${business.description.slice(0, 120)}${business.description.length > 120 ? '...' : ''}
                </p>
              ` : ''}
              <p style="margin: 10px 0 0 0; color: #00BFA6; font-size: 12px; font-weight: bold;">
                Click to view details →
              </p>
            </a>
          </div>
        `).join('')}
      </div>
      ` : ''}

      ${content.events.length > 0 ? `
      <!-- Events/Promotions Section -->
      <div style="margin-bottom: 40px;">
        <h2 style="color: #000000; font-size: 24px; margin-bottom: 20px; border-bottom: 2px solid #00BFA6; padding-bottom: 10px;">
          🎉 New Events/Promotions Listings This Month
        </h2>
        ${content.events.map(event => {
          const eventDate = event.openingDate 
            ? new Date(event.openingDate).toLocaleDateString('en-US', { 
                weekday: 'short', 
                month: 'short', 
                day: 'numeric' 
              }) 
            : 'Event Date TBD';
          
          return `
          <div style="background: linear-gradient(135deg, #FF6B6B 0%, #FF5252 100%); color: white; padding: 20px; margin-bottom: 15px; border-radius: 8px; cursor: pointer;">
            <a href="https://nextupnearme.com/business/${event.id}" style="text-decoration: none; color: inherit; display: block;">
              <h3 style="margin: 0 0 8px 0; color: white; font-size: 18px; text-decoration: none;">🎉 ${event.name}</h3>
              <p style="margin: 0 0 8px 0; color: white; opacity: 0.9; font-size: 14px;">
                📍 ${event.address}, ${event.city}
              </p>
              <p style="margin: 0 0 8px 0; color: white; opacity: 0.9; font-size: 14px;">
                📅 ${eventDate} • ${event.category || 'Event'}
              </p>
              ${event.description ? `
                <p style="margin: 8px 0 0 0; color: white; opacity: 0.9; font-size: 14px; line-height: 1.4;">
                  ${event.description.slice(0, 100)}${event.description.length > 100 ? '...' : ''}
                </p>
              ` : ''}
              <p style="margin: 10px 0 0 0; color: white; font-size: 12px; font-weight: bold;">
                Click to view details →
              </p>
            </a>
          </div>
          `;
        }).join('')}
      </div>
      ` : ''}

      ${content.justOpened && content.justOpened.length > 0 ? `
      <!-- Just Opened Section -->
      <div style="margin-bottom: 40px;">
        <h2 style="color: #000000; font-size: 24px; margin-bottom: 20px; border-bottom: 2px solid #4CAF50; padding-bottom: 10px;">
          🎊 Just Opened in ${city}
        </h2>
        ${content.justOpened.slice(0, 5).map(business => `
          <div style="background: linear-gradient(135deg, #4CAF50 0%, #45a049 100%); color: white; padding: 20px; margin-bottom: 15px; border-radius: 8px; cursor: pointer;">
            <a href="https://nextupnearme.com/business/${business.id}" style="text-decoration: none; color: inherit; display: block;">
              <h3 style="margin: 0 0 8px 0; color: white; font-size: 18px; text-decoration: none;">🎊 ${business.name}</h3>
              <p style="margin: 0 0 8px 0; color: white; opacity: 0.9; font-size: 14px;">
                📍 ${business.address}, ${business.city}
              </p>
              <p style="margin: 0 0 8px 0; color: white; opacity: 0.9; font-size: 14px;">
                📂 ${business.category} • Opened: ${business.openingDate ? new Date(business.openingDate).toLocaleDateString() : 'Recently'}
              </p>
              ${business.description ? `
                <p style="margin: 8px 0 0 0; color: white; opacity: 0.9; font-size: 14px; line-height: 1.4;">
                  ${business.description.slice(0, 120)}${business.description.length > 120 ? '...' : ''}
                </p>
              ` : ''}
              <p style="margin: 10px 0 0 0; color: white; font-size: 12px; font-weight: bold;">
                Click to view details →
              </p>
            </a>
          </div>
        `).join('')}
        
        <!-- View All Just Opened Link -->
        <div style="text-align: center; margin-top: 20px;">
          <a href="https://nextupnearme.com/${city.toLowerCase().replace(/\s+/g, '-')}?sortBy=just-opened" 
             style="display: inline-block; background-color: #4CAF50; color: white; text-decoration: none; padding: 12px 24px; border-radius: 6px; font-weight: bold; font-size: 14px;">
            View All Just Opened in ${city} →
          </a>
        </div>
      </div>
      ` : ''}

      ${content.businessSpotlight ? `
      <!-- Business Spotlight Section -->
      <div style="margin-bottom: 40px;">
        <h2 style="color: #000000; font-size: 24px; margin-bottom: 20px; border-bottom: 2px solid #FFD700; padding-bottom: 10px;">
          ⭐ Business Spotlight for the Month
        </h2>
        <div style="background: linear-gradient(135deg, #FFD700 0%, #FFA500 100%); color: #333; padding: 25px; margin-bottom: 15px; border-radius: 12px; border: 2px solid #FFD700;">
          <h3 style="margin: 0 0 15px 0; color: #333; font-size: 22px; font-weight: bold;">✨ ${content.businessSpotlight.businessName}</h3>
          
          <div style="margin-bottom: 15px;">
            <p style="margin: 0 0 8px 0; color: #333; font-size: 16px; font-weight: 600;">
              📍 ${content.businessSpotlight.location}
            </p>
            ${content.businessSpotlight.ownerName ? `
              <p style="margin: 0 0 8px 0; color: #333; font-size: 14px;">
                👤 Owned by ${content.businessSpotlight.ownerName}
              </p>
            ` : ''}
          </div>

          <div style="background-color: rgba(255,255,255,0.9); padding: 20px; border-radius: 8px; margin-bottom: 15px;">
            <p style="margin: 0; color: #333; font-size: 16px; line-height: 1.6; font-style: italic;">
              "${content.businessSpotlight.businessDescription}"
            </p>
          </div>

          ${content.businessSpotlight.qaContent ? `
            <div style="background-color: rgba(255,255,255,0.8); padding: 15px; border-radius: 6px;">
              <p style="margin: 0; color: #333; font-size: 14px; line-height: 1.5;">
                ${content.businessSpotlight.qaContent.slice(0, 200)}${content.businessSpotlight.qaContent.length > 200 ? '...' : ''}
              </p>
            </div>
          ` : ''}

          <p style="margin: 15px 0 0 0; color: #333; font-size: 12px; text-align: center; opacity: 0.8;">
            Featured business spotlight for ${content.month}
          </p>
        </div>
      </div>
      ` : ''}

      <!-- CTA Section -->
      <div style="text-align: center; margin: 40px 0;">
        <div style="background-color: #f0f8ff; border: 2px solid #00BFA6; padding: 30px; border-radius: 12px;">
          <h3 style="margin: 0 0 15px 0; color: #000000; font-size: 20px;">Discover More in ${city}</h3>
          <p style="margin: 0 0 20px 0; color: #555; font-size: 16px;">
            Visit our website to see all upcoming businesses and events in your area.
          </p>
          <div style="display: flex; justify-content: center; gap: 15px; flex-wrap: wrap;">
            <a href="https://nextupnearme.com/${city.toLowerCase().replace(/\s+/g, '-')}" 
               style="display: inline-block; background-color: #00BFA6; color: white; text-decoration: none; padding: 15px 30px; border-radius: 6px; font-weight: bold; font-size: 16px;">
              Explore ${city}
            </a>
            <a href="https://nextupnearme.com/${city.toLowerCase().replace(/\s+/g, '-')}?sortBy=just-opened" 
               style="display: inline-block; background-color: #000000; color: white; text-decoration: none; padding: 15px 30px; border-radius: 6px; font-weight: bold; font-size: 16px;">
              Last Month's Openings
            </a>
          </div>
        </div>
      </div>

      <!-- Share Newsletter Section -->
      <div style="text-align: center; margin: 40px 0;">
        <div style="background-color: #fff7e6; border: 2px solid #FFB347; padding: 30px; border-radius: 12px;">
          <h3 style="margin: 0 0 15px 0; color: #000000; font-size: 18px;">💌 Love this newsletter?</h3>
          <p style="margin: 0 0 20px 0; color: #555; font-size: 14px;">
            Help your friends discover what's new in their neighborhood too!
          </p>
          
          <div style="display: flex; justify-content: center; gap: 12px; flex-wrap: wrap; margin-bottom: 15px;">
            <!-- Email Share -->
            <a href="mailto:?subject=${encodeURIComponent(subject)}&body=Check out this great monthly business digest for ${city}: https://nextupnearme.com/${city.toLowerCase().replace(/\s+/g, '-')}" 
               style="display: inline-block; background-color: #4CAF50; color: white; text-decoration: none; padding: 10px 16px; border-radius: 4px; font-size: 12px; font-weight: bold;">
              📧 Email
            </a>
            
            <!-- Facebook Share -->
            <a href="https://www.facebook.com/sharer/sharer.php?u=${encodeURIComponent('https://nextupnearme.com/' + city.toLowerCase().replace(/\s+/g, '-'))}" target="_blank"
               style="display: inline-block; background-color: #3b5998; color: white; text-decoration: none; padding: 10px 16px; border-radius: 4px; font-size: 12px; font-weight: bold;">
              📘 Facebook
            </a>
            
            <!-- LinkedIn Share -->
            <a href="https://www.linkedin.com/sharing/share-offsite/?url=${encodeURIComponent('https://nextupnearme.com/' + city.toLowerCase().replace(/\s+/g, '-'))}" target="_blank"
               style="display: inline-block; background-color: #0077b5; color: white; text-decoration: none; padding: 10px 16px; border-radius: 4px; font-size: 12px; font-weight: bold;">
              💼 LinkedIn
            </a>
            
            <!-- Twitter/X Share -->
            <a href="https://twitter.com/intent/tweet?text=${encodeURIComponent('Check out this great business digest for ' + city + '! 🏪✨')}&url=${encodeURIComponent('https://nextupnearme.com/' + city.toLowerCase().replace(/\s+/g, '-'))}" target="_blank"
               style="display: inline-block; background-color: #000000; color: white; text-decoration: none; padding: 10px 16px; border-radius: 4px; font-size: 12px; font-weight: bold;">
              🐦 Twitter
            </a>
          </div>
          
          <p style="margin: 15px 0 0 0; color: #666; font-size: 12px;">
            Or forward this email directly to friends who'd love to discover local businesses!
          </p>
        </div>
      </div>

      <!-- Footer Info -->
      <div style="border-top: 1px solid #eee; padding-top: 30px; margin-top: 30px; text-align: center;">
        <p style="margin: 0 0 15px 0; color: #777; font-size: 14px;">
          You're receiving this because you signed up for monthly updates for ${city}.
        </p>
        <p style="margin: 0 0 15px 0; color: #777; font-size: 14px;">
          <a href="https://nextupnearme.com/unsubscribe?email=${encodeURIComponent(email)}" style="color: #00BFA6; text-decoration: none;">
            Unsubscribe
          </a> • 
          <a href="https://nextupnearme.com" style="color: #00BFA6; text-decoration: none;">
            NextUpNearMe.com
          </a>
        </p>
        <p style="margin: 0; color: #999; font-size: 12px;">
          NextUpNearMe - Discover what's next in your neighborhood
        </p>
      </div>
    </div>
  </div>
</body>
</html>
  `;

  const textContent = `
${content.month} Business Digest for ${city}

Hi ${name},

Here's your monthly roundup of new businesses and events in ${city}:

NEW BUSINESS LISTINGS THIS MONTH:
${content.newBusinesses.map(b => 
  `• ${b.name} (${b.category}) - ${b.address}, ${b.city} - ${b.openingDate ? new Date(b.openingDate).toLocaleDateString() : 'Opening Soon'}`
).join('\n')}

${content.events.length > 0 ? `
NEW EVENTS/PROMOTIONS LISTINGS THIS MONTH:
${content.events.map(e => {
  const eventDate = e.openingDate ? new Date(e.openingDate).toLocaleDateString('en-US', { weekday: 'short', month: 'short', day: 'numeric' }) : 'Event Date TBD';
  return `🎉 ${e.name} - ${e.address}, ${e.city} - ${eventDate} (${e.category || 'Event'})`;
}).join('\n')}
` : ''}

${content.justOpened && content.justOpened.length > 0 ? `
JUST OPENED IN ${city.toUpperCase()}:
${content.justOpened.slice(0, 5).map(b => 
  `🎊 ${b.name} (${b.category}) - ${b.address}, ${b.city} - Opened: ${b.openingDate ? new Date(b.openingDate).toLocaleDateString() : 'Recently'}`
).join('\n')}

View all just opened in ${city}: https://nextupnearme.com/${city.toLowerCase().replace(/\s+/g, '-')}?sortBy=just-opened
` : ''}

${content.businessSpotlight ? `
BUSINESS SPOTLIGHT FOR THE MONTH:
✨ ${content.businessSpotlight.businessName} - ${content.businessSpotlight.location}
${content.businessSpotlight.ownerName ? `Owned by ${content.businessSpotlight.ownerName}` : ''}
"${content.businessSpotlight.businessDescription}"
` : ''}

Visit https://nextupnearme.com/${city.toLowerCase().replace(/\s+/g, '-')} to explore more!
Last Month's Openings: https://nextupnearme.com/${city.toLowerCase().replace(/\s+/g, '-')}?sortBy=just-opened

---
NextUpNearMe - Discover what's next in your neighborhood
Unsubscribe: https://nextupnearme.com/unsubscribe?email=${encodeURIComponent(email)}
  `;

  return await sendEmail({
    to: email,
    from: 'hello@nextupnearme.com',
    subject: subject,
    html: html,
    text: textContent
  });
}