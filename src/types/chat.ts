import { Ticket, TicketMessage } from "./ticket";

export interface WebSocketEvents {
  new_message: TicketMessage;
  new_ticket: Ticket;
  ticket_updated: {
    ticketId: number;
    companyId: number;
    status?: string;
    priority?: string;
    score?: number;
    [key: string]: string | number | boolean | undefined;
  };
  suggestions: {
    ticketId: number;
    messageId: number;
    suggestions: string[];
  };
}
