import type { Document, Payment, Profile, Ticket, Workspace } from "./types";
import { categories } from "./types";
import { localDay } from "./operations";
import type { TimeEntry, TimeStore } from "./time-engine";

export const PORTFOLIO_DATA_VERSION = "nexora-sample-2026-12-v1";
export const ADDITIONAL_REQUESTS = 1200;
const PREFIX = "portfolio-v1-";
const HOUR = 3_600_000;
const clientNames = [
  "Avery Chen",
  "Sam Rivera",
  "Morgan Ellis",
  "Casey Patel",
  "Riley Brooks",
  "Jordan Wells",
  "Cameron Park",
  "Drew Collins",
  "Reese Baker",
  "Quinn Foster",
  "Robin Hayes",
  "Skyler Lane",
  "Blair Davis",
  "Rowan Hughes",
  "Finley Cruz",
  "Harper James",
  "Emerson Cole",
  "Hayden Scott",
  "Parker Kim",
  "Sage Miller",
  "Alexis Ward",
  "Elliot Reed",
  "Dakota Ross",
  "Charlie Bell",
];
const companies = [
  "Juniper Market",
  "Harbor Learning",
  "Cedar & Clay",
  "Willow Wellness",
  "Orchard Supply",
  "Lumen Studio",
  "Meadow Travel",
  "Aster Digital",
  "Tidal Home",
  "Bramble Books",
  "Solis Fitness",
  "Ember Kitchen",
  "Acorn Consulting",
  "Copper Craft",
  "Maple Pet Care",
  "Birch Finance",
  "Coral Events",
  "Olive Apparel",
  "Sparrow Tech",
  "Summit Outdoors",
  "Moss Interiors",
  "Drift Coffee",
  "Kite Education",
  "Hearth Goods",
];
const assistants = [
  "Elena Cruz",
  "Noah Tan",
  "Priya Shah",
  "Theo Garcia",
  "Nina Flores",
  "Owen Lin",
  "Amara Lewis",
  "Leo Reyes",
  "Isla Moore",
  "Evan Santos",
  "Zoe Grant",
  "Milo Young",
];
const titles = [
  ["Inbox triage", "CRM contact cleanup", "Travel itinerary", "Meeting notes"],
  [
    "Newsletter issue",
    "Social content batch",
    "Campaign brief",
    "Content audit",
  ],
  [
    "Presentation refresh",
    "Product image edits",
    "Brand template pack",
    "Landing page mockup",
  ],
  [
    "Support inbox coverage",
    "FAQ update",
    "Order follow-up",
    "Help-center review",
  ],
  [
    "Competitor comparison",
    "Market research brief",
    "Survey summary",
    "Data cleanup",
  ],
  [
    "Website content update",
    "Form quality review",
    "Analytics tagging review",
    "Product catalog update",
  ],
];
function randomSource(seed: number) {
  return () => {
    seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0;
    return seed / 4294967296;
  };
}
const addDays = (value: number, days: number) => {
  const d = new Date(value);
  d.setDate(d.getDate() + days);
  return +d;
};
export function sampleOutput(document: Pick<Document, "name">) {
  return `NEXORA SYNTHETIC PORTFOLIO OUTPUT\n\n${document.name}\n\nThis text file is an illustrative delivery record generated for dashboard practice. It is not real client work.\n\nReview the linked request for the sample brief, dates and payment records.\n`;
}

