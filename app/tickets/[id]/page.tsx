import Link from "next/link";
import { connection } from "next/server";
import { Suspense } from "react";
import { TicketDetail } from "@/components/ticket-detail";
import {
  getTicketById,
  listReplies,
  listUsers,
  type Reply,
  type User,
} from "@/app/api/tickets/db";
import type { Ticket } from "@/lib/tickets";

async function TicketFromDatabase({ id }: { id: string }) {
  await connection();

  if (!/^\d+$/.test(id)) {
    return <TicketDetail ticket={null} users={[]} replies={[]} />;
  }

  let ticket: Ticket | null = null;
  let users: User[] = [];
  let replies: Reply[] = [];
  let failed = false;

  try {
    ticket = await getTicketById(Number(id));
    if (ticket) {
      [users, replies] = await Promise.all([
        listUsers(),
        listReplies(ticket.id),
      ]);
    }
  } catch (error) {
    failed = true;
    console.error(
      `Failed to load ticket ${id}:`,
      error instanceof Error ? error.message : error,
    );
  }

  if (failed) {
    return (
      <main className="min-h-screen bg-white px-6 py-10 text-gray-900">
        <div className="mx-auto max-w-3xl">
          <h1 className="text-2xl font-semibold text-blue-600">
            Could not load this ticket. Please try again.
          </h1>
          <Link
            href="/"
            className="mt-6 inline-block text-sm font-medium text-blue-600 hover:underline"
          >
            Back to list
          </Link>
        </div>
      </main>
    );
  }

  return <TicketDetail ticket={ticket} users={users} replies={replies} />;
}

export default async function TicketPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;

  return (
    <Suspense
      fallback={
        <main className="min-h-screen bg-white px-6 py-10 text-gray-900">
          <div className="mx-auto max-w-3xl">
            <p className="text-sm text-gray-600">Loading ticket...</p>
          </div>
        </main>
      }
    >
      <TicketFromDatabase id={id} />
    </Suspense>
  );
}
