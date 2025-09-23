"use client";

import React, {
  useEffect,
  useState,
  useRef,
  useCallback,
  useMemo,
} from "react";
import {
  Ticket,
  TicketMessage,
  TicketStatus,
  MessageType,
  SenderType,
  TicketGroup,
} from "@/types/ticket";
import { useChat } from "@/components/ChatServiceProvider";
import { Button } from "@/components/ui/button";
import { ScrollArea } from "@/components/ui/scroll-area";
import {
  Loader2,
  Send,
  Bot,
  User,
  Plus,
  Smile,
  Paperclip,
  Image as ImageIcon,
  Video,
  X,
  Mic,
  Square,
  Trash2,
  Play,
  Pause,
  ChevronDown,
  ChevronUp,
  Sparkles,
} from "lucide-react";
import { fetchApi } from "@/lib/fetchApi";
import { formatPhoneNumber } from "@/lib/utils";
import Image from "next/image";
import "../app/globals.css";
import { CustomerDetailsPanel } from "./CustomerDetailsPanel";
import { AudioWaveform } from "./AudioWaveform";
import { Skeleton } from "@/components/ui/skeleton";
import { TransferTicketModal } from "./TransferTicketModal";
import { AudioMessage } from "./AudioMessage";
import { Dialog, DialogContent } from "@/components/ui/dialog";
import { Team } from "@/types/team";
import { emojiCategories } from "@/constants/EmojiCategories.const";
import { useAuth } from "@/hooks/useAuth";

