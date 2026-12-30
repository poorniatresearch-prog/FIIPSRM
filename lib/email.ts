import nodemailer from "nodemailer";
import type { Ticket } from "@/lib/tickets";

function createMailer() {
  const user = process.env.GMAIL_USER;
  const pass = process.env.GMAIL_APP_PASSWORD;
  const notifyEmail = process.env.NOTIFY_EMAIL;

  if (!user || !pass || !notifyEmail) {
    throw new Error("GMAIL_USER, GMAIL_APP_PASSWORD or NOTIFY_EMAIL is missing");
  }

  const transporter = nodemailer.createTransport({
    service: "gmail",
    auth: {
      user,
      pass,
    },
  });

  return { transporter, from: user, to: notifyEmail };
}

export async function sendTicketRaisedEmail(ticket: Ticket): Promise<void> {
  const { transporter, from, to } = createMailer();

  await transporter.sendMail({
    from,
    to,
    subject: `Ticket ${ticket.id} raised`,
    text: [
      `Title: ${ticket.title}`,
      `Priority: ${ticket.priority}`,
      `Description: ${ticket.description}`,
    ].join("\n"),
  });
}

export async function sendTicketAnsweredEmail(
  ticketId: number,
  replyBody: string,
): Promise<void> {
  const { transporter, from, to } = createMailer();

  await transporter.sendMail({
    from,
    to,
    subject: `Ticket ${ticketId} answered`,
    text: replyBody,
  });
}
