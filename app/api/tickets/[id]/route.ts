import { NextResponse } from "next/server";
import type { TicketPriority, TicketStatus } from "@/lib/tickets";
import { getTicketById, listUsers, updateTicket } from "../db";

const statuses: TicketStatus[] = ["Open", "In progress", "Closed"];
const priorities: TicketPriority[] = ["Low", "Medium", "High"];

export async function GET(
  _request: Request,
  { params }: { params: Promise<{ id: string }> },
) {
  const { id } = await params;

  if (!/^\d+$/.test(id)) {
    return NextResponse.json({ error: "Ticket not found" }, { status: 404 });
  }

  try {
    const ticket = await getTicketById(Number(id));
    if (!ticket) {
      return NextResponse.json({ error: "Ticket not found" }, { status: 404 });
    }
    return NextResponse.json(ticket);
  } catch (error) {
    console.error(
      `Failed to load ticket ${id}:`,
      error instanceof Error ? error.message : error,
    );
    return NextResponse.json(
      { error: "Could not load ticket" },
      { status: 500 },
    );
  }
}

export async function PATCH(
  request: Request,
  { params }: { params: Promise<{ id: string }> },
) {
  const { id } = await params;

  if (!/^\d+$/.test(id)) {
    return NextResponse.json({ error: "Ticket not found" }, { status: 404 });
  }

  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ error: "Invalid request body" }, { status: 400 });
  }

  if (typeof body !== "object" || body === null || Array.isArray(body)) {
    return NextResponse.json({ error: "Invalid request body" }, { status: 400 });
  }

  const input = body as {
    status?: unknown;
    priority?: unknown;
    assigned_to?: unknown;
  };
  const hasStatus = Object.prototype.hasOwnProperty.call(input, "status");
  const hasPriority = Object.prototype.hasOwnProperty.call(input, "priority");
  const hasAssignedTo = Object.prototype.hasOwnProperty.call(
    input,
    "assigned_to",
  );

  if (!hasStatus && !hasPriority && !hasAssignedTo) {
    return NextResponse.json(
      { error: "No changes provided" },
      { status: 400 },
    );
  }

  if (hasStatus && !statuses.includes(input.status as TicketStatus)) {
    return NextResponse.json({ error: "Invalid status" }, { status: 400 });
  }

  if (hasPriority && !priorities.includes(input.priority as TicketPriority)) {
    return NextResponse.json({ error: "Invalid priority" }, { status: 400 });
  }

  let assignedTo: number | null | undefined = undefined;
  if (hasAssignedTo) {
    if (input.assigned_to === null) {
      assignedTo = null;
    } else if (
      typeof input.assigned_to !== "number" ||
      !Number.isInteger(input.assigned_to)
    ) {
      return NextResponse.json({ error: "Unknown person" }, { status: 400 });
    } else {
      assignedTo = input.assigned_to;
    }
  }

  const ticketId = Number(id);

  try {
    if (assignedTo !== undefined && assignedTo !== null) {
      const users = await listUsers();
      if (!users.some((user) => user.id === assignedTo)) {
        return NextResponse.json({ error: "Unknown person" }, { status: 400 });
      }
    }

    const ticket = await updateTicket(ticketId, {
      status: hasStatus ? (input.status as TicketStatus) : undefined,
      priority: hasPriority ? (input.priority as TicketPriority) : undefined,
      assigned_to: assignedTo,
    });

    if (!ticket) {
      return NextResponse.json({ error: "Ticket not found" }, { status: 404 });
    }

    return NextResponse.json(ticket);
  } catch (error) {
    console.error(
      `Failed to update ticket ${id}:`,
      error instanceof Error ? error.message : error,
    );
    return NextResponse.json(
      { error: "Could not update ticket" },
      { status: 500 },
    );
  }
}
