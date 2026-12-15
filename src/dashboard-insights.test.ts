import { describe, expect, it } from "vitest";
import { createSeed } from "./seed";
import { emptyTimeStore } from "./time-engine";
import type { TimeEntry } from "./time-engine";
import { buildOwnerReport, inRange, reportCsv, shiftDay } from "./owner-report";
import {
  buildActivity,
  buildClientBreakdown,
  scopeDashboard,
} from "./dashboard-insights";

const range = { start: "2026-12-01", end: "2026-12-31" };
const now = new Date("2026-12-15T12:00:00");
function fixture() {
  const state = createSeed();
  const ticket = state.tickets[0];
  state.tickets = [
    {
      ...ticket,
      id: "a1",
      clientId: "a",
      dueDate: "2026-12-10",
      createdAt: "2026-11-30T23:59:59",
      deliveredAt: "2026-12-11T12:00:00",
      status: "Completed",
    },
    {
      ...ticket,
      id: "a2",
      clientId: "a",
      dueDate: "2026-12-20",
      createdAt: "2026-12-01",
      deliveredAt: null,
      status: "Open",
    },
    {
      ...ticket,
      id: "b1",
      clientId: "b",
      dueDate: "2026-12-11",
      createdAt: "2026-12-31T23:59:59",
      deliveredAt: "2026-12-10T12:00:00",
      status: "Completed",
    },
    {
      ...ticket,
      id: "b2",
      clientId: "b",
      dueDate: "2026-12-01",
      createdAt: "2027-01-01T00:00:00",
      deliveredAt: null,
      status: "Open",
    },
  ];
  const payment = state.payments[0];
  state.payments = [
    {
      ...payment,
      id: "p1",
      ticketId: "a1",
      status: "Paid",
      amount: 120.25,
      paidAt: "2026-12-05T12:00:00",
    },
    {
      ...payment,
      id: "p2",
      ticketId: "b1",
      status: "Paid",
      amount: 79.75,
      paidAt: "2026-12-06T12:00:00",
    },
    {
      ...payment,
      id: "orphan",
      ticketId: "missing",
      status: "Paid",
      amount: 999,
      paidAt: "2026-12-06T12:00:00",
    },
  ];
  return state;
}