// Additive, reproducible sample records. Existing rows and user edits are retained.
export function addPortfolioDataset(
  previous: Workspace,
  now = new Date(),
): Workspace {
  if (previous.portfolioDemo?.version === PORTFOLIO_DATA_VERSION)
    return previous;
  const state = structuredClone(previous);
  const random = randomSource(781231);
  const integer = (min: number, max: number) =>
    min + Math.floor(random() * (max - min + 1));
  const anchor = new Date(now);
  anchor.setHours(0, 0, 0, 0);
  const at = (offset: number, hour = 10) => {
    const d = new Date(anchor);
    d.setDate(d.getDate() + offset);
    d.setHours(hour, integer(0, 3) * 15, 0, 0);
    return +d;
  };
  const profileTemplate = state.profiles.find((p) => p.role === "client")!;
  const staffTemplate = state.profiles.find((p) => p.role === "staff")!;
  const addProfile = (role: "client" | "staff", index: number): Profile => ({
    ...(role === "client" ? profileTemplate : staffTemplate),
    id: `${PREFIX}${role}-${index}`,
    role,
    name: role === "client" ? clientNames[index] : assistants[index],
    company: role === "client" ? companies[index] : "Nexora",
    email: `${role}${index + 1}@demo.nexora.test`,
    bio: "Fictional profile for the Nexora portfolio dataset.",
    status: "Active",
    available: role === "staff" && index % 3 !== 0,
    autoAssign: false,
    skillLevel: index % 3 === 0 ? "Medium" : "Hard",
    skills:
      role === "staff"
        ? categories.filter((_, i) => (i + index) % 3 !== 0)
        : [],
  });
  for (const [role, target] of [
    ["client", 24],
    ["staff", 12],
  ] as const) {
    const missing = Math.max(
      0,
      target - state.profiles.filter((p) => p.role === role).length,
    );
    for (let i = 0; i < missing; i++) state.profiles.push(addProfile(role, i));
  }
  const clients = state.profiles
    .filter((p) => p.role === "client")
    .slice(0, 24);
  const staff = state.profiles.filter(
    (p) => p.role === "staff" && p.status === "Active",
  );
  let number = Math.max(3999, ...state.tickets.map((t) => t.number));
  const existingIds = new Set(state.tickets.map((t) => t.id));
  for (let i = 0; i < ADDITIONAL_REQUESTS; i++) {
    const id = `${PREFIX}request-${i + 1}`;
    const offset = -1 - Math.floor(365 * Math.pow(random(), 1.3));
    const created = at(offset, integer(8, 14));
    const categoryIndex = integer(0, categories.length - 1);
    const category = categories[categoryIndex];
    const client =
      clients[Math.floor(Math.pow(random(), 1.4) * clients.length)];
    const difficulty =
      random() < 0.2 ? "Hard" : random() < 0.65 ? "Medium" : "Easy";
    const candidates = staff.filter(
      (p) =>
        p.skills.includes(category) &&
        (difficulty !== "Hard" || p.skillLevel === "Hard"),
    );
    const assignee = candidates[integer(0, candidates.length - 1)];
    const unassigned = offset >= -5 && random() < 0.15;
    const lead =
      difficulty === "Hard"
        ? integer(8, 12)
        : difficulty === "Medium"
          ? integer(5, 8)
          : integer(3, 5);
    const due = new Date(addDays(created, lead));
    const late =
      random() <
      0.17 + (difficulty === "Hard" ? 0.12 : 0) + (offset > -90 ? 0.04 : 0);
    const planned = new Date(
      addDays(
        created,
        Math.max(3, lead + (late ? integer(1, 4) : -integer(0, 2))),
      ),
    );
    planned.setHours(16, 0, 0, 0);
    const blocked =
      unassigned ||
      (-offset < 28 && random() < 0.2) ||
      (-offset < 60 && random() < 0.025);
    const delivered = !blocked && +planned < +now ? +planned : null;
    const completed =
      delivered !== null &&
      (+now - delivered > 14 * 24 * HOUR ||
        (+now - delivered > 2 * 24 * HOUR && random() < 0.88));
    const budget =
      (difficulty === "Hard" ? 400 : difficulty === "Medium" ? 200 : 100) +
      integer(0, 10) * 25;
    const ticket: Ticket = {
      id,
      number: ++number,
      clientId: client.id,
      assigneeId: unassigned ? null : assignee.id,
      title: `${titles[categoryIndex][integer(0, 3)]} · ${localDay(new Date(created))}`,
      description: "Synthetic brief: prepare output for client review.",
      category,
      difficulty,
      budget,
      createdAt: new Date(created).toISOString(),
      dueDate: localDay(due),
      deliveredAt:
        delivered === null ? null : new Date(delivered).toISOString(),
      status: completed
        ? "Completed"
        : delivered
          ? "In review"
          : unassigned
            ? "Open"
            : "In progress",
      rating: completed
        ? random() < 0.65
          ? 5
          : random() < 0.85
            ? 4
            : 3
        : null,
      feedback: completed ? "Synthetic client acceptance." : "",
    };
    // Existing namespaced rows can only come from a partially applied older load.
    if (existingIds.has(id)) continue;
    state.tickets.push(ticket);
    if (!unassigned) {
      const payments: Payment[] = [
        {
          id: `${PREFIX}deposit-${i + 1}`,
          ticketId: id,
          amount: budget / 2,
          description: "Sample project deposit",
          status: "Paid",
          createdAt: new Date(created + HOUR / 2).toISOString(),
          paidAt: new Date(created + 2 * HOUR).toISOString(),
        },
      ];
      const balanceCreated = addDays(created, 1);
      if (balanceCreated < +now) {
        const paid = !blocked && balanceCreated + 12 * HOUR < +now;
        payments.push({
          id: `${PREFIX}balance-${i + 1}`,
          ticketId: id,
          amount: budget / 2,
          description: "Sample project balance",
          status: paid ? "Paid" : random() < 0.55 ? "Verified" : "Pending",
          createdAt: new Date(balanceCreated).toISOString(),
          paidAt: paid
            ? new Date(balanceCreated + 12 * HOUR).toISOString()
            : null,
        });
      }
      state.payments.push(...payments);
      if (i % 3 === 0) {
        state.messages.push({
          id: `${PREFIX}brief-${i + 1}`,
          ticketId: id,
          senderId: client.id,
          text: "Sample brief: please confirm the scope and review the agreed delivery date.",
          createdAt: new Date(created + HOUR).toISOString(),
          system: false,
        });
        state.messages.push({
          id: `${PREFIX}reply-${i + 1}`,
          ticketId: id,
          senderId: assignee.id,
          text: "Sample reply: scope confirmed. I will prepare the output and share a quality check.",
          createdAt: new Date(created + 3 * HOUR).toISOString(),
          system: false,
        });
      }
      if (delivered !== null) {
        const document: Document = {
          id: `${PREFIX}output-${i + 1}`,
          ownerId: assignee.id,
          ticketId: id,
          name: `Sample-output-NX-${ticket.number}.txt`,
          size: 0,
          type: "text/plain",
          path: `portfolio-output/${id}`,
          createdAt: new Date(delivered - HOUR).toISOString(),
          reviewed: completed,
          isOutput: true,
        };
        document.size = new TextEncoder().encode(sampleOutput(document)).length;
        state.documents.push(document);
      }
      if (i % 8 === 0) {
        const start = addDays(created, 1);
        const conflict = state.appointments.some(
          (a) =>
            (a.clientId === client.id || a.staffId === assignee.id) &&
            start < Date.parse(a.end) &&
            start + HOUR / 2 > Date.parse(a.start),
        );
        if (!conflict)
          state.appointments.push({
            id: `${PREFIX}call-${i + 1}`,
            clientId: client.id,
            staffId: assignee.id,
            title: "Sample project check-in",
            start: new Date(start).toISOString(),
            end: new Date(start + HOUR / 2).toISOString(),
            notes: "Fictional appointment for portfolio practice.",
            status: start < +now && i % 40 === 0 ? "No-show" : "Scheduled",
          });
      }
    }
    state.audit.push({
      id: `${PREFIX}created-${i + 1}`,
      actorId: client.id,
      ticketId: id,
      text: "Created sample request",
      createdAt: ticket.createdAt,
    });
  }
  state.tickets.sort((a, b) => b.createdAt.localeCompare(a.createdAt));
  state.messages.sort((a, b) => a.createdAt.localeCompare(b.createdAt));
  state.portfolioDemo = {
    version: PORTFOLIO_DATA_VERSION,
    anchor: now.toISOString(),
    addedRequests: ADDITIONAL_REQUESTS,
  };
  return state;
}

