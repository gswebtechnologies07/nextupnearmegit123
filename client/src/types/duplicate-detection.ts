export interface DuplicateMatch {
  businessId: string;
  business: {
    id: string;
    name: string;
    address: string;
    city: string;
    state: string;
    category: string;
    description?: string;
    status: string;
  };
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

export interface DuplicateCheckRequest {
  businessName: string;
  address: string;
  city: string;
  zipCode: string;
  businessCategory?: string;
}