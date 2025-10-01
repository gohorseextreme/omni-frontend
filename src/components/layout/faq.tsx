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
    question: "O que é a Vertify?",
    answer:
      "A Vertify é uma plataforma completa de atendimento inteligente que reúne inteligência artificial, métricas em tempo real e ferramentas que transformam a forma como sua empresa se relaciona com os clientes. Diferente de soluções que apenas automatizam mensagens, a Vertify entrega uma experiência estratégica, oferecendo sugestões de resposta, resumos claros de conversas e relatórios que facilitam a tomada de decisão.",
    value: "item-1",
  },
  {
    question: "Quais são os principais benefícios para minha empresa?",
    answer:
      "Com a Vertify, sua equipe passa a atender de forma mais rápida e eficaz, já que a inteligência artificial ajuda a classificar atendimentos prioritários, organizar históricos unificados e entregar resumos objetivos até mesmo das transcrições de áudio. O que antes era uma troca de mensagens longa e confusa, ou áudios cheios de pausas e trejeitos, agora vira informação direta e estratégica para que cada contato seja resolvido com clareza.",
    value: "item-3",
  },
  {
    question: "A Vertify substitui minha equipe?",
    answer:
      "A essência da Vertify é potencializar a atuação do seu time. Isso significa que sua equipe continua no comando dos atendimentos, mas agora conta com recursos que aceleram decisões, organizam informações e eliminam tarefas repetitivas. O resultado é um time mais produtivo e com foco no que realmente importa: a construção de relações de qualidade com os clientes.",
    value: "item-4",
  },
  {
    question: "Como funciona o resumo inteligente das conversas?",
    answer:
      "Nosso diferencial está em transformar conversas e áudios em informações acionáveis. Ao invés de apenas transcrever palavra por palavra, a inteligência artificial da Vertify gera resumos objetivos que eliminam ruídos como 'ah', 'tipo' ou pausas desnecessárias, permitindo que o histórico seja compreendido em segundos e usado de forma estratégica na continuidade dos atendimentos.",
    value: "item-5",
  },
  {
    question: "A Vertify funciona só com WhatsApp?",
    answer:
      "O WhatsApp é um dos principais canais de integração, mas a Vertify vai além dele. A plataforma é omnichannel e pode ser conectada a outras ferramentas que sua empresa já utiliza. A ativação é simples e rápida: em menos de três minutos você integra sua conta de WhatsApp por meio de QR Code e já pode começar a usar todos os recursos.",
    value: "item-6",
  },
  {
    question: "Como criar uma conta na Vertify?",
    answer:
      "O processo é muito prático. Basta acessar o site, escolher o plano mais adequado para sua empresa, informar seus dados básicos como nome e e-mail e concluir a integração com o WhatsApp escaneando o QR Code. Em poucos minutos, a plataforma já estará pronta para ser utilizada e sua equipe poderá sentir a diferença no atendimento desde o primeiro contato.",
    value: "item-7",
  },
  {
    question: "E se eu precisar de ajuda durante o uso?",
    answer:
      "Você conta com suporte contínuo da nossa equipe, que acompanha sua jornada desde o início. Além de tirar dúvidas e resolver ajustes técnicos, nós ajudamos sua equipe a aproveitar ao máximo os recursos da Vertify, garantindo que cada detalhe esteja alinhado às necessidades do seu negócio.",
    value: "item-8",
  },
  {
    question: "Quanto custa usar a Vertify?",
    answer:
      " A Vertify se adapta ao tamanho da sua operação e por isso oferece diferentes planos. O melhor é que você pode começar agora mesmo com uma conta gratuita, testando a plataforma sem custos e entendendo na prática o impacto que ela pode gerar para sua empresa antes de escolher um plano pago.",
    value: "item-9",
  },
  {
    question: "Quais resultados a Vertify gera na prática?",
    answer:
      "Os resultados podem ser acompanhados em tempo real em uma dashboard completa e atualizada. É possível visualizar métricas que mostram a produtividade da equipe, o tempo de resposta, a satisfação dos clientes e o impacto direto da inteligência artificial nos atendimentos. Essa clareza permite que gestores tomem decisões estratégicas com confiança.",
    value: "item-10",
  },
  {
    question: "Posso testar a Vertify antes de contratar?",
    answer:
      "Sim. Você pode criar agora mesmo uma conta gratuita e ter acesso imediato à plataforma. Dessa forma, sua equipe experimenta todos os benefícios da Vertify sem compromisso e já sente a diferença de um atendimento mais inteligente, produtivo e focado na experiência do cliente.",
    value: "item-11",
  },
];

export const FAQSection = () => {
  return (
    <section
      id="faq"
      className="px-4 sm:px-6 lg:px-8 py-12 sm:py-16 md:py-24 lg:py-32"
    >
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
