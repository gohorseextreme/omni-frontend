"use client";

// import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Progress } from "@/components/ui/progress";
import { Label } from "@/components/ui/label";
// import { Separator } from "@/components/ui/separator";
import { useAuth } from "@/hooks/useAuth";
// import { fetchApi } from "@/lib/fetchApi";
import { zodResolver } from "@hookform/resolvers/zod";
import { Loader2 } from "lucide-react";
import { useEffect } from "react";
import { useForm } from "react-hook-form";
import { z } from "zod";
import { useBilling } from "@/contexts/BillingContext";
import Link from "next/link";

const EditProfileSchema = z.object({
  name: z.string().min(1, "Nome é obrigatório").optional(),
  email: z.string().email("Email inválido").optional(),
  password: z.string().optional(),
  role: z.string().optional(),
  street_name: z.string().optional(),
  street_number: z.string().optional(),
  city: z.string().optional(),
  state: z.string().optional(),
  phone: z.string().optional(),
  areaId: z.number().optional(),
});

type EditProfileFormData = z.infer<typeof EditProfileSchema>;

export default function SettingsBillingPage() {
  // const [isSubmitting, setIsSubmitting] = useState(false);
  const { user, isLoading } = useAuth();
  const { subscription } = useBilling();
  const currentPeriodStartDate = new Date(
    subscription?.currentPeriodStart || ""
  );
  const createdAt = new Date(subscription?.createdAt || "");
  const currentPeriodEndDate = new Date(subscription?.currentPeriodEnd || "");

  const form = useForm<EditProfileFormData>({
    resolver: zodResolver(EditProfileSchema),
    defaultValues: {
      name: user?.name || "",
      email: user?.email || "",
      password: "",
      role: user?.role || "",
      street_name: user?.streetName || "",
      street_number: user?.streetNumber || "",
      city: user?.city || "",
      state: user?.state || "",
      phone: user?.phone || "",
      areaId: user?.areaId || undefined,
    },
  });

  // const onSubmit = async (data: EditProfileFormData) => {
  //   try {
  //     setIsSubmitting(true);
  //     await fetchApi(`/api/users/${user?.id}`, {
  //       method: "PUT",
  //       body: JSON.stringify(data),
  //     });
  //     setIsSubmitting(false);
  //   } catch (error) {
  //     console.error("Erro ao atualizar perfil:", error);
  //     setIsSubmitting(false);
  //   }
  // };

  const formatDayOrMonth = (value: number) => {
    return value < 10 ? `0${value}` : value;
  };

  useEffect(() => {
    form.reset({
      name: user?.name || "",
      email: user?.email || "",
      password: "",
      role: user?.role || "",
      street_name: user?.streetName || "",
      street_number: user?.streetNumber || "",
      city: user?.city || "",
      state: user?.state || "",
      phone: user?.phone || "",
      areaId: user?.areaId || undefined,
    });
  }, [user, form]);

  return (
    <>
      {isLoading ? (
        <div className="flex justify-center items-center h-screen">
          <Loader2 className="w-10 h-10 animate-spin" />
        </div>
      ) : (
        <div className="flex flex-col gap-8 p-8">
          <div>
            <h1 className="text-3xl font-bold">Gerenciar Planos</h1>
            <p className="text-muted-foreground">
              Gerencie as configurações básicas dos seus planos
            </p>
          </div>

          <div className="grid gap-6">
            <Card>
              <CardHeader>
                <CardTitle>Limites de uso</CardTitle>
                <CardDescription>
                  Atualize suas informações pessoais
                </CardDescription>
              </CardHeader>
              <CardContent className="flex gap-6">
                <div className="flex flex-col gap-8 w-1/2">
                  {subscription?.usageTrackings
                    .slice() // Create a shallow copy to avoid modifying the original array
                    .sort((a, b) => {
                      const order: { [key: string]: number } = {
                        USERS: 1,
                        TICKETS: 2,
                        INTEGRATIONS: 3,
                        AGENTS: 4,
                      };
                      const aOrder = order[a.feature] || 1;
                      const bOrder = order[b.feature] || 1;
                      return aOrder - bOrder;
                    })
                    .map((usageTracking, index) => (
                      <div
                        key={`${usageTracking.feature}-${index}`}
                        className="flex flex-col gap-2"
                      >
                        <Label htmlFor="name">
                          <div className="flex justify-between">
                            {usageTracking.feature === "TICKETS"
                              ? "Atendimentos"
                              : usageTracking.feature === "AGENTS"
                              ? "Agentes de IA"
                              : usageTracking.feature === "INTEGRATIONS"
                              ? "Integrações"
                              : "Usuários"}{" "}
                            <span>
                              {usageTracking.currentUsage}/
                              {usageTracking.isUnlimited
                                ? "∞"
                                : usageTracking.usageLimit}
                            </span>
                          </div>
                        </Label>
                        <Progress
                          value={
                            usageTracking.isUnlimited
                              ? 100
                              : (usageTracking.currentUsage /
                                  usageTracking.usageLimit) *
                                100
                          }
                          className=""
                        />
                        {form.formState.errors.name && (
                          <p className="text-sm text-red-500">
                            {form.formState.errors.name.message}
                          </p>
                        )}
                      </div>
                    ))}
                </div>
                <div className="flex w-1/2 flex-col space-y-4 rounded-xl bg-primary p-6 shadow-lg">
                  {/* Título */}
                  <h3 className="text-xl font-bold text-white">
                    Plano contratado:{" "}
                    {subscription?.planType === "FREE"
                      ? "Gratuito"
                      : subscription?.planType === "ENTERPRISE"
                      ? "Empresarial"
                      : subscription?.planType === "ESSENTIALS"
                      ? "Essencial"
                      : "Profissional"}
                  </h3>

                  {/* Conteúdo Principal */}
                  <div className="flex items-end justify-between">
                    {/* Bloco de Datas */}
                    <div>
                      <p className="text-sm text-white/80">
                        {subscription?.planType === "FREE"
                          ? `Contratado em${" "}
                        ${formatDayOrMonth(
                          createdAt.getDate()
                        )}/${formatDayOrMonth(
                              createdAt.getMonth() + 1
                            )}/${createdAt.getFullYear()}
                        `
                          : `Contratado em${" "}${formatDayOrMonth(
                              currentPeriodStartDate.getDate()
                            )}/${formatDayOrMonth(
                              currentPeriodStartDate.getMonth() + 1
                            )}/${currentPeriodStartDate.getFullYear()}
                        `}
                      </p>
                      <p className="text-sm text-white/80">
                        {subscription?.planType === "FREE"
                          ? ""
                          : `Vence em ${formatDayOrMonth(
                              currentPeriodEndDate.getDate()
                            )}/
                        ${formatDayOrMonth(
                          currentPeriodEndDate.getMonth() + 1
                        )}/
                        ${currentPeriodEndDate.getFullYear()}`}
                      </p>
                    </div>

                    {/* Bloco de Ação */}
                    <div className="flex flex-col items-end">
                      <p className="text-sm font-light text-white/80">
                        Pronto para o próximo nível?
                      </p>
                      <button className="mt-1 rounded-lg bg-white/20 px-4 py-1.5 font-semibold text-white transition-colors hover:bg-white/30 w-full">
                        <Link href="/pricing">Fazer Upgrade</Link>
                      </button>
                    </div>
                  </div>
                </div>
              </CardContent>
            </Card>

            {/* <Separator />

            <div className="flex justify-end">
              <Button
                disabled={isSubmitting}
                onClick={form.handleSubmit(onSubmit)}
              >
                Salvar Alterações
              </Button>
            </div> */}
          </div>
        </div>
      )}
    </>
  );
}
