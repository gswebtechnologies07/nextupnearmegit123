# SendGrid Inbound Parse & Domain Authentication Setup Guide

## CURRENT STATUS
- ✅ Outbound emails working (SendGrid API configured)
- ✅ Inbound parse webhook route implemented (`/api/parse/inbound`)
- ✅ Email routing logic for contact, business, and support inquiries
- ❌ Domain authentication needed for deliverability
- ❌ Inbound parse DNS/MX records needed

## 1. DOMAIN AUTHENTICATION SETUP

### Step 1: SendGrid Dashboard Setup
1. Login to SendGrid Dashboard
2. Go to **Settings** → **Sender Authentication**
3. Click **Authenticate Your Domain**
4. Enter domain: `nextupnearme.com` (no www)
5. Choose **Automated Security: ON** (recommended)
6. Select your DNS provider

### Step 2: DNS Records for Domain Authentication
Add these CNAME records to your DNS provider:

```
Type: CNAME
Name: em[####].nextupnearme.com
Value: u[####].wl[###].sendgrid.net

Type: CNAME  
Name: s1._domainkey.nextupnearme.com
Value: s1.domainkey.u[####].wl[###].sendgrid.net

Type: CNAME
Name: s2._domainkey.nextupnearme.com  
Value: s2.domainkey.u[####].wl[###].sendgrid.net
```

*Note: Replace [####] with actual values provided by SendGrid*

### Step 3: DMARC Policy (Optional but Recommended)
```
Type: TXT
Name: _dmarc.nextupnearme.com
Value: v=DMARC1; p=quarantine; rua=mailto:dmarc@nextupnearme.com
```

## 2. INBOUND PARSE SETUP

### Step 1: SendGrid Inbound Parse Configuration
**OPTION A**: Direct domain (recommended)
1. In SendGrid Dashboard, go to **Settings** → **Inbound Parse**
2. Click **Add Host & URL**
3. Configure:
   - **Hostname**: `nextupnearme.com` (your main domain)
   - **URL**: `https://nextupnearme.com/api/parse/inbound`
   - **Check "POST the raw, full MIME message"**
   - **Enable spam check** (recommended)

**OPTION B**: Subdomain (if you need it separate)
- **Hostname**: `parse.nextupnearme.com`
- Same URL and settings

### Step 2: DNS MX Record for Inbound Parse

**OPTION A**: Direct domain emails
```
Type: MX
Name: @ (or nextupnearme.com)
Value: mx.sendgrid.net
Priority: 10
```

**OPTION B**: Subdomain emails  
```
Type: MX
Name: parse.nextupnearme.com
Value: mx.sendgrid.net
Priority: 10
```

### Step 3: Email Routing Setup

**OPTION A**: Direct domain emails
- `contact@nextupnearme.com` → Contact inquiries
- `business@nextupnearme.com` → Business submissions  
- `support@nextupnearme.com` → Support requests
- Any email to `*@nextupnearme.com` → General processing

**OPTION B**: Subdomain emails
- `contact@parse.nextupnearme.com` → Contact inquiries
- `business@parse.nextupnearme.com` → Business submissions  
- `support@parse.nextupnearme.com` → Support requests

## 3. WEBHOOK ENDPOINT STATUS
✅ **Already Implemented**: `/api/parse/inbound` route handles:
- Contact inquiries (`contact@parse.nextupnearme.com`)
- Business submissions (`business@parse.nextupnearme.com`)
- Support requests (`support@parse.nextupnearme.com`)
- General email routing (any other address)
- Automatic admin notifications
- File attachment processing
- HTML and text content parsing

## 4. EMAIL FORWARDING SETUP (Alternative)
If you prefer direct forwarding to existing email addresses:

### MX Records for Direct Email
```
Type: MX
Name: nextupnearme.com
Value: mx.sendgrid.net
Priority: 10

Type: MX  
Name: nextupnearme.com
Value: [your-email-provider-mx]
Priority: 20
```

## 5. VERIFICATION STEPS

### Domain Authentication Verification
1. Wait up to 48 hours after adding DNS records
2. Click **Verify** in SendGrid Dashboard
3. Look for green checkmarks

### Inbound Parse Testing
1. Send test email to `contact@parse.nextupnearme.com`
2. Check server logs for webhook processing
3. Verify admin notification emails are sent

## 6. PRODUCTION RECOMMENDATIONS

### Security
- Enable webhook signature verification
- Use HTTPS for all webhook URLs
- Set up proper DMARC policy

### Monitoring
- Monitor SendGrid Activity dashboard
- Set up bounce/spam notifications
- Track email deliverability metrics

### Backup
- Configure multiple MX records for redundancy
- Set up email forwarding rules
- Maintain fallback contact methods

## NEXT STEPS
1. Add DNS records for domain authentication
2. Configure inbound parse hostname
3. Test email sending and receiving
4. Verify all email workflows work end-to-end