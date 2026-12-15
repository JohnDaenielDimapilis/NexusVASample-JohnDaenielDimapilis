import { useEffect, useMemo, useRef, useState } from "react";
import { ArrowDown, ArrowUp, ArrowUpRight } from "lucide-react";
import { PagedRecords } from "./components";
import type { Workspace } from "./types";
import type { OwnerReport } from "./owner-report";
import { buildActivity, buildClientBreakdown } from "./dashboard-insights";

const day = (value: string) =>
  new Date(value + "T12:00:00").toLocaleDateString("en-US", {
    month: "short",
    day: "numeric",
  });
const money = (value: number) =>
  new Intl.NumberFormat("en-US", {
    style: "currency",
    currency: "USD",
    maximumFractionDigits: 2,
  }).format(value);
type Sort = "name" | "created" | "due" | "overdue" | "collected";

export function DashboardActivity({
  state,
  report,
}: {
  state: Workspace;
  report: OwnerReport;
}) {
  const [table, setTable] = useState(false);
  const chartContainer = useRef<HTMLDivElement>(null);
  const [width, setWidth] = useState(840);
  useEffect(() => {
    const element = chartContainer.current;
    if (!element) return;
    const resize = () => setWidth(Math.max(240, Math.floor(element.clientWidth)));
    const observer = new ResizeObserver(resize);
    resize();
    observer.observe(element);
    return () => observer.disconnect();
  }, []);
  const rows = useMemo(
    () => buildActivity(state, report.range),
    [state, report.range],
  );
  const created = rows.reduce((n, r) => n + r.created, 0);
  const delivered = rows.reduce((n, r) => n + r.delivered, 0);
  const max = Math.max(1, ...rows.flatMap((r) => [r.created, r.delivered]));
  const ceiling = Math.max(2, Math.ceil(max / 2) * 2);
  const left = 34,
    top = 18,
    bottom = 200;
  const step = (width - left - 12) / rows.length;
  const bar = Math.min(18, step / 3);
  return (
    <section
      className="owner-panel portfolio-activity"
      aria-labelledby="activity-title"
    >
      <div className="owner-panel-head">
        <div>
          <h2 id="activity-title">Request & delivery activity</h2>
          <p>New requests and submitted deliveries, by recorded date</p>
        </div>
        <button
          className="text-button"
          onClick={() => setTable(!table)}
          aria-expanded={table}
          aria-controls="activity-data"
        >
          {table ? "Hide data" : "View data"}
        </button>
      </div>
      <div className="portfolio-chart-summary">
        <strong>
          {created}
          <span>requests created</span>
        </strong>
        <strong>
          {delivered}
          <span>deliveries submitted</span>
        </strong>
        <div className="portfolio-chart-key">
          <span>
            <i />
            Created
          </span>
          <span>
            <i />
            Delivered
          </span>
        </div>
      </div>
      <div
        className="portfolio-chart-scroll"
        ref={chartContainer}
        role="region"
        tabIndex={0}
        aria-label="Activity chart. Scroll horizontally on small screens or select View data."
      >
        <svg
          className="portfolio-chart"
          viewBox={`0 0 ${width} 242`}
          role="img"
          aria-labelledby="activity-chart-title activity-chart-desc"
        >
          <title id="activity-chart-title">
            Requests created and deliveries submitted
          </title>
          <desc id="activity-chart-desc">
            {created} requests created and {delivered} deliveries submitted in
            the selected period. Counts per calendar interval are available
            using View data. These are different groups of requests, not a
            completion rate.
          </desc>
          {[0, ceiling / 2, ceiling].map((n) => {
            const y = bottom - (n / ceiling) * (bottom - top);
            return (
              <g key={n}>
                <line
                  x1={left}
                  x2={width - 12}
                  y1={y}
                  y2={y}
                  className="portfolio-gridline"
                />
                <text x={left - 10} y={y + 4} textAnchor="end">
                  {n}
                </text>
              </g>
            );
          })}
          {rows.map((r, i) => {
            const x = left + step * (i + 0.5);
            return (
              <g key={r.start}>
                <title>
                  {day(r.start)}
                  {r.start !== r.end ? ` – ${day(r.end)}` : ""}: {r.created}{" "}
                  created, {r.delivered} delivered
                </title>
                <rect
                  className="portfolio-created"
                  x={x - bar - 2}
                  y={bottom - (r.created / ceiling) * (bottom - top)}
                  width={bar}
                  height={(r.created / ceiling) * (bottom - top)}
                  rx="3"
                />
                <rect
                  className="portfolio-delivered"
                  x={x + 2}
                  y={bottom - (r.delivered / ceiling) * (bottom - top)}
                  width={bar}
                  height={(r.delivered / ceiling) * (bottom - top)}
                  rx="3"
                />
                {(rows.length <= 6 || i % 2 === 0 || i === rows.length - 1) && (
                  <text x={x} y="225" textAnchor="middle">
                    {day(r.start)}
                  </text>
                )}
              </g>
            );
          })}
        </svg>
      </div>
      {!created && !delivered && (
        <p className="portfolio-zero">
          No activity recorded for these filters. Try a wider date range.
        </p>
      )}
      {table && (
        <div
          id="activity-data"
          className="portfolio-table-scroll"
          tabIndex={0}
          role="region"
          aria-labelledby="activity-caption"
        >
          <table className="portfolio-table">
            <caption id="activity-caption">
              Activity counts by inclusive date interval
            </caption>
            <thead>
              <tr>
                <th scope="col">Dates</th>
                <th scope="col">Created</th>
                <th scope="col">Delivered</th>
              </tr>
            </thead>
            <tbody>
              {rows.map((r) => (
                <tr key={r.start}>
                  <th scope="row">
                    {day(r.start)} – {day(r.end)}
                  </th>
                  <td>{r.created}</td>
                  <td>{r.delivered}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
      <p className="owner-panel-note">
        Each pair of bars covers one calendar interval. Deliveries can belong to
        requests created earlier; the two totals are not a completion rate.
        Empty intervals show no recorded activity.
      </p>
    </section>
  );
}

export function DashboardClients({
  state,
  report,
  onClient,
}: {
  state: Workspace;
  report: OwnerReport;
  onClient: (id: string) => void;
}) {
  const [sort, setSort] = useState<Sort>("overdue");
  const [ascending, setAscending] = useState(false);
  const clients = useMemo(
    () => buildClientBreakdown(state, report),
    [state, report],
  );
  const rows = [...clients].sort((a, b) => {
    const result =
      sort === "name" ? a.name.localeCompare(b.name) : a[sort] - b[sort];
    return (ascending ? result : -result) || a.name.localeCompare(b.name);
  });
  const sortHeading = (key: Sort, label: string) => (
    <th
      scope="col"
      aria-sort={
        sort === key ? (ascending ? "ascending" : "descending") : "none"
      }
    >
      <button
        onClick={() => {
          setSort(key);
          setAscending(sort === key ? !ascending : key === "name");
        }}
      >
        {label}
        {sort === key &&
          (ascending ? <ArrowUp size={12} /> : <ArrowDown size={12} />)}
      </button>
    </th>
  );
  return (
    <section
      className="owner-panel portfolio-clients"
      aria-labelledby="clients-title"
    >
      <div className="owner-panel-head">
        <div>
          <h2 id="clients-title">Client performance</h2>
          <p>
            Compare delivery risk and recorded payments. Select a client to
            focus the report.
          </p>
        </div>
        <span className="owner-count">
          {rows.length} {rows.length === 1 ? "client" : "clients"}
        </span>
      </div>
      {rows.length ? (
        <PagedRecords key={`${sort}:${ascending}:${report.range.start}:${report.range.end}:${state.tickets.length}`} items={rows} pageSize={6} mobilePageSize={4} label="Client performance">
        {pageClients => <div
          className="portfolio-table-scroll"
          role="region"
          aria-labelledby="client-caption"
          tabIndex={0}
        >
          <table className="portfolio-table">
            <caption id="client-caption">
              Client results for {report.range.start} to {report.range.end}.
              Sort using the column buttons.
            </caption>
            <thead>
              <tr>
                {sortHeading("name", "Client")}
                {sortHeading("created", "Created")}
                {sortHeading("due", "Due")}
                {sortHeading("overdue", "Overdue")}
                <th scope="col">On-time deliveries</th>
                {sortHeading("collected", "Marked paid (USD)")}
              </tr>
            </thead>
            <tbody>
              {pageClients.map((r) => (
                <tr key={r.id}>
                  <th scope="row">
                    <button
                      className="portfolio-client-link"
                      onClick={() => onClient(r.id)}
                      aria-label={`Filter dashboard to ${r.name}`}
                    >
                      {r.name}
                      <ArrowUpRight size={14} />
                    </button>
                  </th>
                  <td>{r.created}</td>
                  <td>{r.due}</td>
                  <td>
                    <span className={r.overdue ? "portfolio-risk" : ""}>
                      {r.overdue}
                    </span>
                  </td>
                  <td>
                    {r.rate === null ? (
                      <span className="portfolio-muted">No deliveries</span>
                    ) : (
                      <>
                        {r.rate}%{" "}
                        <span className="portfolio-muted">
                          ({r.onTime}/{r.delivered})
                        </span>
                      </>
                    )}
                  </td>
                  <td>{money(r.collected)}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>}
        </PagedRecords>
      ) : (
        <p className="owner-empty">
          No client activity matches these dates. Try a wider range or clear the
          client filter.
        </p>
      )}
      <p className="owner-panel-note">
        Due and overdue use request due dates. On-time uses submission dates and
        shows its sample size. Payments use paid dates; these figures do not
        measure profit. Statuses reflect current records.
      </p>
    </section>
  );
}
