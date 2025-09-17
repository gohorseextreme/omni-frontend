"use client";

import { Suspense } from "react";
import { PricingWithUserSelector } from "@/components/PricingWithUserSelector";
import { useSearchParams } from "next/navigation";

function PricingContent() {
  const searchParams = useSearchParams();
  const selectedPlan = searchParams.get('plan');

  return (
    <PricingWithUserSelector selectedPlan={selectedPlan || undefined} />
  );
}

export default function PricingPage() {
  return (
    <Suspense fallback={
      <div className="min-h-screen flex items-center justify-center">
        <div className="text-center">
          <h2 className="text-2xl font-bold mb-4">Carregando planos...</h2>
          <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary mx-auto"></div>
        </div>
      </div>
    }>
      <PricingContent />
    </Suspense>
  );
}
