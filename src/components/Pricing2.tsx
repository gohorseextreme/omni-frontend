"use client";

import { ArrowRight, CircleCheck, Clock, Star, Shield } from "lucide-react";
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
import {
  Carousel,
  CarouselContent,
  CarouselItem,
  CarouselNext,
  CarouselPrevious,
} from "@/components/ui/carousel";
import { Plan } from "@/types/billing";
import { useRouter } from "next/navigation";

interface PricingFeature {
  text: string;
  highlight?: boolean;
}

interface Pricing2Props {
  heading?: string;
  description?: string;
  isPricingPage?: boolean;
}

const Pricing2 = ({
  heading = "Conheça nossos planos",
  description = "Escolha o plano que melhor se encaixa nas suas necessidades",
  isPricingPage = false,
}: Pricing2Props) => {
  const { plans } = useBilling();
  const [isMobile, setIsMobile] = useState(false);
  const router = useRouter();

  useEffect(() => {
    const checkIfMobile = () => {
      setIsMobile(window.innerWidth < 768); // 768px é o breakpoint 'md' no Tailwind
    };
    checkIfMobile();
    window.addEventListener("resize", checkIfMobile);

    // Limpar listener ao desmontar
    return () => window.removeEventListener("resize", checkIfMobile);
  }, []);

  const mapFeatures = (features: string[]): PricingFeature[] => {
    const highlightKeywords = ["ilimitados", "treinamento"];

    return features.map((feature) => ({
      text: feature,
      highlight: highlightKeywords.some((keyword) =>
        feature.toLowerCase().includes(keyword.toLowerCase())
      ),
    }));
  };

  const handleButtonClick = async () => {
    router.push("/sign-up");
  };

  const getButtonText = (plan: Plan): string => {
    if (plan.id === "empresarial") {
      return "Falar com Especialista";
    } else if (plan.id !== "empresarial" && isPricingPage) {
      return "Assinar agora";
    }
    return "Experimentar por 7 dias";
  };

  const renderPlanCard = (plan: Plan) => {
    const features = mapFeatures(plan.features);
    const basePrice = plan.unitPrice;

    if (plan.popular) {
      return (
        <div
          key={plan.id}
          className="bg-gradient-to-r from-[#E97939] to-[#8A39DB] p-[3px] rounded-2xl relative h-[530px]"
        >
          <Card className="flex w-80 h-full flex-col justify-between text-left bg-white-pure rounded-xl elevated-2">
            <CardHeader className="pt-4 pb-3 px-5 flex-shrink-0">
              <CardTitle className="">
                <p>{plan.name}</p>
              </CardTitle>
              <p className="text-sm text-muted-foreground leading-snug mb-3">
                {plan.description}
              </p>

              <div className="">
                <div className="flex items-baseline gap-2">
                  <span
                    className={`${
                      plan.id === "empresarial" ? "text-4xl" : "text-4xl"
                    } font-bold text-transparent bg-gradient-to-r from-[#E97939] to-[#8A39DB] bg-clip-text`}
                  >
                    A combinar
                  </span>
                  {plan.id !== "empresarial" && (
                    <span className="text-sm text-muted-foreground">/mês</span>
                  )}
                </div>
              </div>
            </CardHeader>

            <CardContent className="flex-1 px-5 overflow-hidden">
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
                  onClick={() => handleButtonClick()}
                  className="w-full bg-gradient-to-r from-[#E97939] to-[#8A39DB] hover:from-[#E97939]/90 hover:to-[#8A39DB]/90 py-5 text-base font-bold shadow-xl hover:shadow-2xl transition-all duration-300"
                >
                  {getButtonText(plan)}
                  <ArrowRight className="ml-2 size-4" />
                </Button>
              </div>
            </CardFooter>
          </Card>
        </div>
      );
    } else {
      return (
        <div key={plan.id} className="p-[3px] rounded-2xl relative h-[532px]">
          <Card className="flex w-80 h-full flex-col justify-between text-left bg-white-pure rounded-xl elevated-2">
            <CardHeader className="pt-4 pb-3 px-5 flex-shrink-0">
              <CardTitle className="">
                <p>{plan.name}</p>
              </CardTitle>
              <p className="text-sm text-muted-foreground leading-snug mb-3">
                {plan.description}
              </p>

              {/* Preço com animação */}
              <div className="">
                <div className="flex items-baseline gap-2">
                  <span className={`text-4xl font-bold bg-clip-text`}>
                    R${basePrice}
                  </span>
                  {plan.id !== "empresarial" && (
                    <span className="text-sm text-muted-foreground">/mês</span>
                  )}
                </div>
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
                  onClick={() => handleButtonClick()}
                  className="w-full bg-gradient-to-r from-[#E97939] to-[#8A39DB] hover:from-[#E97939]/90 hover:to-[#8A39DB]/90 py-5 text-base font-bold shadow-xl hover:shadow-2xl transition-all duration-300"
                >
                  {getButtonText(plan)}
                  <ArrowRight className="ml-2 size-4" />
                </Button>
              </div>
            </CardFooter>
          </Card>
        </div>
      );
    }
  };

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

          {/* Layout com Slider de Usuários e Cards dos Planos */}
          {isMobile ? (
            /* Layout móvel: Slider acima dos cards */
            <div className="w-full space-y-8">
              <Carousel opts={{ loop: true, align: "center" }}>
                <CarouselContent className="-ml-2 md:-ml-4">
                  {plans.map((plan: Plan) => (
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
            /* Layout desktop: Slider à esquerda, cards à direita */
            <div className="flex items-center justify-evenly w-full max-w-7xl mt-12">
              {plans.map((plan: Plan) => (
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
