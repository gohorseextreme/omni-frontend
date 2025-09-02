"use client";

import { Footer2 } from "@/components/Footer2";
import { Navbar1 } from "@/components/NavBar";
import {
  Brain,
  Eye,
  Zap,
  Target,
  BookOpen,
  ShoppingCart,
  Briefcase,
  Rocket,
  Sparkles,
  Cpu,
  Globe,
  Lightbulb,
  ArrowRight,
  CheckCircle,
} from "lucide-react";

export default function CopilotPage() {
  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-900 via-purple-900 to-slate-900">
      <Navbar1 />

      {/* Hero Futurista */}
      <section className="relative overflow-hidden">
        <div className="absolute inset-0 bg-gradient-to-r from-[#E97939]/20 to-[#8A39DB]/20"></div>
        <div className="absolute inset-0">
          <div className="absolute top-20 left-20 w-72 h-72 bg-[#E97939]/10 rounded-full blur-3xl animate-pulse"></div>
          <div className="absolute bottom-20 right-20 w-96 h-96 bg-[#8A39DB]/10 rounded-full blur-3xl animate-pulse"></div>
        </div>
        <div className="relative max-w-7xl mx-auto px-4 py-32">
          <div className="text-center text-white">
            <div className="inline-flex items-center gap-2 bg-white/10 backdrop-blur-sm border border-white/20 text-white px-4 py-2 rounded-full text-sm font-medium mb-8">
              <Sparkles className="w-4 h-4" />
              IA do Futuro
            </div>
            <h1 className="text-6xl md:text-8xl font-bold mb-8 bg-gradient-to-r from-white via-[#E97939] to-[#8A39DB] bg-clip-text text-transparent">
              VERTIFY
            </h1>
            <h2 className="text-4xl md:text-6xl font-bold mb-8 text-white">
              COPILOT
            </h2>
            <p className="text-xl md:text-2xl text-gray-300 mb-12 max-w-4xl mx-auto leading-relaxed">
              A revolução cognitiva que vai transformar para sempre a maneira
              como você estuda, trabalha e pensa.
              <span className="text-[#E97939] font-semibold">
                {" "}
                Bem-vindo ao futuro da produtividade.
              </span>
            </p>
            <div className="flex flex-col sm:flex-row gap-6 justify-center mb-16">
              <button className="group bg-gradient-to-r from-[#E97939] to-[#8A39DB] text-white px-10 py-5 rounded-2xl font-bold text-lg hover:shadow-2xl hover:shadow-[#E97939]/50 transition-all duration-300 transform hover:scale-105">
                <Rocket className="w-6 h-6 inline mr-2 group-hover:animate-bounce" />
                Iniciar Jornada Futurista
              </button>
              <button className="group border-2 border-white/30 text-white px-10 py-5 rounded-2xl font-bold text-lg hover:border-[#E97939] hover:bg-[#E97939]/10 transition-all duration-300 backdrop-blur-sm">
                <Globe className="w-6 h-6 inline mr-2 group-hover:animate-spin" />
                Explorar o Futuro
              </button>
            </div>
            <div className="grid md:grid-cols-3 gap-8 max-w-4xl mx-auto">
              <div className="bg-white/5 backdrop-blur-sm border border-white/10 p-6 rounded-2xl">
                <div className="text-3xl font-bold text-[#E97939] mb-2">
                  500%
                </div>
                <div className="text-gray-300">Aumento na Produtividade</div>
              </div>
              <div className="bg-white/5 backdrop-blur-sm border border-white/10 p-6 rounded-2xl">
                <div className="text-3xl font-bold text-[#8A39DB] mb-2">
                  24/7
                </div>
                <div className="text-gray-300">Assistência Cognitiva</div>
              </div>
              <div className="bg-white/5 backdrop-blur-sm border border-white/10 p-6 rounded-2xl">
                <div className="text-3xl font-bold text-white mb-2">∞</div>
                <div className="text-gray-300">Potencial Ilimitado</div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* O Futuro da Cognição */}
      <section className="py-24 px-4">
        <div className="max-w-7xl mx-auto">
          <div className="text-center mb-20">
            <h2 className="text-5xl font-bold text-white mb-6">
              O Futuro da{" "}
              <span className="text-transparent bg-gradient-to-r from-[#E97939] to-[#8A39DB] bg-clip-text">
                Cognição Humana
              </span>
            </h2>
            <p className="text-xl text-gray-300 max-w-4xl mx-auto">
              Imagine um mundo onde sua mente é amplificada por algoritmos
              quânticos, onde o conhecimento flui como dados em uma rede neural
              infinita.
            </p>
          </div>
          <div className="grid md:grid-cols-3 gap-8">
            <div className="bg-gradient-to-br from-[#E97939]/20 to-[#E97939]/5 backdrop-blur-sm border border-[#E97939]/30 p-8 rounded-3xl hover:border-[#E97939]/60 transition-all duration-300 group">
              <div className="bg-[#E97939]/20 w-16 h-16 rounded-2xl flex items-center justify-center mb-6 group-hover:scale-110 transition-transform">
                <Brain className="w-8 h-8 text-[#E97939]" />
              </div>
              <h3 className="text-2xl font-bold text-white mb-4">
                Cognição Aumentada
              </h3>
              <p className="text-gray-300 leading-relaxed">
                Sua capacidade cerebral é multiplicada por algoritmos de
                aprendizado profundo. Pense mais rápido, decida com precisão
                cirúrgica, aprenda em velocidade exponencial.
              </p>
            </div>
            <div className="bg-gradient-to-br from-[#8A39DB]/20 to-[#8A39DB]/5 backdrop-blur-sm border border-[#8A39DB]/30 p-8 rounded-3xl hover:border-[#8A39DB]/60 transition-all duration-300 group">
              <div className="bg-[#8A39DB]/20 w-16 h-16 rounded-2xl flex items-center justify-center mb-6 group-hover:scale-110 transition-transform">
                <Eye className="w-8 h-8 text-[#8A39DB]" />
              </div>
              <h3 className="text-2xl font-bold text-white mb-4">
                Visão Omnisciente
              </h3>
              <p className="text-gray-300 leading-relaxed">
                Nada escapa ao seu olhar digital. O Vertify Copilot vê tudo,
                entende tudo, antecipa tudo. O futuro da percepção computacional
                chegou.
              </p>
            </div>
            <div className="bg-gradient-to-br from-purple-500/20 to-purple-500/5 backdrop-blur-sm border border-purple-500/30 p-8 rounded-3xl hover:border-purple-500/60 transition-all duration-300 group">
              <div className="bg-purple-500/20 w-16 h-16 rounded-2xl flex items-center justify-center mb-6 group-hover:scale-110 transition-transform">
                <Zap className="w-8 h-8 text-purple-500" />
              </div>
              <h3 className="text-2xl font-bold text-white mb-4">
                Ação Instantânea
              </h3>
              <p className="text-gray-300 leading-relaxed">
                Do pensamento à execução em milissegundos. Automação cognitiva
                que transforma ideias em realidade com velocidade sobre-humana.
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* Revolução nos Estudos */}
      <section className="py-24 px-4 bg-gradient-to-r from-[#E97939]/10 to-[#8A39DB]/10">
        <div className="max-w-7xl mx-auto">
          <div className="text-center mb-20">
            <h2 className="text-5xl font-bold text-white mb-6">
              A Revolução nos{" "}
              <span className="text-transparent bg-gradient-to-r from-[#E97939] to-[#8A39DB] bg-clip-text">
                Estudos
              </span>
            </h2>
            <p className="text-xl text-gray-300 max-w-4xl mx-auto">
              Adeus aos métodos obsoletos do século passado. Bem-vindo à era da
              aprendizagem quântica.
            </p>
          </div>
          <div className="grid md:grid-cols-2 gap-12">
            <div className="space-y-8">
              <div className="bg-white/5 backdrop-blur-sm border border-white/10 p-8 rounded-3xl">
                <div className="flex items-start gap-4">
                  <div className="bg-[#E97939]/20 w-12 h-12 rounded-xl flex items-center justify-center flex-shrink-0">
                    <Lightbulb className="w-6 h-6 text-[#E97939]" />
                  </div>
                  <div>
                    <h3 className="text-xl font-bold text-white mb-2">
                      Aprendizado Adaptativo
                    </h3>
                    <p className="text-gray-300">
                      Cada conceito é ensinado na sua frequência cognitiva
                      ideal, adaptando-se ao seu ritmo neural único.
                    </p>
                  </div>
                </div>
              </div>
              <div className="bg-white/5 backdrop-blur-sm border border-white/10 p-8 rounded-3xl">
                <div className="flex items-start gap-4">
                  <div className="bg-[#8A39DB]/20 w-12 h-12 rounded-xl flex items-center justify-center flex-shrink-0">
                    <Cpu className="w-6 h-6 text-[#8A39DB]" />
                  </div>
                  <div>
                    <h3 className="text-xl font-bold text-white mb-2">
                      Memória Quântica
                    </h3>
                    <p className="text-gray-300">
                      Informações armazenadas em padrões neurais otimizados,
                      acessíveis instantaneamente quando necessário.
                    </p>
                  </div>
                </div>
              </div>
            </div>
            <div className="space-y-8">
              <div className="bg-white/5 backdrop-blur-sm border border-white/10 p-8 rounded-3xl">
                <div className="flex items-start gap-4">
                  <div className="bg-purple-500/20 w-12 h-12 rounded-xl flex items-center justify-center flex-shrink-0">
                    <Target className="w-6 h-6 text-purple-500" />
                  </div>
                  <div>
                    <h3 className="text-xl font-bold text-white mb-2">
                      Foco Laser
                    </h3>
                    <p className="text-gray-300">
                      Eliminação completa de distrações. Seu cérebro opera no
                      modo de concentração máxima absoluta.
                    </p>
                  </div>
                </div>
              </div>
              <div className="bg-white/5 backdrop-blur-sm border border-white/10 p-8 rounded-3xl">
                <div className="flex items-start gap-4">
                  <div className="bg-green-500/20 w-12 h-12 rounded-xl flex items-center justify-center flex-shrink-0">
                    <Rocket className="w-6 h-6 text-green-500" />
                  </div>
                  <div>
                    <h3 className="text-xl font-bold text-white mb-2">
                      Aceleração Cognitiva
                    </h3>
                    <p className="text-gray-300">
                      Aprenda em semanas o que levaria anos com métodos
                      tradicionais. A revolução educacional começou.
                    </p>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Revolução no Trabalho */}
      <section className="py-24 px-4">
        <div className="max-w-7xl mx-auto">
          <div className="text-center mb-20">
            <h2 className="text-5xl font-bold text-white mb-6">
              A Revolução no{" "}
              <span className="text-transparent bg-gradient-to-r from-[#E97939] to-[#8A39DB] bg-clip-text">
                Trabalho
              </span>
            </h2>
            <p className="text-xl text-gray-300 max-w-4xl mx-auto">
              O trabalho como você conhece está obsoleto. Bem-vindo à era da
              produtividade sobre-humana.
            </p>
          </div>
          <div className="grid md:grid-cols-3 gap-8">
            <div className="bg-gradient-to-b from-white/10 to-white/5 backdrop-blur-sm border border-white/20 p-8 rounded-3xl text-center group hover:border-[#E97939]/50 transition-all duration-300">
              <div className="bg-gradient-to-r from-[#E97939] to-[#8A39DB] w-20 h-20 rounded-2xl flex items-center justify-center mx-auto mb-6 group-hover:scale-110 transition-transform">
                <Briefcase className="w-10 h-10 text-white" />
              </div>
              <h3 className="text-2xl font-bold text-white mb-4">
                Produtividade Quântica
              </h3>
              <p className="text-gray-300">
                Complete projetos complexos em frações do tempo necessário.
                Eficiência que desafia as leis da física tradicional.
              </p>
            </div>
            <div className="bg-gradient-to-b from-white/10 to-white/5 backdrop-blur-sm border border-white/20 p-8 rounded-3xl text-center group hover:border-[#8A39DB]/50 transition-all duration-300">
              <div className="bg-gradient-to-r from-[#8A39DB] to-[#E97939] w-20 h-20 rounded-2xl flex items-center justify-center mx-auto mb-6 group-hover:scale-110 transition-transform">
                <BookOpen className="w-10 h-10 text-white" />
              </div>
              <h3 className="text-2xl font-bold text-white mb-4">
                Inteligência Executiva
              </h3>
              <p className="text-gray-300">
                Tome decisões com precisão cirúrgica baseada em dados em tempo
                real e algoritmos preditivos avançados.
              </p>
            </div>
            <div className="bg-gradient-to-b from-white/10 to-white/5 backdrop-blur-sm border border-white/20 p-8 rounded-3xl text-center group hover:border-purple-500/50 transition-all duration-300">
              <div className="bg-gradient-to-r from-purple-500 to-[#E97939] w-20 h-20 rounded-2xl flex items-center justify-center mx-auto mb-6 group-hover:scale-110 transition-transform">
                <ShoppingCart className="w-10 h-10 text-white" />
              </div>
              <h3 className="text-2xl font-bold text-white mb-4">
                Vendas Inteligentes
              </h3>
              <p className="text-gray-300">
                Converta oportunidades invisíveis em fechamentos garantidos. O
                futuro das vendas é agora.
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* Manifesto Futurista */}
      <section className="py-24 px-4 bg-gradient-to-r from-[#E97939]/20 to-[#8A39DB]/20">
        <div className="max-w-4xl mx-auto text-center">
          <h2 className="text-5xl font-bold text-white mb-12">
            Manifesto Futurista
          </h2>
          <div className="bg-black/30 backdrop-blur-sm border border-white/20 p-12 rounded-3xl">
            <p className="text-2xl text-gray-300 leading-relaxed mb-8">
              &ldquo;A humanidade está prestes a transcender suas limitações
              biológicas. O Vertify Copilot não é apenas uma ferramenta — é a
              ponte para o próximo estágio da evolução cognitiva.&rdquo;
            </p>
            <div className="flex flex-wrap justify-center gap-6">
              <div className="flex items-center gap-2 text-[#E97939]">
                <CheckCircle className="w-6 h-6" />
                <span className="text-lg">Revolução Cognitiva</span>
              </div>
              <div className="flex items-center gap-2 text-[#8A39DB]">
                <CheckCircle className="w-6 h-6" />
                <span className="text-lg">Produtividade Ilimitada</span>
              </div>
              <div className="flex items-center gap-2 text-purple-400">
                <CheckCircle className="w-6 h-6" />
                <span className="text-lg">Aprendizado Acelerado</span>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* CTA Final Futurista */}
      <section className="py-24 px-4">
        <div className="max-w-4xl mx-auto text-center">
          <h2 className="text-5xl font-bold text-white mb-8">
            Pronto para Evoluir?
          </h2>
          <p className="text-xl text-gray-300 mb-12 max-w-3xl mx-auto">
            Junte-se aos pioneiros que estão moldando o futuro da cognição
            humana. O Vertify Copilot não é o fim da jornada — é apenas o começo
            da revolução.
          </p>
          <div className="flex flex-col sm:flex-row gap-6 justify-center">
            <button className="group bg-gradient-to-r from-[#E97939] to-[#8A39DB] text-white px-12 py-6 rounded-2xl font-bold text-xl hover:shadow-2xl hover:shadow-[#E97939]/50 transition-all duration-300 transform hover:scale-105">
              <Sparkles className="w-7 h-7 inline mr-3 group-hover:animate-spin" />
              Iniciar Evolução Cognitiva
              <ArrowRight className="w-6 h-6 inline ml-3 group-hover:translate-x-2 transition-transform" />
            </button>
          </div>
          <p className="text-sm text-gray-400 mt-8">
            ⚡ Teste grátis por 30 dias • Sem compromisso • Evolua agora
          </p>
        </div>
      </section>

      <Footer2 />
    </div>
  );
}
