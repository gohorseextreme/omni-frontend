"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { cn } from "@/lib/utils";
import { Users, Plug, User, CreditCard, CircleChevronUp } from "lucide-react";
import { useBilling } from "@/contexts/BillingContext";
import { Badge } from "@/components/ui/badge";

const settingsNavigation = [
  {
    name: "Perfil",
    href: "/dashboard/settings/profile",
    icon: User,
    description: "Gerenciar perfil",
  },
  {
    name: "Usuários",
    href: "/dashboard/settings/users",
    icon: Users,
    description: "Gerenciar membros da equipe",
  },
  {
    name: "Integrações",
    href: "/dashboard/settings/integrations",
    icon: Plug,
    description: "Conectar com outros serviços",
  },
  {
    name: "Planos",
    href: "/dashboard/settings/billing",
    icon: CreditCard,
    description: "Planos e pagamentos",
    badge: "Upgrade",
  },
];

export default function SettingsLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const pathname = usePathname();
  const { subscription, isOpenBanner } = useBilling();

  return (
    <div
      className={`flex ${
        isOpenBanner && subscription ? "h-[calc(100vh-50px)]" : "h-screen"
      }`}
    >
      <div className="w-64 border-r bg-background ml-16">
        <div className="flex flex-col gap-2 p-6">
          <h2 className="text-lg font-semibold">Configurações</h2>
          <p className="text-sm text-muted-foreground">
            Gerencie suas preferências
          </p>
        </div>
        <nav className="space-y-0.5 px-2">
          {settingsNavigation.map((item) => {
            const isActive = pathname === item.href;
            return (
              <Link
                key={item.name}
                href={item.href}
                className={cn(
                  "flex items-center justify-between gap-3 rounded-lg px-3 py-2 text-sm transition-colors hover:bg-accent",
                  isActive ? "bg-accent" : "transparent"
                )}
              >
                <div className="flex items-center gap-3">
                  <item.icon className="h-4 w-4" />
                  <span>{item.name}</span>
                </div>
                {item.badge && (
                  <Badge className="text-xs">
                    <CircleChevronUp />
                    {item.badge}
                  </Badge>
                )}
              </Link>
            );
          })}
        </nav>
      </div>
      <main className="flex-1 overflow-auto">
        <div className="container py-6">{children}</div>
      </main>
    </div>
  );
}
