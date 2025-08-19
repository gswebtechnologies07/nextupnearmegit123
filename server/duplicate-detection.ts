import { db } from "./db";
import { businesses, duplicateFlags, submissionRateLimit } from "@shared/schema";
import { eq, and, or, sql, gte, lte } from "drizzle-orm";
import type { InsertBusiness, DuplicateFlag } from "@shared/schema";

// Fuzzy matching utility functions
function calculateStringSimilarity(str1: string, str2: string): number {
  if (!str1 || !str2) return 0;
  
  const s1 = str1.toLowerCase().trim();
  const s2 = str2.toLowerCase().trim();
  
  if (s1 === s2) return 100;
  
  // Simple Levenshtein distance implementation
  const matrix = Array(s2.length + 1).fill(null).map(() => Array(s1.length + 1).fill(null));
  
  for (let i = 0; i <= s1.length; i++) matrix[0][i] = i;
  for (let j = 0; j <= s2.length; j++) matrix[j][0] = j;
  
  for (let j = 1; j <= s2.length; j++) {
    for (let i = 1; i <= s1.length; i++) {
      const cost = s1[i - 1] === s2[j - 1] ? 0 : 1;
      matrix[j][i] = Math.min(
        matrix[j][i - 1] + 1,     // insertion
        matrix[j - 1][i] + 1,     // deletion
        matrix[j - 1][i - 1] + cost // substitution
      );
    }
  }
  
  const maxLength = Math.max(s1.length, s2.length);
  return Math.round((1 - matrix[s2.length][s1.length] / maxLength) * 100);
}

function normalizeBusinessName(name: string): string {
  return name
    .toLowerCase()
    .replace(/[^\w\s]/g, '') // Remove punctuation
    .replace(/\b(llc|inc|corp|company|co|ltd|restaurant|cafe|bar|grill|store|shop|salon|gym|fitness|center|clinic|hospital|office)\b/g, '') // Remove common business suffixes
    .replace(/\s+/g, ' ') // Normalize whitespace
    .trim();
}

