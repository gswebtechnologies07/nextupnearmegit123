import rateLimit from "express-rate-limit";
import { Request, Response, NextFunction } from "express";

// General rate limiting for all API routes
export const generalRateLimit = rateLimit({
  windowMs: 15 * 60 * 1000, // 15 minutes
  max: 100, // Limit each IP to 100 requests per windowMs
  message: {
    error: "Too many requests from this IP, please try again later."
  },
  standardHeaders: true,
  legacyHeaders: false,
});

// Strict rate limiting for business listing submissions
export const businessListingAntiSpam = rateLimit({
  windowMs: 60 * 60 * 1000, // 1 hour
  max: 3, // Max 3 listing attempts per IP per hour
  message: {
    error: "Too many listing submissions. Please wait before submitting another business."
  },
  standardHeaders: true,
  legacyHeaders: false,
});

// Newsletter/digest signup protection
export const newsletterAntiSpam = rateLimit({
  windowMs: 60 * 60 * 1000, // 1 hour
  max: 5, // Max 5 newsletter signups per IP per hour
  message: {
    error: "Too many newsletter signups. Please try again later."
  },
  standardHeaders: true,
  legacyHeaders: false,
});

// Notification ("Notify Me") signup protection
export const notificationAntiSpam = rateLimit({
  windowMs: 60 * 60 * 1000, // 1 hour
  max: 5, // Max 5 notification signups per IP per hour
  message: {
    error: "Too many notification signups. Please try again later."
  },
  standardHeaders: true,
  legacyHeaders: false,
});

// Contact form protection
export const contactAntiSpam = rateLimit({
  windowMs: 60 * 60 * 1000, // 1 hour
  max: 3, // Max 3 contact submissions per IP per hour
  message: {
    error: "Too many contact form submissions. Please try again later."
  },
  standardHeaders: true,
  legacyHeaders: false,
});

// Honeypot middleware - blocks bots that fill hidden fields
export const honeypotProtection = (req: Request, res: Response, next: NextFunction) => {
  // Check for honeypot fields in request body
  const honeypotFields = ['website_url', 'company_name', 'full_name', 'phone_number'];
  
  for (const field of honeypotFields) {
    if (req.body[field] && req.body[field].trim() !== '') {
      console.log(`Honeypot triggered: ${field} filled by ${req.ip}`);
      return res.status(429).json({
        error: "Spam detected. Please try again.",
        code: "HONEYPOT_TRIGGERED"
      });
    }
  }
  
  next();
};

// Disposable email domain blocklist
const DISPOSABLE_EMAIL_DOMAINS = [
  '10minutemail.com', 'guerrillamail.com', 'mailinator.com', 'tempmail.org',
  'throwaway.email', 'temp-mail.org', 'getnada.com', 'maildrop.cc',
  'yopmail.com', 'sharklasers.com', 'guerrillamail.org', 'grr.la',
  'temp-mail.io', 'disposablemail.com', 'tempemail.co', 'tempail.com'
];

// Content validation middleware
export const contentValidation = (req: Request, res: Response, next: NextFunction) => {
  const { name, description, website, email } = req.body;
  
  // Block disposable email domains
  if (email) {
    const emailDomain = email.split('@')[1]?.toLowerCase();
    if (DISPOSABLE_EMAIL_DOMAINS.includes(emailDomain)) {
      return res.status(400).json({
        error: "Please use a business email address, not a temporary email service.",
        code: "DISPOSABLE_EMAIL_BLOCKED"
      });
    }
  }
  
  // Block excessive uppercase in business name
  if (name && name.length > 0) {
    const uppercaseRatio = (name.match(/[A-Z]/g) || []).length / name.length;
    if (uppercaseRatio > 0.7 && name.length > 5) {
      return res.status(400).json({
        error: "Please use normal capitalization for your business name.",
        code: "EXCESSIVE_CAPS"
      });
    }
    
    // Block overly long names
    if (name.length > 80) {
      return res.status(400).json({
        error: "Business name is too long. Please keep it under 80 characters.",
        code: "NAME_TOO_LONG"
      });
    }
  }
  
  // Count external links in description
  if (description) {
    const linkCount = (description.match(/https?:\/\/[^\s]+/g) || []).length;
    if (linkCount > 3) {
      return res.status(400).json({
        error: "Too many links in description. Please limit to 3 links maximum.",
        code: "TOO_MANY_LINKS"
      });
    }
  }
  
  next();
};

// Velocity check for same email/business creating multiple listings quickly
const recentSubmissions = new Map<string, number[]>();

export const velocityCheck = (req: Request, res: Response, next: NextFunction) => {
  const { email, name } = req.body;
  const key = `${email || req.ip}_${name || 'unknown'}`;
  const now = Date.now();
  const tenMinutes = 10 * 60 * 1000;
  
  // Clean old entries
  for (const [submissionKey, timestamps] of recentSubmissions.entries()) {
    recentSubmissions.set(submissionKey, timestamps.filter(time => now - time < tenMinutes));
    if (recentSubmissions.get(submissionKey)!.length === 0) {
      recentSubmissions.delete(submissionKey);
    }
  }
  
  // Check current submissions
  const submissions = recentSubmissions.get(key) || [];
  if (submissions.length >= 2) {
    return res.status(429).json({
      error: "Too many similar submissions in a short time. Please wait before submitting again.",
      code: "VELOCITY_LIMIT_EXCEEDED"
    });
  }
  
  // Record this submission
  submissions.push(now);
  recentSubmissions.set(key, submissions);
  
  next();
};

// Spam keyword detection
const SPAM_KEYWORDS = [
  'crypto', 'bitcoin', 'nft', 'investment opportunity', 'get rich quick',
  'work from home guaranteed', 'whatsapp', 'telegram', 'click here now',
  'limited time only', 'act now', 'call now', 'free money', 'earn $$$'
];

export const spamKeywordFilter = (req: Request, res: Response, next: NextFunction) => {
  const { name, description, specialOffers } = req.body;
  const textToCheck = `${name || ''} ${description || ''} ${specialOffers || ''}`.toLowerCase();
  
  for (const keyword of SPAM_KEYWORDS) {
    if (textToCheck.includes(keyword.toLowerCase())) {
      // Don't block immediately, but flag for admin review
      req.body._flaggedForSpam = true;
      req.body._spamReason = `Contains suspicious keyword: ${keyword}`;
      break;
    }
  }
  
  next();
};