import { Button } from "@/components/ui/button";
import Link from "next/link";
import {
  Card,
  CardContent,
  CardDescription,
  CardFooter,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Check } from "lucide-react";

enum PopularPlan {
  NO = 0,
  YES = 1,
}

interface PlanProps {
  title: string;
  popular: PopularPlan;
  price: number;
  description: string;
  buttonText: string;
  benefitList: string[];
  buttonLink: string;
}

const plans: PlanProps[] = [
  {
    title: "Grátis",
    popular: 0,
    price: 0,
    description: "Teste nossos recursos grátis, com suporte e relatórios.",
    buttonText: "Começar Agora",
    benefitList: [
      "1 Usuário",
      "1 Integração",
      "100 Atendimentos/mês",
      "Relatórios de atendimento",
      "Suporte 24/7",
    ],
    buttonLink: "/sign-up",
  },
  {
    title: "Profissional",
    popular: 1,
    price: 34,
    description:
      "Treinamento, integrações e atendimentos ilimitados, com relatórios e suporte 24/7.",
    buttonText: "Começar Agora",
    benefitList: [
      "Treinamento de equipe",
      "Integrações ilimitadas",
      "Atendimentos ilimitados",
      "Relatórios de atendimento",
      "Suporte 24/7",
    ],
    buttonLink: "/sign-up?plan=profissional",
  },
  {
    title: "Empresarial",
    popular: 0,
    price: 120,
    description:
      "Usuários e integrações ilimitadas, suporte 24/7, relatórios avançados e assistente de IA.",
    buttonText: "Começar Agora",
    benefitList: [
      "Treinamento de equipe",
      "Integrações ilimitadas",
      "Atendimentos ilimitados",
      "Relatórios de atendimento",
      "Suporte 24/7",
      "Assistente de IA",
    ],
    buttonLink: "/sign-up?plan=empresarial",
  },
];

interface PricingSectionProps {
  userCount?: number;
  selectedPlan?: string;
  hideHeader?: boolean;
  isCheckoutMode?: boolean;
  showOnlySelectedPlan?: boolean;
  onPlanSelect?: (planTitle: string, userCount: number) => void;
}

export const PricingSection = ({ userCount = 1, selectedPlan, hideHeader = false, isCheckoutMode = false, showOnlySelectedPlan = false, onPlanSelect }: PricingSectionProps) => {
  return (
    <section id="pricing" className={hideHeader ? "p-0" : "px-4 sm:px-6 lg:px-8 py-12 sm:py-16 md:py-24 lg:py-32"}>
      {!hideHeader && (
        <>
          <h2 className="text-lg text-primary text-center mb-2 tracking-wider">
            Preços
          </h2>

          <h2 className="text-2xl sm:text-3xl md:text-4xl text-center font-bold mb-4">
            Escolha seu plano ideal
          </h2>

          <h3 className="md:w-1/2 mx-auto text-base sm:text-lg md:text-xl text-center text-muted-foreground pb-8 sm:pb-14 px-4">
            Escolha o plano que melhor atende às suas necessidades e comece a transformar seu atendimento com IA.
          </h3>
        </>
      )}

      <div className={`grid gap-8 lg:gap-4 ${showOnlySelectedPlan ? 'grid-cols-1 max-w-md mx-auto' : 'md:grid-cols-2 lg:grid-cols-3'}`}>
        {plans
          .filter(plan => showOnlySelectedPlan ? plan.title.toLowerCase() === selectedPlan?.toLowerCase() : true)
          .map(
          ({
            title,
            popular,
            price,
            description,
            buttonText,
            benefitList,
            buttonLink,
          }) => {
            const isSelected = selectedPlan?.toLowerCase() === title.toLowerCase();
            const calculatedPrice = title === "Grátis" ? 0 : price * userCount;
            
            return (
            <Card
              key={title}
              className={
                popular === PopularPlan?.YES
                  ? "flex flex-col justify-between drop-shadow-xl shadow-black/10 dark:shadow-white/10 border-[1.5px] border-primary lg:scale-[1.1]"
                  : isSelected
                  ? "flex flex-col justify-between border-[1.5px] border-green-500"
                  : "flex flex-col justify-between"
              }
            >
              <CardHeader>
                <div className="flex justify-between items-center pb-2">
                  <CardTitle>{title}</CardTitle>
                </div>

                <CardDescription className="pb-4">
                  {description}
                </CardDescription>

                <div>
                  <span className="text-3xl font-bold">R${calculatedPrice}</span>
                  <span className="text-muted-foreground">
                    {title === "Grátis" ? " " : " /usuário/mês"}
                  </span>
                </div>
              </CardHeader>

              <CardContent className="flex">
                <div className="space-y-4">
                  {benefitList.map((benefit) => (
                    <span key={benefit} className="flex">
                      <Check className="text-primary mr-2" />
                      <h3>{benefit}</h3>
                    </span>
                  ))}
                </div>
              </CardContent>

              <CardFooter>
                {isCheckoutMode ? (
                  <Button
                    variant={
                      popular === PopularPlan?.YES ? "default" : "secondary"
                    }
                    className="w-full text-white"
                    onClick={() => onPlanSelect?.(title, userCount)}
                  >
                    Escolher Plano
                  </Button>
                ) : (
                  <Link href={buttonLink} target="_blank" className="w-full">
                    <Button
                      variant={
                        popular === PopularPlan?.YES ? "default" : "secondary"
                      }
                      className="w-full text-white"
                    >
                      {buttonText}
                    </Button>
                  </Link>
                )}
              </CardFooter>
            </Card>
            );
          }
        )}
      </div>
    </section>
  );
};
