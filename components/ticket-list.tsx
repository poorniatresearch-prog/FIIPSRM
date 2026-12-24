"use client";

import Link from "next/link";
import { useState } from "react";
import { StatusBadge } from "@/components/status-badge";
import { useTickets } from "@/lib/ticket-store";
import type { TicketStatus } from "@/lib/tickets";

type StatusFilter = "All" | TicketStatus;

const statusFilters: StatusFilter[] = ["All", "Open", "In progress", "Closed"];

export function TicketList() {
  const { tickets } = useTickets();
  const [search, setSearch] = useState("");
  const [status, setStatus] = useState<StatusFilter>("All");

  const query = search.trim().toLowerCase();
  const filtered = tickets.filter((ticket) => {
    const matchesSearch = ticket.title.toLowerCase().includes(query);
    const matchesStatus = status === "All" || ticket.status === status;
    return matchesSearch && matchesStatus;
  });

  return (
    <>
      <div className="mt-6 flex flex-col gap-3 sm:flex-row">
        <input
          type="search"
          value={search}
          onChange={(event) => setSearch(event.target.value)}
          placeholder="Search by title"
          aria-label="Search tickets by title"
          className="w-full rounded-lg border border-gray-300 px-3 py-2 text-sm text-gray-900 placeholder:text-gray-400 focus:border-blue-600 focus:outline-none"
        />
        <select
          value={status}
          onChange={(event) => setStatus(event.target.value as StatusFilter)}
          aria-label="Filter tickets by status"
          className="w-full rounded-lg border border-gray-300 bg-white px-3 py-2 text-sm text-gray-900 focus:border-blue-600 focus:outline-none sm:w-44"
        >
          {statusFilters.map((option) => (
            <option key={option} value={option}>
              {option}
            </option>
          ))}
        </select>
      </div>

      {filtered.length === 0 ? (
        <p className="mt-6 rounded-lg border border-gray-200 px-4 py-6 text-center text-sm text-gray-600">
          No tickets match your search
        </p>
      ) : (
        <div className="mt-6 overflow-hidden rounded-lg border border-gray-200">
          <table className="w-full text-left text-sm">
            <thead className="bg-blue-600 text-white">
              <tr>
                <th className="px-4 py-2 font-medium">ID</th>
                <th className="px-4 py-2 font-medium">Title</th>
                <th className="px-4 py-2 font-medium">Status</th>
                <th className="px-4 py-2 font-medium">Priority</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-200">
              {filtered.map((ticket) => (
                <tr key={ticket.id}>
                  <td className="px-4 py-2 text-gray-500">{ticket.id}</td>
                  <td className="px-4 py-2">
                    <Link
                      href={`/tickets/${ticket.id}`}
                      className="text-blue-600 hover:underline"
                    >
                      {ticket.title}
                    </Link>
                  </td>
                  <td className="px-4 py-2">
                    <StatusBadge status={ticket.status} />
                  </td>
                  <td className="px-4 py-2">{ticket.priority}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </>
  );
}
