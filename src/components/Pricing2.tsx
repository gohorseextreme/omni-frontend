"use client";

import {
  ArrowRight,
  CircleCheck,
  TrendingUp,
  Clock,
  Star,
  Shield,
} from "lucide-react";
import { useState, useEffect } from "react";
import { useBilling } from "@/contexts/BillingContext";

import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardFooter,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Separator } from "@/components/ui/separator";
import { Switch } from "@/components/ui/switch";
import {
  Carousel,
  CarouselContent,
  CarouselItem,
  CarouselNext,
  CarouselPrevious,
} from "@/components/ui/carousel";

interface PricingFeature {
  text: string;
  highlight?: boolean;
}

interface PlanData {
  id: string;
  name: string;
  description: string;
  monthlyPrice: number;
  yearlyPrice: number;
  popular?: boolean;
  badge?: string;
  savings?: string;
  roi?: string;
  features: string[];
}

interface Pricing2Props {
  heading?: string;
  description?: string;
  isPricingPage?: boolean;
  handleCreateCheckoutSession?: (
    planType: string
  ) => Promise<string | undefined>;
}

const Pricing2 = ({
  heading = "Conheça nossos planos",
  description = "Escolha o plano que melhor se encaixa nas suas necessidades",
  isPricingPage = false,
  handleCreateCheckoutSession,
}: Pricing2Props) => {
  const [isYearly, setIsYearly] = useState(true);
  const { plans } = useBilling();
  const [isMobile, setIsMobile] = useState(false);

  useEffect(() => {
    const checkIfMobile = () => {
      setIsMobile(window.innerWidth < 768); // 768px é o breakpoint 'md' no Tailwind
    };
    checkIfMobile();
    window.addEventListener("resize", checkIfMobile);

    // Limpar listener ao desmontar
    return () => window.removeEventListener("resize", checkIfMobile);
  }, []);

  const handleSwitchChange = () => {
    setIsYearly(!isYearly);
  };

  const mapFeatures = (features: string[]): PricingFeature[] => {
    const highlightKeywords = ["ilimitados", "treinamento"];

    return features.map((feature) => ({
      text: feature,
      highlight: highlightKeywords.some((keyword) =>
        feature.toLowerCase().includes(keyword.toLowerCase())
      ),
    }));
  };

  const getStaticUrl = (plan: PlanData) => {
    const urls: Record<string, { monthlyTrial: string; yearlyTrial: string }> =
      {
        essencial: {
          monthlyTrial: "/sign-up?plan=essencial&billing=monthly",
          yearlyTrial: "/sign-up?plan=essencial&billing=yearly",
        },
        profissional: {
          monthlyTrial: "/sign-up?plan=profissional&billing=monthly",
          yearlyTrial: "/sign-up?plan=profissional&billing=yearly",
        },
      };
    if (plan.id === "empresarial") return "https://wa.me/5511914403625";
    const planUrls = urls[plan.id];
    if (!planUrls) return "#";
    return isYearly ? planUrls.yearlyTrial : planUrls.monthlyTrial;
  };

  const handleButtonClick = async (plan: PlanData) => {
    if (isPricingPage && handleCreateCheckoutSession) {
      const urls: Record<string, { monthly: string; yearly: string }> = {
        essencial: {
          monthly: "price_1RWIw8RtDcKQ7vAiNu7UTstJ",
          yearly: "price_1RWIw8RtDcKQ7vAif0Sc2PX0",
        },
        profissional: {
          monthly: "price_1RWIxHRtDcKQ7vAineDnyjhp",
          yearly: "price_1RWIxaRtDcKQ7vAijIPtqVPE",
        },
      };

      const planUrls = urls[plan.id];
      if (!planUrls) return;

      const planType = isYearly ? planUrls.yearly : planUrls.monthly;
      const url = await handleCreateCheckoutSession(planType);
      if (url) {
        window.open(url, "_blank");
      }
    } else {
      window.open(getStaticUrl(plan), "_blank");
    }
  };

  const getButtonText = (plan: PlanData): string => {
    if (plan.id === "empresarial") {
      return "Falar com Especialista";
    } else if (plan.id !== "empresarial" && isPricingPage) {
      return "Assinar agora";
    }
    return "Começar Teste de 30 Dias";
  };

  const renderPlanCard = (plan: PlanData) => {
    const features = mapFeatures(plan.features);
    const currentPrice = isYearly ? plan.yearlyPrice : plan.monthlyPrice;
    const displayPrice =
      plan.id === "empresarial" ? `A combinar` : `R$${currentPrice}`;

    if (plan.popular) {
      return (
        <div
          key={plan.id}
          className="bg-gradient-to-r from-[#E97939] to-[#8A39DB] p-[3px] rounded-2xl relative h-full"
        >
          <Card className="flex w-80 h-full flex-col justify-between text-left bg-white-pure rounded-xl elevated-2">
            <CardHeader className="pt-5 pb-3 px-5 flex-shrink-0">
              <CardTitle className="">
                <p>{plan.name}</p>
              </CardTitle>
              <p className="text-sm text-muted-foreground leading-snug mb-3">
                {plan.description}
              </p>

              {/* Preço com animação */}
              <div className="space-y-2 mb-3">
                <div className="flex items-baseline gap-2">
                  <span
                    className={`${
                      plan.id === "empresarial" ? "text-4xl" : "text-4xl"
                    } font-bold text-transparent bg-gradient-to-r from-[#E97939] to-[#8A39DB] bg-clip-text`}
                  >
                    {displayPrice}
                  </span>
                  {plan.id !== "empresarial" && (
                    <span className="text-sm text-muted-foreground">/mês</span>
                  )}
                </div>

                {/* Economia anual */}
                <div className="flex items-center min-h-[20px]">
                  {isYearly && plan.savings && plan.id !== "empresarial" ? (
                    <div className="inline-flex items-center gap-2 bg-green-50 border border-green-200 rounded-full px-2 py-1">
                      <div className="w-1.5 h-1.5 bg-green-500 rounded-full animate-pulse"></div>
                      <span className="text-xs font-medium text-green-800">
                        {plan.savings}
                      </span>
                    </div>
                  ) : (
                    <div className="text-xs text-muted-foreground opacity-60">
                      {plan.id === "empresarial"
                        ? "Plano personalizado"
                        : "Cobrança mensal"}
                    </div>
                  )}
                </div>

                {/* ROI Badge */}
                {plan.roi && (
                  <div className="inline-flex items-center gap-2 bg-gradient-to-r from-blue-50 to-purple-50 border border-blue-200 rounded-full px-2 py-1">
                    <TrendingUp className="w-3 h-3 text-blue-600" />
                    <span className="text-xs font-medium text-blue-800">
                      {plan.roi}
                    </span>
                  </div>
                )}
              </div>
            </CardHeader>

            <CardContent className="flex-1 px-5 py-0 overflow-hidden">
              <Separator className="mb-3" />
              <div className="h-full overflow-y-auto">
                <ul className="space-y-1.5 pb-2">
                  {features.map((feature, index) => (
                    <li
                      key={index}
                      className={`flex items-start gap-2 ${
                        feature.highlight ? "text-green-50 py-0.5" : "py-0.5"
                      }`}
                    >
                      <CircleCheck
                        className={`size-4 mt-0.5 shrink-0 ${
                          feature.highlight ? "text-green-600" : "text-primary"
                        }`}
                      />
                      <span
                        className={`${
                          feature.highlight ? "font-medium text-green-800" : ""
                        } leading-snug text-base`}
                      >
                        {feature.text}
                      </span>
                    </li>
                  ))}
                </ul>
              </div>
            </CardContent>

            <CardFooter className="pt-4 pb-5 px-5 flex-shrink-0">
              <div className="w-full space-y-2">
                <Button
                  onClick={() => handleButtonClick(plan)}
                  className="w-full bg-gradient-to-r from-[#E97939] to-[#8A39DB] hover:from-[#E97939]/90 hover:to-[#8A39DB]/90 py-5 text-base font-bold shadow-xl hover:shadow-2xl transition-all duration-300"
                >
                  {getButtonText(plan)}
                  <ArrowRight className="ml-2 size-4" />
                </Button>
                {!isPricingPage && (
                  <div className="text-center">
                    <div className="text-xs text-muted-foreground">
                      ✅ Sem cartão • ✅ Cancele quando quiser
                    </div>
                  </div>
                )}
              </div>
            </CardFooter>
          </Card>
        </div>
      );
    } else {
      return (
        <div key={plan.id} className="p-[3px] rounded-2xl relative h-full">
          <Card className="flex w-80 h-full flex-col justify-between text-left bg-white-pure rounded-xl elevated-2">
            <CardHeader className="pt-5 pb-3 px-5 flex-shrink-0">
              <CardTitle className="">
                <p>{plan.name}</p>
              </CardTitle>
              <p className="text-sm text-muted-foreground leading-snug mb-3">
                {plan.description}
              </p>

              {/* Preço com animação */}
              <div className="space-y-2 mb-3">
                <div className="flex items-baseline gap-2">
                  <span className={`text-4xl font-bold bg-clip-text`}>
                    {displayPrice}
                  </span>
                  {plan.id !== "empresarial" && (
                    <span className="text-sm text-muted-foreground">/mês</span>
                  )}
                </div>

                {/* Economia anual */}
                <div className="flex items-center min-h-[20px]">
                  {isYearly && plan.savings && plan.id !== "empresarial" ? (
                    <div className="inline-flex items-center gap-2 bg-green-50 border border-green-200 rounded-full px-2 py-1">
                      <div className="w-1.5 h-1.5 bg-green-500 rounded-full animate-pulse"></div>
                      <span className="text-xs font-medium text-green-800">
                        {plan.savings}
                      </span>
                    </div>
                  ) : (
                    <div className="text-xs text-muted-foreground opacity-60">
                      {plan.id === "empresarial"
                        ? "Plano personalizado"
                        : "Cobrança mensal"}
                    </div>
                  )}
                </div>

                {/* ROI Badge */}
                {plan.roi && (
                  <div className="inline-flex items-center gap-2 bg-gradient-to-r from-blue-50 to-purple-50 border border-blue-200 rounded-full px-2 py-1">
                    <TrendingUp className="w-3 h-3 text-blue-600" />
                    <span className="text-xs font-medium text-blue-800">
                      {plan.roi}
                    </span>
                  </div>
                )}
              </div>
            </CardHeader>

            <CardContent className="flex-1 px-5 py-0 overflow-hidden">
              <Separator className="mb-3" />
              <div className="h-full overflow-y-auto">
                <ul className="space-y-1.5 pb-2">
                  {features.map((feature, index) => (
                    <li
                      key={index}
                      className={`flex items-start gap-2 ${
                        feature.highlight ? "text-green-50 py-0.5" : "py-0.5"
                      }`}
                    >
                      <CircleCheck
                        className={`size-4 mt-0.5 shrink-0 ${
                          feature.highlight ? "text-green-600" : "text-primary"
                        }`}
                      />
                      <span
                        className={`${
                          feature.highlight ? "font-medium text-green-800" : ""
                        } leading-snug text-base`}
                      >
                        {feature.text}
                      </span>
                    </li>
                  ))}
                </ul>
              </div>
            </CardContent>

            <CardFooter className="pt-4 pb-5 px-5 flex-shrink-0">
              <div className="w-full space-y-2">
                <Button
                  onClick={() => handleButtonClick(plan)}
                  className="w-full bg-gradient-to-r from-[#E97939] to-[#8A39DB] hover:from-[#E97939]/90 hover:to-[#8A39DB]/90 py-5 text-base font-bold shadow-xl hover:shadow-2xl transition-all duration-300"
                >
                  {getButtonText(plan)}
                  <ArrowRight className="ml-2 size-4" />
                </Button>
                {!isPricingPage && (
                  <div className="text-center">
                    <div className="text-xs text-muted-foreground">
                      ✅ Sem cartão • ✅ Cancele quando quiser
                    </div>
                  </div>
                )}
              </div>
            </CardFooter>
          </Card>
        </div>
      );
    }
  };

  // Ordenar planos: popular no meio
  const getOrderedPlans = () => {
    const popularPlan = plans.find((plan: PlanData) => plan.popular);
    const otherPlans = plans.filter((plan: PlanData) => !plan.popular);

    if (!popularPlan) return plans;

    // Se temos 3 planos, colocar o popular no meio
    if (otherPlans.length === 2) {
      return [otherPlans[0], popularPlan, otherPlans[1]];
    }

    // Para outros casos, popular primeiro
    return [popularPlan, ...otherPlans];
  };

  const orderedPlans = getOrderedPlans();

  return (
    <section className="py-24 bg-gradient-to-b from-background to-white-soft flex justify-center">
      <div className="container px-4">
        <div className="mx-auto flex max-w-5xl flex-col items-center text-center">
          {/* INTEREST - Headlines persuasivos */}
          <h2 className="text-3xl md:text-5xl font-bold bg-gradient-to-r from-foreground to-muted-foreground bg-clip-text text-transparent">
            {heading}
          </h2>
          <p className="text-lg text-muted-foreground leading-relaxed max-w-4xl mb-6">
            {description}
          </p>

          {/* DESIRE - Social Proof com Resultados */}
          <div className="flex flex-wrap justify-center gap-6 mb-8">
            <div className="flex items-center gap-2 bg-green-50 border border-green-200 rounded-full px-4 py-2">
              <Star className="w-4 h-4 text-yellow-500" />
              <span className="text-sm font-medium text-green-800">
                4.9/5 estrelas
              </span>
            </div>
            <div className="flex items-center gap-2 bg-blue-50 border border-blue-200 rounded-full px-4 py-2">
              <Clock className="w-4 h-4 text-blue-600" />
              <span className="text-sm font-medium text-blue-800">
                Setup em 24h
              </span>
            </div>
            <div className="flex items-center gap-2 bg-purple-50 border border-purple-200 rounded-full px-4 py-2">
              <Shield className="w-4 h-4 text-purple-600" />
              <span className="text-sm font-medium text-purple-800">
                30 dias garantidos
              </span>
            </div>
          </div>

          {/* Switch Anual/Mensal MELHORADO com animações */}
          <div className="relative">
            <div className="flex items-center gap-6 text-lg bg-white/80 backdrop-blur-sm border border-white-warm rounded-3xl px-8 py-6 shadow-lg mb-8 transition-all duration-300 hover:shadow-xl">
              <span
                className={`transition-all duration-300 ${
                  !isYearly
                    ? "font-bold text-primary scale-110"
                    : "text-muted-foreground"
                }`}
              >
                Mensal
              </span>

              <div className="relative">
                <Switch
                  checked={isYearly}
                  onCheckedChange={handleSwitchChange}
                  className="data-[state=checked]:bg-gradient-to-r data-[state=checked]:from-green-500 data-[state=checked]:to-green-600"
                />
              </div>

              <span
                className={`transition-all duration-300 ${
                  isYearly
                    ? "font-bold text-primary scale-110"
                    : "text-muted-foreground"
                }`}
              >
                Anual
              </span>

              {/* Badge de economia que aparece com animação */}
              <div
                className={`transition-all duration-500 ${
                  isYearly
                    ? "opacity-100 scale-100 translate-x-0"
                    : "opacity-0 scale-75 translate-x-4"
                }`}
              >
                <div className="bg-gradient-to-r from-green-100 to-emerald-100 border border-green-300 rounded-full px-4 py-2 shadow-sm">
                  <span className="text-sm font-bold text-green-700 flex items-center gap-2">
                    💰 Economize até 30%
                    <span className="animate-bounce">🎉</span>
                  </span>
                </div>
              </div>
            </div>

            {/* Indicador visual de economia total */}
            {isYearly && (
              <div className="absolute -bottom-2 left-1/2 transform -translate-x-1/2 animate-in fade-in slide-in-from-bottom-2 duration-500">
                <div className="bg-gradient-to-r from-amber-50 to-orange-50 border border-amber-200 rounded-full px-4 py-1 shadow-sm">
                  <span className="text-xs font-medium text-amber-800">
                    🔥 Você pode economizar até R$ 1.320 por ano!
                  </span>
                </div>
              </div>
            )}
          </div>

          {/* ACTION - Cards dos Planos com alinhamento perfeito */}
          {/* Renderizar carrossel para dispositivos móveis */}
          {isMobile ? (
            <div className="w-full max-w-md mx-auto">
              <Carousel opts={{ loop: true, align: "center" }}>
                <CarouselContent className="-ml-2 md:-ml-4">
                  {orderedPlans.map((plan: PlanData) => (
                    <CarouselItem
                      key={plan.id}
                      className="pl-2 md:pl-4 flex justify-center"
                    >
                      <div className="w-full flex justify-center">
                        {renderPlanCard(plan)}
                      </div>
                    </CarouselItem>
                  ))}
                </CarouselContent>
                <CarouselPrevious className="left-1" />
                <CarouselNext className="right-1" />
              </Carousel>
            </div>
          ) : (
            /* Layout com alinhamento perfeito para telas maiores */
            <div className="flex flex-row items-stretch justify-center gap-8 w-full max-w-7xl mx-auto mt-12 h-[650px]">
              {orderedPlans.map((plan: PlanData) => (
                <div
                  key={plan.id}
                  className="flex flex-col justify-start h-full"
                >
                  {renderPlanCard(plan)}
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </section>
  );
};

export { Pricing2 };
