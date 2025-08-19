import { Request, Response, NextFunction } from "express";

// Enhanced email validation with business email preferences
export const validateBusinessEmail = (req: Request, res: Response, next: NextFunction) => {
  const { email, ownerEmail, tier } = req.body;
  const emailToValidate = ownerEmail || email;
  
  if (!emailToValidate) {
    return next(); // Email validation handled by schema
  }
  
  // Basic email format validation
  const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
  if (!emailRegex.test(emailToValidate)) {
    return res.status(400).json({
      error: "Please enter a valid email address.",
      code: "INVALID_EMAIL_FORMAT"
    });
  }
  
  const domain = emailToValidate.split('@')[1].toLowerCase();
  
  // For Tier 2 and Tier 3, encourage business domains
  if (tier === 'tier2' || tier === 'tier3') {
    const personalEmailDomains = [
      'gmail.com', 'yahoo.com', 'hotmail.com', 'outlook.com', 'aol.com',
      'icloud.com', 'live.com', 'msn.com', 'yahoo.co.uk', 'gmail.co.uk'
    ];
    
    if (personalEmailDomains.includes(domain)) {
      // Add a flag but don't block - businesses often use personal emails initially
      req.body._businessEmailWarning = true;
    }
  }
  
  // Allowed TLD validation
  const allowedTlds = [
    'com', 'org', 'net', 'edu', 'gov', 'mil', 'io', 'co', 'biz', 'info',
    'us', 'uk', 'ca', 'au', 'de', 'fr', 'jp', 'cn', 'in', 'br', 'mx', 'es', 'it'
  ];
  
  const tld = domain.split('.').pop();
  if (!tld || !allowedTlds.includes(tld)) {
    return res.status(400).json({
      error: "Please use an email from a recognized domain (.com, .org, .net, etc.)",
      code: "INVALID_EMAIL_TLD"
    });
  }
  
  next();
};

// Double opt-in tracking for newsletters and notifications
const pendingConfirmations = new Map<string, {
  email: string;
  type: 'newsletter' | 'notification' | 'digest';
  data: any;
  expires: number;
}>();

export const requireDoubleOptIn = async (req: Request, res: Response, next: NextFunction) => {
  const { email } = req.body;
  const confirmationType = req.path.includes('newsletter') ? 'newsletter' : 
                          req.path.includes('notification') ? 'notification' : 'digest';
  
  // Generate confirmation token
  const token = require('crypto').randomBytes(32).toString('hex');
  const expires = Date.now() + (24 * 60 * 60 * 1000); // 24 hours
  
  // Store pending confirmation
  pendingConfirmations.set(token, {
    email,
    type: confirmationType,
    data: req.body,
    expires
  });
  
  // In production, send confirmation email here
  console.log(`Double opt-in required for ${email} - token: ${token}`);
  
  // Return success but don't actually create the subscription yet
  res.status(200).json({
    message: "Please check your email and click the confirmation link to complete your signup.",
    confirmationRequired: true
  });
};

// Confirm double opt-in
export const confirmOptIn = async (req: Request, res: Response) => {
  const { token } = req.params;
  
  const confirmation = pendingConfirmations.get(token);
  if (!confirmation) {
    return res.status(400).json({
      error: "Invalid or expired confirmation link.",
      code: "INVALID_CONFIRMATION"
    });
  }
  
  if (Date.now() > confirmation.expires) {
    pendingConfirmations.delete(token);
    return res.status(400).json({
      error: "Confirmation link has expired. Please sign up again.",
      code: "CONFIRMATION_EXPIRED"
    });
  }
  
  // Process the original request
  try {
    const { storage } = await import("../storage");
    
    switch (confirmation.type) {
      case 'newsletter':
      case 'digest':
        await storage.createWeeklyDigest(confirmation.data);
        break;
      case 'notification':
        await storage.createNotification(confirmation.data);
        break;
    }
    
    pendingConfirmations.delete(token);
    
    res.status(200).json({
      message: "Email confirmed successfully! You're now subscribed.",
      confirmed: true
    });
  } catch (error) {
    res.status(500).json({
      error: "Failed to process confirmation.",
      code: "CONFIRMATION_PROCESSING_ERROR"
    });
  }
};

// Clean up expired confirmations periodically
setInterval(() => {
  const now = Date.now();
  for (const [token, confirmation] of pendingConfirmations.entries()) {
    if (now > confirmation.expires) {
      pendingConfirmations.delete(token);
    }
  }
}, 60 * 60 * 1000); // Clean up every hour