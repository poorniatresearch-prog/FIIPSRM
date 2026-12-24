import type { TicketStatus } from "@/lib/tickets";

const styles: Record<TicketStatus, string> = {
  Open: "bg-blue-600 text-white",
  "In progress": "bg-blue-50 text-blue-700 ring-1 ring-blue-200",
  Closed: "bg-white text-gray-500 ring-1 ring-gray-300",
};

export function StatusBadge({ status }: { status: TicketStatus }) {
  return (
    <span
      className={`inline-block rounded-full px-2.5 py-0.5 text-xs font-medium ${styles[status]}`}
    >
      {status}
    </span>
  );
}
