# NextUpNearMe DNS Setup Checklist

## 1. DOMAIN AUTHENTICATION RECORDS (Required for Email Deliverability)

### DNS Records to Add:
**Important**: Get exact values from SendGrid Dashboard → Settings → Sender Authentication

```bash
# Step 1: Login to SendGrid Dashboard
# Step 2: Go to Settings → Sender Authentication  
# Step 3: Click "Authenticate Your Domain"
# Step 4: Enter "nextupnearme.com" (no www)
# Step 5: Choose "Automated Security: ON"
# Step 6: Copy the EXACT values shown below and add to your DNS
```

### CNAME Records for Domain Authentication:
```
Type: CNAME
Name: em[XXXX].nextupnearme.com
Value: u[XXXX].wl[XXX].sendgrid.net
TTL: 300

Type: CNAME  
Name: s1._domainkey.nextupnearme.com
Value: s1.domainkey.u[XXXX].wl[XXX].sendgrid.net
TTL: 300

Type: CNAME
Name: s2._domainkey.nextupnearme.com
Value: s2.domainkey.u[XXXX].wl[XXX].sendgrid.net  
TTL: 300
```

### DMARC Record (Recommended):
```
Type: TXT
Name: _dmarc.nextupnearme.com
Value: v=DMARC1; p=quarantine; rua=mailto:dmarc@nextupnearme.com
TTL: 300
```

## 2. INBOUND PARSE RECORDS (For Receiving Emails)

### MX Record for Inbound Parse:
```
Type: MX
Name: parse.nextupnearme.com
Value: mx.sendgrid.net.
Priority: 10
TTL: 300
```

### SendGrid Dashboard Configuration:
1. **Settings** → **Inbound Parse** → **Add Host & URL**
2. **Hostname**: `parse.nextupnearme.com`
3. **URL**: `https://nextupnearme.com/api/parse/inbound`
4. **Check**: "POST the raw, full MIME message"
5. **Check**: "Enable spam check"

## 3. EMAIL ADDRESSES THAT WILL WORK AFTER SETUP

### Inbound Emails (People can send TO these):
- `contact@parse.nextupnearme.com` → Contact form processing
- `business@parse.nextupnearme.com` → Business submission processing  
- `support@parse.nextupnearme.com` → Support ticket processing
- `anything@parse.nextupnearme.com` → General email processing

### Outbound Emails (Your system sends FROM these):
- `hello@nextupnearme.com` → Automated emails
- `admin@nextupnearme.com` → Admin notifications  
- `business@nextupnearme.com` → Business communications

## 4. VERIFICATION STEPS

### Domain Authentication Verification:
1. Add all CNAME records to your DNS provider
2. Wait 15-60 minutes for DNS propagation
3. Return to SendGrid Dashboard
4. Click **"Verify"** button
5. Look for green checkmarks ✅

### Inbound Parse Verification:
1. Add MX record to your DNS provider
2. Configure hostname in SendGrid Dashboard
3. Wait 15-60 minutes for DNS propagation
4. Send test email to: `contact@parse.nextupnearme.com`
5. Check server logs for webhook processing

## 5. TESTING COMMANDS

### Check DNS Propagation:
```bash
# Check CNAME records
dig CNAME em[XXXX].nextupnearme.com
dig CNAME s1._domainkey.nextupnearme.com  
dig CNAME s2._domainkey.nextupnearme.com

# Check MX record
dig MX parse.nextupnearme.com

# Check TXT record  
dig TXT _dmarc.nextupnearme.com
```

### Test Inbound Parse:
```bash
# Send email via command line (if available)
echo "Test email body" | mail -s "Test Subject" contact@parse.nextupnearme.com

# Or use any email client to send to:
# contact@parse.nextupnearme.com
```

## 6. COMMON DNS PROVIDER INSTRUCTIONS

### Cloudflare:
1. Dashboard → DNS → Records
2. Add Record → Select Type (CNAME/MX/TXT)
3. **Important**: Turn OFF Proxy for email records
4. Click Save

### GoDaddy:
1. DNS Management → Records
2. Add → Select Type
3. Enter Name and Value exactly as shown
4. Save

### Namecheap:
1. Advanced DNS → Host Records
2. Add New Record → Select Type
3. Enter Host and Value
4. Save All Changes

## 7. EXPECTED RESULTS

### Before Setup:
❌ Emails to admin@nextupnearme.com may go to spam
❌ Cannot receive emails at your domain  
❌ "via SendGrid" warnings in emails

### After Setup:
✅ Professional email delivery (no "via SendGrid")
✅ Emails reach inbox, not spam
✅ Can receive emails at parse.nextupnearme.com
✅ Automatic processing of inbound emails
✅ Full email marketing compliance

## 8. TROUBLESHOOTING

### Domain Authentication Issues:
- Verify EXACT values from SendGrid (case-sensitive)
- Remove any existing conflicting DNS records
- Wait up to 48 hours for global DNS propagation

### Inbound Parse Issues:
- Ensure MX record points to `mx.sendgrid.net.` (note the period)
- Verify webhook URL returns 200 status code
- Check that hostname matches exactly in SendGrid dashboard

### General Email Issues:
- Check SendGrid Activity dashboard for delivery status
- Verify API key has proper permissions
- Monitor server logs for webhook processing

## PRIORITY ORDER:
1. **Domain Authentication** (fixes delivery issues)
2. **Inbound Parse** (enables receiving emails)
3. **DMARC Policy** (improves security)
4. **Testing & Verification** (confirms everything works)