function normalizeAddress(address: string): string {
  return address
    .toLowerCase()
    .replace(/\b(suite|ste|unit|apt|apartment|#|floor|fl)\s*[a-z0-9]*\b/g, '') // Remove suite/unit numbers
    .replace(/\b(street|st|avenue|ave|road|rd|drive|dr|lane|ln|boulevard|blvd|place|pl|court|ct)\b/g, '$1') // Normalize street suffixes
    .replace(/\s+/g, ' ')
    .trim();
}

export interface DuplicateCheckRequest {
  businessName: string;
  address: string;
  city: string;
  zipCode: string;
  businessCategory?: string;
}

export interface DuplicateMatch {
  businessId: string;
  business: any;
  similarity: number;
  matchType: 'name' | 'address' | 'combination';
  reasons: string[];
}

export interface DuplicateCheckResult {
  isDuplicate: boolean;
  confidence: 'high' | 'medium' | 'low';
  matches: DuplicateMatch[];
  flagId?: string;
}

export class DuplicateDetectionService {
  
  async checkForDuplicates(request: DuplicateCheckRequest): Promise<DuplicateCheckResult> {
    // Get existing businesses in the same city/ZIP area
    const existingBusinesses = await db
      .select()
      .from(businesses)
      .where(
        and(
          or(
            eq(businesses.city, request.city),
            eq(businesses.zipCode, request.zipCode)
          ),
          // Only check against active, approved, or recently submitted businesses
          or(
            eq(businesses.status, 'approved'),
            eq(businesses.status, 'upcoming'),
            eq(businesses.status, 'recently_opened'),
            eq(businesses.status, 'pending'),
            eq(businesses.status, 'under_review')
          )
        )
      );

    const matches: DuplicateMatch[] = [];
    
    for (const existing of existingBusinesses) {
      const nameMatch = this.checkNameSimilarity(request.businessName, existing.name);
      const addressMatch = this.checkAddressSimilarity(request.address, existing.address);
      
      if (nameMatch.similarity > 70 || addressMatch.similarity > 80) {
        const overallSimilarity = Math.max(nameMatch.similarity, addressMatch.similarity);
        
        matches.push({
          businessId: existing.id,
          business: existing,
          similarity: overallSimilarity,
          matchType: nameMatch.similarity > addressMatch.similarity ? 'name' : 'address',
          reasons: [
            ...(nameMatch.similarity > 70 ? [`Name similarity: ${nameMatch.similarity}%`] : []),
            ...(addressMatch.similarity > 80 ? [`Address similarity: ${addressMatch.similarity}%`] : [])
          ]
        });
      }
    }

    // Sort matches by similarity score
    matches.sort((a, b) => b.similarity - a.similarity);

    let confidence: 'high' | 'medium' | 'low' = 'low';
    if (matches.length > 0) {
      const topMatch = matches[0];
      if (topMatch.similarity >= 90) confidence = 'high';
      else if (topMatch.similarity >= 75) confidence = 'medium';
      else confidence = 'low';
    }

    return {
      isDuplicate: matches.length > 0,
      confidence,
      matches: matches.slice(0, 3) // Return top 3 matches
    };
  }

  private checkNameSimilarity(name1: string, name2: string) {
    const normalized1 = normalizeBusinessName(name1);
    const normalized2 = normalizeBusinessName(name2);
    const similarity = calculateStringSimilarity(normalized1, normalized2);
    
    return { similarity, normalized1, normalized2 };
  }

  private checkAddressSimilarity(addr1: string, addr2: string) {
    const normalized1 = normalizeAddress(addr1);
    const normalized2 = normalizeAddress(addr2);
    const similarity = calculateStringSimilarity(normalized1, normalized2);
    
    return { similarity, normalized1, normalized2 };
  }

  async createDuplicateFlag(
    submissionId: string, 
    potentialDuplicateId: string | null, 
    flagType: 'duplicate_name' | 'duplicate_address' | 'duplicate_combination' | 'spam_prevention',
    similarity: number
  ): Promise<string> {
    const [flag] = await db
      .insert(duplicateFlags)
      .values({
        submissionId,
        potentialDuplicateId,
        flagType,
        similarity,
        reviewStatus: 'pending'
      })
      .returning();
      
    return flag.id;
  }

  async updateSubmitterAction(
    flagId: string, 
    action: 'claim_existing' | 'relocation' | 'expansion' | 'different_business'
  ): Promise<void> {
    await db
      .update(duplicateFlags)
      .set({ submitterAction: action })
      .where(eq(duplicateFlags.id, flagId));
  }

  async checkRateLimit(identifier: string, identifierType: 'ip' | 'email' | 'device'): Promise<{
    allowed: boolean;
    submissionCount: number;
    resetTime: Date;
  }> {
    const now = new Date();
    const twentyFourHoursAgo = new Date(now.getTime() - 24 * 60 * 60 * 1000);
    
    // Find existing rate limit record
    const [existing] = await db
      .select()
      .from(submissionRateLimit)
      .where(
        and(
          eq(submissionRateLimit.identifier, identifier),
          eq(submissionRateLimit.identifierType, identifierType)
        )
      );

    if (!existing) {
      // First submission - create new record
      const resetAt = new Date(now.getTime() + 24 * 60 * 60 * 1000);
      await db
        .insert(submissionRateLimit)
        .values({
          identifier,
          identifierType,
          submissionCount: 1,
          resetAt
        });
      
      return { allowed: true, submissionCount: 1, resetTime: resetAt };
    }

    // Check if record has expired
    if (now > existing.resetAt) {
      // Reset the counter
      const resetAt = new Date(now.getTime() + 24 * 60 * 60 * 1000);
      await db
        .update(submissionRateLimit)
        .set({
          submissionCount: 1,
          lastSubmission: now,
          resetAt,
          isBlocked: false,
          blockedUntil: null
        })
        .where(eq(submissionRateLimit.id, existing.id));
      
      return { allowed: true, submissionCount: 1, resetTime: resetAt };
    }

    // Check if blocked
    if (existing.isBlocked && existing.blockedUntil && now < existing.blockedUntil) {
      return { allowed: false, submissionCount: existing.submissionCount, resetTime: existing.resetAt };
    }

    // Check submission count
    const newCount = existing.submissionCount + 1;
    const maxSubmissions = 3; // Max 3 submissions per 24 hours
    
    if (newCount > maxSubmissions) {
      // Block for 24 hours
      const blockedUntil = new Date(now.getTime() + 24 * 60 * 60 * 1000);
      await db
        .update(submissionRateLimit)
        .set({
          submissionCount: newCount,
          lastSubmission: now,
          isBlocked: true,
          blockedUntil
        })
        .where(eq(submissionRateLimit.id, existing.id));
      
      return { allowed: false, submissionCount: newCount, resetTime: existing.resetAt };
    }

    // Update count
    await db
      .update(submissionRateLimit)
      .set({
        submissionCount: newCount,
        lastSubmission: now
      })
      .where(eq(submissionRateLimit.id, existing.id));

    return { allowed: true, submissionCount: newCount, resetTime: existing.resetAt };
  }
}

export const duplicateDetectionService = new DuplicateDetectionService();