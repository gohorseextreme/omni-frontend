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
    title: "Respostas mais rápidas e eficazes",
    description:
      "A IA sugere mensagens personalizadas que ajudam sua equipe a ganhar tempo sem perder a humanização.",
  },
  {
    icon: "LineChart",
    title: "O que importa primeiro",
    description:
      "Concentre-se nos atendimentos mais urgentes com a classificação automática de prioridade feita pela IA.",
  },
  {
    icon: "Wallet",
    title: "Conversa longa em segundos",
    description:
      "Transforme interações complexas em resumos claros e objetivos para atender com mais agilidade.",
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
    <section id="benefits" className="p-24 sm:p-32">
      <div className="grid lg:grid-cols-2 place-items-center lg:gap-24">
        <div>
          <h2 className="text-lg text-primary mb-2 tracking-wider">
            Benefícios
          </h2>

          <h2 className="text-3xl md:text-4xl font-bold mb-4">
            IA que potencializa seu atendimento
          </h2>
          <p className="text-xl text-muted-foreground mb-8">
            Nossa plataforma atua como copiloto da sua equipe: sugere mensagens,
            resume conversas e organiza prioridades para que seus atendentes
            trabalhem mais rápido e melhor.
          </p>
        </div>

        <div className="grid lg:grid-cols-2 gap-4 w-full">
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
                  <span className="text-5xl text-muted-foreground/15 font-medium transition-all delay-75 group-hover/number:text-muted-foreground/30">
                    0{index + 1}
                  </span>
                </div>

                <CardTitle>{title}</CardTitle>
              </CardHeader>

              <CardContent className="text-muted-foreground">
                {description}
              </CardContent>
            </Card>
          ))}
        </div>
      </div>
    </section>
  );
};
