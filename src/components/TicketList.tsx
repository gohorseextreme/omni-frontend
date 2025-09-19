"use client";

import { useEffect, useState, useCallback } from "react";
import {
  Ticket,
  TicketStatus,
  TicketPriorityLevel,
  TicketMessage,
  TicketGroup,
} from "@/types/ticket";
import { Button } from "@/components/ui/button";
import { Filter } from "lucide-react";
import { Input } from "@/components/ui/input";
import { fetchApi } from "@/lib/fetchApi";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { useChat } from "@/components/ChatServiceProvider";
import { TicketCardSkeleton, TicketGroupCard } from "./TicketCard";
import { useDebounce } from "@/hooks/useDebounce";
import { useAuth } from "@/hooks/useAuth";
import { DataPagination } from "@/components/ui/data-pagination";
import Link from "next/link";
import "../app/globals.css";
import {
  DropdownMenu,
  DropdownMenuTrigger,
  DropdownMenuContent,
} from "@/components/ui/dropdown-menu";
import { Separator } from "@/components/ui/separator";
import {
  Tooltip,
  TooltipContent,
  TooltipProvider,
  TooltipTrigger,
} from "@/components/ui/tooltip";

// Função para agrupar tickets por customer
const groupTicketsByCustomer = (tickets: Ticket[]): TicketGroup[] => {
  const groups = new Map<number, TicketGroup>();

  tickets.forEach(ticket => {
    // Verificar se customer existe antes de acessar suas propriedades
    if (!ticket.customer || !ticket.customer.id) {
      console.warn('Ticket sem customer válido encontrado:', ticket.id);
      return; // Pular este ticket
    }
    
    const customerId = ticket.customer.id;
    
    if (!groups.has(customerId)) {
      groups.set(customerId, {
        customerId,
        customer: ticket.customer!,
        tickets: [],
        lastActivity: new Date(ticket.createdAt),
        unreadCount: 0,
        hasOpenTickets: false,
        hasInProgressTickets: false,
        hasClosedTickets: false,
      });
    }

    const group = groups.get(customerId)!;
    group.tickets.push(ticket);
    
    // Atualizar informações do grupo
    const ticketDate = new Date(ticket.ticketMessages?.at(-1)?.createdAt || ticket.createdAt);
    if (ticketDate > group.lastActivity) {
      group.lastActivity = ticketDate;
      group.lastMessage = ticket.ticketMessages?.at(-1);
    }

    // Marcar tipos de tickets presentes
    if (ticket.status === TicketStatus.IN_PROGRESS && !ticket.userId && !ticket.areaId) {
      group.hasOpenTickets = true;
    } else if (ticket.status === TicketStatus.IN_PROGRESS && (ticket.userId || ticket.areaId)) {
      group.hasInProgressTickets = true;
    } else if (ticket.status === TicketStatus.CLOSED) {
      group.hasClosedTickets = true;
    }
  });

  // Processar grupos para definir o status atual baseado no ticket mais recente
  console.log("groups", groups);
  groups.forEach(group => {
    // Ordenar tickets por data da última atividade (mais recente primeiro)
    group.tickets.sort((a, b) => {
      const dateA = new Date(a.ticketMessages?.at(-1)?.createdAt || a.createdAt);
      const dateB = new Date(b.ticketMessages?.at(-1)?.createdAt || b.createdAt);
      return dateB.getTime() - dateA.getTime();
    });
  });

  return Array.from(groups.values())
    .sort((a, b) => b.lastActivity.getTime() - a.lastActivity.getTime());
};

// Função para determinar o status atual do grupo baseado no ticket mais recente
const getGroupCurrentStatus = (group: TicketGroup): TicketStatus => {
  if (group.tickets.length === 0) return TicketStatus.CLOSED;
  
  // O primeiro ticket já está ordenado como o mais recente
  const mostRecentTicket = group.tickets[0];
  
  // Se o ticket mais recente for AI, mostrar como AI
  if (mostRecentTicket.status === TicketStatus.AI) {
    return TicketStatus.AI;
  }
  
  // Se for IN_PROGRESS com usuário ou área, consideramos como "Em Andamento" (AI na nossa lógica de tabs)
  if (mostRecentTicket.status === TicketStatus.IN_PROGRESS && (mostRecentTicket.userId || mostRecentTicket.areaId)) {
    return TicketStatus.AI;
  }
  
  // Se for IN_PROGRESS sem usuário e sem área, é "Aberto"
  if (mostRecentTicket.status === TicketStatus.IN_PROGRESS && !mostRecentTicket.userId && !mostRecentTicket.areaId) {
    return TicketStatus.IN_PROGRESS;
  }
  
  // Se for CLOSED, é "Fechado"
  return TicketStatus.CLOSED;
};

