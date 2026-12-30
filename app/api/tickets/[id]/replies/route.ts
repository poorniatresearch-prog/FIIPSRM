import { NextResponse } from "next/server";
import { createReply, getTicketById } from "@/app/api/tickets/db";
import { sendTicketAnsweredEmail } from "@/lib/email";

export async function POST(
  request: Request,
  { params }: { params: Promise<{ id: string }> },
) {
  const { id } = await params;

  if (!/^\d+$/.test(id)) {
    return NextResponse.json({ error: "Ticket not found" }, { status: 404 });
  }

  const ticketId = Number(id);

  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ error: "Invalid request body" }, { status: 400 });
  }

  const input = (body ?? {}) as { body?: unknown };
  if (typeof input.body !== "string" || input.body.trim() === "") {
    return NextResponse.json({ error: "Please enter a reply" }, { status: 400 });
  }

  try {
    const ticket = await getTicketById(ticketId);
    if (!ticket) {
      return NextResponse.json({ error: "Ticket not found" }, { status: 404 });
    }

    const reply = await createReply({
      ticketId: ticket.id,
      body: input.body.trim(),
    });

    let emailSent = true;
    try {
      await sendTicketAnsweredEmail(ticket.id, reply.body);
    } catch (emailError) {
      emailSent = false;
      console.error(
        `Failed to send email for reply on ticket ${ticket.id}:`,
        emailError instanceof Error ? emailError.message : emailError,
      );
    }

    return NextResponse.json({ ...reply, emailSent }, { status: 201 });
  } catch (error) {
    console.error(
      `Failed to create reply for ticket ${ticketId}:`,
      error instanceof Error ? error.message : error,
    );
    return NextResponse.json(
      { error: "Could not create reply" },
      { status: 500 },
    );
  }
}
