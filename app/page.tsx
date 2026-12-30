import Link from "next/link";
import { connection } from "next/server";
import { Suspense } from "react";
import { TicketList } from "@/components/ticket-list";
import { listTickets } from "@/app/api/tickets/db";
import type { Ticket } from "@/lib/tickets";

async function TicketsFromDatabase() {
  await connection();

  let tickets: Ticket[];
  try {
    tickets = await listTickets();
  } catch (error) {
    console.error(
      "Failed to load tickets:",
      error instanceof Error ? error.message : error,
    );
    return (
      <p className="mt-6 rounded-lg border border-gray-200 px-4 py-6 text-center text-sm text-gray-600">
        Could not load tickets. Please try again.
      </p>
    );
  }

  return <TicketList tickets={tickets} />;
}

export default function Home() {
  return (
    <main className="min-h-screen bg-white px-6 py-10 text-gray-900">
      <div className="mx-auto max-w-3xl">
        <div className="flex flex-wrap items-start justify-between gap-4">
          <div>
            <h1 className="text-2xl font-semibold text-blue-600">
              Support Desk
            </h1>
            <p className="mt-2 text-sm text-gray-600">
              Report and track problems for students and staff across the
              college.
            </p>
          </div>
          <div className="flex shrink-0 gap-2">
            <Link
              href="/settings"
              className="rounded-lg border border-gray-200 px-4 py-2 text-sm font-medium text-blue-600 hover:bg-blue-50"
            >
              Settings
            </Link>
            <Link
              href="/tickets/new"
              className="rounded-lg bg-blue-600 px-4 py-2 text-sm font-medium text-white hover:bg-blue-700"
            >
              New Ticket
            </Link>
          </div>
        </div>

        <Suspense
          fallback={
            <p className="mt-6 rounded-lg border border-gray-200 px-4 py-6 text-center text-sm text-gray-600">
              Loading tickets...
            </p>
          }
        >
          <TicketsFromDatabase />
        </Suspense>
      </div>
    </main>
  );
}
