"use client";

import { useState } from "react";
import { StatusBadge } from "@/components/status-badge";
import { searchTickets } from "@/lib/search";
import { tickets } from "@/lib/tickets";

export default function Home() {
  const [query, setQuery] = useState("");
  const visibleTickets = searchTickets(tickets, query);

  return (
    <main className="min-h-screen bg-white px-6 py-10 text-gray-900">
      <div className="mx-auto max-w-3xl">
        <h1 className="text-2xl font-semibold text-blue-600">Support Desk</h1>
        <p className="mt-2 text-sm text-gray-600">
          Report and track problems for students and staff across the college.
        </p>

        <input
          type="search"
          value={query}
          onChange={(event) => setQuery(event.target.value)}
          placeholder="Search tickets"
          aria-label="Search tickets"
          className="mt-6 w-full rounded-lg border border-gray-200 px-4 py-2 text-sm outline-none focus:border-blue-600"
        />

        <div className="mt-4 overflow-hidden rounded-lg border border-gray-200">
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
              {visibleTickets.length > 0 ? (
                visibleTickets.map((ticket) => (
                  <tr key={ticket.id}>
                    <td className="px-4 py-2 text-gray-500">{ticket.id}</td>
                    <td className="px-4 py-2">{ticket.title}</td>
                    <td className="px-4 py-2">
                      <StatusBadge status={ticket.status} />
                    </td>
                    <td className="px-4 py-2">{ticket.priority}</td>
                  </tr>
                ))
              ) : (
                <tr>
                  <td
                    colSpan={4}
                    className="px-4 py-6 text-center text-sm text-gray-600"
                  >
                    No tickets match your search.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>
    </main>
  );
}
