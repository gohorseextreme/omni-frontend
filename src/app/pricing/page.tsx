"use client";

import { Card, CardContent } from "@/components/ui/card";
import { Star, Loader2, Clock, Shield, Users } from "lucide-react";
import { Pricing2 } from "@/components/Pricing2";
import { useAuth } from "@/hooks/useAuth";
import { fetchApi } from "@/lib/fetchApi";

export default function PricingPage() {
  const { user, isLoading } = useAuth();

  if (isLoading) {
    return (
      <div className="flex items-center justify-center min-h-screen">
        <div className="flex flex-col items-center gap-4">
          <Loader2 className="h-8 w-8 animate-spin text-primary" />
          <p className="text-muted-foreground">
            Carregando ofertas exclusivas...
          </p>
        </div>
      </div>
    );
  }

  if (!user) {
    return (
      <div className="flex items-center justify-center min-h-screen">
        <div className="flex flex-col items-center gap-4">
          <p className="text-muted-foreground">Você precisa estar logado</p>
        </div>
      </div>
    );
  }

  const handleCreateCheckoutSession = async (
    planType: string
  ): Promise<string | undefined> => {
    try {
      const res = await fetchApi(
        `/api/subscription/checkout-session?planType=${planType}`
      );
      const data = await res.json()
      if (data.url) {
        return data.url;
      }
    } catch (error) {
      console.log(error);
    }
  };

  return (
    <div className="min-h-screen bg-gradient-to-b from-white-pure to-white-soft">
      {/* DESIRE - Planos com Muito Valor e Social Proof */}
      <Pricing2
        isPricingPage
        handleCreateCheckoutSession={handleCreateCheckoutSession}
      />

      {/* ACTION - Seção Final de Conversão */}
      <section className="py-20 px-4 bg-gradient-to-r from-[#E97939] to-[#8A39DB] text-white">
        <div className="max-w-4xl mx-auto text-center">
          <h2 className="text-4xl md:text-6xl font-bold mb-6">
            Prepare sua empresa
            <br />
            para o futuro
          </h2>

          <p className="text-xl opacity-90">
            Sua satisfação garantida: Invista no crescimento do seu negócio e
            mantenha-se à frente no mercado.
          </p>
        </div>
      </section>

      {/* Testimonials/Social Proof Final */}
      <section className="py-16 px-4 bg-white">
        <div className="max-w-6xl mx-auto">
          <h2 className="text-3xl font-bold text-center mb-12">
            O Que Nossos Clientes Dizem
          </h2>

          <div className="grid md:grid-cols-3 gap-8">
            {[
              {
                name: "Carlos Silva",
                company: "E-commerce Fashion",
                text: "Em 30 dias, nossas vendas aumentaram 280%. A IA atende melhor que nossos melhores vendedores!",
              },
              {
                name: "Maria Santos",
                company: "Clínica Odontológica",
                text: "Reduzimos 90% das ligações perdidas. Agora não perdemos mais nenhum paciente, mesmo de madrugada.",
              },
              {
                name: "João Oliveira",
                company: "Imobiliária Premium",
                text: "A IA qualifica os leads automaticamente. Nossa equipe só fala com quem realmente quer comprar.",
              },
            ].map((testimonial, index) => (
              <Card
                key={index}
                className="p-6 elevated-1 hover:elevated-2 transition-all duration-300"
              >
                <CardContent className="p-0">
                  <div className="flex items-center gap-2 mb-4">
                    {[1, 2, 3, 4, 5].map((i) => (
                      <Star
                        key={i}
                        className="w-4 h-4 fill-yellow-400 text-yellow-400"
                      />
                    ))}
                  </div>
                  <p className="text-muted-foreground mb-4 italic">
                    &ldquo;{testimonial.text}&rdquo;
                  </p>
                  <div className="flex items-center justify-between">
                    <div>
                      <div className="font-bold">{testimonial.name}</div>
                      <div className="text-sm text-muted-foreground">
                        {testimonial.company}
                      </div>
                    </div>
                    <div className="text-right">
                      <div className="text-xs text-muted-foreground">
                        resultado
                      </div>
                    </div>
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>
        </div>
      </section>

      {/* Todos os planos incluem - Agora mais persuasivo */}
      <section className="py-16 px-4 bg-muted/20">
        <div className="max-w-6xl mx-auto">
          <h2 className="text-3xl font-bold text-center mb-12">
            Tudo Que Você Precisa Para{" "}
            <span className="text-transparent bg-gradient-to-r from-[#E97939] to-[#8A39DB] bg-clip-text">
              Dominar Seu Mercado
            </span>
          </h2>
          <div className="mt-16 text-center max-w-5xl mx-auto">
            <div className="grid md:grid-cols-3 gap-8">
              <div className="p-6 bg-green-50 rounded-2xl border border-green-200 hover:shadow-lg transition-all duration-300">
                <Shield className="w-12 h-12 text-green-600 mx-auto mb-4" />
                <div className="font-bold text-xl text-green-800 mb-2">
                  30 Dias Grátis
                </div>
                <div className="text-green-600">Teste sem compromisso</div>
              </div>
              <div className="p-6 bg-blue-50 rounded-2xl border border-blue-200 hover:shadow-lg transition-all duration-300">
                <Clock className="w-12 h-12 text-blue-600 mx-auto mb-4" />
                <div className="font-bold text-xl text-blue-800 mb-2">
                  Setup em 24h
                </div>
                <div className="text-blue-600">Comece a vender amanhã</div>
              </div>
              <div className="p-6 bg-purple-50 rounded-2xl border border-purple-200 hover:shadow-lg transition-all duration-300">
                <Users className="w-12 h-12 text-purple-600 mx-auto mb-4" />
                <div className="font-bold text-xl text-purple-800 mb-2">
                  Suporte VIP
                </div>
                <div className="text-purple-600">Ajuda quando precisar</div>
              </div>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}
