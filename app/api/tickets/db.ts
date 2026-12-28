import { createClient } from "@supabase/supabase-js";
import type { Ticket, TicketPriority, TicketStatus } from "@/lib/tickets";

type TicketRow = {
  id: number | string;
  title: string;
  description: string;
  status: TicketStatus;
  priority: TicketPriority;
};

const ticketColumns = "id, title, description, status, priority";

function getSupabase() {
  const url = process.env.SUPABASE_URL;
  const secretKey = process.env.SUPABASE_SECRET_KEY;

  if (!url || !secretKey) {
    throw new Error("SUPABASE_URL or SUPABASE_SECRET_KEY is missing");
  }

  return createClient(url, secretKey, {
    auth: { persistSession: false, autoRefreshToken: false },
  });
}

function toTicket(row: TicketRow): Ticket {
  return {
    id: Number(row.id),
    title: row.title,
    description: row.description,
    status: row.status,
    priority: row.priority,
  };
}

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

export type Reply = {
  id: number;
  ticket_id: number;
  body: string;
  created_at: string;
};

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
