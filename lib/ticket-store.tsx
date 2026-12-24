"use client";

import { createContext, useContext, useState, type ReactNode } from "react";
import {
  tickets as initialTickets,
  type Ticket,
  type TicketPriority,
} from "@/lib/tickets";

type TicketStore = {
  tickets: Ticket[];
  addTicket: (input: {
    title: string;
    description: string;
    priority: TicketPriority;
  }) => Ticket;
};

const TicketContext = createContext<TicketStore | null>(null);

export function TicketProvider({ children }: { children: ReactNode }) {
  const [tickets, setTickets] = useState<Ticket[]>(initialTickets);

  function addTicket(input: {
    title: string;
    description: string;
    priority: TicketPriority;
  }) {
    const nextId =
      tickets.reduce((max, ticket) => Math.max(max, ticket.id), 100) + 1;
    const newTicket: Ticket = {
      id: nextId,
      title: input.title,
      description: input.description,
      priority: input.priority,
      status: "Open",
    };
    setTickets((current) => [...current, newTicket]);
    return newTicket;
  }

  return (
    <TicketContext.Provider value={{ tickets, addTicket }}>
      {children}
    </TicketContext.Provider>
  );
}

export function useTickets() {
  const context = useContext(TicketContext);
  if (!context) {
    throw new Error("useTickets must be used within a TicketProvider");
  }
  return context;
}
