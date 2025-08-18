import rateLimit from 'express-rate-limit';
import { Request, Response, NextFunction } from 'express';
import { monitorSuspiciousActivity, logSecurityEvent } from './monitoring';
import { calculateSpamScore, detectLanguageSpam } from '../utils/spamDetection';

// Rate limiting configurations
export const generalRateLimit = rateLimit({
  windowMs: 15 * 60 * 1000, // 15 minutes
  max: 500, // Increased limit for development
  message: {
    error: 'Too many requests from this IP, please try again later.',
    retryAfter: Math.ceil(15 * 60 / 60) // minutes
  },
  standardHeaders: true,
  legacyHeaders: false,
  skip: (req) => {
    // Skip rate limiting for localhost
    const ip = req.ip || req.connection.remoteAddress;
    return ip === '127.0.0.1' || ip === '::1' || ip?.includes('localhost');
  }
});

export const strictRateLimit = rateLimit({
  windowMs: 15 * 60 * 1000, // 15 minutes
  max: 20, // Increased for development
  message: {
    error: 'Too many requests for this operation, please try again later.',
    retryAfter: Math.ceil(15 * 60 / 60)
  },
  standardHeaders: true,
  legacyHeaders: false,
  skip: (req) => {
    // Skip rate limiting for localhost
    const ip = req.ip || req.connection.remoteAddress;
    return ip === '127.0.0.1' || ip === '::1' || ip?.includes('localhost');
  }
});

export const moderateRateLimit = rateLimit({
  windowMs: 10 * 60 * 1000, // 10 minutes
  max: 50, // Increased for development
  message: {
    error: 'Too many requests, please slow down.',
    retryAfter: Math.ceil(10 * 60 / 60)
  },
  standardHeaders: true,
  legacyHeaders: false,
  skip: (req) => {
    // Skip rate limiting for localhost
    const ip = req.ip || req.connection.remoteAddress;
    return ip === '127.0.0.1' || ip === '::1' || ip?.includes('localhost');
  }
});

