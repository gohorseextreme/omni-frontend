import { io, Socket } from "socket.io-client";
import { TicketMessage, Ticket } from "@/types/ticket";
import { WebSocketEvents } from "@/types/chat";

class WebSocketService {
  private socket: Socket | null = null;
  private url =
    process.env.NEXT_PUBLIC_WEBSOCKET_URL || "http://localhost:3001";
  private reconnectAttempts = 0;
  private maxReconnectAttempts = 3;
  private reconnectTimeout: NodeJS.Timeout | null = null;

  private getCookie(name: string): string | null {
    const value = `; ${document.cookie}`;
    const parts = value.split(`; ${name}=`);
    if (parts.length === 2) {
      return parts.pop()?.split(';').shift() || null;
    }
    return null;
  }

  connect() {
    if (this.socket?.connected) {
      console.log("WebSocketService: Já está conectado");
      return;
    }

    if (this.reconnectTimeout) {
      clearTimeout(this.reconnectTimeout);
      this.reconnectTimeout = null;
    }

    try {
      // Obter token JWT de autenticação dos cookies
      const token = this.getCookie("auth_token");
      
      if (!token) {
        console.error("WebSocketService: Token JWT 'auth_token' não encontrado nos cookies");
        return;
      }
      
      this.socket = io(this.url, {
        auth: {
          token: token,
        },
        reconnection: false,
        timeout: 5000,
        transports: ["polling", "websocket"],
        forceNew: true,
        path: "/socket.io/",
        upgrade: true,
        rememberUpgrade: false,
      });

      // Configurar handlers de eventos de conexão
      this.socket.on("connect", () => {
        console.log("✅ WebSocketService: Conectado com sucesso!");
        this.reconnectAttempts = 0;
      });

      this.socket.on("disconnect", (reason) => {
        console.log("WebSocketService: Desconectado:", reason);
        if (reason !== "io client disconnect") {
          this.scheduleReconnect();
        }
      });

      this.socket.on("connect_error", (error: Error & { type?: string; description?: string }) => {
        console.error("WebSocketService: Erro de conexão:", error.message);
        this.scheduleReconnect();
      });

      // Eventos do ChatGateway do servidor
      this.socket.on(
        "new_message",
        (message: WebSocketEvents["new_message"]) => {
          window.dispatchEvent(
            new CustomEvent("newMessage", { detail: message })
          );
        }
      );

      this.socket.on("new_ticket", (ticket: WebSocketEvents["new_ticket"]) => {
        window.dispatchEvent(new CustomEvent("newTicket", { detail: ticket }));
      });

      this.socket.on(
        "ticket_updated",
        (update: WebSocketEvents["ticket_updated"]) => {
          window.dispatchEvent(
            new CustomEvent("ticketUpdated", { detail: update })
          );
        }
      );

      this.socket.on(
        "suggestions",
        (data: WebSocketEvents["suggestions"]) => {
          console.log("🤖 WebSocketService: Sugestões recebidas pelo socket:", data);
          window.dispatchEvent(
            new CustomEvent("suggestions", { detail: data })
          );
        }
      );
    } catch (error) {
      console.error("WebSocketService: Erro ao inicializar WebSocket:", error);
      this.scheduleReconnect();
    }
  }

  private scheduleReconnect() {
    if (this.reconnectAttempts >= this.maxReconnectAttempts) {

      console.log(`WebSocketService: Tentando configuração: ${this.url}`);
      this.reconnectAttempts = 0;
      
      setTimeout(() => {
        this.connect();
      }, 1000);
      return;
    }

    if (this.reconnectTimeout) {
      clearTimeout(this.reconnectTimeout);
    }

    this.reconnectAttempts++;
    const delay = Math.min(1000 * this.reconnectAttempts, 3000);

    this.reconnectTimeout = setTimeout(() => {
      this.connect();
    }, delay);
  }

  disconnect() {
    if (this.socket) {
      console.log("WebSocketService: Desconectando...");
      this.socket.disconnect();
      this.socket = null;
    }

    if (this.reconnectTimeout) {
      clearTimeout(this.reconnectTimeout);
      this.reconnectTimeout = null;
    }

    this.reconnectAttempts = 0;
  }

  /**
   * Registra listener para novas mensagens
   */
  onNewMessage(callback: (message: TicketMessage) => void) {
    const handler = (event: CustomEvent<TicketMessage>) => {
      callback(event.detail);
    };

    window.addEventListener("newMessage", handler as EventListener);

    // Retorna função para cleanup
    return () => {
      window.removeEventListener("newMessage", handler as EventListener);
    };
  }

  /**
   * Registra listener para novos tickets
   */
  onNewTicket(callback: (ticket: Ticket) => void) {
    const handler = (event: CustomEvent<Ticket>) => {
      callback(event.detail);
    };

    window.addEventListener("newTicket", handler as EventListener);

    return () => {
      window.removeEventListener("newTicket", handler as EventListener);
    };
  }

  /**
   * Registra listener para atualizações de tickets
   */
  onTicketUpdated(
    callback: (update: WebSocketEvents["ticket_updated"]) => void
  ) {
    const handler = (event: CustomEvent<WebSocketEvents["ticket_updated"]>) => {
      callback(event.detail);
    };

    window.addEventListener("ticketUpdated", handler as EventListener);

    return () => {
      window.removeEventListener("ticketUpdated", handler as EventListener);
    };
  }

  /**
   * Registra listener para sugestões de IA
   */
  onSuggestions(
    callback: (data: WebSocketEvents["suggestions"]) => void
  ) {
    const handler = (event: CustomEvent<WebSocketEvents["suggestions"]>) => {
      callback(event.detail);
    };

    window.addEventListener("suggestions", handler as EventListener);

    return () => {
      window.removeEventListener("suggestions", handler as EventListener);
    };
  }

  isConnected() {
    return this.socket?.connected || false;
  }

}

// Exportar instância única
export const websocketService = new WebSocketService();