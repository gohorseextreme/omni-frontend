"use client";

import React, {
  createContext,
  useContext,
  useEffect,
  useRef,
  useState,
} from "react";
import { Ticket, TicketMessage } from "@/types/ticket";
import { WebSocketEvents } from "@/types/chat";
import { websocketService } from "@/services/websocket";

type MessageCallback = (message: TicketMessage) => void;
type TicketCallback = (ticket: Ticket) => void;
type ConnectCallback = () => void;
type SuggestionsCallback = (data: WebSocketEvents["suggestions"]) => void;
type TicketUpdatedCallback = (update: WebSocketEvents["ticket_updated"]) => void;

interface ChatContextValue {
  messages: Record<number, TicketMessage[]>;
  tickets: Record<number, Ticket>;
  markAsRead: (ticketId: number) => void;
  getUnreadCount: (ticketId: number) => number;
  onNewMessage: (cb: MessageCallback) => () => void;
  onNewTicket: (cb: TicketCallback) => () => void;
  onConnect: (cb: ConnectCallback) => () => void;
  onSuggestions: (cb: SuggestionsCallback) => () => void;
  onTicketUpdated: (cb: TicketUpdatedCallback) => () => void;
}

const ChatContext = createContext<ChatContextValue | null>(null);

export const useChat = () => {
  const ctx = useContext(ChatContext);
  if (!ctx) {
    throw new Error("useChat must be used within ChatServiceProvider");
  }
  return ctx;
};

interface ChatServiceProviderProps {
  children: React.ReactNode;
}

export function ChatServiceProvider({ children }: ChatServiceProviderProps) {
  const messageCallbacks = useRef<Set<MessageCallback>>(new Set());
  const ticketCallbacks = useRef<Set<TicketCallback>>(new Set());
  const connectCallbacks = useRef<Set<ConnectCallback>>(new Set());
  const suggestionsCallbacks = useRef<Set<SuggestionsCallback>>(new Set());
  const ticketUpdatedCallbacks = useRef<Set<TicketUpdatedCallback>>(new Set());
  const isConnectedRef = useRef<boolean>(false);

  const [messages, setMessages] = useState<Record<number, TicketMessage[]>>({});
  const [tickets, setTickets] = useState<Record<number, Ticket>>({});
  const [unread, setUnread] = useState<Record<number, number>>({});

  useEffect(() => {
    // ====================================
    // CONECTAR AO CHATGATEWAY VIA WEBSOCKETSERVICE
    // ====================================
    
    // Conectar ao WebSocket com autenticação JWT
    websocketService.connect();

    // ====================================
    // CONFIGURAR LISTENERS DOS EVENTOS
    // ====================================

    // 📨 Escutar novas mensagens
    const unsubscribeNewMessage = websocketService.onNewMessage((message: TicketMessage) => {
      setMessages((prev) => {
        const list = prev[message.ticketId] ? [...prev[message.ticketId], message] : [message];
        return { ...prev, [message.ticketId]: list };
      });

      setTickets((prev) => {
        const ticket = prev[message.ticketId];
        if (ticket) {
          // Garantir que ticketMessages seja um array antes de fazer spread
          const currentMessages = Array.isArray(ticket.ticketMessages) ? ticket.ticketMessages : [];
          return {
            ...prev,
            [message.ticketId]: {
              ...ticket,
              ticketMessages: [...currentMessages, message],
            },
          };
        }
        return prev;
      });

      setUnread((prev) => ({
        ...prev,
        [message.ticketId]: (prev[message.ticketId] || 0) + 1,
      }));

      messageCallbacks.current.forEach((cb) => cb(message));
    });

    // 🎫 Escutar novos tickets
    const unsubscribeNewTicket = websocketService.onNewTicket((ticket: Ticket) => {
      // Garantir que ticketMessages seja um array (tickets novos podem não ter mensagens ainda)
      const ticketWithMessages = {
        ...ticket,
        ticketMessages: Array.isArray(ticket.ticketMessages) ? ticket.ticketMessages : [],
      };
      
      setTickets((prev) => ({ ...prev, [ticket.id]: ticketWithMessages }));
      ticketCallbacks.current.forEach((cb) => cb(ticketWithMessages));
    });

    // 🔄 Escutar atualizações de tickets
    const unsubscribeTicketUpdated = websocketService.onTicketUpdated((update) => {
      console.log('Ticket atualizado:', update);
      ticketUpdatedCallbacks.current.forEach((cb) => cb(update));
    });

    // 🤖 Escutar sugestões de IA
    const unsubscribeSuggestions = websocketService.onSuggestions((data) => {
      console.log('ChatServiceProvider: Sugestões recebidas:', data);
      suggestionsCallbacks.current.forEach((cb) => cb(data));
    });

    // ====================================
    // SIMULAR EVENTO DE CONEXÃO (websocketService não expõe connect diretamente)
    // ====================================
    const checkConnection = () => {
      const connected = websocketService.isConnected();
      if (connected && !isConnectedRef.current) {
        isConnectedRef.current = true;
        connectCallbacks.current.forEach((cb) => cb());
      } else if (!connected && isConnectedRef.current) {
        isConnectedRef.current = false;
      }
    };

    const connectionInterval = setInterval(checkConnection, 1000);

    // ====================================
    // CLEANUP
    // ====================================
    return () => {
      clearInterval(connectionInterval);
      unsubscribeNewMessage();
      unsubscribeNewTicket();
      unsubscribeTicketUpdated();
      unsubscribeSuggestions();
      websocketService.disconnect();
    };
  }, []);

  const markAsRead = (ticketId: number) => {
    setUnread((prev) => ({ ...prev, [ticketId]: 0 }));
  };

  const getUnreadCount = (ticketId: number) => unread[ticketId] || 0;

  const onNewMessage = (cb: MessageCallback) => {
    messageCallbacks.current.add(cb);
    return () => messageCallbacks.current.delete(cb);
  };

  const onNewTicket = (cb: TicketCallback) => {
    ticketCallbacks.current.add(cb);
    return () => ticketCallbacks.current.delete(cb);
  };

  const onConnect = (cb: ConnectCallback) => {
    connectCallbacks.current.add(cb);
    if (websocketService.isConnected()) cb();
    return () => connectCallbacks.current.delete(cb);
  };

  const onSuggestions = (cb: SuggestionsCallback) => {
    suggestionsCallbacks.current.add(cb);
    return () => suggestionsCallbacks.current.delete(cb);
  };

  const onTicketUpdated = (cb: TicketUpdatedCallback) => {
    ticketUpdatedCallbacks.current.add(cb);
    return () => ticketUpdatedCallbacks.current.delete(cb);
  };

  const value: ChatContextValue = {
    messages,
    tickets,
    markAsRead,
    getUnreadCount,
    onNewMessage,
    onNewTicket,
    onConnect,
    onSuggestions,
    onTicketUpdated,
  };

  return <ChatContext.Provider value={value}>{children}</ChatContext.Provider>;
}

