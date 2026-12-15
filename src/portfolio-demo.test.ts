import { describe, expect, it } from "vitest";
import { createReportingDemo } from "./reporting-demo";
import { createSeed } from "./seed";
import {
  ADDITIONAL_REQUESTS,
  addPortfolioAttendance,
  addPortfolioDataset,
} from "./portfolio-demo";
import { emptyTimeStore } from "./time-engine";
import {
  DEMO_BACKUP_KEY,
  DEMO_DATA_KEY,
  DEMO_TIME_KEY,
  prepareDemoStorage,
} from "./demo-storage";
import { buildOwnerReport, presetRange } from "./owner-report";

const now = new Date("2026-12-16T12:00:00+08:00");
const prefix = "portfolio-v1-";
function memoryStorage() {
  const values = new Map<string, string>();
  return {
    values,
    getItem: (key: string) => values.get(key) ?? null,
    setItem: (key: string, value: string) => {
      values.set(key, value);
    },
    removeItem: (key: string) => {
      values.delete(key);
    },
  };
}
describe("Synthetic portfolio dataset", () => {
  it("is repeatable at a fixed anchor and gives every month and client meaningful records", () => {
    const state = createReportingDemo(now);
    expect(state).toEqual(createReportingDemo(now));
    expect(state.tickets.filter((t) => t.id.startsWith(prefix))).toHaveLength(
      ADDITIONAL_REQUESTS,
    );
    expect(state.profiles.filter((p) => p.role === "client")).toHaveLength(24);
    expect(state.profiles.filter((p) => p.role === "staff")).toHaveLength(12);
    const months = new Set(state.tickets.map((t) => t.createdAt.slice(0, 7)));
    expect(months.size).toBeGreaterThanOrEqual(12);
    for (const c of state.profiles.filter((p) => p.role === "client"))
      expect(
        state.tickets.filter((t) => t.clientId === c.id).length,
      ).toBeGreaterThan(5);
    const current = buildOwnerReport(
      state,
      emptyTimeStore(),
      presetRange("monthToDate", now),
      now,
    );
    const previous = buildOwnerReport(
      state,
      emptyTimeStore(),
      presetRange("lastMonth", now),
      now,
    );
    expect(current.delivered.length).toBeGreaterThan(10);
    expect(previous.collected).toBeGreaterThan(0);
    expect(current.overdue.length).toBeGreaterThan(0);
    expect(current.unpaid.length).toBeGreaterThan(0);
  });

  it("has unique IDs, valid joins, coherent payments, deliverables and event dates", () => {
    const state = createReportingDemo(now);
    for (const records of [
      state.profiles,
      state.tickets,
      state.payments,
      state.messages,
      state.documents,
      state.audit,
      state.appointments,
    ])
      expect(new Set(records.map((r) => r.id)).size).toBe(records.length);
    const profiles = new Map(state.profiles.map((p) => [p.id, p]));
    const tickets = new Map(state.tickets.map((t) => [t.id, t]));
    const generated = state.tickets.filter((t) => t.id.startsWith(prefix));
    for (const ticket of generated) {
      expect(profiles.get(ticket.clientId)?.role).toBe("client");
      expect(+new Date(ticket.createdAt)).toBeLessThanOrEqual(+now);
      const payments = state.payments.filter((p) => p.ticketId === ticket.id);
      expect(payments.reduce((n, p) => n + p.amount, 0)).toBeLessThanOrEqual(
        ticket.budget,
      );
      if (ticket.assigneeId) {
        const staff = profiles.get(ticket.assigneeId)!;
        expect(staff.role).toBe("staff");
        expect(staff.skills).toContain(ticket.category);
        if (ticket.difficulty === "Hard") expect(staff.skillLevel).toBe("Hard");
      }
      if (ticket.deliveredAt) {
        const delivery = +new Date(ticket.deliveredAt);
        expect(delivery).toBeLessThanOrEqual(+now);
        expect(delivery).toBeGreaterThan(+new Date(ticket.createdAt));
        expect(payments.length).toBe(2);
        for (const p of payments) {
          expect(p.status).toBe("Paid");
          expect(+new Date(p.paidAt!)).toBeLessThanOrEqual(delivery);
        }
        expect(
          state.documents.some((d) => d.ticketId === ticket.id && d.isOutput),
        ).toBe(true);
      }
      if (ticket.status === "Completed") {
        expect(ticket.deliveredAt).toBeTruthy();
        expect(ticket.rating).toBeGreaterThanOrEqual(1);
      }
    }
    for (const p of state.payments.filter((p) => p.id.startsWith(prefix))) {
      const ticket = tickets.get(p.ticketId)!;
      expect(+new Date(p.createdAt)).toBeGreaterThanOrEqual(
        +new Date(ticket.createdAt),
      );
      expect(+new Date(p.createdAt)).toBeLessThanOrEqual(+now);
      if (p.status === "Paid") {
        expect(+new Date(p.paidAt!)).toBeGreaterThanOrEqual(
          +new Date(p.createdAt),
        );
        expect(+new Date(p.paidAt!)).toBeLessThanOrEqual(+now);
      } else expect(p.paidAt).toBeNull();
    }
    for (const ticket of state.tickets.filter((t) => t.deliveredAt)) {
      expect(
        state.documents.some((d) => d.ticketId === ticket.id && d.isOutput),
      ).toBe(true);
      for (const payment of state.payments.filter(
        (p) => p.ticketId === ticket.id,
      )) {
        expect(payment.status).toBe("Paid");
        expect(Date.parse(payment.paidAt!)).toBeLessThanOrEqual(
          Date.parse(ticket.deliveredAt!),
        );
      }
    }
    for (const m of state.messages.filter((m) => m.id.startsWith(prefix))) {
      const t = tickets.get(m.ticketId)!;
      expect([t.clientId, t.assigneeId]).toContain(m.senderId);
      expect(+new Date(m.createdAt)).toBeLessThanOrEqual(+now);
      expect(+new Date(m.createdAt)).toBeGreaterThanOrEqual(
        +new Date(t.createdAt),
      );
    }
    for (const d of state.documents.filter((d) => d.id.startsWith(prefix))) {
      const t = tickets.get(d.ticketId!)!;
      expect(d.ownerId).toBe(t.assigneeId);
      expect(+new Date(d.createdAt)).toBeLessThanOrEqual(
        +new Date(t.deliveredAt!),
      );
    }
    for (const a of state.appointments) {
      expect(profiles.get(a.clientId)?.role).toBe("client");
      expect(profiles.get(a.staffId)?.role).toBe("staff");
      expect(+new Date(a.end)).toBeGreaterThan(+new Date(a.start));
    }
  });

  it("adds attendance without overlaps, future work or changing existing entries", () => {
    const state = createReportingDemo(now);
    const previous = emptyTimeStore();
    const store = addPortfolioAttendance(previous, state);
    expect(store.entries.length).toBeGreaterThan(400);
    expect(previous.entries).toEqual([]);
    const tickets = new Map(state.tickets.map((t) => [t.id, t]));
    for (const e of store.entries) {
      const t = tickets.get(e.ticketId)!;
      expect(e.staffId).toBe(t.assigneeId);
      expect(e.startedAt).toBeGreaterThan(+new Date(t.createdAt));
      expect(e.endedAt).toBeLessThanOrEqual(+now);
      if (t.deliveredAt)
        expect(e.endedAt).toBeLessThanOrEqual(+new Date(t.deliveredAt));
      expect(e.status).toBe("Ended");
      expect(e.segments[0].from).toBe(e.startedAt);
      expect(e.segments.at(-1)?.to).toBe(e.endedAt);
      expect(e.segments.reduce((n, s) => n + s.to - s.from, 0)).toBe(
        e.endedAt! - e.startedAt,
      );
    }
    for (const p of state.profiles.filter((p) => p.role === "staff")) {
      const entries = store.entries
        .filter((e) => e.staffId === p.id)
        .sort((a, b) => a.startedAt - b.startedAt);
      entries
        .slice(1)
        .forEach((entry, i) =>
          expect(entry.startedAt).toBeGreaterThanOrEqual(entries[i].endedAt!),
        );
    }
    expect(addPortfolioAttendance(store, state)).toBe(store);
    // Limit the synthetic dataset to a practical browser-storage budget.
    expect(
      2 * (JSON.stringify(state).length + JSON.stringify(store).length),
    ).toBeLessThan(4_500_000);
  });

  it("backs up and upgrades an existing demo once, preserving edits and timer policy", () => {
    const storage = memoryStorage();
    const previous = createSeed(now);
    previous.tickets[0].title = "My saved edited brief";
    const raw = JSON.stringify(previous);
    storage.setItem(DEMO_DATA_KEY, raw);
    const savedTime = emptyTimeStore();
    savedTime.idleMinutes = 15;
    const start = Date.parse(previous.tickets[0].createdAt) + 3_600_000;
    const end = start + 3_600_000;
    savedTime.entries.push({
      id: "my-saved-session",
      staffId: previous.tickets[0].assigneeId!,
      ticketId: previous.tickets[0].id,
      startedAt: start,
      endedAt: end,
      scheduledEnd: end,
      cursor: end,
      lastActivity: end,
      lastHeartbeat: end,
      status: "Ended",
      idleMinutes: 15,
      segments: [{ from: start, to: end, kind: "work" }],
      flags: [],
      note: "My saved session note",
      review: "Approved",
      reviewNote: "Already reviewed",
      correction: null,
    });
    storage.setItem(DEMO_TIME_KEY, JSON.stringify(savedTime));
    const state = prepareDemoStorage(storage, now);
    expect(storage.getItem(DEMO_BACKUP_KEY)).toBe(raw);
    expect(
      state.tickets.find((t) => t.id === previous.tickets[0].id)?.title,
    ).toBe("My saved edited brief");
    expect(JSON.parse(storage.getItem(DEMO_TIME_KEY)!).idleMinutes).toBe(15);
    expect(
      JSON.parse(storage.getItem(DEMO_TIME_KEY)!).entries.find(
        (e: { id: string }) => e.id === "my-saved-session",
      ),
    ).toEqual(savedTime.entries[0]);
    const snapshot = new Map(storage.values);
    expect(prepareDemoStorage(storage, new Date("2027-01-01"))).toEqual(state);
    expect(storage.values).toEqual(snapshot);
    expect(addPortfolioDataset(state, now)).toBe(state);
  });

  it("restores saved values if the browser cannot fit the upgrade", () => {
    const memory = memoryStorage();
    const raw = JSON.stringify(createSeed(now));
    memory.setItem(DEMO_DATA_KEY, raw);
    const limited = {
      ...memory,
      setItem: (key: string, value: string) => {
        if (value.length > 100_000) throw new Error("QuotaExceededError");
        memory.setItem(key, value);
      },
    };
    expect(() => prepareDemoStorage(limited, now)).toThrow(
      "Existing records were restored",
    );
    expect(memory.values).toEqual(new Map([[DEMO_DATA_KEY, raw]]));
  });
});
