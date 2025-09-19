import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";

interface FeaturesProps {
  icon: string;
  title: string;
  description: string;
}

const featureList: FeaturesProps[] = [
  {
    icon: "Brain",
    title: "Copiloto de IA Inteligente",
    description:
      "Nossa IA potencializa sua equipe com sugestões inteligentes em tempo real, aumentando a produtividade sem perder o toque humano.",
  },
  {
    icon: "MessageSquare",
    title: "Respostas Sugeridas",
    description:
      "Receba sugestões de respostas personalizadas para cada situação, garantindo consistência e agilidade no atendimento.",
  },
  {
    icon: "SortDesc",
    title: "Classificação Automática",
    description:
      "Priorize automaticamente seus atendimentos por urgência, valor do cliente e complexidade, otimizando seu tempo.",
  },
  {
    icon: "FileText",
    title: "Resumos Instantâneos",
    description:
      "Conversas extensas resumidas em segundos, permitindo que você entenda o contexto rapidamente e atenda com mais eficiência.",
  },
  {
    icon: "Zap",
    title: "Organização em Tempo Real",
    description:
      "Informações organizadas automaticamente enquanto você atende, criando um histórico estruturado e acessível.",
  },
  {
    icon: "Heart",
    title: "Empatia + Tecnologia",
    description:
      "Tecnologia que amplifica sua capacidade humana de criar conexões genuínas, mantendo a empatia em cada interação.",
  },
];

export const FeaturesSection = () => {
  return (
    <section id="features" className="px-4 sm:px-6 lg:px-8 py-12 sm:py-16 md:py-24 lg:py-32">
      <div className="max-w-7xl mx-auto">
        <h2 className="text-lg text-primary text-center mb-2 tracking-wider">
          Recursos
        </h2>

        <h2 className="text-2xl sm:text-3xl md:text-4xl text-center font-bold mb-4">
          O que nos torna diferentes
        </h2>

        <h3 className="md:w-1/2 mx-auto text-base sm:text-lg md:text-xl text-center text-muted-foreground mb-8 px-4">
          Mais agilidade, menos custos e clientes muito mais satisfeitos.
        </h3>

      <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-4">
        {featureList.map(({ title, description }) => (
          <div key={title}>
            <Card className="h-full bg-background border-0 shadow-none">
              <CardHeader className="flex justify-center items-center">
                <div className="bg-primary/20 p-2 rounded-full ring-8 ring-primary/10 mb-4">
                  {/* <Icon
                    name={icon as keyof typeof icons}
                    size={24}
                    color="hsl(var(--primary))"
                    className="text-primary"
                  /> */}
                </div>

                <CardTitle>{title}</CardTitle>
              </CardHeader>

              <CardContent className="text-muted-foreground text-center">
                {description}
              </CardContent>
            </Card>
          </div>
        ))}
      </div>
      </div>
    </section>
  );
};