interface TicketListProps {
  onTicketSelect: (ticket: Ticket) => void;
  onTicketGroupSelect: (group: TicketGroup) => void;
  selectedTicket: Ticket | null;
  setSelectedTab: (tab: TicketStatus) => void;
  selectedTab: TicketStatus;
  refreshTrigger?: number;
}

export function TicketList({
  onTicketSelect,
  onTicketGroupSelect,
  selectedTicket,
  setSelectedTab,
  selectedTab,
  refreshTrigger,
}: TicketListProps) {
  const [tickets, setTickets] = useState<Ticket[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [searchTerm, setSearchTerm] = useState("");
  const [highlightedTicketId, setHighlightedTicketId] = useState<number | null>(
    null
  );
  const [filterOpen, setFilterOpen] = useState(false);
  const [priorityFilter, setPriorityFilter] = useState<string | null>(null);
  const [teamFilter, setTeamFilter] = useState<number | null>(null);
  const [userFilter, setUserFilter] = useState<number | null>(null);
  
  // Estados de paginação para cada tab
  const [currentPageAI, setCurrentPageAI] = useState(1);
  const [currentPageInProgress, setCurrentPageInProgress] = useState(1);
  const [currentPageClosed, setCurrentPageClosed] = useState(1);
  
  const { onNewMessage, onNewTicket, getUnreadCount, onTicketUpdated } = useChat();
  const { user } = useAuth();

  // Constante para itens por página
  const ITEMS_PER_PAGE = 10;

  // Função para verificar se deve mostrar grupos de prioridade
    const shouldShowPriorityGroups = () => {
    return (user as unknown as {subscription?: {planType?: string, status?: string}})?.subscription?.planType === "ENTERPRISE" && 
           (user as unknown as {subscription?: {planType?: string, status?: string}})?.subscription?.status === "ACTIVE";
  };

  // Funções de paginação
  const getTotalPages = (itemsCount: number) => {
    return Math.ceil(itemsCount / ITEMS_PER_PAGE);
  };

  const getPaginatedItems = (items: TicketGroup[], currentPage: number): TicketGroup[] => {
    const startIndex = (currentPage - 1) * ITEMS_PER_PAGE;
    const endIndex = startIndex + ITEMS_PER_PAGE;
    return items.slice(startIndex, endIndex);
  };

  const resetPaginationOnSearch = useCallback(() => {
    setCurrentPageAI(1);
    setCurrentPageInProgress(1);
    setCurrentPageClosed(1);
  }, []);


  const priorities = [
    { value: "CRITICAL", label: "🔴 Crítica" },
    { value: "HIGH", label: "🟠 Alta" },
    { value: "MEDIUM", label: "🟡 Média" },
    { value: "LOW", label: "🟢 Baixa" },
  ];
  const teams = Array.from(
    new Map(
      tickets
        .filter((t) => t.areaId && t.areaId !== null)
        .map((t) => [t.areaId, t])
    ).values()
  ).map((t) => ({
    id: t.areaId,
    name: t.areaId ? `${t.area?.name || 'Equipe'}` : `Equipe desconhecida`,
  }));
  const users = Array.from(
    new Map(
      tickets
        .filter((t) => t.userId && t.userId !== null)
        .map((t) => [t.userId, t])
    ).values()
  ).map((t) => ({
    id: t.userId,
    name: t.userId ? `${t.user?.name || 'Usuário'}` : `Usuário desconhecido`,
  }));

  const clearFilters = () => {
    setPriorityFilter(null);
    setTeamFilter(null);
    setUserFilter(null);
  };

  const filterTicketGroups = (
    groups: TicketGroup[],
    status: TicketStatus,
    search: string
  ) => {
    return groups.filter((group) => {
      // Verificar se o status atual do grupo corresponde ao tab selecionado
      const groupCurrentStatus = getGroupCurrentStatus(group);
      if (groupCurrentStatus !== status) return false;

      // Aplicar filtros de prioridade, equipe e usuário no ticket mais recente do grupo
      const mostRecentTicket = group.tickets[0];
      if (priorityFilter || teamFilter || userFilter) {
        if (priorityFilter && mostRecentTicket.priorityLevel !== priorityFilter) return false;
        if (teamFilter && mostRecentTicket.areaId !== teamFilter) return false;
        if (userFilter && mostRecentTicket.userId !== userFilter) return false;
      }

      // Aplicar filtro de busca
      if (!search) return true;
      const lowerSearch = search.toLowerCase();
      return (
        group.customer?.name?.toLowerCase().includes(lowerSearch) ||
        group.tickets.some(ticket =>
          ticket.ticketMessages.some((msg) =>
            msg.message?.toLowerCase().includes(lowerSearch)
          )
        )
      );
    });
  };

  const groupTicketGroupsByPriority = (groups: TicketGroup[]) => {
    const priorityGroups: Record<TicketPriorityLevel, TicketGroup[]> = {
      [TicketPriorityLevel.CRITICAL]: [],
      [TicketPriorityLevel.HIGH]: [],
      [TicketPriorityLevel.MEDIUM]: [],
      [TicketPriorityLevel.LOW]: [],
    };

    groups.forEach((group) => {
      // Usar a prioridade do ticket mais recente (primeiro na lista já ordenada)
      const mostRecentTicket = group.tickets[0];
      const priority = mostRecentTicket?.priorityLevel || TicketPriorityLevel.MEDIUM;
      
      priorityGroups[priority]?.push(group);
    });

    return priorityGroups;
  };

  const getPriorityLabel = (priority: TicketPriorityLevel): string => {
    switch (priority) {
      case TicketPriorityLevel.CRITICAL:
        return "🔴 Crítica";
      case TicketPriorityLevel.HIGH:
        return "🟠 Alta";
      case TicketPriorityLevel.MEDIUM:
        return "🟡 Média";
      case TicketPriorityLevel.LOW:
        return "🟢 Baixa";
      default:
        return "Média";
    }
  };

  const debouncedSearchTerm = useDebounce(searchTerm, 500); // 500ms

  const getPriorityOrder = (priority: TicketPriorityLevel): number => {
    switch (priority) {
      case TicketPriorityLevel.CRITICAL:
        return 1;
      case TicketPriorityLevel.HIGH:
        return 2;
      case TicketPriorityLevel.MEDIUM:
        return 3;
      case TicketPriorityLevel.LOW:
        return 4;
      default:
        return 3; // Default to MEDIUM
    }
  };

  const sortTicketGroupsByPriority = useCallback((groups: TicketGroup[]): TicketGroup[] => {
    return groups.sort((a: TicketGroup, b: TicketGroup) => {
      // Obter prioridade do ticket mais recente de cada grupo
      const getMostRecentPriority = (group: TicketGroup) => {
        const mostRecentTicket = group.tickets[0];
        return mostRecentTicket?.priorityLevel || TicketPriorityLevel.MEDIUM;
      };

      const priorityDiff = getPriorityOrder(getMostRecentPriority(a)) - getPriorityOrder(getMostRecentPriority(b));
      if (priorityDiff !== 0) return priorityDiff;

      return b.lastActivity.getTime() - a.lastActivity.getTime();
    });
  }, []);

  const loadTickets = useCallback(
    async (currentSearchTerm: string) => {
      try {
        setIsLoading(true);
        setError(null);

        const queryParams = new URLSearchParams();

        if (currentSearchTerm) {
          queryParams.append("search", currentSearchTerm);
        }

        const result = await fetchApi(`/api/tickets?${queryParams.toString()}`);
        const response = await result.json();

        // Garantir que estamos trabalhando com um array de tickets
        const newTickets = Array.isArray(response)
          ? response
          : response.tickets || [];

        setTickets(newTickets);
      } catch (error) {
        console.error("Erro ao carregar tickets:", error);
        setError("Não foi possível carregar os tickets.");
      } finally {
        setIsLoading(false);
      }
    },
    []
  );

  useEffect(() => {
    loadTickets(debouncedSearchTerm);
  }, [selectedTab, debouncedSearchTerm, loadTickets]);

  // Reset pagination when search or filters change
  useEffect(() => {
    resetPaginationOnSearch();
  }, [debouncedSearchTerm, priorityFilter, teamFilter, userFilter, resetPaginationOnSearch]);

  useEffect(() => {
    if (refreshTrigger !== undefined && refreshTrigger > 0) {
      loadTickets(debouncedSearchTerm);
    }
  }, [refreshTrigger, debouncedSearchTerm, loadTickets]);

  useEffect(() => {
    const unsubscribe = onNewMessage((message: TicketMessage) => {
      setTickets((prevTickets) => {
        const updatedTickets = [...prevTickets];
        const index = updatedTickets.findIndex(
          (t) => t.id === message.ticketId
        );

        if (index === -1) return prevTickets;

        const ticketToUpdate = { ...updatedTickets[index] };
        const originalPriority = ticketToUpdate.priorityLevel;

        // Verificar se a mensagem traz informações de prioridade atualizada
        const messageWithUpdate = message as TicketMessage & { 
          ticketPriority?: string;
          ticketStatus?: string; 
        };

        // Atualizar mensagens
        ticketToUpdate.ticketMessages = [
          ...ticketToUpdate.ticketMessages,
          message,
        ];

        // Atualizar prioridade se veio na mensagem
        if (messageWithUpdate.ticketPriority && messageWithUpdate.ticketPriority !== ticketToUpdate.priorityLevel) {
          console.log(`Nova mensagem atualizou prioridade do ticket ${message.ticketId} de ${originalPriority} para ${messageWithUpdate.ticketPriority}`);
          ticketToUpdate.priorityLevel = messageWithUpdate.ticketPriority as TicketPriorityLevel;
        }

        // Atualizar status se veio na mensagem  
        if (messageWithUpdate.ticketStatus && messageWithUpdate.ticketStatus !== ticketToUpdate.status) {
          console.log(`Nova mensagem atualizou status do ticket ${message.ticketId} para ${messageWithUpdate.ticketStatus}`);
          ticketToUpdate.status = messageWithUpdate.ticketStatus as TicketStatus;
        }

        updatedTickets.splice(index, 1);
        const reordered = [ticketToUpdate, ...updatedTickets]; // put on top

        setHighlightedTicketId(message.ticketId);
        
        // Se a prioridade mudou, destacar por mais tempo
        const highlightTime = (messageWithUpdate.ticketPriority && messageWithUpdate.ticketPriority !== originalPriority) ? 5000 : 3000;
        setTimeout(() => setHighlightedTicketId(null), highlightTime);

        return reordered;
      });
    });

    return () => {
      unsubscribe();
    };
  }, [selectedTicket?.id, onTicketSelect, onNewMessage]);

  useEffect(() => {
    const unsubscribe = onNewTicket((newTicket: Ticket) => {
      console.log("newTicket", newTicket);
      setTickets((prevTickets) => {
        const ticketExists = prevTickets.some(
          (ticket) => ticket.id === newTicket.id
        );
        if (ticketExists) {
          return prevTickets;
        }

        const updatedTickets = [newTicket, ...prevTickets];
        return updatedTickets;
      });

      setHighlightedTicketId(newTicket.id);
      setTimeout(() => {
        setHighlightedTicketId(null);
      }, 3000); // 3s highlight
    });

    return () => {
      unsubscribe();
    };
    }, [onNewTicket]);

  // Escutar atualizações de tickets (mudanças de prioridade, status, etc)
  useEffect(() => {
    const unsubscribe = onTicketUpdated((update) => {
      console.log("Ticket atualizado recebido:", update);
      
      setTickets((prevTickets) => {
        const updatedTickets = [...prevTickets];
        const index = updatedTickets.findIndex(
          (t) => t.id === update.ticketId
        );

        if (index === -1) {
          console.log("Ticket não encontrado para atualização:", update.ticketId);
          return prevTickets;
        }

        const ticketToUpdate = { ...updatedTickets[index] };
        const originalPriority = ticketToUpdate.priorityLevel;

        // Atualizar propriedades do ticket com base no update
        if (update.priority !== undefined) {
          ticketToUpdate.priorityLevel = update.priority as TicketPriorityLevel;
        }
        if (update.status !== undefined) {
          ticketToUpdate.status = update.status as TicketStatus;
        }
        if (update.areaId !== undefined) {
          ticketToUpdate.areaId = typeof update.areaId === 'number' ? update.areaId : Number(update.areaId);
        }
        if (update.score !== undefined) {
          ticketToUpdate.score = typeof update.score === 'number' ? update.score : Number(update.score);
        }

        // Se a prioridade mudou, destacar o ticket por alguns segundos
        if (update.priority !== undefined && originalPriority !== ticketToUpdate.priorityLevel) {
          console.log(`Prioridade do ticket ${update.ticketId} mudou de ${originalPriority} para ${ticketToUpdate.priorityLevel}`);
          setHighlightedTicketId(update.ticketId);
          setTimeout(() => setHighlightedTicketId(null), 5000); // 5s highlight para mudança de prioridade
        }

        updatedTickets[index] = ticketToUpdate;

        return updatedTickets;
      });
    });

    return () => {
      unsubscribe();
    };
  }, [onTicketUpdated]);

  // Agrupar tickets por customer e filtrar
  const ticketGroups = groupTicketsByCustomer(tickets);
  const groupsToDisplay = filterTicketGroups(
    ticketGroups,
    selectedTab,
    debouncedSearchTerm
  );

  // Calcular total de mensagens não lidas por status
  const getUnreadCountByStatus = (status: TicketStatus) => {
    const statusGroups = filterTicketGroups(ticketGroups, status, "");
    return statusGroups.reduce((total, group) => {
      return total + group.tickets.reduce((groupTotal, ticket) => {
        return groupTotal + getUnreadCount(ticket.id);
      }, 0);
    }, 0);
  };

  const unreadCountAI = getUnreadCountByStatus(TicketStatus.AI);
  const unreadCountInProgress = getUnreadCountByStatus(TicketStatus.IN_PROGRESS);
  const unreadCountClosed = getUnreadCountByStatus(TicketStatus.CLOSED);

  return (
    <div className="flex flex-col h-full bg-white-soft">
      {/* Nível 1: Header with main elements */}
      <div className="p-4 border-b border-white-warm bg-white-pure shadow-white-soft">
        <div className="flex justify-between items-center mb-4">
          <h1 className="text-2xl font-semibold bg-gradient-to-r from-foreground to-muted-foreground bg-clip-text text-transparent">
            Atendimentos
          </h1>
        </div>

        <div className="flex justify-between items-center gap-2">
          <Input
            placeholder="Buscar mensagem ou contato"
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className="bg-white-soft border-white-warm focus:border-primary w-full"
          />
          <DropdownMenu open={filterOpen} onOpenChange={setFilterOpen}>
            <TooltipProvider>
              <Tooltip>
                <TooltipTrigger asChild>
                  <DropdownMenuTrigger asChild>
                    <Button
                      variant="ghost"
                      size="icon"
                      disabled={isLoading}
                      className="hover-brand-purple elevated-1"
                      aria-label="Abrir filtros"
                    >
                      <Filter className="h-4 w-4" />
                    </Button>
                  </DropdownMenuTrigger>
                </TooltipTrigger>
                <TooltipContent side="bottom" align="center">
                  Filtrar atendimentos
                </TooltipContent>
              </Tooltip>
            </TooltipProvider>
            <DropdownMenuContent
              align="end"
              className="w-64 p-2 rounded-xl shadow-lg bg-white-soft border-white-warm"
            >
              <div className="mb-2 flex items-center justify-between">
                <span className="font-semibold text-sm text-muted-foreground">
                  Filtros
                </span>
                <Button
                  variant="ghost"
                  size="sm"
                  className="text-xs px-2 py-1"
                  onClick={clearFilters}
                >
                  Limpar
                </Button>
              </div>
              <Separator className="my-2" />
              <div className="mb-2">
                <div className="font-medium text-xs text-muted-foreground mb-1">
                  Prioridade
                </div>
                <div className="flex flex-wrap gap-2">
                  {priorities.map((p) => (
                    <Button
                      key={p.value}
                      variant={
                        priorityFilter === p.value ? "default" : "outline"
                      }
                      size="sm"
                      className="rounded-full text-xs px-3 py-1"
                      onClick={() =>
                        setPriorityFilter(
                          priorityFilter === p.value ? null : p.value
                        )
                      }
                    >
                      {p.label}
                    </Button>
                  ))}
                </div>
              </div>
              <Separator className="my-2" />
              <div className="mb-2">
                <div className="font-medium text-xs text-muted-foreground mb-1">
                  Equipe
                </div>
                <div className="flex flex-col gap-1 max-h-28 overflow-y-auto">
                  {teams.length === 0 && (
                    <span className="text-xs text-muted-foreground">
                      Nenhuma equipe
                    </span>
                  )}
                  {teams.map((team) => (
                    <Button
                      key={team.id}
                      variant={teamFilter === team.id ? "default" : "outline"}
                      size="sm"
                      className="rounded-lg text-xs justify-start"
                      onClick={() =>
                        setTeamFilter(
                          teamFilter === team.id ? null : Number(team.id)
                        )
                      }
                    >
                      {team.name}
                    </Button>
                  ))}
                </div>
              </div>
              <Separator className="my-2" />
              <div>
                <div className="font-medium text-xs text-muted-foreground mb-1">
                  Usuário
                </div>
                <div className="flex flex-col gap-1 max-h-28 overflow-y-auto">
                  {users.length === 0 && (
                    <span className="text-xs text-muted-foreground">
                      Nenhum usuário
                    </span>
                  )}
                  {users.map((user) => (
                    <Button
                      key={user.id}
                      variant={userFilter === user.id ? "default" : "outline"}
                      size="sm"
                      className="rounded-lg text-xs justify-start"
                      onClick={() =>
                        setUserFilter(
                          userFilter === user.id ? null : Number(user.id)
                        )
                      }
                    >
                      {user.name}
                    </Button>
                  ))}
                </div>
              </div>
            </DropdownMenuContent>
          </DropdownMenu>
        </div>
      </div>

      {error && (
        <div className="p-4 bg-white-soft">
          <div className="bg-red-50 border border-red-200 text-red-700 px-4 py-3 rounded-lg elevated-1">
            {error}
            <Button
              variant="link"
              className="ml-2 text-red-700 hover:text-red-800"
              onClick={() => setError(null)}
            >
              Fechar
            </Button>
          </div>
        </div>
      )}

      {/* Nível 1: Tabs */}
      <div className="bg-white-soft flex-1 flex flex-col">
        <Tabs
          value={selectedTab}
          defaultValue="ai"
          className="w-full p-2 flex-1 flex flex-col"
        >
          <TabsList className="w-full bg-white-pure border border-white-warm shadow-white-soft">
            <TabsTrigger
              value={TicketStatus.AI}
              onClick={() => setSelectedTab(TicketStatus.AI)}
              className="data-[state=active]:bg-white-soft data-[state=active]:text-primary data-[state=active]:shadow-white-soft hover-brand-purple"
            >
              <div className="flex items-center gap-2">
                <span>Em Andamento</span>
                {unreadCountAI > 0 && (
                  <span className="bg-primary text-white rounded-full px-2 py-0.5 text-xs font-medium min-w-[20px] text-center">
                    {unreadCountAI}
                  </span>
                )}
              </div>
            </TabsTrigger>

            <TabsTrigger
              value={TicketStatus.CLOSED}
              onClick={() => setSelectedTab(TicketStatus.CLOSED)}
              className="data-[state=active]:bg-white-soft data-[state=active]:text-primary data-[state=active]:shadow-white-soft hover-brand-purple"
            >
              <div className="flex items-center gap-2">
                <span>Fechados</span>
                {unreadCountClosed > 0 && (
                  <span className="bg-primary text-white rounded-full px-2 py-0.5 text-xs font-medium min-w-[20px] text-center">
                    {unreadCountClosed}
                  </span>
                )}
              </div>
            </TabsTrigger>
            <TabsTrigger
              value={TicketStatus.IN_PROGRESS}
              onClick={() => setSelectedTab(TicketStatus.IN_PROGRESS)}
              className="data-[state=active]:bg-white-soft data-[state=active]:text-primary data-[state=active]:shadow-white-soft hover-brand-purple"
            >
              <div className="flex items-center gap-2">
                <span>Abertos</span>
                {unreadCountInProgress > 0 && (
                  <span className="bg-primary text-white rounded-full px-2 py-0.5 text-xs font-medium min-w-[20px] text-center">
                    {unreadCountInProgress}
                  </span>
                )}
              </div>
            </TabsTrigger>
          </TabsList>

          <TabsContent
            value={TicketStatus.AI}
            className="mt-4 flex-1 flex flex-col"
          >
            <div className="flex-1 overflow-y-auto">
              <div className="flex flex-col gap-3 w-full px-2 h-2">
                {isLoading ? (
                  Array.from({ length: 3 }).map((_, index) => (
                    <TicketCardSkeleton key={`ai-skeleton-${index}`} />
                  ))
                ) : groupsToDisplay.length > 0 ? (
                  (() => {
                    const inProgressGroups = groupsToDisplay;
                    
                    if (shouldShowPriorityGroups()) {
                      const groupedByPriority =
                        groupTicketGroupsByPriority(inProgressGroups);

                      return (
                        <div className="space-y-6">
                          {Object.entries(groupedByPriority).map(
                            ([priority, groups]) => {
                              if (groups.length === 0) return null;
                              
                              const paginatedGroups = getPaginatedItems(groups, currentPageAI);

                              return (
                                <div key={priority} className="space-y-3">
                                  <div className="flex items-center gap-2 px-2">
                                    <h3 className="text-sm font-semibold text-muted-foreground">
                                      {getPriorityLabel(
                                        priority as TicketPriorityLevel
                                      )}
                                    </h3>
                                    <div className="flex-1 h-px bg-white-warm"></div>
                                    <span className="text-xs text-muted-foreground">
                                      {groups.length} conversa
                                      {groups.length !== 1 ? "s" : ""}
                                    </span>
                                  </div>
                                  {paginatedGroups.map((group) => (
                                    <TicketGroupCard
                                      key={group.customerId}
                                      group={group}
                                      selected={selectedTicket?.customer?.id === group.customerId}
                                      highlighted={
                                        group.tickets.some((ticket: Ticket) => highlightedTicketId === ticket.id)
                                      }
                                      onSelect={onTicketGroupSelect}
                                    />
                                  ))}
                                </div>
                              );
                            }
                          )}
                        </div>
                      );
                    } else {
                      // Para planos não ENTERPRISE, mostrar lista simples ordenada por prioridade
                      const sortedGroups = sortTicketGroupsByPriority(inProgressGroups);
                      const paginatedGroups = getPaginatedItems(sortedGroups, currentPageAI);
                      
                      return (
                        <div className="space-y-3">
                          {paginatedGroups.map((group) => (
                            <TicketGroupCard
                              key={group.customerId}
                              group={group}
                              selected={selectedTicket?.customer?.id === group.customerId}
                              highlighted={
                                group.tickets.some((ticket: Ticket) => highlightedTicketId === ticket.id)
                              }
                              onSelect={onTicketGroupSelect}
                            />
                          ))}
                        </div>
                      );
                    }
                  })()
                ) : (
                  <div className="text-center py-8">
                    <p className="text-muted-foreground">
                      Nenhum atendimento em andamento
                    </p>
                  </div>
                )}
              </div>
            </div>
            
            {!isLoading && groupsToDisplay.length > 0 && (
              <div className="mt-4 px-2">
                <DataPagination
                  currentPage={currentPageAI}
                  totalPages={getTotalPages(groupsToDisplay.length)}
                  totalItems={groupsToDisplay.length}
                  itemsPerPage={ITEMS_PER_PAGE}
                  onPageChange={setCurrentPageAI}
                  showItemsPerPage={false}
                  showingText="conversas"
                  variant="compact"
                />
              </div>
            )}
          </TabsContent>

          <TabsContent
            value={TicketStatus.IN_PROGRESS}
            className="mt-4 flex-1 flex flex-col"
          >
            <div className="flex-1 overflow-y-auto">
              <div className="flex flex-col gap-3 w-full px-2 h-2">
                {isLoading ? (
                  Array.from({ length: 3 }).map((_, index) => (
                    <TicketCardSkeleton key={`progress-skeleton-${index}`} />
                  ))
                ) : groupsToDisplay.length > 0 ? (
                  (() => {
                    const progressGroups = groupsToDisplay;
                    
                    if (shouldShowPriorityGroups()) {
                      const groupedByPriority = groupTicketGroupsByPriority(progressGroups);

                      return (
                        <div className="space-y-6">
                          {Object.entries(groupedByPriority).map(
                            ([priority, groups]) => {
                              if (groups.length === 0) return null;
                              
                              const paginatedGroups = getPaginatedItems(groups, currentPageInProgress);

                              return (
                                <div key={priority} className="space-y-3">
                                  <div className="flex items-center gap-2 px-2">
                                    <h3 className="text-sm font-semibold text-muted-foreground">
                                      {getPriorityLabel(
                                        priority as TicketPriorityLevel
                                      )}
                                    </h3>
                                    <div className="flex-1 h-px bg-white-warm"></div>
                                    <span className="text-xs text-muted-foreground">
                                      {groups.length} conversa
                                      {groups.length !== 1 ? "s" : ""}
                                    </span>
                                  </div>
                                  {paginatedGroups.map((group) => (
                                    <TicketGroupCard
                                      key={group.customerId}
                                      group={group}
                                      selected={selectedTicket?.customer?.id === group.customerId}
                                      highlighted={
                                        group.tickets.some((ticket: Ticket) => highlightedTicketId === ticket.id)
                                      }
                                      onSelect={onTicketGroupSelect}
                                    />
                                  ))}
                                </div>
                              );
                            }
                          )}
                        </div>
                      );
                    } else {
                      // Para planos não ENTERPRISE, mostrar lista simples ordenada por prioridade
                      const sortedGroups = sortTicketGroupsByPriority(progressGroups);
                      const paginatedGroups = getPaginatedItems(sortedGroups, currentPageInProgress);
                      
                      return (
                        <div className="space-y-3">
                          {paginatedGroups.map((group) => (
                            <TicketGroupCard
                              key={group.customerId}
                              group={group}
                              selected={selectedTicket?.customer?.id === group.customerId}
                              highlighted={
                                group.tickets.some((ticket: Ticket) => highlightedTicketId === ticket.id)
                              }
                              onSelect={onTicketGroupSelect}
                            />
                          ))}
                        </div>
                      );
                    }
                  })()
                ) : (
                  <div className="text-center py-8">
                    <p className="text-muted-foreground">
                      Nenhum atendimento aberto
                    </p>
                  </div>
                )}
              </div>
            </div>
            
            {!isLoading && groupsToDisplay.length > 0 && (
              <div className="mt-4 px-2">
                <DataPagination
                  currentPage={currentPageInProgress}
                  totalPages={getTotalPages(groupsToDisplay.length)}
                  totalItems={groupsToDisplay.length}
                  itemsPerPage={ITEMS_PER_PAGE}
                  onPageChange={setCurrentPageInProgress}
                  showItemsPerPage={false}
                  showingText="conversas"
                  variant="compact"
                />
              </div>
            )}
          </TabsContent>

          <TabsContent
            value={TicketStatus.CLOSED}
            className="mt-4 flex-1 flex flex-col"
          >
            <div className="flex-1 overflow-y-auto">
              <div className="flex flex-col gap-3 w-full px-2 h-2">
                {isLoading ? (
                  Array.from({ length: 3 }).map((_, index) => (
                    <TicketCardSkeleton key={`closed-skeleton-${index}`} />
                  ))
                ) : groupsToDisplay.length > 0 ? (
                  (() => {
                    const closedGroups = groupsToDisplay;
                    
                    if (shouldShowPriorityGroups()) {
                      const groupedByPriority = groupTicketGroupsByPriority(closedGroups);

                      return (
                        <div className="space-y-6">
                          {Object.entries(groupedByPriority).map(
                            ([priority, groups]) => {
                              if (groups.length === 0) return null;
                              
                              const paginatedGroups = getPaginatedItems(groups, currentPageClosed);

                              return (
                                <div key={priority} className="space-y-3">
                                  <div className="flex items-center gap-2 px-2">
                                    <h3 className="text-sm font-semibold text-muted-foreground">
                                      {getPriorityLabel(
                                        priority as TicketPriorityLevel
                                      )}
                                    </h3>
                                    <div className="flex-1 h-px bg-white-warm"></div>
                                    <span className="text-xs text-muted-foreground">
                                      {groups.length} conversa
                                      {groups.length !== 1 ? "s" : ""}
                                    </span>
                                  </div>
                                  {paginatedGroups.map((group) => (
                                    <TicketGroupCard
                                      key={group.customerId}
                                      group={group}
                                      selected={selectedTicket?.customer?.id === group.customerId}
                                      highlighted={
                                        group.tickets.some((ticket: Ticket) => highlightedTicketId === ticket.id)
                                      }
                                      onSelect={onTicketGroupSelect}
                                    />
                                  ))}
                                </div>
                              );
                            }
                          )}
                        </div>
                      );
                    } else {
                      // Para planos não ENTERPRISE, mostrar lista simples ordenada por prioridade
                      const sortedGroups = sortTicketGroupsByPriority(closedGroups);
                      const paginatedGroups = getPaginatedItems(sortedGroups, currentPageClosed);
                      
                      return (
                        <div className="space-y-3">
                          {paginatedGroups.map((group) => (
                            <TicketGroupCard
                              key={group.customerId}
                              group={group}
                              selected={selectedTicket?.customer?.id === group.customerId}
                              highlighted={
                                group.tickets.some((ticket: Ticket) => highlightedTicketId === ticket.id)
                              }
                              onSelect={onTicketGroupSelect}
                            />
                          ))}
                        </div>
                      );
                    }
                  })()
                ) : (
                  <div className="text-center py-8">
                    <p className="text-muted-foreground">
                      Nenhum atendimento fechado
                    </p>
                  </div>
                )}
              </div>
            </div>
            
            {!isLoading && groupsToDisplay.length > 0 && (
              <div className="mt-4 px-2">
                <DataPagination
                  currentPage={currentPageClosed}
                  totalPages={getTotalPages(groupsToDisplay.length)}
                  totalItems={groupsToDisplay.length}
                  itemsPerPage={ITEMS_PER_PAGE}
                  onPageChange={setCurrentPageClosed}
                  showItemsPerPage={false}
                  showingText="conversas"
                  variant="compact"
                />
              </div>
            )}
          </TabsContent>
        </Tabs>
      </div>

      {/* Footer */}
      <div className="h-[73px] border-t border-white-warm bg-white-pure shadow-white-soft min-h-[57px] flex items-center justify-center">
        <Link href="/dashboard/tickets/list">
          <Button variant="link" className="text-primary hover:text-primary/80">
            Ver todos os atendimentos
          </Button>
        </Link>
      </div>
    </div>
  );
}
