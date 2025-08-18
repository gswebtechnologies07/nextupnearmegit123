// Advanced spam detection utilities
export interface SpamScore {
  score: number;
  reasons: string[];
  isSpam: boolean;
}

export function calculateSpamScore(content: string, email?: string): SpamScore {
  let score = 0;
  const reasons: string[] = [];

  // Content-based scoring
  const suspiciousKeywords = [
    'viagra', 'cialis', 'casino', 'gambling', 'crypto', 'bitcoin',
    'make money fast', 'get rich quick', 'guaranteed income',
    'click here now', 'limited time offer', 'act now',
    'free money', 'easy cash', 'work from home'
  ];

  suspiciousKeywords.forEach(keyword => {
    if (content.toLowerCase().includes(keyword)) {
      score += 25;
      reasons.push(`Contains suspicious keyword: ${keyword}`);
    }
  });

  // URL analysis
  const urlMatches = content.match(/https?:\/\/[^\s]+/g) || [];
  if (urlMatches.length > 2) {
    score += 20;
    reasons.push('Contains multiple URLs');
  }

  // Excessive capitalization
  const capsRatio = (content.match(/[A-Z]/g) || []).length / content.length;
  if (capsRatio > 0.3 && content.length > 20) {
    score += 15;
    reasons.push('Excessive capitalization');
  }

  // Repeated characters
  if (/(.)\1{5,}/.test(content)) {
    score += 20;
    reasons.push('Contains repeated characters');
  }

  // Excessive punctuation
  const punctuationRatio = (content.match(/[!@#$%^&*()_+={}\[\]:";'<>?,./]/g) || []).length / content.length;
  if (punctuationRatio > 0.2) {
    score += 15;
    reasons.push('Excessive punctuation');
  }

  // Email-based scoring
  if (email) {
    // Suspicious TLDs
    const suspiciousTlds = ['.tk', '.ml', '.ga', '.cf', '.click', '.download'];
    suspiciousTlds.forEach(tld => {
      if (email.toLowerCase().includes(tld)) {
        score += 30;
        reasons.push(`Suspicious email domain: ${tld}`);
      }
    });

    // Email patterns
    if (/^\d+@/.test(email)) {
      score += 20;
      reasons.push('Email starts with numbers');
    }

    if (email.length < 6) {
      score += 15;
      reasons.push('Very short email address');
    }
  }

  // Content length analysis
  if (content.length < 10) {
    score += 10;
    reasons.push('Very short content');
  } else if (content.length > 10000) {
    score += 25;
    reasons.push('Excessively long content');
  }

  return {
    score,
    reasons,
    isSpam: score >= 50
  };
}

export function isValidEmail(email: string): boolean {
  const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
  return emailRegex.test(email);
}

export function detectLanguageSpam(text: string): boolean {
  // Detect common spam patterns in different languages
  const spamPatterns = [
    // English
    /\b(earn|make)\s+\$?\d+.*?(day|hour|week)\b/i,
    /\bfree\s+(money|cash|gift|trial)\b/i,
    
    // Common international spam
    /\b(whatsapp|telegram)\s*:?\s*\+?\d+/i,
    /\b(forex|binary|trading).*?(profit|guaranteed)\b/i,
    
    // Generic suspicious patterns
    /\b(urgent|immediate|asap).*?(response|reply|contact)\b/i,
    /\b\d+%.*?(profit|return|guarantee)\b/i
  ];

  return spamPatterns.some(pattern => pattern.test(text));
}

export function checkSubmissionFrequency(ip: string, submissions: Map<string, Date[]>): boolean {
  const now = new Date();
  const ipSubmissions = submissions.get(ip) || [];
  
  // Remove submissions older than 1 hour
  const recentSubmissions = ipSubmissions.filter(
    date => now.getTime() - date.getTime() < 60 * 60 * 1000
  );
  
  // Update the map
  submissions.set(ip, recentSubmissions);
  
  // Check if too many submissions in the last hour
  return recentSubmissions.length >= 5;
}

export function generateFingerprint(req: any): string {
  const userAgent = req.get('User-Agent') || '';
  const acceptLanguage = req.get('Accept-Language') || '';
  const acceptEncoding = req.get('Accept-Encoding') || '';
  const ip = req.ip || req.connection.remoteAddress || '';
  
  // Create a simple fingerprint
  return Buffer.from(`${ip}:${userAgent}:${acceptLanguage}:${acceptEncoding}`)
    .toString('base64')
    .substring(0, 16);
}