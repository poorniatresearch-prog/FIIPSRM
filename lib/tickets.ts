export type TicketStatus = "Open" | "In progress" | "Closed";

export type TicketPriority = "Low" | "Medium" | "High";

export type Ticket = {
  id: number;
  title: string;
  description: string;
  status: TicketStatus;
  priority: TicketPriority;
  assigned_to?: number | null;
};

export const tickets: Ticket[] = [
  {
    id: 101,
    title: "WiFi not working in Library",
    description:
      "Students cannot connect to the campus WiFi on the second floor of the library.",
    status: "Open",
    priority: "High",
  },
  {
    id: 102,
    title: "Projector broken in Lab 3",
    description:
      "The projector in Lab 3 does not turn on and shows no signal during lectures.",
    status: "In progress",
    priority: "High",
  },
  {
    id: 103,
    title: "Printer out of paper",
    description:
      "The shared printer near the main office keeps showing a paper jam warning.",
    status: "Open",
    priority: "Medium",
  },
  {
    id: 104,
    title: "Lab computer won't start",
    description:
      "Computer 12 in the main computer lab does not power on after the weekend.",
    status: "Closed",
    priority: "Low",
  },
  {
    id: 105,
    title: "Login page slow",
    description:
      "The student portal login page takes a long time to load in the morning.",
    status: "In progress",
    priority: "Medium",
  },
];
