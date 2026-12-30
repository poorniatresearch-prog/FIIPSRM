"use client";

import Link from "next/link";
import { useState, type FormEvent } from "react";
import { StatusBadge } from "@/components/status-badge";
import type { Reply, User } from "@/app/api/tickets/db";
import type {
  Ticket,
  TicketPriority,
  TicketStatus,
} from "@/lib/tickets";

const statuses: TicketStatus[] = ["Open", "In progress", "Closed"];
const priorities: TicketPriority[] = ["Low", "Medium", "High"];

type TicketDetailProps = {
  ticket: Ticket | null;
  users: User[];
  replies: Reply[];
};

export function TicketDetail({ ticket, users, replies }: TicketDetailProps) {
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
    <TicketEditor key={ticket.id} ticket={ticket} users={users} replies={replies} />
  );
}

function TicketEditor({
  ticket,
  users,
  replies,
}: {
  ticket: Ticket;
  users: User[];
  replies: Reply[];
}) {
  const [status, setStatus] = useState<TicketStatus>(ticket.status);
  const [priority, setPriority] = useState<TicketPriority>(ticket.priority);
  const [assignedTo, setAssignedTo] = useState<string>(
    ticket.assigned_to === null || ticket.assigned_to === undefined
      ? ""
      : String(ticket.assigned_to),
  );
  const [saving, setSaving] = useState(false);
  const [saveMessage, setSaveMessage] = useState("");
  const [saveError, setSaveError] = useState("");

  const [replyBody, setReplyBody] = useState("");
  const [replyList, setReplyList] = useState<Reply[]>(replies);
  const [sending, setSending] = useState(false);
  const [replyMessage, setReplyMessage] = useState("");
  const [replyError, setReplyError] = useState("");

  const [suggesting, setSuggesting] = useState(false);
  const [suggestion, setSuggestion] = useState<TicketPriority | null>(null);
  const [suggestMessage, setSuggestMessage] = useState("");
  const [suggestError, setSuggestError] = useState("");

  async function handleSave(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setSaveMessage("");
    setSaveError("");
    setSaving(true);

    try {
      const response = await fetch(`/api/tickets/${ticket.id}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          status,
          priority,
          assigned_to: assignedTo === "" ? null : Number(assignedTo),
        }),
      });
      const data = await response.json().catch(() => null);

      if (!response.ok) {
        setSaveError(data?.error ?? "Could not save changes. Please try again.");
        return;
      }

      if (data) {
        setStatus(data.status);
        setPriority(data.priority);
        setAssignedTo(
          data.assigned_to === null || data.assigned_to === undefined
            ? ""
            : String(data.assigned_to),
        );
      }
      setSaveMessage("Changes saved.");
    } catch {
      setSaveError("Could not save changes. Please try again.");
    } finally {
      setSaving(false);
    }
  }

  async function handleReply(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setReplyMessage("");
    setReplyError("");

    if (replyBody.trim() === "") {
      setReplyError("Please enter a reply.");
      return;
    }

    setSending(true);
    try {
      const response = await fetch(`/api/tickets/${ticket.id}/replies`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ body: replyBody }),
      });
      const data = await response.json().catch(() => null);

      if (!response.ok) {
        setReplyError(data?.error ?? "Could not send reply. Please try again.");
        return;
      }

      setReplyList((current) => [
        ...current,
        {
          id: Number(data.id),
          ticket_id: Number(data.ticket_id),
          body: String(data.body),
          created_at: String(data.created_at),
        },
      ]);
      setReplyBody("");
      if (data.emailSent === false) {
        setReplyMessage(
          "Reply saved, but the notification email could not be sent.",
        );
      } else {
        setReplyMessage("Reply sent.");
      }
    } catch {
      setReplyError("Could not send reply. Please try again.");
    } finally {
      setSending(false);
    }
  }

  async function handleSuggest() {
    setSuggestion(null);
    setSuggestMessage("");
    setSuggestError("");
    setSuggesting(true);

    try {
      const response = await fetch(`/api/tickets/${ticket.id}/suggest`, {
        method: "POST",
      });
      const data = await response.json().catch(() => null);

      if (!response.ok) {
        setSuggestError(
          data?.error ?? "Could not get an AI suggestion. Please try again.",
        );
        return;
      }

      if (
        data?.priority === "Low" ||
        data?.priority === "Medium" ||
        data?.priority === "High"
      ) {
        setSuggestion(data.priority);
      } else {
        setSuggestMessage(
          "The AI did not return a usable priority. Please choose one yourself.",
        );
      }
    } catch {
      setSuggestError("Could not get an AI suggestion. Please try again.");
    } finally {
      setSuggesting(false);
    }
  }

  function useSuggestion() {
    if (!suggestion) return;
    setPriority(suggestion);
    setSuggestion(null);
    setSuggestMessage(
      `Suggestion used: ${suggestion}. Click Save changes to keep it.`,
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

        <form
          onSubmit={handleSave}
          className="mt-6 rounded-lg border border-gray-200 p-4 text-sm"
        >
          <div className="grid gap-4 sm:grid-cols-3">
            <div>
              <label htmlFor="ticket-status" className="block text-gray-600">
                Status
              </label>
              <select
                id="ticket-status"
                value={status}
                onChange={(event) =>
                  setStatus(event.target.value as TicketStatus)
                }
                className="mt-1 w-full rounded-lg border border-gray-300 bg-white px-3 py-2 text-gray-900 focus:border-blue-600 focus:outline-none"
              >
                {statuses.map((option) => (
                  <option key={option} value={option}>
                    {option}
                  </option>
                ))}
              </select>
              <div className="mt-2">
                <StatusBadge status={status} />
              </div>
            </div>

            <div>
              <label htmlFor="ticket-priority" className="block text-gray-600">
                Priority
              </label>
              <select
                id="ticket-priority"
                value={priority}
                onChange={(event) =>
                  setPriority(event.target.value as TicketPriority)
                }
                className="mt-1 w-full rounded-lg border border-gray-300 bg-white px-3 py-2 text-gray-900 focus:border-blue-600 focus:outline-none"
              >
                {priorities.map((option) => (
                  <option key={option} value={option}>
                    {option}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label htmlFor="ticket-assignee" className="block text-gray-600">
                Assigned to
              </label>
              <select
                id="ticket-assignee"
                value={assignedTo}
                onChange={(event) => setAssignedTo(event.target.value)}
                className="mt-1 w-full rounded-lg border border-gray-300 bg-white px-3 py-2 text-gray-900 focus:border-blue-600 focus:outline-none"
              >
                <option value="">Nobody</option>
                {users.map((user) => (
                  <option key={user.id} value={String(user.id)}>
                    {user.name}
                  </option>
                ))}
              </select>
            </div>
          </div>

          <div className="mt-4 flex flex-wrap items-center gap-3">
            <button
              type="submit"
              disabled={saving}
              className="rounded-lg bg-blue-600 px-4 py-2 font-medium text-white hover:bg-blue-700 disabled:opacity-60"
            >
              {saving ? "Saving..." : "Save changes"}
            </button>
            <button
              type="button"
              onClick={handleSuggest}
              disabled={suggesting}
              className="rounded-lg border border-blue-600 px-4 py-2 font-medium text-blue-600 hover:bg-blue-50 disabled:opacity-60"
            >
              {suggesting ? "Suggesting..." : "Suggest"}
            </button>
            {saveMessage && (
              <p className="font-medium text-blue-600">{saveMessage}</p>
            )}
            {saveError && <p className="font-medium text-red-600">{saveError}</p>}
          </div>

          {suggestMessage && (
            <p className="mt-3 text-gray-600">{suggestMessage}</p>
          )}
          {suggestError && (
            <p className="mt-3 font-medium text-red-600">{suggestError}</p>
          )}
          {suggestion && (
            <div className="mt-3 flex flex-wrap items-center gap-3 rounded-lg border border-gray-200 px-3 py-2">
              <span>
                Suggested priority: <strong>{suggestion}</strong>
              </span>
              <button
                type="button"
                onClick={useSuggestion}
                className="rounded-lg bg-blue-600 px-3 py-1.5 text-xs font-medium text-white hover:bg-blue-700"
              >
                Use
              </button>
            </div>
          )}

          <div className="mt-4 border-t border-gray-200 pt-4 text-sm">
            <p className="text-gray-500">Description</p>
            <p className="mt-1">{ticket.description}</p>
          </div>
        </form>

        <section className="mt-6 rounded-lg border border-gray-200 p-4 text-sm">
          <h2 className="text-lg font-semibold text-blue-600">Replies</h2>

          <form onSubmit={handleReply} className="mt-3">
            <label htmlFor="reply-body" className="block text-gray-600">
              Reply
            </label>
            <textarea
              id="reply-body"
              rows={3}
              value={replyBody}
              onChange={(event) => setReplyBody(event.target.value)}
              className="mt-1 w-full rounded-lg border border-gray-300 px-3 py-2 text-gray-900 focus:border-blue-600 focus:outline-none"
            />
            <div className="mt-2 flex flex-wrap items-center gap-3">
              <button
                type="submit"
                disabled={sending}
                className="rounded-lg bg-blue-600 px-4 py-2 font-medium text-white hover:bg-blue-700 disabled:opacity-60"
              >
                {sending ? "Sending..." : "Send"}
              </button>
              {replyMessage && (
                <p className="font-medium text-blue-600">{replyMessage}</p>
              )}
              {replyError && (
                <p className="font-medium text-red-600">{replyError}</p>
              )}
            </div>
          </form>

          {replyList.length === 0 ? (
            <p className="mt-4 text-gray-600">No replies yet.</p>
          ) : (
            <ul className="mt-4 space-y-3">
              {replyList.map((reply) => (
                <li
                  key={reply.id}
                  className="rounded-lg border border-gray-200 p-3"
                >
                  <p className="whitespace-pre-wrap">{reply.body}</p>
                  <p className="mt-2 text-xs text-gray-500">
                    {new Date(reply.created_at).toLocaleString()}
                  </p>
                </li>
              ))}
            </ul>
          )}
        </section>
      </div>
    </main>
  );
}
