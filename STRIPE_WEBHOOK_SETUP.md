# Stripe Webhook Setup Guide

## Step-by-Step Instructions

### 1. Go to Stripe Dashboard
- Visit: https://dashboard.stripe.com/webhooks
- Make sure you're in the correct account (not test mode unless testing)

### 2. Create New Webhook Endpoint
- Click **"Add endpoint"** button
- **Endpoint URL**: `https://em8822.nextupnearme.com/api/stripe-webhook`
- **Description**: NextUpNearMe Payment Completion

### 3. Select Events to Listen For
In the "Events to send" section:
- Click **"+ Select events"**
- Search for: `payment_intent.succeeded`
- Check the box next to `payment_intent.succeeded`
- Click **"Add events"**

### 4. Create the Webhook
- Click **"Add endpoint"** at the bottom
- Stripe will create your webhook and test the connection

### 5. Get Your Signing Secret
After creating the webhook:
- Click on the webhook you just created
- In the **"Signing secret"** section, click **"Reveal"**
- Copy the secret (starts with `whsec_...`)
- This is your `STRIPE_WEBHOOK_SECRET`

### 6. Add Secret to Environment
- In Replit: Go to Secrets tab
- Add new secret:
  - **Key**: `STRIPE_WEBHOOK_SECRET`
  - **Value**: `whsec_1234567890abcdef...` (your actual secret)

### 7. Test the Webhook
- In Stripe dashboard, click **"Send test webhook"**
- Select `payment_intent.succeeded` event
- Click **"Send test webhook"**
- Should see successful response from your server

## What This Webhook Does
When a customer completes payment:
1. Stripe sends notification to your webhook
2. Your server verifies it's really from Stripe (using the secret)
3. Automatically upgrades business to paid tier
4. Creates login access for Featured tier businesses
5. Sends confirmation emails
6. Notifies admin of payment

## Security Note
The webhook secret ensures only legitimate Stripe notifications are processed. Without it, anyone could fake payment notifications to your server.

## Troubleshooting
- **Connection fails**: Check your server is running at em8822.nextupnearme.com
- **Authentication error**: Double-check the webhook secret matches exactly
- **No events**: Make sure `payment_intent.succeeded` is selected
- **Server error**: Check your server logs for webhook processing errors

Your payment system will be fully operational once this webhook is configured!