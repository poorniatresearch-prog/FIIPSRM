import { getSupabase } from "@/lib/supabase";
import type { Ticket, TicketPriority, TicketStatus } from "@/lib/tickets";

type TicketRow = {
  id: number | string;
  title: string;
  description: string;
  status: TicketStatus;
  priority: TicketPriority;
  assigned_to: number | string | null;
};

const ticketColumns = "id, title, description, status, priority, assigned_to";

function toTicket(row: TicketRow): Ticket {
  return {
    id: Number(row.id),
    title: row.title,
    description: row.description,
    status: row.status,
    priority: row.priority,
    assigned_to:
      row.assigned_to === null || row.assigned_to === undefined
        ? null
        : Number(row.assigned_to),
  };
}

export type User = {
  id: number;
  name: string;
};

export type Reply = {
  id: number;
  ticket_id: number;
  body: string;
  created_at: string;
};

export async function listTickets(): Promise<Ticket[]> {
  const { data, error } = await getSupabase()
    .from("tickets")
    .select(ticketColumns)
    .order("id", { ascending: true });

  if (error) throw new Error(error.message);
  return (data ?? []).map((row) => toTicket(row as TicketRow));
}

export async function getTicketById(id: number): Promise<Ticket | null> {
  const { data, error } = await getSupabase()
    .from("tickets")
    .select(ticketColumns)
    .eq("id", id)
    .maybeSingle();

  if (error) throw new Error(error.message);
  return data ? toTicket(data as TicketRow) : null;
}

export async function updateTicket(
  id: number,
  input: {
    status?: TicketStatus;
    priority?: TicketPriority;
    assigned_to?: number | null;
  },
): Promise<Ticket | null> {
  const updates: Record<string, unknown> = {};
  if (input.status !== undefined) updates.status = input.status;
  if (input.priority !== undefined) updates.priority = input.priority;
  if (input.assigned_to !== undefined) updates.assigned_to = input.assigned_to;

  const { data, error } = await getSupabase()
    .from("tickets")
    .update(updates)
    .eq("id", id)
    .select(ticketColumns)
    .maybeSingle();

  if (error) throw new Error(error.message);
  return data ? toTicket(data as TicketRow) : null;
}

export async function createTicket(input: {
  title: string;
  description: string;
  priority: TicketPriority;
}): Promise<Ticket> {
  const { data, error } = await getSupabase()
    .from("tickets")
    .insert({
      title: input.title,
      description: input.description,
      priority: input.priority,
      status: "Open",
    })
    .select(ticketColumns)
    .single();

  if (error) throw new Error(error.message);
  return toTicket(data as TicketRow);
}

export async function listUsers(): Promise<User[]> {
  const { data, error } = await getSupabase()
    .from("users")
    .select("id, name")
    .order("name", { ascending: true });

  if (error) throw new Error(error.message);
  return (data ?? []).map((row) => ({
    id: Number(row.id),
    name: String(row.name),
  }));
}

export async function listReplies(ticketId: number): Promise<Reply[]> {
  const { data, error } = await getSupabase()
    .from("replies")
    .select("id, ticket_id, body, created_at")
    .eq("ticket_id", ticketId)
    .order("created_at", { ascending: true });

  if (error) throw new Error(error.message);
  return (data ?? []).map((row) => ({
    id: Number(row.id),
    ticket_id: Number(row.ticket_id),
    body: String(row.body),
    created_at: String(row.created_at),
  }));
}

export async function createReply(input: {
  ticketId: number;
  body: string;
}): Promise<Reply> {
  const { data, error } = await getSupabase()
    .from("replies")
    .insert({
      ticket_id: input.ticketId,
      body: input.body,
    })
    .select("id, ticket_id, body, created_at")
    .single();

  if (error) throw new Error(error.message);
  return {
    id: Number(data.id),
    ticket_id: Number(data.ticket_id),
    body: data.body,
    created_at: data.created_at,
  };
}