// Componente para botão de reação
function ReactionButton({
  messageApiId,
  onReactionSelect,
  isVisible,
}: {
  messageApiId?: string;
  onReactionSelect: (messageApiId: string, emoji: string) => void;
  isVisible: boolean;
}) {
  const [showEmojiPicker, setShowEmojiPicker] = useState(false);

  if (!messageApiId || !isVisible) return null;

  const quickEmojis = ["👍", "❤️", "😂", "😮", "😢", "🙏"];

  const handleQuickReaction = (emoji: string) => {
    onReactionSelect(messageApiId, emoji);
  };

  return (
    <div className="relative">
      <Button
        variant="ghost"
        size="sm"
        onClick={(e) => {
          e.stopPropagation();
          setShowEmojiPicker(!showEmojiPicker);
        }}
        className="h-8 w-8 p-0 bg-white/90 hover:bg-white hover:shadow-md transition-all duration-200"
        title="Reagir à mensagem"
      >
        <Smile className="h-4 w-4 text-gray-600" />
      </Button>

      {/* Quick reactions */}
      {showEmojiPicker && (
        <div className="absolute bottom-full right-0 mb-2 bg-white border border-gray-200 rounded-lg shadow-lg p-2 z-10">
          <div className="flex gap-1">
            {quickEmojis.map((emoji, index) => (
              <button
                key={index}
                onClick={(e) => {
                  e.stopPropagation();
                  handleQuickReaction(emoji);
                  setShowEmojiPicker(false);
                }}
                className="w-8 h-8 flex items-center justify-center hover:bg-gray-100 rounded-md transition-colors text-lg"
              >
                {emoji}
              </button>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}

// Componente para exibir reações de uma mensagem
function MessageReactions({ reactions }: { reactions: TicketMessage[] }) {
  if (!reactions || reactions.length === 0) return null;

  // Agrupar reações por emoji
  const groupedReactions = reactions.reduce(
    (acc, reaction) => {
      const emoji = reaction.message;
      if (!acc[emoji]) {
        acc[emoji] = {
          emoji,
          count: 0,
          senders: [],
        };
      }
      acc[emoji].count++;
      acc[emoji].senders.push({
        senderType: reaction.senderType,
        senderName: reaction.senderName,
        senderIdentifier: reaction.senderIdentifier,
      });
      return acc;
    },
    {} as Record<
      string,
      {
        emoji: string;
        count: number;
        senders: Array<{
          senderType: string;
          senderName?: string;
          senderIdentifier: string;
        }>;
      }
    >
  );

  return (
    <div className="flex flex-wrap gap-1 mt-1 mb-1">
      {Object.values(groupedReactions).map((reactionGroup, index) => (
        <div
          key={index}
          className="inline-flex items-center gap-0.5 cursor-pointer"
          title={`${reactionGroup.emoji} - ${reactionGroup.senders
            .map((s) => s.senderName || s.senderIdentifier)
            .join(", ")}`}
        >
          <span className="text-lg leading-none">{reactionGroup.emoji}</span>
          {reactionGroup.count > 1 && (
            <span className="text-gray-500 font-medium text-xs leading-none">
              {reactionGroup.count}
            </span>
          )}
        </div>
      ))}
    </div>
  );
}

// Componente de separação entre tickets
function TicketSeparator({
  ticketId,
  createdAt,
}: {
  ticketId: number;
  createdAt: string;
}) {
  return (
    <div className="flex justify-center my-8">
      <div className="relative">
        {/* Linha divisória */}
        <div className="absolute inset-0 flex items-center">
          <div className="w-full border-t border-blue-200"></div>
        </div>
        {/* Card do separador */}
        <div className="relative flex justify-center">
          <div className="bg-gradient-to-r from-blue-50 to-indigo-50 px-6 py-4 rounded-xl border border-blue-200 shadow-sm">
            <div className="text-center">
              <div className="flex items-center justify-center gap-2 mb-2">
                <div className="w-2 h-2 bg-blue-500 rounded-full"></div>
                <p className="text-sm font-semibold text-blue-800">
                  🎫 Novo Atendimento
                </p>
                <div className="w-2 h-2 bg-blue-500 rounded-full"></div>
              </div>
              <p className="text-xs text-blue-600 font-medium">
                Ticket #{ticketId} •{" "}
                {new Date(createdAt).toLocaleString("pt-BR", {
                  day: "2-digit",
                  month: "2-digit",
                  year: "numeric",
                  hour: "2-digit",
                  minute: "2-digit",
                })}
              </p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

interface PVTVideoMessageProps {
  videoUrl: string;
  senderType: string;
  createdAt: Date;
}

function PVTVideoMessage({
  videoUrl,
  senderType,
  createdAt,
}: PVTVideoMessageProps) {
  const [isPlaying, setIsPlaying] = useState(false);
  const videoRef = useRef<HTMLVideoElement>(null);

  const formatDate = (date: Date | string) => {
    const parsedDate = typeof date === "string" ? new Date(date) : date;
    return parsedDate.toLocaleTimeString("pt-BR", {
      hour: "2-digit",
      minute: "2-digit",
    });
  };

  const handlePlayPause = () => {
    if (videoRef.current) {
      if (isPlaying) {
        videoRef.current.pause();
      } else {
        videoRef.current.play();
      }
      setIsPlaying(!isPlaying);
    }
  };

  const handleVideoEnded = () => {
    setIsPlaying(false);
  };

  return (
    <div className="space-y-2">
      <div className="relative">
        <video
          ref={videoRef}
          src={videoUrl}
          className="w-32 h-32 rounded-full object-cover"
          onEnded={handleVideoEnded}
          playsInline
          muted={false}
        />
        <div
          className="absolute inset-0 flex items-center justify-center cursor-pointer"
          onClick={handlePlayPause}
        >
          <div className="bg-black/50 rounded-full p-2 hover:bg-black/70 transition-colors">
            {isPlaying ? (
              <Pause className="h-6 w-6 text-white" />
            ) : (
              <Play className="h-6 w-6 text-white ml-1" />
            )}
          </div>
        </div>
      </div>
      <p
        className={`text-xs ${
          senderType === "AI" ||
          senderType === "USER" ||
          senderType === "OMNIFY"
            ? "text-white/70"
            : "text-muted-foreground"
        }`}
      >
        {formatDate(createdAt)}
      </p>
    </div>
  );
}

interface VideoMessageProps {
  videoUrl: string;
  senderType: string;
  createdAt: Date;
}

function VideoMessage({ videoUrl, senderType, createdAt }: VideoMessageProps) {
  const [isModalOpen, setIsModalOpen] = useState(false);
  const videoRef = useRef<HTMLVideoElement>(null);

  const formatDate = (date: Date | string) => {
    const parsedDate = typeof date === "string" ? new Date(date) : date;
    return parsedDate.toLocaleTimeString("pt-BR", {
      hour: "2-digit",
      minute: "2-digit",
    });
  };

  return (
    <>
      <div className="space-y-2">
        <div
          className="relative cursor-pointer group"
          onClick={() => setIsModalOpen(true)}
        >
          <video
            className="w-64 h-36 rounded-lg object-cover"
            preload="metadata"
          >
            <source src={videoUrl} type="video/mp4" />
          </video>
          <div className="absolute inset-0 flex items-center justify-center bg-black/30 rounded-lg group-hover:bg-black/50 transition-colors">
            <div className="bg-white/90 rounded-full p-3 group-hover:bg-white transition-colors">
              <Play className="h-6 w-6 text-black ml-1" />
            </div>
          </div>
        </div>
        <p
          className={`text-xs ${
            senderType === "AI" ||
            senderType === "USER" ||
            senderType === "OMNIFY"
              ? "text-white/70"
              : "text-muted-foreground"
          }`}
        >
          {formatDate(createdAt)}
        </p>
      </div>

      <Dialog open={isModalOpen} onOpenChange={setIsModalOpen}>
        <DialogContent className="max-w-[95vw] max-h-[95vh] w-auto h-auto p-0 border-0 bg-black/95 [&>button]:hidden">
          <div className="relative flex items-center justify-center">
            <button
              onClick={() => setIsModalOpen(false)}
              className="absolute top-4 right-4 z-10 bg-black/50 hover:bg-black/70 rounded-full p-2 transition-colors"
            >
              <X className="h-6 w-6 text-white" />
            </button>
            <video
              ref={videoRef}
              src={videoUrl}
              className="max-w-[95vw] max-h-[95vh] w-auto h-auto"
              controls
              autoPlay
              playsInline
            />
          </div>
        </DialogContent>
      </Dialog>
    </>
  );
}

interface ChatProps {
  ticket?: Ticket;
  ticketGroup?: TicketGroup;
  handleTransferTicket: (status: TicketStatus) => Promise<void>;
  onTicketUpdated?: () => void;
}

export function Chat({
  ticket,
  ticketGroup,
  handleTransferTicket,
  onTicketUpdated,
}: ChatProps) {
  const { user } = useAuth();
  const [messages, setMessages] = useState<TicketMessage[]>([]);
  const [newMessage, setNewMessage] = useState("");
  const [isLoadingInitial, setIsLoadingInitial] = useState(false);
  const [isSendingMessage, setIsSendingMessage] = useState(false);
  const [showOptions, setShowOptions] = useState(false);
  const [showEmojiPicker, setShowEmojiPicker] = useState(false);
  const [activeEmojiCategory, setActiveEmojiCategory] =
    useState<keyof typeof emojiCategories>("faces");
  const [isCustomerPanelOpen, setIsCustomerPanelOpen] = useState(false);
  const [isRecording, setIsRecording] = useState(false);
  const [audioBlob, setAudioBlob] = useState<Blob | null>(null);
  const [mediaRecorder, setMediaRecorder] = useState<MediaRecorder | null>(
    null
  );
  const [recordingTime, setRecordingTime] = useState(0);
  const [isSendingAudio, setIsSendingAudio] = useState(false);
  const [, setIsSendingImage] = useState(false);
  const [audioStream, setAudioStream] = useState<MediaStream | null>(null);
  const [isTransferModalOpen, setIsTransferModalOpen] = useState(false);
  const [teamData, setTeamData] = useState<Team | null>(null);
  const [hoveredMessageIndex, setHoveredMessageIndex] = useState<number | null>(
    null
  );
  const [attendingUser, setAttendingUser] = useState<{
    id: number;
    name: string;
    email: string;
  } | null>(null);
  const [aiSuggestions, setAiSuggestions] = useState<string[]>([]);
  const [pendingSuggestions, setPendingSuggestions] = useState<{
    ticketId: number;
    suggestions: string[];
  } | null>(null);
  const [suggestionsExpanded, setSuggestionsExpanded] = useState(false);

  // Funções para gerenciar armazenamento local das sugestões por ticket
  const getSuggestionsStorageKey = (ticketId: number) =>
    `ai_suggestions_${ticketId}`;

  const saveSuggestionsToStorage = (
    ticketId: number,
    suggestions: string[]
  ) => {
    try {
      const key = getSuggestionsStorageKey(ticketId);
      if (suggestions.length > 0) {
        localStorage.setItem(
          key,
          JSON.stringify({
            suggestions,
            timestamp: Date.now(),
          })
        );
      } else {
        localStorage.removeItem(key);
      }
    } catch (error) {
      console.error("Erro ao salvar sugestões no localStorage:", error);
    }
  };

  const loadSuggestionsFromStorage = (ticketId: number): string[] => {
    try {
      const key = getSuggestionsStorageKey(ticketId);
      const stored = localStorage.getItem(key);

      if (stored) {
        const { suggestions, timestamp } = JSON.parse(stored);

        // Manter sugestões por 24 horas
        const TWENTY_FOUR_HOURS = 24 * 60 * 60 * 1000;
        const isValid = Date.now() - timestamp < TWENTY_FOUR_HOURS;

        if (isValid) {
          return suggestions;
        } else {
          localStorage.removeItem(key);
        }
      }
    } catch (error) {
      console.error("Erro ao carregar sugestões do localStorage:", error);
    }
    return [];
  };

  const clearSuggestionsFromStorage = (ticketId: number) => {
    try {
      const key = getSuggestionsStorageKey(ticketId);
      localStorage.removeItem(key);
    } catch (error) {
      console.error("Erro ao limpar sugestões do localStorage:", error);
    }
  };

  // Verificar se o usuário tem subscription ENTERPRISE ACTIVE
  const hasEnterpriseSuggestions = () => {
    const userWithSubscription = user as unknown as {
      subscription?: {
        planType?: string;
        status?: string;
      };
    };

    const hasEnterprise =
      userWithSubscription?.subscription?.planType === "ENTERPRISE" &&
      userWithSubscription?.subscription?.status === "ACTIVE";
    return hasEnterprise;
  };

  const [error, setError] = useState<string | null>(null);
  const scrollRef = useRef<HTMLDivElement>(null);
  const { onNewMessage, markAsRead, onConnect, getUnreadCount, onSuggestions } =
    useChat();

  // Usar ref para evitar dependências infinitas
  const chatFunctionsRef = useRef({
    onNewMessage,
    markAsRead,
    onConnect,
    onSuggestions,
  });
  chatFunctionsRef.current = {
    onNewMessage,
    markAsRead,
    onConnect,
    onSuggestions,
  };
  const fileInputRef = useRef<HTMLInputElement>(null);
  const imageInputRef = useRef<HTMLInputElement>(null);
  const videoInputRef = useRef<HTMLInputElement>(null);
  const messageKeysRef = useRef<Set<string>>(new Set());
  const getMessageKey = (msg: TicketMessage) =>
    msg.apiId ||
    msg.id?.toString() ||
    `${msg.senderIdentifier}-${new Date(msg.createdAt).getTime()}-${
      msg.message
    }-${msg.messageType}`;

  // Usar o ticket passado diretamente ou o mais recente do grupo
  const currentTicket =
    ticket ||
    (ticketGroup
      ? ticketGroup.tickets.reduce((latest, t) => {
          const tDate = new Date(
            t.ticketMessages?.at(-1)?.createdAt || t.createdAt
          );
          const latestDate = new Date(
            latest.ticketMessages?.at(-1)?.createdAt || latest.createdAt
          );
          return tDate > latestDate ? t : latest;
        }, ticketGroup.tickets[0])
      : null);

  // Criar uma string estável dos IDs dos tickets para usar como dependência
  const ticketIds = useMemo(() => {
    if (ticketGroup) {
      return ticketGroup.tickets
        .map((t) => t.id)
        .sort()
        .join(",");
    }
    return ticket?.id?.toString() || "";
  }, [ticketGroup, ticket?.id]);

  const loadMessages = useCallback(async () => {
    if (!currentTicket) return;

    try {
      setIsLoadingInitial(true);
      setError(null);

      let allMessages: (TicketMessage & { ticketId: number })[] = [];

      if (ticketGroup) {
        // Carregar mensagens de todos os tickets do grupo
        const ticketMessages = await Promise.all(
          ticketGroup.tickets.map(async (ticketItem) => {
            const response = await fetchApi(
              `/api/tickets/${ticketItem.id}/messages`
            );
            const messages = await response.json();
            return messages.map((msg: TicketMessage) => ({
              ...msg,
              ticketId: Number(ticketItem.id),
            }));
          })
        );

        allMessages = ticketMessages.flat();

        // Marcar todos os tickets como lidos
        ticketGroup.tickets.forEach((ticketItem) =>
          chatFunctionsRef.current.markAsRead(ticketItem.id)
        );
      } else {
        // Carregar mensagens apenas do ticket atual
        const response = await fetchApi(
          `/api/tickets/${currentTicket.id}/messages`
        );
        const loadedMessages = await response.json();
        allMessages = loadedMessages.map((msg: TicketMessage) => ({
          ...msg,
          ticketId: Number(currentTicket.id),
        }));
        chatFunctionsRef.current.markAsRead(currentTicket.id);
      }

      // Ordenar mensagens por data
      allMessages.sort(
        (a, b) =>
          new Date(a.createdAt).getTime() - new Date(b.createdAt).getTime()
      );

      messageKeysRef.current = new Set(
        allMessages.map((m) => getMessageKey(m))
      );
      setMessages(allMessages);
    } catch (error) {
      console.error("Chat: Erro ao carregar mensagens:", error);
      setError("Não foi possível carregar as mensagens. Tente novamente.");
    } finally {
      setIsLoadingInitial(false);
    }
  }, [ticketIds]); // eslint-disable-line react-hooks/exhaustive-deps

  useEffect(() => {
    messageKeysRef.current.clear();
    loadMessages();

    const unsubscribe = chatFunctionsRef.current.onNewMessage((message) => {
      console.log("Chat: Nova mensagem recebida:", message);

      // Verificar se a mensagem pertence ao ticket atual ou qualquer ticket do grupo
      const belongsToTickets = ticketGroup
        ? ticketGroup.tickets.some((t) => t.id === message.ticketId)
        : currentTicket && message.ticketId === currentTicket.id;

      if (belongsToTickets) {
        const key = getMessageKey(message);
        if (!messageKeysRef.current.has(key)) {
          messageKeysRef.current.add(key);
          // Garantir que a mensagem tenha o ticketId correto (sempre como number)
          const messageWithTicketId = {
            ...message,
            ticketId: Number(message.ticketId || currentTicket!.id),
          };

          setMessages((prev) => {
            // Se for uma reação, verificar se já existe uma reação temporária e removê-la
            if (
              message.messageType === MessageType.REACTION &&
              message.reactingTo
            ) {
              const filteredPrev = prev.filter(
                (existingMsg) =>
                  !(
                    existingMsg.messageType === MessageType.REACTION &&
                    existingMsg.reactingTo === message.reactingTo &&
                    existingMsg.message === message.message &&
                    existingMsg.senderType === message.senderType &&
                    existingMsg.apiId?.startsWith("temp-reaction-")
                  )
              );
              return [...filteredPrev, messageWithTicketId];
            }
            return [...prev, messageWithTicketId];
          });
        }
      }
    });

    const unsubscribeConnect = chatFunctionsRef.current.onConnect(() => {
      loadMessages();
    });

    // 🤖 Escutar sugestões de IA
    const unsubscribeSuggestions = chatFunctionsRef.current.onSuggestions(
      (data) => {
        console.log("🤖 Chat: Sugestões de IA recebidas:", data);

        // Verificar se a sugestão pertence ao ticket atual ou qualquer ticket do grupo
        const belongsToTickets = ticketGroup
          ? ticketGroup.tickets.some(
              (t) => Number(t.id) === Number(data.ticketId)
            )
          : currentTicket && Number(data.ticketId) === Number(currentTicket.id);

        if (belongsToTickets) {
          // Se user ainda não carregou, armazenar sugestões como pendentes
          if (!user) {
            console.log(
              "⏳ User ainda não carregou, salvando sugestões como pendentes"
            );
            setPendingSuggestions({
              ticketId: data.ticketId,
              suggestions: data.suggestions,
            });
            return;
          }

          // User carregado, verificar subscription
          const hasEnterprise = hasEnterpriseSuggestions();

          if (hasEnterprise) {
            console.log("🤖 Aplicando sugestões:", data.suggestions);
            setAiSuggestions(data.suggestions);
          } else {
            console.log(
              "❌ Sugestões rejeitadas: Não tem subscription ENTERPRISE"
            );
          }
        } else {
          console.log("❌ Sugestões rejeitadas: Não pertence ao ticket atual");
        }
      }
    );

    return () => {
      unsubscribe();
      unsubscribeConnect();
      unsubscribeSuggestions();
    };
  }, [loadMessages]); // eslint-disable-line react-hooks/exhaustive-deps

  // Buscar dados da equipe quando o ticket tiver areaId
  useEffect(() => {
    if (!currentTicket) return;

    // Usuários com role USER não precisam carregar dados da equipe
    if (user?.role === "USER") return;

    const loadTeamData = async () => {
      if (currentTicket.areaId) {
        try {
          const response = await fetchApi(`/api/teams/${currentTicket.areaId}`);
          if (response.ok) {
            const team = await response.json();
            setTeamData(team);
          }
        } catch (error) {
          console.error("Erro ao carregar dados da equipe:", error);
        }
      }
    };

    loadTeamData();
  }, [currentTicket?.areaId, user?.role]); // eslint-disable-line react-hooks/exhaustive-deps

  // Buscar dados do usuário que está atendendo o ticket
  useEffect(() => {
    if (!currentTicket) return;

    const loadAttendingUser = async () => {
      // Se o ticket tem um userId e é diferente do usuário logado
      if (currentTicket.userId && currentTicket.userId !== user?.id) {
        try {
          const response = await fetchApi(`/api/users/${currentTicket.userId}`);
          if (response.ok) {
            const userData = await response.json();
            setAttendingUser({
              id: userData.id,
              name: userData.name,
              email: userData.email,
            });
          }
        } catch (error) {
          console.error(
            "Erro ao carregar dados do usuário que está atendendo:",
            error
          );
          setAttendingUser(null);
        }
      } else {
        setAttendingUser(null);
      }
    };

    loadAttendingUser();
  }, [currentTicket?.userId, user?.id]); // eslint-disable-line react-hooks/exhaustive-deps

  // Carregar sugestões quando o ticket mudar (apenas para usuários ENTERPRISE ACTIVE)
  useEffect(() => {
    if (currentTicket && hasEnterpriseSuggestions()) {
      const storedSuggestions = loadSuggestionsFromStorage(currentTicket.id);
      setAiSuggestions(storedSuggestions);
    } else {
      setAiSuggestions([]);
    }
  }, [currentTicket?.id, user]); // eslint-disable-line react-hooks/exhaustive-deps

  // Processar sugestões pendentes quando user carregar
  useEffect(() => {
    if (user && pendingSuggestions) {
      console.log(
        "👤 User carregou! Processando sugestões pendentes:",
        pendingSuggestions
      );

      // Verificar se as sugestões pendentes são para o ticket atual
      const belongsToCurrentTicket = ticketGroup
        ? ticketGroup.tickets.some(
            (t) => Number(t.id) === Number(pendingSuggestions.ticketId)
          )
        : currentTicket &&
          Number(pendingSuggestions.ticketId) === Number(currentTicket.id);

      if (belongsToCurrentTicket && hasEnterpriseSuggestions()) {
        console.log(
          "🤖 Aplicando sugestões pendentes:",
          pendingSuggestions.suggestions
        );
        setAiSuggestions(pendingSuggestions.suggestions);
      } else {
        console.log("❌ Sugestões pendentes rejeitadas:", {
          belongsToCurrentTicket,
          hasEnterprise: hasEnterpriseSuggestions(),
        });
      }

      // Limpar sugestões pendentes
      setPendingSuggestions(null);
    }
  }, [user, pendingSuggestions, currentTicket?.id, ticketGroup]); // eslint-disable-line react-hooks/exhaustive-deps

  // Salvar sugestões no localStorage sempre que mudarem (apenas para usuários ENTERPRISE ACTIVE)
  useEffect(() => {
    if (currentTicket && hasEnterpriseSuggestions()) {
      saveSuggestionsToStorage(currentTicket.id, aiSuggestions);
    }
  }, [currentTicket?.id, aiSuggestions, user]); // eslint-disable-line react-hooks/exhaustive-deps

  useEffect(() => {
    if (!currentTicket) return;
    if (scrollRef.current) {
      scrollRef.current.scrollIntoView({ behavior: "smooth" });
    }
  }, [messages]); // eslint-disable-line react-hooks/exhaustive-deps

  useEffect(() => {
    if (!currentTicket) return;
    const handleClickOutside = (event: MouseEvent) => {
      const target = event.target as Element;
      if (!target.closest(".options-menu")) {
        setShowOptions(false);
        setShowEmojiPicker(false);
      }
    };

    document.addEventListener("mousedown", handleClickOutside);
    return () => {
      document.removeEventListener("mousedown", handleClickOutside);
    };
  }, []); // eslint-disable-line react-hooks/exhaustive-deps

  const handleSendMessage = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newMessage.trim()) return;

    try {
      setIsSendingMessage(true);
      setError(null);
      const response = await fetchApi(
        `/api/tickets/${currentTicket!.id}/messages`,
        {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
          },
          body: JSON.stringify({
            message: newMessage,
            sender: "USER",
          }),
        }
      );
      const newMessageData = await response.json();
      const key = getMessageKey(newMessageData);
      if (!messageKeysRef.current.has(key)) {
        messageKeysRef.current.add(key);
        // Garantir que a mensagem tenha o ticketId correto (sempre como number)
        const messageWithTicketId = {
          ...newMessageData,
          ticketId: Number(newMessageData.ticketId || currentTicket!.id),
        };

        setMessages((prev) => [...prev, messageWithTicketId]);
      }
      chatFunctionsRef.current.markAsRead(currentTicket!.id);
      setNewMessage("");
      // Limpar sugestões após enviar mensagem (apenas para usuários ENTERPRISE ACTIVE)
      if (currentTicket && hasEnterpriseSuggestions()) {
        setAiSuggestions([]);
        clearSuggestionsFromStorage(currentTicket.id);
      }
    } catch (error) {
      console.error("Chat: Erro ao enviar mensagem:", error);
      setError("Não foi possível enviar a mensagem. Tente novamente.");
    } finally {
      setIsSendingMessage(false);
    }
  };

  const formatDate = (date: Date) => {
    return new Date(date).toLocaleString("pt-BR", {
      day: "2-digit",
      month: "2-digit",
      year: "2-digit",
      hour: "2-digit",
      minute: "2-digit",
    });
  };

  const handleEmojiClick = (emoji: string) => {
    setNewMessage((prev) => prev + emoji);
    setShowEmojiPicker(false);
  };

  const handleFileUpload = (type: "file" | "image" | "video") => {
    setShowOptions(false);
    if (type === "file" && fileInputRef.current) {
      fileInputRef.current.click();
    } else if (type === "image" && imageInputRef.current) {
      imageInputRef.current.click();
    } else if (type === "video" && videoInputRef.current) {
      videoInputRef.current.click();
    }
  };

  const handleFileChange = (
    event: React.ChangeEvent<HTMLInputElement>,
    type: string
  ) => {
    const file = event.target.files?.[0];
    if (!file) return;

    if (type === "image") {
      sendImage(file);
    } else {
      console.log(`Uploading ${type}:`, file.name);
      setNewMessage((prev) => prev + `📎 ${file.name}`);
    }

    event.target.value = "";
  };

  const sendImage = async (file: File) => {
    try {
      setIsSendingImage(true);
      setError(null);

      const formData = new FormData();
      formData.append("image", file);

      const response = await fetchApi(
        `/api/tickets/${currentTicket!.id}/messages/upload-image`,
        {
          method: "POST",
          body: formData,
        }
      );

      const newMessageData = await response.json();
      // Garantir que a mensagem tenha o ticketId correto (sempre como number)
      const messageWithTicketId = {
        ...newMessageData,
        ticketId: Number(newMessageData.ticketId || currentTicket!.id),
      };
      setMessages((prev) => [...prev, messageWithTicketId]);
      // notify other listeners via socket
      // provider already handles socket emission
      chatFunctionsRef.current.markAsRead(currentTicket!.id);
    } catch (error) {
      console.error("Erro ao enviar imagem:", error);
      setError("Não foi possível enviar a imagem. Tente novamente.");
    } finally {
      setIsSendingImage(false);
    }
  };

  const openCustomerPanel = () => {
    setIsCustomerPanelOpen(true);
  };

  const closeCustomerPanel = () => {
    setIsCustomerPanelOpen(false);
  };

  const startRecording = async () => {
    try {
      const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
      const recorder = new MediaRecorder(stream);
      const chunks: Blob[] = [];

      recorder.ondataavailable = (event) => {
        chunks.push(event.data);
      };

      recorder.onstop = () => {
        const audioBlob = new Blob(chunks, { type: "audio/webm" });
        setAudioBlob(audioBlob);
        stream.getTracks().forEach((track) => track.stop());
      };

      recorder.start();
      setMediaRecorder(recorder);
      setIsRecording(true);
      setRecordingTime(0);
      setAudioStream(stream);

      // Timer para o tempo de gravação
      const timer = setInterval(() => {
        setRecordingTime((prev) => prev + 1);
      }, 1000);

      recorder.onstop = () => {
        clearInterval(timer);
        const audioBlob = new Blob(chunks, { type: "audio/webm" });
        setAudioBlob(audioBlob);
        stream.getTracks().forEach((track) => track.stop());
      };
    } catch (error) {
      console.error("Erro ao acessar microfone:", error);
      setError(
        "Não foi possível acessar o microfone. Verifique as permissões."
      );
    }
  };

  const stopRecording = () => {
    if (mediaRecorder && isRecording) {
      mediaRecorder.stop();
      setIsRecording(false);
      setMediaRecorder(null);
      if (audioStream) {
        audioStream.getTracks().forEach((track) => track.stop());
        setAudioStream(null);
      }
    }
  };

  const cancelRecording = () => {
    if (mediaRecorder && isRecording) {
      mediaRecorder.stop();
      setIsRecording(false);
      setMediaRecorder(null);
      setAudioBlob(null);
      setRecordingTime(0);
      if (audioStream) {
        audioStream.getTracks().forEach((track) => track.stop());
        setAudioStream(null);
      }
    }
  };

  const sendAudio = async () => {
    if (!audioBlob) return;

    try {
      setIsSendingAudio(true);
      setError(null);

      const formData = new FormData();
      formData.append("audio", audioBlob, "audio.webm");

      const response = await fetchApi(
        `/api/tickets/${currentTicket!.id}/messages/upload-audio`,
        {
          method: "POST",
          body: formData,
        }
      );

      const newMessageData = await response.json();
      const key = getMessageKey(newMessageData);
      if (!messageKeysRef.current.has(key)) {
        messageKeysRef.current.add(key);
        // Garantir que a mensagem tenha o ticketId correto (sempre como number)
        const messageWithTicketId = {
          ...newMessageData,
          ticketId: Number(newMessageData.ticketId || currentTicket!.id),
        };
        setMessages((prev) => [...prev, messageWithTicketId]);
      }
      chatFunctionsRef.current.markAsRead(currentTicket!.id);

      // Limpar estado de gravação
      setAudioBlob(null);
      setRecordingTime(0);
    } catch (error) {
      console.error("Erro ao enviar áudio:", error);
      setError("Não foi possível enviar o áudio. Tente novamente.");
    } finally {
      setIsSendingAudio(false);
    }
  };

  const formatRecordingTime = (seconds: number) => {
    const minutes = Math.floor(seconds / 60);
    const remainingSeconds = seconds % 60;
    return `${minutes}:${remainingSeconds.toString().padStart(2, "0")}`;
  };

  // Função para lidar com clique nas sugestões de IA
  const handleSuggestionClick = (suggestion: string) => {
    setNewMessage(suggestion);
    // Manter sugestões para que o usuário possa escolher outra se quiser
  };

  // Função para enviar reação
  const handleSendReaction = async (messageApiId: string, emoji: string) => {
    if (!currentTicket) return;

    try {
      const response = await fetchApi(
        `/api/tickets/${currentTicket.id}/reactions`,
        {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
          },
          body: JSON.stringify({
            messageApiId,
            reaction: emoji,
            customerPhone: currentTicket.customer.phone,
          }),
        }
      );

      // Se a reação foi enviada com sucesso (201), atualizar estado em tempo real
      if (response.status === 201) {
        const tempReactionMessage: TicketMessage = {
          id: Date.now(), // ID temporário
          apiId: `temp-reaction-${Date.now()}`,
          senderIdentifier: "USER",
          ticketId: currentTicket.id,
          message: emoji,
          messageType: MessageType.REACTION,
          senderType: SenderType.USER,
          createdAt: new Date(),
          reactingTo: messageApiId,
        };

        // Adicionar a reação temporária ao estado
        const key = getMessageKey(tempReactionMessage);
        if (!messageKeysRef.current.has(key)) {
          messageKeysRef.current.add(key);
          setMessages((prev) => [...prev, tempReactionMessage]);
        }
      }
    } catch (error) {
      console.error("Erro ao enviar reação:", error);
      setError("Não foi possível enviar a reação. Tente novamente.");
    }
  };

  const MessageSkeleton = ({
    isFromUser,
    variant = "medium",
  }: {
    isFromUser: boolean;
    variant?: "short" | "medium" | "long";
  }) => {
    const getTextLines = () => {
      switch (variant) {
        case "short":
          return [<Skeleton key="1" className="h-3.5 w-24" />];
        case "long":
          return [
            <Skeleton key="1" className="h-3.5 w-56 mb-1" />,
            <Skeleton key="2" className="h-3.5 w-48 mb-1" />,
            <Skeleton key="3" className="h-3.5 w-40 mb-1" />,
            <Skeleton key="4" className="h-3.5 w-32" />,
          ];
        default: // medium
          return [
            <Skeleton key="1" className="h-3.5 w-48 mb-1" />,
            <Skeleton key="2" className="h-3.5 w-32" />,
          ];
      }
    };

    return (
      <div className={`flex ${isFromUser ? "justify-end" : "justify-start"}`}>
        <div
          className={`flex items-end gap-2 max-w-[70%] ${
            isFromUser ? "flex-row-reverse" : "flex-row"
          }`}
        >
          {/* Avatar skeleton */}
          <Skeleton className="w-8 h-8 rounded-full flex-shrink-0" />

          {/* Message skeleton */}
          <div
            className={`rounded-2xl p-4 elevated-1 bg-white-pure border border-white-warm`}
          >
            {/* Texto da mensagem - tamanho similar ao text-sm */}
            <div className="space-y-1">{getTextLines()}</div>
            {/* Data/hora - tamanho similar ao text-xs */}
            <Skeleton className="h-3 w-20 mt-2" />
          </div>
        </div>
      </div>
    );
  };

  const getMessageStyles = (message: TicketMessage) => {
    const base = "break-words whitespace-pre-wrap rounded-2xl elevated-1";
    const padding =
      message.messageType === MessageType.AUDIO ||
      message.messageType === MessageType.IMAGE
        ? "p-2"
        : "p-4";
    const color =
      message.senderType === "AI" || message.senderType === "OMNIFY"
        ? "bg-gradient-to-r from-purple-500 to-purple-600 text-white"
        : message.senderType === SenderType.USER
        ? "bg-gradient-to-r from-primary to-purple-600 text-white"
        : "bg-white-pure border border-white-warm";
    return `${base} ${color} ${padding}`;
  };

  // Processar reações - separar mensagens normais das reações
  const { regularMessages, reactionsByMessageId } = useMemo(() => {
    const regular: TicketMessage[] = [];
    const reactions: Record<string, TicketMessage[]> = {};

    messages.forEach((message) => {
      if (message.messageType === MessageType.REACTION && message.reactingTo) {
        if (!reactions[message.reactingTo]) {
          reactions[message.reactingTo] = [];
        }
        reactions[message.reactingTo].push(message);
      } else {
        regular.push(message);
      }
    });

    return {
      regularMessages: regular,
      reactionsByMessageId: reactions,
    };
  }, [messages]);

  // Verificar se o atendimento está ativo para mostrar botões de reação
  const isTicketActive =
    currentTicket &&
    (currentTicket.status === TicketStatus.IN_PROGRESS ||
      currentTicket.status === TicketStatus.AI);

  if (!currentTicket) {
    return <div>Nenhum ticket selecionado</div>;
  }

  return (
    <div className="flex flex-col h-full bg-white-warm">
      {/* Nível 1: Header */}
      <div className="flex border-b border-white-warm px-4 bg-white-pure shadow-white-soft justify-between items-center">
        <div
          className="flex items-center gap-3 p-4 cursor-pointer hover:bg-white-soft transition-colors rounded-lg"
          onClick={openCustomerPanel}
        >
          <div className="relative">
            <Image
              src={
                currentTicket.customer.profilePicture ||
                `https://avatar.vercel.sh/${
                  currentTicket.customer.name || "User"
                }.png`
              }
              alt={currentTicket.customer.name}
              width={40}
              height={40}
              className="rounded-full border-2 border-white-warm"
            />
            {/* <div className="absolute -bottom-1 -right-1 w-3 h-3 bg-green-500 rounded-full border-2 border-white-pure"></div> */}
          </div>
          <div>
            <h2 className="text-lg font-semibold bg-gradient-to-r from-foreground to-muted-foreground bg-clip-text text-transparent">
              {currentTicket.customer.name}
            </h2>
            <p className="text-sm text-muted-foreground">
              {formatPhoneNumber(currentTicket.customer.phone || "")}
            </p>
          </div>
        </div>
        {(ticketGroup
          ? ticketGroup.tickets.reduce(
              (total, t) => total + getUnreadCount(t.id),
              0
            )
          : getUnreadCount(currentTicket.id)) > 0 && (
          <div className="ml-auto p-4 flex items-center">
            <span className="bg-primary text-white rounded-full px-3 py-1 text-xs font-medium">
              {ticketGroup
                ? ticketGroup.tickets.reduce(
                    (total, t) => total + getUnreadCount(t.id),
                    0
                  )
                : getUnreadCount(currentTicket.id)}{" "}
              nova(s)
            </span>
          </div>
        )}
        <div className="flex gap-2">
          <Button
            onClick={() => setIsTransferModalOpen(true)}
            variant="outline"
          >
            Transferir Atendimento
          </Button>
          {((currentTicket.status === TicketStatus.IN_PROGRESS &&
            !currentTicket.userId &&
            currentTicket.areaId) ||
            (currentTicket.status === TicketStatus.IN_PROGRESS &&
              !currentTicket.userId &&
              !currentTicket.areaId) ||
            currentTicket.status === TicketStatus.AI) && (
            <Button
              onClick={() => handleTransferTicket(TicketStatus.IN_PROGRESS)}
              className="bg-primary"
            >
              Atender Cliente
            </Button>
          )}
          {(currentTicket.status === TicketStatus.IN_PROGRESS ||
            currentTicket.status === TicketStatus.AI) && (
            <Button
              onClick={() => handleTransferTicket(TicketStatus.CLOSED)}
              className="gradient-brand"
            >
              Finalizar Atendimento
            </Button>
          )}
          {currentTicket.status === TicketStatus.CLOSED && (
            <Button
              onClick={() => handleTransferTicket(TicketStatus.IN_PROGRESS)}
              className="gradient-brand"
            >
              Abrir Atendimento
            </Button>
          )}
        </div>
      </div>

      {/* Nível 3: Área de mensagens */}
      <ScrollArea
        className="flex-1 p-4 bg-white-warm relative"
        style={{
          backgroundImage: `radial-gradient(circle at 1px 1px, rgba(0,0,0,0.07) 1px, transparent 0)`,
          backgroundSize: "20px 20px",
        }}
      >
        {/* Sugestões de IA flutuando (apenas para usuários ENTERPRISE ACTIVE) */}
        {aiSuggestions.length > 0 && hasEnterpriseSuggestions() && (
          <div className="absolute top-4 left-4 right-4 z-50">
            <div className="px-3 py-2">
              <div className="flex items-center gap-1 mb-1.5">
                <Bot className="h-3 w-3 text-gray-400" />
                <span className="text-xs text-gray-400">Sugestões:</span>
                <button
                  onClick={() => setSuggestionsExpanded(!suggestionsExpanded)}
                  className="text-gray-400 hover:text-gray-600 transition-colors"
                  title={
                    suggestionsExpanded
                      ? "Recolher sugestões"
                      : "Expandir sugestões"
                  }
                >
                  {suggestionsExpanded ? (
                    <ChevronUp className="h-3 w-3" />
                  ) : (
                    <ChevronDown className="h-3 w-3" />
                  )}
                </button>
                <button
                  onClick={() => {
                    setAiSuggestions([]);
                    setSuggestionsExpanded(false);
                    if (currentTicket && hasEnterpriseSuggestions()) {
                      clearSuggestionsFromStorage(currentTicket.id);
                    }
                  }}
                  className="text-gray-300 hover:text-gray-500 transition-colors ml-auto"
                >
                  <X className="h-3 w-3" />
                </button>
              </div>

              {suggestionsExpanded ? (
                // Modo expandido - mostra texto completo em lista vertical
                <div className="space-y-1">
                  {aiSuggestions.map((suggestion, index) => (
                    <button
                      key={index}
                      onClick={() => handleSuggestionClick(suggestion)}
                      className="w-full bg-white-pure text-left px-2 py-1.5 rounded-lg text-xs text-gray-600 border-2 border-transparent hover:bg-gray-50 hover:text-gray-800 transition-colors leading-relaxed flex items-start gap-1.5 bg-clip-padding"
                      style={{
                        background:
                          "linear-gradient(white, white) padding-box, linear-gradient(135deg, #8b5cf6, #06b6d4, #10b981) border-box",
                      }}
                    >
                      <Sparkles
                        className="h-3 w-3 mt-0.5 flex-shrink-0"
                        style={{
                          background:
                            "linear-gradient(135deg, #8b5cf6, #06b6d4, #10b981)",
                          WebkitBackgroundClip: "text",
                          WebkitTextFillColor: "transparent",
                          backgroundClip: "text",
                        }}
                      />
                      <span className="flex-1">{suggestion}</span>
                    </button>
                  ))}
                </div>
              ) : (
                // Modo compacto - chips horizontais truncados
                <div className="flex flex-wrap gap-1">
                  {aiSuggestions.map((suggestion, index) => (
                    <button
                      key={index}
                      onClick={() => handleSuggestionClick(suggestion)}
                      className="inline-flex bg-white-pure items-center px-2 py-0.5 rounded-lg text-xs text-gray-500 border-2 border-transparent hover:bg-gray-50 hover:text-gray-700 transition-colors max-w-[240px] gap-1 bg-clip-padding"
                      title={suggestion}
                      style={{
                        background:
                          "linear-gradient(white, white) padding-box, linear-gradient(135deg, #8b5cf6, #06b6d4, #10b981) border-box",
                      }}
                    >
                      <Sparkles
                        className="h-3 w-3 flex-shrink-0"
                        style={{
                          background:
                            "linear-gradient(135deg, #8b5cf6, #06b6d4, #10b981)",
                          WebkitBackgroundClip: "text",
                          WebkitTextFillColor: "transparent",
                          backgroundClip: "text",
                        }}
                      />
                      <span className="truncate">
                        {suggestion.length > 75
                          ? suggestion.substring(0, 75) + "..."
                          : suggestion}
                      </span>
                    </button>
                  ))}
                </div>
              )}
            </div>
          </div>
        )}

        {error && (
          <div className="bg-red-50 border border-red-200 text-red-700 px-4 py-3 rounded-lg mb-4 elevated-1">
            {error}
            <Button
              variant="link"
              className="ml-2 text-red-700 hover:text-red-800"
              onClick={() => setError(null)}
            >
              Fechar
            </Button>
          </div>
        )}

        {isLoadingInitial ? (
          <div className="space-y-4">
            <MessageSkeleton isFromUser={false} variant="medium" />
            <MessageSkeleton isFromUser={true} variant="short" />
            <MessageSkeleton isFromUser={false} variant="long" />
            <MessageSkeleton isFromUser={true} variant="medium" />
            <MessageSkeleton isFromUser={false} variant="short" />
            <MessageSkeleton isFromUser={true} variant="long" />
          </div>
        ) : (
          <div className="space-y-4">
            {regularMessages.map((message, index) => {
              // Verificar se precisa exibir separador de ticket
              const currentMessage = message as TicketMessage & {
                ticketId: number;
              };
              const previousMessage =
                index > 0
                  ? (regularMessages[index - 1] as TicketMessage & {
                      ticketId: number;
                    })
                  : null;

              // Lógica para separador: NUNCA mostrar se há apenas um ticket
              let showSeparator = false;

              // Regra absoluta: se não há ticketGroup OU há apenas 1 ticket, NUNCA mostrar separador
              if (
                !ticketGroup ||
                !ticketGroup.tickets ||
                ticketGroup.tickets.length <= 1
              ) {
                showSeparator = false;
              } else if (index > 0) {
                // Só verificar separador se há múltiplos tickets
                const currentTicketId = currentMessage.ticketId;
                const previousTicketId = previousMessage?.ticketId;

                // Converter ambos para string para evitar problema de tipos (number vs string)
                const currentId = String(currentTicketId);
                const previousId = String(previousTicketId);

                if (
                  currentTicketId &&
                  previousTicketId &&
                  currentId !== previousId
                ) {
                  showSeparator = true;
                }
              }

              return (
                <React.Fragment key={index}>
                  {showSeparator && (
                    <TicketSeparator
                      ticketId={currentMessage.ticketId}
                      createdAt={
                        ticketGroup?.tickets.find(
                          (t) => t.id === currentMessage.ticketId
                        )?.createdAt || message.createdAt.toString()
                      }
                    />
                  )}
                  {message.messageType === "COMMENT" ? (
                    // Comentário centralizado
                    <div ref={scrollRef} className="flex justify-center">
                      <div className="max-w-md mx-auto px-4 py-2 bg-gray-100 rounded-lg border border-gray-200">
                        <p className="text-sm text-gray-600 text-center leading-relaxed">
                          {message.message}
                        </p>
                        <p className="text-xs text-gray-400 text-center mt-1">
                          {formatDate(message.createdAt)}
                        </p>
                      </div>
                    </div>
                  ) : (
                    // Mensagem normal
                    <div
                      ref={scrollRef}
                      className={`flex ${
                        message.senderType === SenderType.AI ||
                        message.senderType === SenderType.USER ||
                        message.senderType === SenderType.OMNIFY
                          ? "justify-end"
                          : "justify-start"
                      } group relative`}
                      onMouseEnter={() => setHoveredMessageIndex(index)}
                      onMouseLeave={() => setHoveredMessageIndex(null)}
                    >
                      <div
                        className={`flex items-end gap-2 max-w-[70%] relative ${
                          message.senderType === SenderType.AI ||
                          message.senderType === SenderType.USER ||
                          message.senderType === SenderType.OMNIFY
                            ? "flex-row-reverse"
                            : "flex-row"
                        }`}
                      >
                        {/* Avatar do remetente */}
                        <div
                          className={`w-8 h-8 min-w-8 rounded-full flex items-center justify-center text-white text-xs font-semibold ${
                            message.senderType === SenderType.AI ||
                            message.senderType === SenderType.OMNIFY
                              ? "bg-gradient-to-r from-purple-500 to-purple-600"
                              : message.senderType === SenderType.USER
                              ? "bg-gradient-to-r from-primary to-secondary"
                              : "bg-gradient-to-r from-gray-400 to-gray-500"
                          }`}
                        >
                          {message.senderType === "AI" ||
                          message.senderType === "OMNIFY" ? (
                            <Bot className="w-4 h-4" />
                          ) : message.senderType === SenderType.USER ? (
                            <User className="w-4 h-4" />
                          ) : (
                            <Image
                              width={32}
                              height={32}
                              className="rounded-full"
                              src={
                                currentTicket.customer.profilePicture ||
                                `https://avatar.vercel.sh/${
                                  currentTicket.customer.name || "User"
                                }.png`
                              }
                              alt={currentTicket.customer.name}
                            />
                          )}
                        </div>

                        {/* Mensagem */}
                        <div className="flex-1 max-w-md">
                          <div className={getMessageStyles(message)}>
                            {message.messageType === "AUDIO" ? (
                              <div className="space-y-2">
                                <AudioMessage
                                  audioUrl={message.message}
                                  variant={
                                    message.senderType === "AI" ||
                                    message.senderType === "OMNIFY"
                                      ? "ai"
                                      : message.senderType === SenderType.USER
                                      ? "user"
                                      : "default"
                                  }
                                />
                                <p
                                  className={`text-xs ${
                                    message.senderType === "AI" ||
                                    message.senderType === SenderType.USER ||
                                    message.senderType === "OMNIFY"
                                      ? "text-white/70"
                                      : "text-muted-foreground"
                                  }`}
                                >
                                  {formatDate(message.createdAt)}
                                </p>
                              </div>
                            ) : message.messageType === "IMAGE" ? (
                              <div className="space-y-2">
                                <Image
                                  src={message.message || "/placeholder.svg"}
                                  alt="Imagem enviada"
                                  width={250}
                                  height={150}
                                  className="rounded-lg w-full h-auto object-cover"
                                />
                                {/* Exibir caption se existir */}
                                {(
                                  message as TicketMessage & {
                                    guestCaption?: string;
                                  }
                                ).guestCaption && (
                                  <p
                                    className={`text-sm leading-relaxed ${
                                      message.senderType === "AI" ||
                                      message.senderType === SenderType.USER ||
                                      message.senderType === "OMNIFY"
                                        ? "text-white/90"
                                        : "text-foreground"
                                    }`}
                                  >
                                    {
                                      (
                                        message as TicketMessage & {
                                          guestCaption?: string;
                                        }
                                      ).guestCaption
                                    }
                                  </p>
                                )}
                                <p
                                  className={`text-xs ${
                                    message.senderType === "AI" ||
                                    message.senderType === SenderType.USER ||
                                    message.senderType === "OMNIFY"
                                      ? "text-white/70"
                                      : "text-muted-foreground"
                                  }`}
                                >
                                  {formatDate(message.createdAt)}
                                </p>
                              </div>
                            ) : message.messageType === "PVT" ? (
                              <PVTVideoMessage
                                videoUrl={message.message}
                                senderType={message.senderType}
                                createdAt={message.createdAt}
                              />
                            ) : message.messageType === "VIDEO" ? (
                              <VideoMessage
                                videoUrl={message.message}
                                senderType={message.senderType}
                                createdAt={message.createdAt}
                              />
                            ) : (
                              <>
                                <p className="text-sm leading-relaxed">
                                  {message.message}
                                </p>
                                <p
                                  className={`text-xs mt-2 ${
                                    message.senderType === "AI" ||
                                    message.senderType === SenderType.USER ||
                                    message.senderType === "OMNIFY"
                                      ? "text-white/70"
                                      : "text-muted-foreground"
                                  }`}
                                >
                                  {formatDate(message.createdAt)}
                                </p>
                              </>
                            )}
                          </div>
                        </div>

                        {/* Botão de reação - aparece no hover para qualquer mensagem */}
                        {hoveredMessageIndex === index && isTicketActive && (
                          <div
                            className={`absolute top-1/2 -translate-y-1/2 z-50 ${
                              message.senderType === SenderType.AI ||
                              message.senderType === SenderType.USER ||
                              message.senderType === SenderType.OMNIFY
                                ? "-left-10" // à esquerda para mensagens do usuário/agente (lado direito da tela)
                                : "-right-10" // à direita para mensagens do cliente (lado esquerdo da tela)
                            }`}
                          >
                            <ReactionButton
                              messageApiId={
                                (message as TicketMessage & { apiId?: string })
                                  .apiId || `temp-${message.id || index}`
                              }
                              onReactionSelect={handleSendReaction}
                              isVisible={true}
                            />
                          </div>
                        )}
                      </div>
                    </div>
                  )}

                  {/* Exibir reações se existirem - fora da div da mensagem para aparecer embaixo */}
                  {message.messageType !== "COMMENT" &&
                    (() => {
                      const msg = message as TicketMessage & { apiId?: string };
                      return (
                        msg.apiId &&
                        reactionsByMessageId[msg.apiId] && (
                          <div
                            className={`mt-1 ${
                              message.senderType === "AI" ||
                              message.senderType === SenderType.USER ||
                              message.senderType === "OMNIFY"
                                ? "flex justify-end"
                                : "flex justify-start"
                            }`}
                          >
                            <MessageReactions
                              reactions={reactionsByMessageId[msg.apiId]}
                            />
                          </div>
                        )
                      );
                    })()}
                </React.Fragment>
              );
            })}
          </div>
        )}
      </ScrollArea>

      {/* Nível 1: Footer */}
      <div className="min-h-[73px] border-t border-white-warm bg-white-pure shadow-white-soft flex items-center justify-center">
        {/* Inputs de arquivo ocultos */}
        <input
          ref={fileInputRef}
          type="file"
          className="hidden"
          onChange={(e) => handleFileChange(e, "file")}
        />
        <input
          ref={imageInputRef}
          type="file"
          accept="image/*"
          className="hidden"
          onChange={(e) => handleFileChange(e, "image")}
        />
        <input
          ref={videoInputRef}
          type="file"
          accept="video/*"
          className="hidden"
          onChange={(e) => handleFileChange(e, "video")}
        />

        <div className="flex gap-3 w-full p-4">
          {/* Verificar se outro usuário está atendendo */}
          {currentTicket.userId && currentTicket.userId !== user?.id ? (
            <div className="flex w-full items-center justify-center gap-6">
              <p className="text-muted-foreground font-medium flex justify-center items-center">
                Este atendimento está sendo realizado por{" "}
                <span className="ml-1 font-semibold text-blue-700">
                  {attendingUser?.name || "outro usuário"}
                </span>
                {attendingUser && (
                  <span className="ml-2 bg-blue-100 text-blue-700 px-2 py-1 rounded-full text-xs">
                    {attendingUser.email}
                  </span>
                )}
              </p>
            </div>
          ) : currentTicket.status === TicketStatus.AI ? (
            <div className="flex w-full items-center justify-center gap-6">
              <p className="text-muted-foreground font-medium flex justify-center items-center">
                O atendimento está sendo realizado por um agente de inteligência
                artificial.
                {messages.filter(
                  (m) => m.senderType === "AI" || m.senderType === "OMNIFY"
                ).length > 0 && (
                  <span className="ml-2 bg-purple-100 text-purple-700 px-2 py-1 rounded-full text-xs">
                    {
                      messages.filter(
                        (m) =>
                          m.senderType === "AI" || m.senderType === "OMNIFY"
                      ).length
                    }{" "}
                    mensagem(s) da IA
                  </span>
                )}
              </p>
            </div>
          ) : currentTicket.status === TicketStatus.IN_PROGRESS &&
            !currentTicket.userId &&
            currentTicket.areaId ? (
            <div className="flex w-full items-center justify-center gap-6">
              <p className="text-muted-foreground font-medium flex justify-center items-center">
                Para atender o cliente, clique no botão &quot;Atender
                Cliente&quot;
                {currentTicket.areaId && (
                  <span className="ml-2 bg-blue-100 text-blue-700 px-2 py-1 rounded-full text-xs">
                    Equipe: {teamData?.name || `ID: ${currentTicket.areaId}`}
                  </span>
                )}
              </p>
            </div>
          ) : currentTicket.status === TicketStatus.CLOSED ? (
            <div className="flex w-full items-center justify-center gap-6">
              <p className="text-muted-foreground font-medium flex justify-center items-center">
                Para atender o cliente, clique no botão &quot;Abrir Atendimento&quot;
              </p>
            </div>
          ) : currentTicket.status === TicketStatus.IN_PROGRESS &&
            !currentTicket.userId &&
            !currentTicket.areaId ? (
            <div className="flex w-full items-center justify-center gap-6">
              <p className="text-muted-foreground font-medium flex justify-center items-center">
                Para atender o cliente, clique no botão &quot;Atender
                Cliente&quot;
              </p>
            </div>
          ) : (
            <div className="flex w-full gap-2 items-end">
              {/* Botão de opções */}
              {!isRecording && !audioBlob && (
                <div className="relative options-menu flex-shrink-0">
                  <Button
                    variant="ghost"
                    size="icon"
                    onClick={() => setShowOptions(!showOptions)}
                    className="hover-brand-orange elevated-1"
                  >
                    <Plus className="h-4 w-4" />
                  </Button>

                  {/* Menu de opções */}
                  {showOptions && (
                    <div className="absolute bottom-full left-0 mb-2 bg-white-pure border border-white-warm rounded-lg shadow-white-soft p-2 min-w-[200px] elevated-2">
                      <Button
                        variant="ghost"
                        size="sm"
                        onClick={() => setShowEmojiPicker(!showEmojiPicker)}
                        className="w-full justify-start gap-2 hover-brand-orange"
                      >
                        <Smile className="h-4 w-4" />
                        Emoji
                      </Button>
                      <Button
                        variant="ghost"
                        size="sm"
                        onClick={() => handleFileUpload("file")}
                        className="w-full justify-start gap-2 hover-brand-orange"
                      >
                        <Paperclip className="h-4 w-4" />
                        Arquivo
                      </Button>
                      <Button
                        variant="ghost"
                        size="sm"
                        onClick={() => handleFileUpload("image")}
                        className="w-full justify-start gap-2 hover-brand-orange"
                      >
                        <ImageIcon className="h-4 w-4" />
                        Imagem
                      </Button>
                      <Button
                        variant="ghost"
                        size="sm"
                        onClick={() => handleFileUpload("video")}
                        className="w-full justify-start gap-2 hover-brand-orange"
                      >
                        <Video className="h-4 w-4" />
                        Vídeo
                      </Button>
                    </div>
                  )}

                  {/* Picker de emoji */}
                  {showEmojiPicker && (
                    <div className="absolute bottom-full left-0 mb-2 bg-white-pure border border-white-warm rounded-lg shadow-white-soft p-3 elevated-2">
                      <div className="flex justify-between items-center mb-3">
                        <span className="text-sm font-medium text-foreground">
                          Emojis
                        </span>
                        <Button
                          variant="ghost"
                          size="icon"
                          onClick={() => setShowEmojiPicker(false)}
                          className="h-6 w-6"
                        >
                          <X className="h-3 w-3" />
                        </Button>
                      </div>

                      {/* Navegação por categorias */}
                      <div className="flex gap-1 mb-3 overflow-x-auto">
                        {Object.entries(emojiCategories).map(
                          ([key, category]) => (
                            <button
                              key={key}
                              onClick={() =>
                                setActiveEmojiCategory(
                                  key as keyof typeof emojiCategories
                                )
                              }
                              className={`flex-shrink-0 w-8 h-8 rounded-md flex items-center justify-center transition-colors ${
                                activeEmojiCategory === key
                                  ? "bg-primary text-white"
                                  : "hover:bg-white-soft"
                              }`}
                              title={category.name}
                            >
                              {category.icon}
                            </button>
                          )
                        )}
                      </div>

                      {/* Nome da categoria ativa */}
                      <div className="text-xs text-muted-foreground mb-2 font-medium">
                        {emojiCategories[activeEmojiCategory].name}
                      </div>

                      <div className="grid grid-cols-10 gap-1 w-[350px] max-h-[200px] overflow-y-auto">
                        {emojiCategories[activeEmojiCategory].emojis.map(
                          (emoji: string, index: number) => (
                            <button
                              key={index}
                              onClick={() => handleEmojiClick(emoji)}
                              className="w-7 h-7 flex items-center justify-center hover:bg-white-soft rounded-md transition-colors text-lg"
                            >
                              {emoji}
                            </button>
                          )
                        )}
                      </div>
                    </div>
                  )}
                </div>
              )}

              {/* Interface de gravação */}
              {isRecording && (
                <div className="flex items-center gap-3 p-4 bg-red-50 border border-red-200 rounded-lg flex-1">
                  <div className="flex flex-col items-center gap-1">
                    <span className="text-xs font-medium text-red-700">
                      Gravando
                    </span>
                    <span className="text-xs text-red-600 font-mono">
                      {formatRecordingTime(recordingTime)}
                    </span>
                  </div>

                  <div className="flex-1 flex justify-center">
                    <AudioWaveform
                      isRecording={isRecording}
                      stream={audioStream}
                    />
                  </div>

                  <div className="flex gap-2">
                    <Button
                      variant="ghost"
                      size="sm"
                      onClick={cancelRecording}
                      className="text-red-600 hover:text-red-700 hover:bg-red-100"
                    >
                      <Trash2 className="h-4 w-4" />
                    </Button>
                    <Button
                      onClick={stopRecording}
                      className="bg-red-500 hover:bg-red-600 text-white"
                      size="sm"
                    >
                      <Square className="h-4 w-4" />
                    </Button>
                  </div>
                </div>
              )}

              {/* Interface de áudio gravado */}
              {audioBlob && !isRecording && (
                <div className="flex items-center gap-3 p-3 bg-green-50 border border-green-200 rounded-lg flex-1">
                  <div className="flex items-center gap-2">
                    <div className="w-3 h-3 bg-green-500 rounded-full"></div>
                    <span className="text-sm font-medium text-green-700">
                      Áudio gravado
                    </span>
                  </div>
                  <div className="flex-1 text-center">
                    <span className="text-sm text-green-600 font-mono">
                      {formatRecordingTime(recordingTime)}
                    </span>
                  </div>
                  <Button
                    variant="ghost"
                    size="sm"
                    onClick={() => {
                      setAudioBlob(null);
                      setRecordingTime(0);
                    }}
                    className="text-green-600 hover:text-green-700 hover:bg-green-100"
                  >
                    <Trash2 className="h-4 w-4" />
                  </Button>
                  <Button
                    onClick={sendAudio}
                    disabled={isSendingAudio}
                    className="bg-green-500 hover:bg-green-600 text-white"
                    size="sm"
                  >
                    {isSendingAudio ? (
                      <Loader2 className="h-4 w-4 animate-spin" />
                    ) : (
                      <Send className="h-4 w-4" />
                    )}
                  </Button>
                </div>
              )}

              {!isRecording && !audioBlob && (
                <>
                  <textarea
                    value={newMessage}
                    onChange={(e) => {
                      setNewMessage(e.target.value);
                      // Ajustar altura automaticamente
                      const textarea = e.target as HTMLTextAreaElement;
                      textarea.style.height = "auto";
                      const newHeight = Math.min(textarea.scrollHeight, 150);
                      textarea.style.height = newHeight + "px";

                      // Ajustar overflow baseado na altura
                      if (newHeight >= 150) {
                        textarea.style.overflowY = "auto";
                      } else {
                        textarea.style.overflowY = "hidden";
                      }
                    }}
                    placeholder="Digite sua mensagem..."
                    onKeyPress={(e) => {
                      if (e.key === "Enter" && !e.shiftKey) {
                        e.preventDefault();
                        handleSendMessage(e);
                      }
                    }}
                    className="bg-white-soft border-white-warm focus:border-primary resize-none min-h-[40px] max-h-[150px] w-full rounded-md border px-3 py-2 text-sm ring-offset-background placeholder:text-muted-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 disabled:cursor-not-allowed disabled:opacity-50"
                    style={{ overflowY: "hidden" }}
                    rows={1}
                  />
                  <Button
                    onClick={
                      newMessage.trim() ? handleSendMessage : startRecording
                    }
                    disabled={isSendingMessage}
                    className="gradient-brand text-white"
                    size="icon"
                  >
                    {isSendingMessage ? (
                      <Loader2 className="h-4 w-4 animate-spin" />
                    ) : newMessage.trim() ? (
                      <Send className="h-4 w-4" />
                    ) : (
                      <Mic className="h-4 w-4" />
                    )}
                  </Button>
                </>
              )}
            </div>
          )}
        </div>
      </div>

      {/* Customer Details Panel */}
      <CustomerDetailsPanel
        customerId={currentTicket.customer.id}
        isOpen={isCustomerPanelOpen}
        onClose={closeCustomerPanel}
      />

      {/* Transfer Ticket Modal */}
      <TransferTicketModal
        ticketId={currentTicket.id}
        isOpen={isTransferModalOpen}
        onClose={() => setIsTransferModalOpen(false)}
        onTransferSuccess={() => {
          // Atualizar a lista de tickets para refletir a transferência
          onTicketUpdated?.();
        }}
      />
    </div>
  );
}
