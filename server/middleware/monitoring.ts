import { Request, Response, NextFunction } from 'express';
import { calculateSpamScore, detectLanguageSpam, generateFingerprint } from '../utils/spamDetection';

// Store suspicious activity
const suspiciousActivity = new Map<string, {
  count: number;
  lastActivity: Date;
  reasons: string[];
}>();

// Store blocked IPs temporarily
const blockedIPs = new Set<string>();

export const monitorSuspiciousActivity = (req: Request, res: Response, next: NextFunction) => {
  const ip = req.ip || req.connection.remoteAddress || 'unknown';
  const fingerprint = generateFingerprint(req);
  
  // Check if IP is temporarily blocked
  if (blockedIPs.has(ip)) {
    return res.status(429).json({
      error: 'Access temporarily restricted due to suspicious activity.'
    });
  }
  
  // Analyze request for suspicious patterns
  const userAgent = req.get('User-Agent') || '';
  const content = JSON.stringify(req.body);
  
  let suspiciousScore = 0;
  const reasons: string[] = [];
  
  // Check User-Agent
  if (!userAgent || userAgent.length < 10) {
    suspiciousScore += 20;
    reasons.push('Missing or suspicious User-Agent');
  }
  
  // Check for automated tools
  if (/curl|wget|python-requests|postman/i.test(userAgent)) {
    suspiciousScore += 30;
    reasons.push('Automated tool detected');
  }
  
  // Check request frequency
  const activity = suspiciousActivity.get(fingerprint) || { count: 0, lastActivity: new Date(0), reasons: [] };
  const timeSinceLastActivity = Date.now() - activity.lastActivity.getTime();
  
  if (timeSinceLastActivity < 1000) { // Less than 1 second
    suspiciousScore += 25;
    reasons.push('Rapid successive requests');
  }
  
  // Check content for spam
  if (content.length > 100) {
    const spamScore = calculateSpamScore(content);
    if (spamScore.isSpam) {
      suspiciousScore += spamScore.score;
      reasons.push(...spamScore.reasons);
    }
    
    if (detectLanguageSpam(content)) {
      suspiciousScore += 20;
      reasons.push('Language-based spam patterns detected');
    }
  }
  
  // Update activity tracking
  activity.count += 1;
  activity.lastActivity = new Date();
  activity.reasons = [...new Set([...activity.reasons, ...reasons])];
  suspiciousActivity.set(fingerprint, activity);
  
  // Take action based on score
  if (suspiciousScore >= 70) {
    // Temporarily block IP
    blockedIPs.add(ip);
    setTimeout(() => blockedIPs.delete(ip), 15 * 60 * 1000); // 15 minutes
    
    console.log(`🚨 Blocked suspicious IP: ${ip} (Score: ${suspiciousScore}, Reasons: ${reasons.join(', ')})`);
    
    return res.status(429).json({
      error: 'Request blocked due to suspicious activity.'
    });
  }
  
  if (suspiciousScore >= 40) {
    console.log(`⚠️ Suspicious activity detected: ${ip} (Score: ${suspiciousScore}, Reasons: ${reasons.join(', ')})`);
  }
  
  next();
};

export const logSecurityEvent = (type: string, details: any, req: Request) => {
  const ip = req.ip || req.connection.remoteAddress || 'unknown';
  const userAgent = req.get('User-Agent') || 'unknown';
  const fingerprint = generateFingerprint(req);
  
  console.log(`🔒 Security Event: ${type}`, {
    timestamp: new Date().toISOString(),
    ip,
    userAgent,
    fingerprint,
    details
  });
};

// Clean up old entries periodically
setInterval(() => {
  const cutoff = Date.now() - 2 * 60 * 60 * 1000; // 2 hours ago
  
  suspiciousActivity.forEach((activity, fingerprint) => {
    if (activity.lastActivity.getTime() < cutoff) {
      suspiciousActivity.delete(fingerprint);
    }
  });
}, 30 * 60 * 1000); // Clean up every 30 minutes

export const getSecurityStats = () => {
  return {
    suspiciousActivities: suspiciousActivity.size,
    blockedIPs: blockedIPs.size,
    activeMonitoring: true
  };
};