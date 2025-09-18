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
    planType: string,
    quantity: number,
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
  id: number;
  planType: SubscriptionPlanType;
  status: string;
  stripeSubscriptionId: string | null;
  stripeCustomerId: string | null;
  stripePriceId: string | null;
  stripeProductId: string | null;
  companyId: number;
  currentPeriodStart: string | null;
  currentPeriodEnd: string | null;
  trialStart: string | null;
  trialEnd: string | null;
  canceledAt: string | null;
  createdAt: string;
  updatedAt: string;
  deletedAt: string | null;
  usageTrackings: UsageTracking[];
}

export interface UsageTracking {
  id: number;
  feature: UsageTrackingFeatures;
  currentUsage: number;
  usageLimit: number;
  isUnlimited: boolean | null;
  companyId: number;
  subscriptionId: number;
  createdAt: string;
  updatedAt: string;
}

export type UsageTrackingFeatures = "TICKETS" | "AGENTS" | "INTEGRATIONS" | "USERS";

export type SubscriptionPlanType =
  | "FREE"
  | "ESSENTIALS"
  | "PROFESSIONAL"
  | "ENTERPRISE";
