"use client";

import React, {
  createContext,
  useContext,
  useEffect,
  useState,
  useCallback,
} from "react";
import { fetchApi } from "@/lib/fetchApi";
import { toast } from "sonner";
import { useAuth } from "@/contexts/AuthContext";
import {
  BillingContextType,
  UsageStats,
  Subscription,
  Plan,
} from "@/types/billing";

const BillingContext = createContext<BillingContextType | undefined>(undefined);

const PLANS: Plan[] = [
  {
    id: "essencial",
    name: "Essencial",
    description:
      "Perfeito para começar a automatizar e ver primeiros resultados",
    unitPrice: 34,
    productId: "prod_S4pWVf0oiJPawZ",
    features: [
      "Canais ilimitados",
      "Treinamento de equipe",
      "Atendimentos ilimitados",
      "Relatórios de performance",
      "Suporte 24/7",
    ],
  },
  {
    id: "empresarial",
    name: "Empresarial",
    description: "Perfeito para empresas que precisam de mais recursos",
    productId: "prod_S4pWVf0oiJPawZ",
    popular: true,
    features: [
      "Usuários ilimitados",
      "Canais ilimitados",
      "Treinamento de equipe",
      "Atendimentos ilimitados",
      "Relatórios de performance",
      "Suporte 24/7",
    ],
  },
];

export function BillingProvider({ children }: { children: React.ReactNode }) {
  const [usageStats, setUsageStats] = useState<UsageStats | null>(null);
  const [subscription, setSubscription] = useState<Subscription | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [isOpenBanner, setIsOpenBanner] = useState(true);
  const { isAuthenticated } = useAuth();

  const fetchUsageStats = useCallback(async () => {
    if (!isAuthenticated) {
      return;
    }

    try {
      const response = await fetchApi("/api/billing/usage-stats");
      if (!response.ok) {
        throw new Error("Erro ao carregar estatísticas de uso");
      }
      const data = await response.json();
      setUsageStats(data);
      setError(null);
    } catch (err) {
      const errorMessage =
        err instanceof Error ? err.message : "Erro desconhecido";
      setError(errorMessage);
      console.error("Erro ao buscar usage stats:", err);
    }
  }, [isAuthenticated]);

  const fetchSubscription = useCallback(async () => {
    if (!isAuthenticated) {
      return;
    }
    const currentPath = window.location.pathname;
    try {
      const response = await fetchApi("/api/subscription");

      if (response.status === 404 && currentPath.startsWith("/dashboard")) {
        window.location.href = "/pricing";
        return;
      }

      if (!response.ok) {
        throw new Error("Erro ao carregar dados da assinatura");
      }
      const data = await response.json();

      if (
        (!data || (data.status === "INACTIVE" && data.planType !== "FREE")) &&
        currentPath.startsWith("/dashboard")
      ) {
        window.location.href = "/pricing";
      }

      console.log("data", data);
      setSubscription(data);
      setError(null);
    } catch (err) {
      const errorMessage =
        err instanceof Error ? err.message : "Erro desconhecido";
      setError(errorMessage);
      console.error("Erro ao buscar subscription:", err);
    }
  }, [isAuthenticated]);

  const createCheckoutSession = async (
    planType: string,
    quantity: number,
    monthlyAttendanceLimit?: number
  ): Promise<string> => {
    try {
      const body: Record<string, unknown> = { planType, quantity };
      if (monthlyAttendanceLimit) {
        body.monthlyAttendanceLimit = monthlyAttendanceLimit;
      }

      const response = await fetchApi("/api/subscription/checkout-session", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify(body),
      });

      if (!response.ok) {
        const errorData = await response.json();
        throw new Error(
          errorData.message || "Erro ao criar sessão de checkout"
        );
      }

      const data = await response.json();
      return data.url;
    } catch (err) {
      const errorMessage =
        err instanceof Error ? err.message : "Erro ao processar pagamento";
      toast.error(errorMessage);
      throw err;
    }
  };

  const createPortalSession = async (): Promise<string> => {
    try {
      const response = await fetchApi("/billing/create-portal-session", {
        method: "POST",
      });

      if (!response.ok) {
        const errorData = await response.json();
        throw new Error(
          errorData.message || "Erro ao acessar portal de billing"
        );
      }

      const data = await response.json();
      return data.url;
    } catch (err) {
      const errorMessage =
        err instanceof Error ? err.message : "Erro ao acessar portal";
      toast.error(errorMessage);
      throw err;
    }
  };

  useEffect(() => {
    const loadBillingData = async () => {
      if (!isAuthenticated) {
        setLoading(false);
        return;
      }

      setLoading(true);
      try {
        await Promise.all([fetchUsageStats(), fetchSubscription()]);
      } catch (err) {
        console.error("Erro ao carregar dados de billing:", err);
      } finally {
        setLoading(false);
      }
    };

    loadBillingData();
  }, [fetchSubscription, fetchUsageStats, isAuthenticated]);

  // Computed values
  const hasActiveSubscription =
    usageStats?.subscriptionStatus === "active" ||
    usageStats?.subscriptionStatus === "trialing";

  const canCreateChannel =
    usageStats?.usage.channels.isUnlimited ||
    (usageStats?.usage.channels.current || 0) <
      (usageStats?.usage.channels.limit || 0);

  const canCreateAIAgent =
    usageStats?.usage.aiAgents.isUnlimited ||
    (usageStats?.usage.aiAgents.current || 0) <
      (usageStats?.usage.aiAgents.limit || 0);

  const canProcessAttendance =
    usageStats?.usage.monthlyAttendances.isUnlimited ||
    (usageStats?.usage.monthlyAttendances.current || 0) <
      (usageStats?.usage.monthlyAttendances.limit || 0);

  return (
    <BillingContext.Provider
      value={{
        usageStats,
        subscription,
        plans: PLANS as Plan[],
        loading,
        error,
        fetchUsageStats,
        fetchSubscription,
        createCheckoutSession,
        createPortalSession,
        hasActiveSubscription,
        canCreateChannel,
        canCreateAIAgent,
        canProcessAttendance,
        isOpenBanner,
        setIsOpenBanner,
      }}
    >
      {children}
    </BillingContext.Provider>
  );
}

export function useBilling() {
  const context = useContext(BillingContext);
  if (context === undefined) {
    throw new Error("useBilling must be used within a BillingProvider");
  }
  return context;
}
