import type { Workspace } from "./types";
import type { TimeStore } from "./time-engine";
import { inRange, rangeDays, shiftDay } from "./owner-report";
import type { OwnerReport, ReportRange } from "./owner-report";
import { localDay } from "./operations";

// Scope source records before reporting so cards, details and exports reconcile.
export function scopeDashboard(
  state: Workspace,
  store: TimeStore,
  clientId: string,
) {
  if (!clientId) return { state, store };
  const tickets = state.tickets.filter((t) => t.clientId === clientId);
  const ids = new Set(tickets.map((t) => t.id));
  return {
    state: {
      ...state,
      tickets,
      payments: state.payments.filter((p) => ids.has(p.ticketId)),
    },
    store: {
      ...store,
      entries: store.entries.filter((e) => ids.has(e.ticketId)),
    },
  };
}

// At most twelve contiguous calendar buckets; no sampled or invented points.
export function buildActivity(state: Workspace, range: ReportRange) {
  const days = rangeDays(range);
  const size = Math.ceil(days / 12);
  const rows = Array.from({ length: Math.ceil(days / size) }, (_, i) => ({
    start: shiftDay(range.start, i * size),
    end: shiftDay(range.start, Math.min(days - 1, (i + 1) * size - 1)),
    created: 0,
    delivered: 0,
  }));
  const add = (value: string | null, key: "created" | "delivered") => {
    if (!value || !inRange(value, range)) return;
    const day = /^\d{4}-\d{2}-\d{2}$/.test(value)
      ? value
      : localDay(new Date(value));
    const index = Math.floor(
      (rangeDays({ start: range.start, end: day }) - 1) / size,
    );
    rows[index][key]++;
  };
  state.tickets.forEach((t) => {
    add(t.createdAt, "created");
    add(t.deliveredAt, "delivered");
  });
  return rows;
}

export function buildClientBreakdown(state: Workspace, report: OwnerReport) {
  const ticketById = new Map(state.tickets.map((t) => [t.id, t]));
  // Include record owners even if a profile is missing; never silently drop counts.
  const ids = new Set([
    ...report.created.map((t) => t.clientId),
    ...report.due.map((t) => t.clientId),
    ...report.delivered.map((t) => t.clientId),
    ...report.paid.map((p) => ticketById.get(p.ticketId)!.clientId),
    ...report.unpaid.map((p) => ticketById.get(p.ticketId)!.clientId),
  ]);
  return [...ids].map((id) => {
    const profile = state.profiles.find((p) => p.id === id);
    const delivered = report.delivered.filter((t) => t.clientId === id).length;
    const onTime = report.onTime.filter((t) => t.clientId === id).length;
    return {
      id,
      name: profile?.company || profile?.name || "Unknown client",
      created: report.created.filter((t) => t.clientId === id).length,
      due: report.due.filter((t) => t.clientId === id).length,
      overdue: report.overdue.filter((t) => t.clientId === id).length,
      delivered,
      onTime,
      rate: delivered ? Math.round((onTime / delivered) * 100) : null,
      collected: report.paid
        .filter((p) => ticketById.get(p.ticketId)?.clientId === id)
        .reduce((n, p) => n + p.amount, 0),
    };
  });
}
