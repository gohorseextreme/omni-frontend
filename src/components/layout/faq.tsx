import {
  Accordion,
  AccordionContent,
  AccordionItem,
  AccordionTrigger,
} from "@/components/ui/accordion";

interface FAQProps {
  question: string;
  answer: string;
  value: string;
}

const FAQList: FAQProps[] = [
  {
    question: "Como a Vertify funciona na prática?",
    answer:
      "Nosso copiloto de IA analisa conversas em tempo real e sugere respostas personalizadas, classifica prioridades automaticamente e resume conversas longas. Ele aprende com o histórico da sua empresa para oferecer sugestões cada vez mais precisas, potencializando sua equipe sem substituí-la.",
    value: "item-1",
  },
  {
    question: "Meus dados e conversas dos clientes ficam seguros?",
    answer:
      "Absolutamente. Seguimos padrões rigorosos de segurança (LGPD, GDPR), criptografia end-to-end e hospedagem em servidores certificados. Seus dados nunca são compartilhados e você mantém controle total sobre todas as informações.",
    value: "item-3",
  },
  {
    question: "Quanto tempo leva para implementar e ver resultados?",
    answer:
      "A implementação básica leva em média 30 minutos. Você começará a ver sugestões inteligentes imediatamente, mas os melhores resultados aparecem em 2-4 semanas quando a IA se adapta completamente ao seu negócio. Oferecemos treinamento completo da equipe.",
    value: "item-4",
  },
  {
    question: "Qual a diferença entre os planos Profissional e Empresarial?",
    answer:
      "O plano Profissional (R$34/usuário) inclui recursos essenciais para pequenas e médias empresas. O Empresarial (R$120/usuário) adiciona usuários ilimitados, relatórios avançados, assistente de IA personalizado e suporte prioritário 24/7.",
    value: "item-5",
  },
  {
    question: "A IA vai substituir minha equipe de atendimento?",
    answer:
      "Não! Nosso objetivo é potencializar sua equipe, não substituí-la. A IA cuida das tarefas repetitivas e oferece insights valiosos, permitindo que seus atendentes foquem no que fazem de melhor: criar conexões humanas genuínas e resolver problemas complexos.",
    value: "item-6",
  },
];

export const FAQSection = () => {
  return (
    <section id="faq" className="px-4 sm:px-6 lg:px-8 py-12 sm:py-16 md:py-24 lg:py-32">
      <div className="max-w-4xl mx-auto">
        <div className="text-center mb-8">
          <h2 className="text-lg text-primary text-center mb-2 tracking-wider">
            FAQ
          </h2>

          <h2 className="text-2xl sm:text-3xl md:text-4xl text-center font-bold">
            Perguntas Frequentes
          </h2>
        </div>

      <Accordion type="single" collapsible className="AccordionRoot">
        {FAQList.map(({ question, answer, value }) => (
          <AccordionItem key={value} value={value}>
            <AccordionTrigger className="text-left">
              {question}
            </AccordionTrigger>

            <AccordionContent>{answer}</AccordionContent>
          </AccordionItem>
        ))}
      </Accordion>
      </div>
    </section>
  );
};