// Content validation middleware
export const validateContent = (req: Request, res: Response, next: NextFunction) => {
  const suspiciousPatterns = [
    /\b(viagra|cialis|pharmacy|casino|gambling|crypto|bitcoin)\b/i,
    /\b(click here|buy now|limited time|act now|urgent|free money)\b/i,
    /\b(nigerian prince|lottery winner|inheritance|bank transfer)\b/i,
    /(https?:\/\/[^\s]+){3,}/g, // Multiple URLs
    /(.)\1{10,}/g, // Repeated characters
    /[^\w\s\.,!?'"()-]{5,}/g, // Excessive special characters
  ];

  const fieldsToCheck = ['name', 'description', 'message', 'content', 'story', 'businessName'];
  
  for (const field of fieldsToCheck) {
    const value = req.body[field];
    if (typeof value === 'string') {
      for (const pattern of suspiciousPatterns) {
        if (pattern.test(value)) {
          return res.status(400).json({
            error: 'Content violates our community guidelines. Please review and try again.',
            field: field
          });
        }
      }
      
      // Check for excessive length
      if (value.length > 5000) {
        return res.status(400).json({
          error: 'Content is too long. Please keep it under 5000 characters.',
          field: field
        });
      }
    }
  }

  next();
};

// Email validation middleware
export const validateEmail = (req: Request, res: Response, next: NextFunction) => {
  const { email } = req.body;
  
  if (!email) {
    return next();
  }

  // Basic email format validation
  const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
  if (!emailRegex.test(email)) {
    return res.status(400).json({
      error: 'Please provide a valid email address.'
    });
  }

  // Check for suspicious email patterns
  const suspiciousEmailPatterns = [
    /^[a-z0-9]+@[a-z0-9]+\.(tk|ml|ga|cf)$/i, // Suspicious TLDs
    /^\d+@/, // Email starting with numbers
    /^.{1,2}@/, // Very short local part
    /@.*\d{4,}/, // Domain with many numbers
  ];

  for (const pattern of suspiciousEmailPatterns) {
    if (pattern.test(email)) {
      return res.status(400).json({
        error: 'Email address appears to be invalid. Please use a different email.'
      });
    }
  }

  next();
};

// Track submission attempts per IP
const submissionTracker = new Map<string, { count: number; lastSubmission: number; content: string[] }>();

export const trackSubmissions = (req: Request, res: Response, next: NextFunction) => {
  const ip = req.ip || req.connection.remoteAddress || 'unknown';
  const now = Date.now();
  const content = JSON.stringify(req.body);
  
  const tracker = submissionTracker.get(ip) || { count: 0, lastSubmission: 0, content: [] };
  
  // Reset count if more than 1 hour has passed
  if (now - tracker.lastSubmission > 60 * 60 * 1000) {
    tracker.count = 0;
    tracker.content = [];
  }
  
  // Check for duplicate content
  if (tracker.content.includes(content)) {
    return res.status(429).json({
      error: 'Duplicate submission detected. Please wait before submitting again.'
    });
  }
  
  // Check submission frequency
  if (tracker.count >= 10) {
    return res.status(429).json({
      error: 'Too many submissions from this IP. Please try again later.'
    });
  }
  
  tracker.count++;
  tracker.lastSubmission = now;
  tracker.content.push(content);
  
  // Keep only last 5 submissions for comparison
  if (tracker.content.length > 5) {
    tracker.content.shift();
  }
  
  submissionTracker.set(ip, tracker);
  next();
};

// Clean up old tracking data periodically
setInterval(() => {
  const now = Date.now();
  for (const [ip, tracker] of submissionTracker.entries()) {
    if (now - tracker.lastSubmission > 2 * 60 * 60 * 1000) { // 2 hours
      submissionTracker.delete(ip);
    }
  }
}, 30 * 60 * 1000); // Clean up every 30 minutes

// Honeypot field validation
export const validateHoneypot = (req: Request, res: Response, next: NextFunction) => {
  // Check for common honeypot field names
  const honeypotFields = ['website', 'url', 'homepage', 'link', 'bot_field', 'spam_check'];
  
  for (const field of honeypotFields) {
    if (req.body[field] && req.body[field].trim() !== '') {
      // Silently reject - likely a bot
      return res.status(400).json({
        error: 'Please fill out the form correctly.'
      });
    }
  }
  
  next();
};

// User-Agent validation
export const validateUserAgent = (req: Request, res: Response, next: NextFunction) => {
  const userAgent = req.get('User-Agent') || '';
  
  // Block known bot patterns
  const botPatterns = [
    /curl/i,
    /wget/i,
    /python-requests/i,
    /bot/i,
    /crawler/i,
    /spider/i,
    /scraper/i,
  ];
  
  // Allow legitimate bots (search engines, etc.)
  const legitimateBots = [
    /googlebot/i,
    /bingbot/i,
    /slurp/i,
    /duckduckbot/i,
    /facebookexternalhit/i,
    /twitterbot/i,
  ];
  
  const isBot = botPatterns.some(pattern => pattern.test(userAgent));
  const isLegitimate = legitimateBots.some(pattern => pattern.test(userAgent));
  
  if (isBot && !isLegitimate) {
    return res.status(403).json({
      error: 'Access denied.'
    });
  }
  
  next();
};

// Combined anti-spam middleware for forms
export const antiSpamMiddleware = [
  validateUserAgent,
  validateHoneypot,
  validateEmail,
  validateContent,
  trackSubmissions,
];

// Specific middleware combinations for different endpoints
export const businessListingAntiSpam = [
  strictRateLimit,
  ...antiSpamMiddleware,
];

export const newsletterAntiSpam = [
  moderateRateLimit,
  validateEmail,
  trackSubmissions,
];

export const testimonialAntiSpam = [
  moderateRateLimit,
  ...antiSpamMiddleware,
];

export const contactAntiSpam = [
  strictRateLimit,
  ...antiSpamMiddleware,
];