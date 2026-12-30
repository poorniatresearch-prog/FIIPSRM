import { NextResponse } from "next/server";
import { sendTicketRaisedEmail } from "@/lib/email";
import type { TicketPriority } from "@/lib/tickets";
import { createTicket, listTickets } from "./db";

const priorities: TicketPriority[] = ["Low", "Medium", "High"];

export async function GET() {
  try {
    const tickets = await listTickets();
    return NextResponse.json(tickets);
  } catch (error) {
    console.error(
      "Failed to load tickets:",
      error instanceof Error ? error.message : error,
    );
    return NextResponse.json(
      { error: "Could not load tickets" },
      { status: 500 },
    );
  }
}

export async function POST(request: Request) {
  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ error: "Invalid request body" }, { status: 400 });
  }

  const input = (body ?? {}) as {
    title?: unknown;
    description?: unknown;
    priority?: unknown;
  };

  if (typeof input.title !== "string" || input.title.trim() === "") {
    return NextResponse.json({ error: "Please enter a title" }, { status: 400 });
  }

  if (!priorities.includes(input.priority as TicketPriority)) {
    return NextResponse.json({ error: "Invalid priority" }, { status: 400 });
  }

  const title = input.title.trim();
  const description = typeof input.description === "string" ? input.description : "";
  const priority = input.priority as TicketPriority;

  try {
    const ticket = await createTicket({ title, description, priority });

    try {
      await sendTicketRaisedEmail(ticket);
    } catch (emailError) {
      console.error(
        `Failed to send email for ticket ${ticket.id}:`,
        emailError instanceof Error ? emailError.message : emailError,
      );
    }

    return NextResponse.json(ticket, { status: 201 });
  } catch (error) {
    console.error(
      "Failed to create ticket:",
      error instanceof Error ? error.message : error,
    );
    return NextResponse.json(
      { error: "Could not create ticket" },
      { status: 500 },
    );
  }
}
