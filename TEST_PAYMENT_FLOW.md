# Stripe Payment System Test Flow

## Test Steps

### 1. Create Test Business
First, I'll add a test business to the database for testing payment upgrades.

### 2. Navigate to Upgrade Page
Access the upgrade payment page with the test business ID and desired tier.

### 3. Complete Payment Process
- Use Stripe test card numbers
- Verify payment intent creation
- Test webhook processing
- Confirm tier upgrade and emails

### 4. Verify Results
- Check business tier upgrade in admin console
- Verify webhook logs
- Test email notifications
- Confirm dashboard access (for Featured tier)

## Stripe Test Card Numbers
- **Success**: 4242424242424242
- **Declined**: 4000000000000002
- **Requires 3D Secure**: 4000000000003220

## Expected Flow
1. Payment intent created with business metadata
2. Customer completes payment on Stripe
3. Webhook receives payment_intent.succeeded event
4. Business tier upgraded automatically
5. Confirmation email sent
6. Featured tier gets dashboard access

Let's begin the test!