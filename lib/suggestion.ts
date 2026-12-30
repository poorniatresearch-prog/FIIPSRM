import type { TicketPriority } from "@/lib/tickets";

export function checkSuggestion(data: unknown): TicketPriority | null {
  let candidate: unknown = data;

  if (typeof data === "object" && data !== null && "priority" in data) {
    candidate = (data as { priority?: unknown }).priority;
  }

  if (typeof candidate !== "string") return null;

  const value = candidate.trim();
  if (value === "Low" || value === "Medium" || value === "High") {
    return value;
  }
  return null;
}
