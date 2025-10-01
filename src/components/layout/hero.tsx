"use client";

import { Button } from "@/components/ui/button";
import { ArrowRight } from "lucide-react";
import Image from "next/image";
import Link from "next/link";

export const HeroSection = () => {
  return (
    <section className="px-4 sm:px-6 lg:px-8">
      <div className="grid place-items-center lg:max-w-screen-xl gap-8 mx-auto py-12 sm:py-20 md:py-32">
        <div className="text-center space-y-6 sm:space-y-8">
          <div className="max-w-screen-md mx-auto text-center text-3xl sm:text-4xl md:text-6xl font-bold">
            <h1>
              <span className="text-transparent px-2 bg-gradient-to-r from-[#D247BF] to-primary bg-clip-text">
                Atendimento
              </span>
              eficiente que impulsiona a equipe
            </h1>
          </div>

          <p className="max-w-screen-sm mx-auto text-base sm:text-lg md:text-xl text-muted-foreground px-4">
            {`Melhore a experiência do cliente, acompanhe métricas em tempo real e tome decisões estratégicas com IA`}
          </p>

          <div className="flex flex-col sm:flex-row gap-4 sm:gap-0 sm:space-x-4 items-center justify-center px-4">
            <div className="w-full flex justify-center items-center sm:w-auto min-w-[200px] h-10 p-[2px] bg-gradient-to-r from-[#E97939] to-[#8A39DB] rounded-md">
              <Button
                variant="outline"
                className="w-[98%] h-[95%] font-bold group/arrow bg-background border-0 rounded-sm"
              >
                <Link href="#pricing" className="flex items-center">
                  Conhecer planos
                </Link>
              </Button>
            </div>
            <Button
              asChild
              variant="default"
              className="w-full bg-black sm:w-auto min-w-[200px] h-10 font-bold text-white"
            >
              <Link href="/sign-in">
                Já tenho uma conta{" "}
                <ArrowRight className="size-5 ml-2 group-hover/arrow:translate-x-1 transition-transform" />
              </Link>
            </Button>
          </div>
        </div>

        <div className="relative group mt-8 sm:mt-14 w-full">
          <div className="absolute top-2 lg:-top-8 left-1/2 transform -translate-x-1/2 w-[90%] mx-auto h-16 sm:h-24 lg:h-80 bg-primary/50 rounded-full blur-3xl"></div>
          <Image
            width={1200}
            height={1200}
            className="w-full max-w-[1200px] mx-auto rounded-lg relative leading-none flex items-center border border-t-2 border-primary border-t-primary/30"
            src="https://vertify-public-assets.s3.us-east-2.amazonaws.com/website-assets/Screenshot+2025-09-16+at+11.41.53.png"
            alt="dashboard"
          />

          <div className="absolute bottom-0 left-0 w-full h-16 sm:h-20 md:h-28 bg-gradient-to-b from-background/0 via-background/50 to-background rounded-lg"></div>
        </div>
      </div>
    </section>
  );
};
