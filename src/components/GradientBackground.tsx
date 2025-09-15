"use client";

import React from "react";

interface GradientBackgroundProps {
  className?: string;
  children?: React.ReactNode;
  showBlueElement?: boolean;
}

export const GradientBackground: React.FC<GradientBackgroundProps> = ({
  className = "",
  children,
  showBlueElement = true,
}) => {
  return (
    <div
      className={`relative overflow-hidden ${className}`}
      style={{
        background: `linear-gradient(
          135deg,
          #fdf2f8 0%,
          #fce7f3 20%,
          #fbcfe8 40%,
          #f9a8d4 60%,
          #f472b6 80%,
          #ec4899 100%
        )`,
        minHeight: "clamp(300px, 50vh, 600px)",
        width: "100%",
      }}
    >
      {/* Gradiente adicional para maior suavidade */}
      <div
        className="absolute inset-0"
        style={{
          background: `radial-gradient(
            ellipse at top left,
            rgba(255, 255, 255, 0.3) 0%,
            rgba(255, 255, 255, 0.1) 50%,
            transparent 100%
          )`,
        }}
      />

      {/* Elemento azul na parte inferior */}
      {showBlueElement && (
        <div className="absolute bottom-4 sm:bottom-8 left-1/2 transform -translate-x-1/2">
          <div
            className="relative"
            style={{
              width: "clamp(60px, 8vw, 80px)",
              height: "clamp(45px, 6vw, 60px)",
            }}
          >
            {/* Elemento azul principal */}
            <div
              className="absolute inset-0 rounded-lg shadow-lg"
              style={{
                background: `linear-gradient(
                  45deg,
                  #3b82f6 0%,
                  #6366f1 50%,
                  #8b5cf6 100%
                )`,
                transform: "rotateX(15deg) rotateY(-5deg)",
                boxShadow: "0 8px 32px rgba(59, 130, 246, 0.3)",
              }}
            />
            
            {/* Reflexo interno */}
            <div
              className="absolute top-2 left-2 right-2 h-3 rounded-t-lg"
              style={{
                background: `linear-gradient(
                  to bottom,
                  rgba(255, 255, 255, 0.4) 0%,
                  rgba(255, 255, 255, 0.1) 100%
                )`,
              }}
            />
            
            {/* Borda interna */}
            <div
              className="absolute inset-1 rounded-md border border-white/20"
              style={{
                background: `linear-gradient(
                  135deg,
                  rgba(255, 255, 255, 0.1) 0%,
                  transparent 50%,
                  rgba(0, 0, 0, 0.1) 100%
                )`,
              }}
            />
          </div>
        </div>
      )}

      {/* Conteúdo */}
      <div className="relative z-10 h-full w-full">
        {children}
      </div>
    </div>
  );
};

export default GradientBackground;
