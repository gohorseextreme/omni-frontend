export interface Plan {
  id: string;
  name: string;
  description: string;
  unitPrice?: number;
  features: string[];
  productId: string;
  popular?: boolean;
  badge?: string;
}

export interface BillingContextType {
  usageStats: UsageStats | null;
  subscription: Subscription | null;
  plans: Plan[];
  loading: boolean;
  error: string | null;
  fetchUsageStats: () => Promise<void>;
  fetchSubscription: () => Promise<void>;
  createCheckoutSession: (
    priceId: string,
    companyId: number,
    monthlyAttendanceLimit?: number
  ) => Promise<string>;
  createPortalSession: () => Promise<string>;
  hasActiveSubscription: boolean;
  canCreateChannel: boolean;
  canCreateAIAgent: boolean;
  canProcessAttendance: boolean;
  isOpenBanner: boolean;
  setIsOpenBanner: (value: boolean) => void;
}

export interface UsageStats {
  planType: string;
  subscriptionStatus: "active" | "inactive" | "trialing" | "past_due";
  currentPeriodEnd: string;
  usage: {
    channels: { current: number; limit: number; isUnlimited: boolean };
    aiAgents: { current: number; limit: number; isUnlimited: boolean };
    monthlyAttendances: {
      current: number;
      limit: number;
      isUnlimited: boolean;
    };
  };
  daysUntilReset: number;
}

export interface Subscription {
  id: string;
  planType: SubscriptionPlanType;
  trialEnd: string;
  trialStart: string;
  usageTrackings: UsageTracking[];
}

export interface UsageTracking {
  companyId: number;
  createdAt: string;
  currentUsage: number;
  feature: UsageTrackingFeatures;
  id: number;
  isUnlimited: boolean | null;
  subscriptionId: number;
  usageLimit: number;
}

export type UsageTrackingFeatures = "TICKETS" | "AGENTS" | "INTEGRATIONS" | "USERS";

export type SubscriptionPlanType =
  | "FREE"
  | "ESSENTIALS"
  | "PROFESSIONAL"
  | "ENTERPRISE";
