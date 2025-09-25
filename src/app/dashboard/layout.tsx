"use client";

import Image from "next/image";
import Link from "next/link";
import { AppSidebar } from "@/components/app-sidebar";
import { useBilling } from "@/contexts/BillingContext";
import { Button } from "@/components/ui/button";

import { X } from "lucide-react";

export default function DashboardLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const { subscription, setIsOpenBanner, isOpenBanner } = useBilling();
  const today = new Date();
  const currentPeriodEnd = new Date(
    new Date(subscription?.currentPeriodEnd || 0).setHours(
      new Date(subscription?.currentPeriodEnd || 0).getHours() - 3
    )
  );
  const currentTickets = subscription?.usageTrackings.find(
    (tracking) => tracking.feature === "TICKETS"
  )?.currentUsage;

  const daysLeft = Math.ceil(
    (currentPeriodEnd.getTime() - today.getTime()) / (1000 * 60 * 60 * 24)
  );

  const is80PercentAndPlanFree =
    currentTickets && currentTickets >= 80 && subscription?.planType === "FREE";

  return (
    <>
      {is80PercentAndPlanFree && (
        <div className="border-b border-brand-purple ml-1 flex justify-center items-center relative h-12 text-center">
          <>
            <span
              className="absolute right-0 mr-2"
              onClick={() => setIsOpenBanner(!isOpenBanner)}
            >
              <X />
            </span>

            <div className="flex justify-center items-center gap-8">
              <Image
                src="https://vertify-public-assets.s3.us-east-2.amazonaws.com/logos/1svg.svg"
                alt="Logo Vertify"
                width={72}
                height={32}
                className="w-18"
              />
              <div>
                <span className="text-sm">
                  Faltam {daysLeft} dias para acabar seu teste gratuito.
                </span>
                <Button size="sm" variant="link" className="">
                  <Link href="/pricing">Escolher planos</Link>
                </Button>
              </div>
            </div>
          </>
        </div>
      )}
      <div className={`fixed inset-0 flex overflow-hidden`}>
        <AppSidebar />
        <main className="flex-1 min-h-0 overflow-auto">{children}</main>
      </div>
    </>
  );
}
