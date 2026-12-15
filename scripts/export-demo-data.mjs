import { mkdir, writeFile } from "node:fs/promises";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import { createServer } from "vite";

const root = dirname(dirname(fileURLToPath(import.meta.url)));
const anchor = new Date(process.argv[2] || "2026-12-16T12:00:00+08:00");
if (!Number.isFinite(+anchor)) throw new Error("Provide a valid ISO date and time.");
// Fixed timezone keeps committed exports reproducible across operating systems.
process.env.TZ = "Asia/Manila";
const server = await createServer({ root, mode: "development", server: { middlewareMode: true }, logLevel: "error" });
try {
  const { createReportingDemo } = await server.ssrLoadModule("/src/reporting-demo.ts");
  const { addPortfolioAttendance } = await server.ssrLoadModule("/src/portfolio-demo.ts");
  const workspace = createReportingDemo(anchor);
  const time = addPortfolioAttendance({ entries: [], audit: [], idleMinutes: 5 }, workspace);
  const tables = {
    profiles: workspace.profiles,
    requests: workspace.tickets,
    payments: workspace.payments,
    messages: workspace.messages,
    appointments: workspace.appointments,
    documents: workspace.documents,
    audit_events: workspace.audit,
    attendance_entries: time.entries.map(({ segments, ...entry }) => entry),
    attendance_segments: time.entries.flatMap((e) => e.segments.map((s, i) => ({ entryId: e.id, sequence: i + 1, ...s }))),
  };
  const csvCell = (value) => {
    let text = typeof value === "object" && value !== null ? JSON.stringify(value) : String(value ?? "");
    if (/^\s*[=+@-]/.test(text)) text = "'" + text;
    return '"' + text.replaceAll('"', '""') + '"';
  };
  const target = join(root, "data/demo");
  await mkdir(target, { recursive: true });
  for (const [name, records] of Object.entries(tables)) {
    const columns = [...new Set(records.flatMap((row) => Object.keys(row)))];
    const text = [columns, ...records.map((r) => columns.map((c) => r[c]))].map((r) => r.map(csvCell).join(",")).join("\r\n");
    await writeFile(join(target, `${name}.csv`), "\uFEFF" + text + "\r\n");
  }
  const summary = {
    synthetic: true, timezone: "Asia/Manila", anchor: anchor.toISOString(),
    dataset: workspace.portfolioDemo,
    counts: Object.fromEntries(Object.entries(tables).map(([name, rows]) => [name, rows.length])),
    browserStorageBytes: 2 * (JSON.stringify(workspace).length + JSON.stringify(time).length),
    earliestRequest: workspace.tickets.map((t) => t.createdAt).sort()[0],
    latestRequest: workspace.tickets.map((t) => t.createdAt).sort().at(-1),
  };
  await writeFile(join(target, "summary.json"), JSON.stringify(summary, null, 2) + "\n");
  console.log(JSON.stringify(summary, null, 2));
} finally {
  await server.close();
}
