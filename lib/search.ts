import type { Ticket } from "./tickets";

export function searchTickets(tickets: Ticket[], query: string): Ticket[] {
  const text = query.trim().toLowerCase();
  if (!text) return tickets;

  const titleMatches = tickets.filter((ticket) =>
    ticket.title.toLowerCase().startsWith(text),
  );
  if (titleMatches.length > 0) return titleMatches;

  return tickets.filter((ticket) =>
    ticket.title.toLowerCase().includes(text),
  );
}
