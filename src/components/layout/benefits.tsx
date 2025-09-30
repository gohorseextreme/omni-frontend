import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
// import { icons } from "lucide-react";

interface BenefitsProps {
  icon: string;
  title: string;
  description: string;
}

const benefitList: BenefitsProps[] = [
  {
    icon: "Blocks",
    title: "Respostas mais ágeis e eficazes",
    description:
      "A IA sugere mensagens personalizadas que ajudam sua equipe a ganhar tempo sem perder a humanização.",
  },
  {
    icon: "LineChart",
    title: "Seu cliente em primeiro lugar",
    description:
      "Concentre sua equipe nos atendimentos mais críticos com a classificação automática de prioridade feita pela Inteligência Artificial.",
  },
  {
    icon: "Wallet",
    title: "Resumo de conversas e histórico unificado",
    description:
      "Tenha disponível resumos claros dos atendimentos e histórico completo dos clientes",
  },
  {
    icon: "Sparkle",
    title: "Mais produtividade, menos esforço",
    description:
      "Sua equipe continua no controle, mas com a força da IA para acelerar decisões e melhorar resultados.",
  },
];

export const BenefitsSection = () => {
  return (
    <section
      id="benefits"
      className="px-4 sm:px-6 lg:px-8 py-12 sm:py-16 md:py-24 lg:py-32"
    >
      <div className="max-w-7xl mx-auto">
        <div className="grid lg:grid-cols-2 place-items-center gap-8 lg:gap-24">
          <div className="text-center lg:text-left">
            <h2 className="text-lg text-primary mb-2 tracking-wider">
              Benefícios
            </h2>

            <h2 className="text-2xl sm:text-3xl md:text-4xl font-bold mb-4">
              O que você, sua equipe e seu cliente precisa
            </h2>
            <p className="text-base sm:text-lg md:text-xl text-muted-foreground mb-8">
              Nossa plataforma atua como copiloto da sua equipe: sugere
              mensagens, resume conversas e organiza prioridades para que seus
              atendentes trabalhem mais rápido e melhor.
            </p>
          </div>

          <div className="grid sm:grid-cols-2 gap-4 w-full">
            {benefitList.map(({ title, description }, index) => (
              <Card
                key={title}
                className="bg-muted/50 dark:bg-card hover:bg-background transition-all delay-75 group/number"
              >
                <CardHeader>
                  <div className="flex justify-between">
                    {/* <Icon
                      name={icon as keyof typeof icons}
                      size={32}
                      color="hsl(var(--primary))"
                      className="mb-6 text-primary"
                    /> */}
                    <span className="text-4xl sm:text-5xl text-muted-foreground/15 font-medium transition-all delay-75 group-hover/number:text-muted-foreground/30">
                      0{index + 1}
                    </span>
                  </div>

                  <CardTitle className="text-base sm:text-lg">
                    {title}
                  </CardTitle>
                </CardHeader>

                <CardContent className="text-muted-foreground text-sm sm:text-base">
                  {description}
                </CardContent>
              </Card>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
};
