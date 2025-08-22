# SendGrid Inbound Parse Setup for NextUpNearMe

## Overview
SendGrid Inbound Parse allows NextUpNearMe to receive emails sent to your domain and process them automatically through webhook endpoints.

## 🚀 Quick Setup Guide

### Step 1: Set Up SendGrid with Unique Subdomain

**Issue**: Your domain records are managed by MailerSend and can't be edited.

**Solution**: Set up SendGrid authentication using a unique subdomain prefix.

**In SendGrid Domain Authentication:**
Instead of using `nextupnearme.com`, use: `sg.nextupnearme.com`

This will generate unique CNAME records like:
- `em1234.sg.nextupnearme.com`
- `s1._domainkey.sg.nextupnearme.com`  
- `s2._domainkey.sg.nextupnearme.com`

**Result**: No conflicts with MailerSend records, both services work independently.

### Step 2: Keep Your MX Record

Your MX record is correct:
- **Type**: `MX`
- **Host**: `parse` 
- **Points to**: `mx.sendgrid.net.`
- **Priority**: `10`

### Step 2: SendGrid Dashboard Configuration

1. **Login to SendGrid**: Go to https://app.sendgrid.com
2. **Navigate**: Settings → Inbound Parse
3. **Click**: "Add Host & URL"
4. **Configure**:
   - **Hostname**: `email.nextupnearme.com`
   - **URL**: `https://nextupnearme.com/api/parse/inbound`
   - **Spam Check**: ✅ Enable (checks emails ≤2.5MB for spam)
   - **Send Raw**: ❌ Leave disabled (we don't need full MIME)

### Step 3: Test Your Setup

Once DNS propagates (15 minutes - 48 hours), test by sending emails to:

- `contact@email.nextupnearme.com` - Routes to contact inquiry handler
- `business@email.nextupnearme.com` - Routes to business inquiry handler  
- `support@email.nextupnearme.com` - Routes to support request handler
- `anything@email.nextupnearme.com` - Routes to general email handler

## 📧 Email Routing System

The system automatically routes incoming emails based on the recipient address:

| Email Address Pattern | Handler Function | Action |
|----------------------|------------------|--------|
| `contact@email.*` or `info@email.*` | Contact Inquiry | Sends admin notification for general inquiries |
| `business@email.*` or `submit@email.*` | Business Inquiry | Handles business submission questions |
| `support@email.*` or `help@email.*` | Support Request | Creates priority support notifications |
| All other addresses | General Email | Logs and notifies admin for review |

## 🔧 Webhook Endpoint Details

**Endpoint**: `POST /api/parse/inbound`
**Features**:
- Processes all email content (text, HTML, attachments)
- Intelligent routing based on recipient email
- Admin notifications for all incoming emails
- Attachment handling with multer
- Error logging with 200 response to prevent SendGrid retries

## 📋 Email Address Recommendations

Set up these email addresses for your business:

### Customer-Facing Addresses
- `contact@email.nextupnearme.com` - General inquiries
- `info@email.nextupnearme.com` - Information requests
- `support@email.nextupnearme.com` - Technical support
- `help@email.nextupnearme.com` - User assistance

### Business-Facing Addresses  
- `business@email.nextupnearme.com` - Business submissions
- `submit@email.nextupnearme.com` - Listing submissions
- `partnerships@email.nextupnearme.com` - Partnership inquiries

### Internal Use
- `admin@email.nextupnearme.com` - Administrative communications

## 🛠️ Advanced Configuration (Optional)

### Domain Authentication
For better deliverability, also set up these CNAME records:

1. Get your unique SendGrid values from Dashboard → Settings → Sender Authentication
2. Add the CNAME records provided by SendGrid

### Email Forwarding
To receive emails in your personal inbox, modify the handler functions in `server/routes.ts` to forward processed emails to your personal email.

## 🔍 Monitoring & Troubleshooting

### Check Email Processing
Monitor server logs for:
```
Received inbound email via SendGrid Parse:
Email Details: { from, to, subject, ... }
Processing [contact|business|support|general] [inquiry|request] from: [email]
```

### Common Issues
- **No webhook calls**: Check MX record points to `mx.sendgrid.net.`
- **DNS not propagated**: Wait up to 48 hours or check with DNS checker tools
- **Wrong subdomain**: Ensure SendGrid hostname matches your MX record subdomain

### Testing Tools
- **DNS Checker**: https://dnschecker.org/mx-lookup.php
- **SendGrid Activity Feed**: Monitor webhook calls in your SendGrid dashboard
- **MX Lookup**: https://mxtoolbox.com/mx-lookup.aspx

## 📈 Next Steps

1. **Add DNS MX record** for `email.nextupnearme.com`
2. **Configure SendGrid** inbound parse settings
3. **Test email routing** by sending test emails
4. **Customize handlers** in `server/routes.ts` for your specific needs
5. **Set up email forwarding** to your personal inbox
6. **Monitor logs** to ensure emails are being processed

Your NextUpNearMe platform now supports full two-way email communication!