// Historical sessions only: no running timers, no overlapping sessions per VA.
export function addPortfolioAttendance(
  previous: TimeStore,
  workspace: Workspace,
): TimeStore {
  if (
    !workspace.portfolioDemo ||
    previous.portfolioDemoVersion === PORTFOLIO_DATA_VERSION
  )
    return previous;
  const store = structuredClone(previous);
  const now = Date.parse(workspace.portfolioDemo.anchor);
  const random = randomSource(971122);
  const occupied = new Map<string, { from: number; to: number }[]>();
  for (const entry of store.entries) {
    const list = occupied.get(entry.staffId) || [];
    list.push({ from: entry.startedAt, to: entry.endedAt ?? now });
    occupied.set(entry.staffId, list);
  }
  const tickets = workspace.tickets
    .filter((t) => t.id.startsWith(PREFIX) && t.assigneeId)
    .sort((a, b) => a.createdAt.localeCompare(b.createdAt));
  for (let i = 0; i < tickets.length; i++) {
    const ticket = tickets[i];
    // Seed a representative attendance subset, not a fictional full payroll.
    if (i % 2) continue;
    const staffId = ticket.assigneeId!;
    const duration = ((4 + Math.floor(random() * 8)) * HOUR) / 4;
    const cursor = new Date(addDays(Date.parse(ticket.createdAt), 1));
    cursor.setHours(9, 0, 0, 0);
    const limit = Math.min(
      ticket.deliveredAt ? Date.parse(ticket.deliveredAt) - HOUR : now,
      now,
    );
    const list = occupied.get(staffId) || [];
    let start = +cursor;
    for (
      let attempt = 0;
      attempt < 40 && start + duration <= limit;
      attempt++
    ) {
      const d = new Date(start);
      if (
        d.getDay() === 0 ||
        d.getDay() === 6 ||
        d.getHours() + duration / HOUR > 17
      ) {
        d.setDate(d.getDate() + 1);
        d.setHours(9, 0, 0, 0);
        start = +d;
        continue;
      }
      if (list.some((s) => start < s.to && start + duration > s.from)) {
        start += HOUR / 2;
        continue;
      }
      const end = start + duration;
      const flagged = random() < 0.09;
      const segments: TimeEntry["segments"] = [];
      let segmentStart = start;
      if (duration >= 2 * HOUR && random() < 0.4) {
        segments.push(
          { from: start, to: start + HOUR, kind: "work" },
          { from: start + HOUR, to: start + HOUR * 1.25, kind: "break" },
        );
        segmentStart = start + HOUR * 1.25;
      }
      const workEnd = flagged ? end - HOUR / 4 : end;
      segments.push({ from: segmentStart, to: workEnd, kind: "work" });
      if (flagged)
        segments.push({ from: workEnd, to: end, kind: "unverified" });
      const recent = now - end < 14 * 24 * HOUR;
      const entry: TimeEntry = {
        id: `${PREFIX}time-${ticket.id}`,
        staffId,
        ticketId: ticket.id,
        startedAt: start,
        endedAt: end,
        scheduledEnd: end,
        cursor: end,
        lastActivity: end,
        lastHeartbeat: end,
        status: "Ended",
        idleMinutes: 5,
        segments,
        flags: flagged ? ["Sample connection gap"] : [],
        note: "Synthetic session; not payroll evidence.",
        review: recent
          ? flagged
            ? "Changes requested"
            : "Pending"
          : "Approved",
        reviewNote: recent
          ? flagged
            ? "Sample: clarify the connection gap."
            : ""
          : "Sample review completed.",
        correction: null,
      };
      store.entries.push(entry);
      list.push({ from: start, to: end });
      occupied.set(staffId, list);
      break;
    }
  }
  store.entries.sort((a, b) => b.startedAt - a.startedAt);
  store.portfolioDemoVersion = PORTFOLIO_DATA_VERSION;
  return store;
}
