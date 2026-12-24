import Link from "next/link";
import { StatusBadge } from "@/components/status-badge";
import { tickets } from "@/lib/tickets";

export default async function TicketPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  const ticket = tickets.find((item) => String(item.id) === id);

  if (!ticket) {
    return (
      <main className="min-h-screen bg-white px-6 py-10 text-gray-900">
        <div className="mx-auto max-w-3xl">
          <h1 className="text-2xl font-semibold text-blue-600">
            Ticket not found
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

  return (
    <main className="min-h-screen bg-white px-6 py-10 text-gray-900">
      <div className="mx-auto max-w-3xl">
        <Link
          href="/"
          className="text-sm font-medium text-blue-600 hover:underline"
        >
          Back to list
        </Link>

        <h1 className="mt-4 text-2xl font-semibold text-blue-600">
          {ticket.title}
        </h1>

        <div className="mt-6 rounded-lg border border-gray-200 p-4">
          <dl className="grid gap-4 text-sm sm:grid-cols-2">
            <div>
              <dt className="text-gray-500">Status</dt>
              <dd className="mt-1">
                <StatusBadge status={ticket.status} />
              </dd>
            </div>
            <div>
              <dt className="text-gray-500">Priority</dt>
              <dd className="mt-1 font-bold">{ticket.priority}</dd>
            </div>
          </dl>
          <div className="mt-4 border-t border-gray-200 pt-4 text-sm">
            <p className="text-gray-500">Description</p>
            <p className="mt-1">{ticket.description}</p>
          </div>
        </div>
      </div>
    </main>
  );
}
