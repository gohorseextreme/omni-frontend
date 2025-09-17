"use client";

import React from "react";
import GradientBackground from "./GradientBackground";

/**
 * Exemplo de uso do componente GradientBackground
 * Baseado na referência web-to-mcp: 0dfd2065-9b4d-49c2-8566-17be23245891
 */
export const GradientBackgroundExample: React.FC = () => {
  return (
    <div className="space-y-8">
      {/* Exemplo 1: Background simples */}
      <div className="w-full">
        <h2 className="text-xl font-semibold mb-4">Exemplo 1: Background Simples</h2>
        <GradientBackground className="rounded-lg h-64">
          <div className="flex items-center justify-center h-full">
            <div className="text-center text-white">
              <h3 className="text-2xl font-bold mb-2">Título Exemplo</h3>
              <p className="text-white/80">Conteúdo sobre o gradiente rosa</p>
            </div>
          </div>
        </GradientBackground>
      </div>

      {/* Exemplo 2: Card com gradiente */}
      <div className="w-full">
        <h2 className="text-xl font-semibold mb-4">Exemplo 2: Card Decorativo</h2>
        <div className="max-w-md mx-auto">
          <GradientBackground className="rounded-xl p-6" showBlueElement={true}>
            <div className="text-white">
              <h3 className="text-xl font-bold mb-2">Recurso Premium</h3>
              <p className="text-white/90 text-sm mb-4">
                Aproveite todas as funcionalidades avançadas da nossa plataforma
              </p>
              <button className="bg-white/20 backdrop-blur-sm border border-white/30 text-white px-4 py-2 rounded-lg hover:bg-white/30 transition-colors">
                Saiba Mais
              </button>
            </div>
          </GradientBackground>
        </div>
      </div>

      {/* Exemplo 3: Sem elemento azul */}
      <div className="w-full">
        <h2 className="text-xl font-semibold mb-4">Exemplo 3: Apenas Gradiente</h2>
        <GradientBackground className="rounded-lg h-32" showBlueElement={false}>
          <div className="flex items-center justify-center h-full">
            <p className="text-white font-medium">Background limpo sem elemento azul</p>
          </div>
        </GradientBackground>
      </div>

      {/* Exemplo 4: Hero Section */}
      <div className="w-full">
        <h2 className="text-xl font-semibold mb-4">Exemplo 4: Hero Section</h2>
        <GradientBackground className="rounded-xl">
          <div className="flex flex-col items-center justify-center h-full text-center p-8">
            <h1 className="text-4xl font-bold text-white mb-4">
              Bem-vindo à Plataforma
            </h1>
            <p className="text-white/90 text-lg mb-6 max-w-md">
              Crie agentes de IA inteligentes para transformar seu atendimento ao cliente
            </p>
            <div className="flex gap-4">
              <button className="bg-white text-pink-600 px-6 py-3 rounded-lg font-semibold hover:bg-white/90 transition-colors">
                Começar Agora
              </button>
              <button className="bg-white/20 backdrop-blur-sm border border-white/30 text-white px-6 py-3 rounded-lg hover:bg-white/30 transition-colors">
                Saiba Mais
              </button>
            </div>
          </div>
        </GradientBackground>
      </div>
    </div>
  );
};

export default GradientBackgroundExample;
