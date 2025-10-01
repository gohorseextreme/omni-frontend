import { Badge } from "@/components/ui/badge";
import {
  Card,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";

enum ProService {
  YES = 1,
  NO = 0,
}
interface ServiceProps {
  title: string;
  pro: ProService;
  description: string;
}
const serviceList: ServiceProps[] = [
  {
    title: "Implementação Completa",
    description:
      "Configuração personalizada do seu copiloto de IA com integração total aos seus canais de atendimento existentes.",
    pro: 0,
  },
  {
    title: "Treinamento da Equipe",
    description:
      "Capacitação completa da sua equipe para aproveitar ao máximo todas as funcionalidades e aumentar a produtividade.",
    pro: 0,
  },
  {
    title: "Integrações Personalizadas",
    description:
      "Conectamos seu copiloto com CRM, WhatsApp, email, chat e qualquer ferramenta que sua empresa já utiliza.",
    pro: 0,
  },
  {
    title: "Suporte Dedicado 24/7",
    description:
      "Equipe especializada disponível round-the-clock para garantir que seu atendimento nunca pare.",
    pro: 0,
  },
  {
    title: "Relatórios Avançados",
    description:
      "Análises detalhadas de performance, satisfação do cliente e insights estratégicos para otimizar seus resultados.",
    pro: 0,
  },
  {
    title: "Consultoria Estratégica",
    description:
      "Acompanhamento especializado para maximizar ROI e transformar seu atendimento em vantagem competitiva.",
    pro: 0,
  },
];

export const ServicesSection = () => {
  return (
    <section
      id="services"
      className="px-4 sm:px-6 lg:px-8 py-12 sm:py-16 md:py-24 lg:py-32"
    >
      <div className="max-w-7xl mx-auto">
        <h2 className="text-lg text-primary text-center mb-2 tracking-wider">
          Serviços
        </h2>

        <h2 className="text-2xl sm:text-3xl md:text-4xl text-center font-bold mb-4">
          Transforme seu atendimento em vantagem competitiva
        </h2>

        <h3 className="md:w-1/2 mx-auto text-base sm:text-lg md:text-xl text-center text-muted-foreground mb-8 px-4">
          Oferecemos tudo que você precisa para revolucionar seu atendimento ao
          cliente com inteligência artificial.
        </h3>

        <div className="grid sm:grid-cols-2 lg:grid-cols-2 gap-4 w-full lg:w-[60%] mx-auto">
          {serviceList.map(({ title, description, pro }) => (
            <Card
              key={title}
              className="bg-muted/60 dark:bg-card h-full relative"
            >
              <CardHeader>
                <CardTitle>{title}</CardTitle>
                <CardDescription>{description}</CardDescription>
              </CardHeader>
              <Badge
                data-pro={ProService.YES === pro}
                variant="secondary"
                className="absolute -top-2 -right-3 data-[pro=false]:hidden"
              >
                PRO
              </Badge>
            </Card>
          ))}
        </div>
      </div>
    </section>
  );
};
