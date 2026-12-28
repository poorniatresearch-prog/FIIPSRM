import { NextResponse } from "next/server";
import { getTicketById } from "../db";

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
