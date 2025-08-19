import { Request, Response, NextFunction } from "express";

// Simple reputation tracking system
interface ReputationScore {
  email: string;
  ip: string;
  score: number;
  submissionCount: number;
  approvedCount: number;
  rejectedCount: number;
  flaggedCount: number;
  lastActivity: number;
}

// In-memory reputation store (in production, use database)
const reputationStore = new Map<string, ReputationScore>();

export class ReputationSystem {
  // Get reputation score for email or IP
  static getReputation(email?: string, ip?: string): ReputationScore {
    const key = email || ip || 'unknown';
    
    if (!reputationStore.has(key)) {
      reputationStore.set(key, {
        email: email || '',
        ip: ip || '',
        score: 0,
        submissionCount: 0,
        approvedCount: 0,
        rejectedCount: 0,
        flaggedCount: 0,
        lastActivity: Date.now()
      });
    }
    
    return reputationStore.get(key)!;
  }
  
  // Update reputation when business is submitted
  static recordSubmission(email?: string, ip?: string) {
    const reputation = this.getReputation(email, ip);
    reputation.submissionCount++;
    reputation.lastActivity = Date.now();
  }
  
  // Update reputation when business is approved
  static recordApproval(email?: string, ip?: string) {
    const reputation = this.getReputation(email, ip);
    reputation.approvedCount++;
    reputation.score += 1; // +1 for approval
    reputation.lastActivity = Date.now();
  }
  
  // Update reputation when business is rejected
  static recordRejection(email?: string, ip?: string) {
    const reputation = this.getReputation(email, ip);
    reputation.rejectedCount++;
    reputation.score -= 3; // -3 for rejection
    reputation.lastActivity = Date.now();
  }
  
  // Update reputation when business is flagged
  static recordFlag(email?: string, ip?: string) {
    const reputation = this.getReputation(email, ip);
    reputation.flaggedCount++;
    reputation.score -= 2; // -2 for being flagged
    reputation.lastActivity = Date.now();
  }
  
  // Check if user should be forced into manual review
  static requiresManualReview(email?: string, ip?: string): boolean {
    const reputation = this.getReputation(email, ip);
    return reputation.score <= -3;
  }
  
  // Check if user is considered trusted
  static isTrustedUser(email?: string, ip?: string): boolean {
    const reputation = this.getReputation(email, ip);
    return reputation.score >= 3 && reputation.approvedCount >= 2;
  }
  
  // Get reputation summary for admin dashboard
  static getReputationSummary(email?: string, ip?: string) {
    const reputation = this.getReputation(email, ip);
    
    return {
      score: reputation.score,
      status: reputation.score <= -3 ? 'REQUIRES_REVIEW' : 
              reputation.score >= 3 ? 'TRUSTED' : 'NORMAL',
      submissions: reputation.submissionCount,
      approved: reputation.approvedCount,
      rejected: reputation.rejectedCount,
      flagged: reputation.flaggedCount,
      approvalRate: reputation.submissionCount > 0 ? 
        (reputation.approvedCount / reputation.submissionCount * 100).toFixed(1) + '%' : 'N/A'
    };
  }
}

// Middleware to check reputation before allowing submissions
export const reputationCheck = (req: Request, res: Response, next: NextFunction) => {
  const { email, ownerEmail } = req.body;
  const userEmail = ownerEmail || email;
  const userIp = req.ip;
  
  // Record this submission attempt
  ReputationSystem.recordSubmission(userEmail, userIp);
  
  // Check if user requires manual review
  if (ReputationSystem.requiresManualReview(userEmail, userIp)) {
    req.body._forceManualReview = true;
    req.body._reputationFlag = 'Low reputation score - requires admin review';
  }
  
  // Add reputation info for admin context
  req.body._reputationSummary = ReputationSystem.getReputationSummary(userEmail, userIp);
  
  next();
};

// Admin endpoint to get reputation data
export const getReputationData = async (req: Request, res: Response) => {
  const { email, ip } = req.query;
  
  if (!email && !ip) {
    return res.status(400).json({
      error: "Email or IP parameter required"
    });
  }
  
  const summary = ReputationSystem.getReputationSummary(
    email as string, 
    ip as string
  );
  
  res.json(summary);
};

// Admin endpoint to manually adjust reputation
export const adjustReputation = async (req: Request, res: Response) => {
  const { email, ip, adjustment, reason } = req.body;
  
  if (!email && !ip) {
    return res.status(400).json({
      error: "Email or IP required"
    });
  }
  
  const reputation = ReputationSystem.getReputation(email, ip);
  reputation.score += adjustment;
  
  console.log(`Admin adjusted reputation for ${email || ip}: ${adjustment} (Reason: ${reason})`);
  
  res.json({
    message: "Reputation adjusted successfully",
    newScore: reputation.score
  });
};