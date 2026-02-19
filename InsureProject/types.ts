export enum InsuranceType {
  LIFE = 'Life',
  HEALTH = 'Health',
  CANCER = 'Cancer',
  PENSION = 'Pension',
  AUTO = 'Auto',
  DENTAL = 'Dental',
  TRAVEL = 'Travel',
  OTHER = 'Other'
}

export interface UserProfile {
  name: string;
  age: number;
  gender: 'Male' | 'Female' | 'Other';
  job: string;
  monthlyIncome: number;
  budget: number;
  hasExistingConditions: boolean;
  conditionsDetail?: string;
  familyHistory?: string;
  isSmoker: boolean;
  hasCar: boolean;
  interests: string[];
}

export interface Policy {
  id: string;
  name: string;
  provider: string;
  type: InsuranceType;
  premium: number;
  startDate: string;
  endDate: string;
  coverage: string;
  status: 'Active' | 'Expiring' | 'Expired';
}

export interface Recommendation {
  id: string;
  productName: string;
  type: InsuranceType;
  reason: string;
  pros: string[];
  cons: string[];
  estimatedPrice: number;
  score: number; // 1-100
}

export interface ChatMessage {
  role: 'user' | 'model';
  text: string;
  timestamp: number;
}
