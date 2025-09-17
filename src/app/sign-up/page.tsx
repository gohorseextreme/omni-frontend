"use client";

import { Suspense } from "react";
import { SignUpForm } from "@/components/forms/sign-up/sign-up-form";

export default function SignUpPage() {
  return (
    <main className="h-screen flex items-center justify-center bg-gray-50 p-6">
      <div className="w-full flex justify-center">
        <Suspense fallback={<div className="p-6">Carregando...</div>}>
          <SignUpForm />
        </Suspense>
      </div>
    </main>
  );
}
