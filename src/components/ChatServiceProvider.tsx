"use client";

import React, {
  createContext,
  useContext,
  useEffect,
  useRef,
  useState,
} from "react";
import { io, Socket } from "socket.io-client";
import { Ticket, TicketMessage } from "@/types/ticket";
import { WebSocketEvents } from "@/types/chat";

type MessageCallback = (message: TicketMessage) => void;
type TicketCallback = (ticket: Ticket) => void;
type ConnectCallback = () => void;

interface ChatContextValue {
  messages: Record<number, TicketMessage[]>;
  tickets: Record<number, Ticket>;
  sendMessage: (ticketId: number, message: string) => Promise<void>;
  markAsRead: (ticketId: number) => void;
  getUnreadCount: (ticketId: number) => number;
  onNewMessage: (cb: MessageCallback) => () => void;
  onNewTicket: (cb: TicketCallback) => () => void;
  onConnect: (cb: ConnectCallback) => () => void;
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
  const socketRef = useRef<Socket | null>(null);
  const messageCallbacks = useRef<Set<MessageCallback>>(new Set());
  const ticketCallbacks = useRef<Set<TicketCallback>>(new Set());
  const connectCallbacks = useRef<Set<ConnectCallback>>(new Set());

  const [messages, setMessages] = useState<Record<number, TicketMessage[]>>({});
  const [tickets, setTickets] = useState<Record<number, Ticket>>({});
  const [unread, setUnread] = useState<Record<number, number>>({});

  useEffect(() => {
    const wsUrl = process.env.NEXT_PUBLIC_API_URL;
    if (!wsUrl || socketRef.current) return;

    const socket = io(wsUrl, {
      transports: ["websocket", "polling"],
      timeout: 20000,
      reconnection: true,
      reconnectionAttempts: 5,
      reconnectionDelay: 1000,
    });

    socketRef.current = socket;

    socket.on("connect", () => {
      connectCallbacks.current.forEach((cb) => cb());
    });

    socket.on(
      "new_message",
      (data: WebSocketEvents["new_message"]) => {
        const message: TicketMessage = {
          ticketId: data.ticketId,
          message: data.message,
          senderName: data.senderName,
          senderType: data.senderType,
          messageType: data.messageType,
          senderIdentifier: data.senderIdentifier,
          createdAt: data.createdAt,
        };

        setMessages((prev) => {
          const list = prev[data.ticketId] ? [...prev[data.ticketId], message] : [message];
          return { ...prev, [data.ticketId]: list };
        });

        setTickets((prev) => {
          const ticket = prev[data.ticketId];
          if (ticket) {
            return {
              ...prev,
              [data.ticketId]: {
                ...ticket,
                ticketMessages: [...ticket.ticketMessages, message],
              },
            };
          }
          return prev;
        });

        setUnread((prev) => ({
          ...prev,
          [data.ticketId]: (prev[data.ticketId] || 0) + 1,
        }));

        messageCallbacks.current.forEach((cb) => cb(message));
      }
    );

    socket.on("new_ticket", (data: WebSocketEvents["new_ticket"]) => {
      setTickets((prev) => ({ ...prev, [data.id]: data }));
      ticketCallbacks.current.forEach((cb) => cb(data));
    });

    return () => {
      socket.disconnect();
      socketRef.current = null;
    };
  }, []);

  const sendMessage = async (ticketId: number, message: string) => {
    const socket = socketRef.current;
    if (!socket || !socket.connected) return;
    socket.emit("send_message", { ticketId, message });
  };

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
    if (socketRef.current?.connected) cb();
    return () => connectCallbacks.current.delete(cb);
  };

  const value: ChatContextValue = {
    messages,
    tickets,
    sendMessage,
    markAsRead,
    getUnreadCount,
    onNewMessage,
    onNewTicket,
    onConnect,
  };

  return <ChatContext.Provider value={value}>{children}</ChatContext.Provider>;
}