describe("Portfolio dashboard reconciliation", () => {
  it("scopes requests, payments and attendance together without changing the source", () => {
    const state = fixture();
    const store = emptyTimeStore();
    const entry: TimeEntry = {
      id: "e1",
      staffId: "staff",
      ticketId: "a1",
      startedAt: +now - 3600000,
      endedAt: +now,
      scheduledEnd: +now,
      cursor: +now,
      lastActivity: +now,
      lastHeartbeat: +now,
      status: "Ended",
      idleMinutes: 5,
      segments: [{ from: +now - 3600000, to: +now, kind: "work" }],
      flags: [],
      note: "",
      review: "Pending",
      reviewNote: "",
      correction: null,
    };
    store.entries = [entry, { ...entry, id: "e2", ticketId: "b1" }];
    const snapshot = structuredClone({ state, store });
    const scoped = scopeDashboard(state, store, "a");
    const report = buildOwnerReport(scoped.state, scoped.store, range, now);
    expect(report.due.map((t) => t.id)).toEqual(["a1", "a2"]);
    expect(report.collected).toBe(120.25);
    expect(report.created.map((t) => t.id)).toEqual(["a2"]);
    expect(report.onTimeRate).toBe(0);
    expect(report.attendance.work).toBe(3600);
    expect(report.attendance.rows.map((r) => r.entry.id)).toEqual(["e1"]);
    expect({ state, store }).toEqual(snapshot);
    expect(scopeDashboard(state, store, "").state).toBe(state);
  });

  it("places every event into exactly one interval and includes both boundary days", () => {
    const rows = buildActivity(fixture(), range);
    expect(rows.length).toBeLessThanOrEqual(12);
    expect(rows[0].start).toBe(range.start);
    expect(rows.at(-1)?.end).toBe(range.end);
    rows
      .slice(1)
      .forEach((r, i) => expect(r.start).toBe(shiftDay(rows[i].end, 1)));
    expect(rows.reduce((n, r) => n + r.created, 0)).toBe(2);
    expect(rows.reduce((n, r) => n + r.delivered, 0)).toBe(2);
    expect(rows[0].created).toBe(1);
    expect(rows.at(-1)?.created).toBe(1);
  });

  it("reconciles long ranges spanning leap day and a year boundary", () => {
    const state = fixture();
    const longRange = { start: "2023-12-31", end: "2024-03-01" };
    state.tickets[0].createdAt = "2024-02-29T23:59:59";
    state.tickets[1].createdAt = "2023-12-31T00:00:00";
    state.tickets[2].createdAt = "2024-03-01T23:59:59";
    const rows = buildActivity(state, longRange);
    expect(rows.reduce((n, r) => n + r.created, 0)).toBe(3);
    for (const t of state.tickets.filter((t) =>
      inRange(t.createdAt, longRange),
    )) {
      expect(rows.filter((r) => inRange(t.createdAt, r))).toHaveLength(1);
    }
  });

  it("keeps unknown client owners, excludes orphan payments and exposes rate sample sizes", () => {
    const state = fixture();
    const report = buildOwnerReport(state, emptyTimeStore(), range, now);
    const rows = buildClientBreakdown(state, report);
    expect(rows).toHaveLength(2);
    expect(rows.find((r) => r.id === "a")).toMatchObject({
      name: "Unknown client",
      due: 2,
      overdue: 0,
      delivered: 1,
      onTime: 0,
      rate: 0,
      collected: 120.25,
    });
    expect(rows.find((r) => r.id === "b")).toMatchObject({
      overdue: 1,
      rate: 100,
    });
    expect(rows.reduce((n, r) => n + r.collected, 0)).toBe(report.collected);
    expect(report.collected).toBe(200);
    expect(rows.reduce((n, r) => n + r.due, 0)).toBe(report.due.length);
    expect(rows.reduce((n, r) => n + r.created, 0)).toBe(report.created.length);
    expect(rows.reduce((n, r) => n + r.delivered, 0)).toBe(
      report.delivered.length,
    );
  });

  it("returns unknown rather than zero percent when no deliveries exist", () => {
    const state = fixture();
    state.tickets.forEach((t) => (t.deliveredAt = null));
    const report = buildOwnerReport(state, emptyTimeStore(), range, now);
    expect(
      buildClientBreakdown(state, report).every((r) => r.rate === null),
    ).toBe(true);
    const scoped = scopeDashboard(state, emptyTimeStore(), "nonexistent");
    const emptyReport = buildOwnerReport(
      scoped.state,
      scoped.store,
      range,
      now,
    );
    expect(buildClientBreakdown(scoped.state, emptyReport)).toEqual([]);
    state.tickets.push({
      ...state.tickets[0],
      id: "created-only",
      clientId: "c",
      createdAt: "2026-12-01T12:00:00",
      dueDate: "2027-01-01",
    });
    const withCreated = buildOwnerReport(state, emptyTimeStore(), range, now);
    expect(
      buildClientBreakdown(state, withCreated).find((r) => r.id === "c"),
    ).toMatchObject({ created: 1, due: 0, collected: 0, rate: null });
    expect(
      buildActivity(scoped.state, { start: range.start, end: range.start }),
    ).toEqual([
      { start: range.start, end: range.start, created: 0, delivered: 0 },
    ]);
  });

  it("includes the filter in CSV and neutralizes spreadsheet formulas in client names", () => {
    const state = fixture();
    const scoped = scopeDashboard(state, emptyTimeStore(), "a");
    const csv = reportCsv(
      buildOwnerReport(scoped.state, scoped.store, range, now),
      '=HYPERLINK("test")',
    );
    expect(csv).toContain('"Client filter","\'=HYPERLINK(""test"")"');
    expect(csv).toContain('"p1"');
    expect(csv).toContain('"request_created","a2"');
    expect(csv).not.toContain('"p2"');
    expect(csv).not.toContain('"orphan"');
  });
});
