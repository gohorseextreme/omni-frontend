import { useState } from "react";
import { Slider } from "@/components/ui/slider";
import { PricingSection } from "@/components/layout/pricing";
import { useBilling } from "@/contexts/BillingContext";
import { toast } from "sonner";

interface PricingWithUserSelectorProps {
  selectedPlan?: string;
}

// Mapeamento de planos para price IDs do Stripe
const TITLE_TO_PLAN_TYPE: Record<string, string> = {
  "Grátis": "FREE", // Plano gratuito não tem priceId
  "Profissional": "PROFESSIONAL", // Substituir pelo price ID real
  "Empresarial": "ENTERPRISE", // Substituir pelo price ID real
};

export const PricingWithUserSelector = ({ selectedPlan }: PricingWithUserSelectorProps) => {
  const [userCount, setUserCount] = useState(5);
  const [isLoading, setIsLoading] = useState(false);
  const { createCheckoutSession } = useBilling();

  const handlePlanSelect = async (planTitle: string, selectedUserCount: number) => {
    if (planTitle === "Grátis") {
      window.location.href = "/dashboard";
      return;
    }

    const planType = TITLE_TO_PLAN_TYPE[planTitle];
    if (!planType) {
      toast.error("Erro: plano não encontrado. Tente novamente.");
      return;
    }

    setIsLoading(true);
    try {
      const checkoutUrl = await createCheckoutSession(
        planType,
        selectedUserCount
      );
      
      // Redirecionar para o Stripe Checkout
      window.location.href = checkoutUrl;
    } catch (error) {
      console.error("Erro ao criar checkout:", error);
      toast.error("Erro ao processar pagamento. Tente novamente.");
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <main className="min-h-screen p-6 flex flex-col">
      <header className="text-center mb-8">
        <h2 className="text-3xl font-bold mb-4">Escolha seu plano</h2>
        <p className="text-muted-foreground mb-6">Selecione o plano ideal e ajuste a quantidade de usuários</p>
        
        <div className="max-w-md mx-auto">
          <div className="flex justify-between text-sm mb-2">
            <span>Usuários: {userCount}</span>
            <span className="text-muted-foreground">Máximo: 20</span>
          </div>
          <Slider
            min={1}
            max={20}
            value={userCount}
            onValueChange={setUserCount}
            className="mb-2"
          />
          <div className="flex justify-between text-xs text-muted-foreground">
            <span>1</span>
            <span>20</span>
          </div>
        </div>
      </header>

      {isLoading && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50">
          <div className="bg-white p-6 rounded-lg">
            <p>Processando pagamento...</p>
          </div>
        </div>
      )}
      
      <PricingSection 
        userCount={userCount} 
        selectedPlan={selectedPlan} 
        hideHeader={true}
        isCheckoutMode={true}
        onPlanSelect={handlePlanSelect}
      />
    </main>
  );
};
