import { TicketList } from "@/components/ticket-list";

export default function Home() {
  return (
    <main className="min-h-screen bg-white px-6 py-10 text-gray-900">
      <div className="mx-auto max-w-3xl">
        <h1 className="text-2xl font-semibold text-blue-600">Support Desk</h1>
        <p className="mt-2 text-sm text-gray-600">
          Report and track problems for students and staff across the college.
        </p>

        <TicketList />
      </div>
    </main>
  );
}
