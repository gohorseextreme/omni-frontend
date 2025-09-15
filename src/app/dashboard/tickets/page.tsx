"use client";

import { useState, useEffect, Suspense } from "react";
import { TicketList } from "@/components/TicketList";
import { Chat } from "@/components/Chat";
import { Ticket, TicketPriorityLevel, TicketStatus, TicketGroup } from "@/types/ticket";
import { TransferTicketDto } from "@/types/ticket";
import { fetchApi } from "@/lib/fetchApi";
import { useAuth } from "@/contexts/AuthContext";
import { toast } from "sonner";
import { useSearchParams } from "next/navigation";
import { useBilling } from "@/contexts/BillingContext";
import "../../globals.css";

function TicketsPageContent() {
  const [selectedTicket, setSelectedTicket] = useState<Ticket | null>(null);
  const [selectedTicketGroup, setSelectedTicketGroup] = useState<TicketGroup | null>(null);
  const [selectedTab, setSelectedTab] = useState<TicketStatus>(
    TicketStatus.AI
  );
  const [refreshTrigger, setRefreshTrigger] = useState(0);
  const { user } = useAuth();
  const { isOpenBanner } = useBilling();
  const searchParams = useSearchParams();

  useEffect(() => {
    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape" && (selectedTicket || selectedTicketGroup)) {
        setSelectedTicket(null);
        setSelectedTicketGroup(null);
      }
    };

    document.addEventListener("keydown", handleKeyDown);
    return () => {
      document.removeEventListener("keydown", handleKeyDown);
    };
  }, [selectedTicket, selectedTicketGroup]);

  const handleTicketGroupSelect = (group: TicketGroup) => {
    setSelectedTicketGroup(group);
    // Selecionar o ticket mais recente do grupo para exibir no chat
    const mostRecentTicket = group.tickets.reduce((latest, ticket) => {
      const ticketDate = new Date(ticket.ticketMessages?.at(-1)?.createdAt || ticket.createdAt);
      const latestDate = new Date(latest.ticketMessages?.at(-1)?.createdAt || latest.createdAt);
      return ticketDate > latestDate ? ticket : latest;
    }, group.tickets[0]);
    setSelectedTicket(mostRecentTicket);
  };

  useEffect(() => {
    const selectedTicketId = searchParams.get("selectedTicket");
    if (selectedTicketId) {
      const fetchSpecificTicket = async () => {
        try {
          const response = await fetchApi(`/api/tickets/${selectedTicketId}`);
          if (response.ok) {
            const ticket = await response.json();
            setSelectedTicket(ticket);
            window.history.replaceState({}, "", "/dashboard/tickets");
          }
        } catch (error) {
          console.error("Erro ao carregar ticket específico:", error);
        }
      };
      fetchSpecificTicket();
    }
  }, [searchParams]);

  const handleTransferTicket = async (status: TicketStatus) => {
    if (!selectedTicket) {
      console.error("Nenhum ticket selecionado");
      return;
    }

    try {
      const payload: TransferTicketDto = {};
      if (status === TicketStatus.IN_PROGRESS && user?.id) {
        payload.userId = user.id;
        payload.priorityLevel = TicketPriorityLevel.MEDIUM;
      }

      if (status === TicketStatus.CLOSED) {
        payload.closeTicket = true;
      }

      const response = await fetchApi(
        `/api/tickets/${selectedTicket.id}/transfer`,
        {
          method: "PATCH",
          headers: {
            "Content-Type": "application/json",
          },
          body: JSON.stringify(payload),
        }
      );

      if (!response.ok) {
        throw new Error(`Erro ao transferir ticket: ${response.status}`);
      }

      setSelectedTicket((prev) => {
        if (!prev) return null;
        return {
          ...prev,
          status: status,
          userId: payload.userId,
          priorityLevel: payload.priorityLevel || prev.priorityLevel,
        };
      });

      setSelectedTab(status);

      setRefreshTrigger((prev) => prev + 1);
      if (status === TicketStatus.CLOSED) {
        toast.success("Ticket fechado com sucesso!");
      } else if (status === TicketStatus.IN_PROGRESS) {
        toast.success("Ticket transferido com sucesso!");
      }
    } catch (error) {
      console.error("Erro ao transferir ticket:", error);
      toast.error("Erro ao transferir ticket. Tente novamente.");
    }
  };

  return (
    <div
      className={`flex ${
        isOpenBanner ? "h-[calc(100vh-50px)]" : "h-screen"
      } ml-16 bg-gradient-to-br from-background to-white-muted`}
    >
      {/* Nível 2: Listagem de Atendimentos */}
      <div className="w-[400px] bg-white-soft border-r border-white-warm shadow-white-soft">
        <TicketList
          onTicketSelect={setSelectedTicket}
          onTicketGroupSelect={handleTicketGroupSelect}
          selectedTicket={selectedTicket}
          setSelectedTab={setSelectedTab}
          selectedTab={selectedTab}
          refreshTrigger={refreshTrigger}
        />
      </div>

      {/* Nível 3: Área do Chat */}
      <div className="flex-1 bg-white-warm">
        {selectedTicket ? (
          <Chat 
            ticket={selectedTicket}
            ticketGroup={selectedTicketGroup || undefined}
            handleTransferTicket={handleTransferTicket}
            onTicketUpdated={() => {
              setRefreshTrigger((prev) => prev + 1);
              setSelectedTicket(null); // Desselecionar o ticket transferido
              setSelectedTicketGroup(null); // Desselecionar o grupo também
            }}
          />
        ) : (
          <div className="flex flex-col items-center justify-center h-full text-muted-foreground bg-white-warm">
            <div className="text-center p-8 rounded-2xl bg-white-soft border border-white-warm shadow-white-soft max-w-md">
              <div className="w-16 h-16 mx-auto mb-4 rounded-full bg-primary flex items-center justify-center">
                <svg
                  className="w-8 h-8 text-white"
                  fill="none"
                  stroke="currentColor"
                  viewBox="0 0 24 24"
                >
                  <path
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    strokeWidth={2}
                    d="M8 12h.01M12 12h.01M16 12h.01M21 12c0 4.418-4.03 8-9 8a9.863 9.863 0 01-4.255-.949L3 20l1.395-3.72C3.512 15.042 3 13.574 3 12c0-4.418 4.03-8 9-8s9 3.582 9 8z"
                  />
                </svg>
              </div>
              <h3 className="text-lg font-semibold text-foreground mb-2">
                Nenhum atendimento selecionado
              </h3>
              <p className="text-sm text-muted-foreground">
                Selecione um atendimento na lista ao lado para iniciar
              </p>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}

function LoadingFallback() {
  return (
    <div className="flex h-screen ml-16 bg-gradient-to-br from-background to-white-muted">
      <div className="w-[400px] bg-white-soft border-r border-white-warm shadow-white-soft">
        <div className="p-4">
          <div className="animate-pulse">
            <div className="h-4 bg-gray-200 rounded w-3/4 mb-4"></div>
            <div className="space-y-3">
              <div className="h-20 bg-gray-200 rounded"></div>
              <div className="h-20 bg-gray-200 rounded"></div>
              <div className="h-20 bg-gray-200 rounded"></div>
            </div>
          </div>
        </div>
      </div>
      <div className="flex-1 bg-white-warm">
        <div className="flex flex-col items-center justify-center h-full text-muted-foreground">
          <div className="animate-pulse">
            <div className="w-16 h-16 bg-gray-200 rounded-full mx-auto mb-4"></div>
            <div className="h-4 bg-gray-200 rounded w-48 mb-2"></div>
            <div className="h-3 bg-gray-200 rounded w-64"></div>
          </div>
        </div>
      </div>
    </div>
  );
}

export default function TicketsPage() {
  return (
    <Suspense fallback={<LoadingFallback />}>
      <TicketsPageContent />
    </Suspense>
  );
}
