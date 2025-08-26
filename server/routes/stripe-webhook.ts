import { Router } from 'express';
import Stripe from 'stripe';
import { storage } from '../storage';

const router = Router();

if (!process.env.STRIPE_SECRET_KEY) {
  throw new Error('Missing required Stripe secret: STRIPE_SECRET_KEY');
}

const stripe = new Stripe(process.env.STRIPE_SECRET_KEY, {
  apiVersion: '2023-10-16',
});

// Stripe webhook endpoint to handle successful payments
router.post('/stripe-webhook', async (req, res) => {
  const sig = req.headers['stripe-signature'] as string;
  let event: Stripe.Event;

  try {
    // In development, accept test webhooks without signature verification
    if (process.env.NODE_ENV === 'development' && sig === 'test') {
      event = req.body;
    } else {
      // Verify webhook signature in production
      event = stripe.webhooks.constructEvent(
        req.body,
        sig,
        process.env.STRIPE_WEBHOOK_SECRET || 'whsec_test'
      );
    }
  } catch (err) {
    console.error('Webhook signature verification failed:', err);
    return res.status(400).send(`Webhook Error: ${err}`);
  }

  console.log('Received Stripe webhook event:', event.type);

  try {
    switch (event.type) {
      case 'checkout.session.completed': {
        const session = event.data.object as Stripe.Checkout.Session;
        console.log('Checkout session completed:', session.id);
        
        // Extract business ID and tier from metadata
        const businessId = session.metadata?.businessId;
        const tier = session.metadata?.tier as 'tier2' | 'tier3';
        
        if (businessId && tier) {
          // Update business tier and status
          const updatedBusiness = await storage.updateBusinessTier(businessId, tier);
          
          if (updatedBusiness) {
            console.log(`✅ Updated business ${businessId} to ${tier} tier`);
            
            // Update business status to live
            await storage.updateBusinessStatus(
              businessId,
              'live',
              `Upgraded to ${tier === 'tier2' ? 'Enhanced' : 'Featured'} tier via payment`,
              'system'
            );
            
            // Update payment intent status
            if (session.payment_intent) {
              await storage.updatePaymentIntentStatus(
                session.payment_intent as string,
                'succeeded',
                updatedBusiness.name
              );
            }
            
            console.log(`✅ Business ${updatedBusiness.name} successfully upgraded to ${tier}`);
          }
        }
        break;
      }
      
      case 'payment_intent.succeeded': {
        const paymentIntent = event.data.object as Stripe.PaymentIntent;
        console.log('Payment intent succeeded:', paymentIntent.id);
        
        // Update payment intent status in database
        await storage.updatePaymentIntentStatus(
          paymentIntent.id,
          'succeeded'
        );
        break;
      }
      
      case 'payment_intent.payment_failed': {
        const paymentIntent = event.data.object as Stripe.PaymentIntent;
        console.log('Payment intent failed:', paymentIntent.id);
        
        // Update payment intent status in database
        await storage.updatePaymentIntentStatus(
          paymentIntent.id,
          'failed'
        );
        break;
      }
      
      default:
        console.log(`Unhandled event type: ${event.type}`);
    }
    
    res.status(200).json({ received: true });
  } catch (error) {
    console.error('Error processing webhook:', error);
    res.status(500).json({ error: 'Webhook processing failed' });
  }
});

export default router;