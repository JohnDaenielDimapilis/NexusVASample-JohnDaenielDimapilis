import { useEffect, useId, useRef, useState } from "react";
import type { FormEvent, ReactNode } from "react";
import { createPortal } from "react-dom";
import {
  ArrowDown,
  ArrowUp,
  ArrowUpDown,
  Check,
  ChevronLeft,
  ChevronRight,
  Search,
  SlidersHorizontal,
  X,
} from "lucide-react";
import {
  flexRender,
  getCoreRowModel,
  getSortedRowModel,
  getPaginationRowModel,
  useReactTable,
} from "@tanstack/react-table";
import type { ColumnDef, SortingState } from "@tanstack/react-table";
import { initials } from "./types";

export function Avatar({
  name,
  size = "",
  color = 0,
}: {
  name: string;
  size?: string;
  color?: number;
}) {
  return (
    <span className={`avatar ${size} avatar-${color % 5}`}>
      {initials(name)}
    </span>
  );
}
export function Badge({
  children,
  tone = "",
}: {
  children: ReactNode;
  tone?: string;
}) {
  return (
    <span
      className={`badge ${tone || String(children).toLowerCase().replaceAll(" ", "-")}`}
    >
      <i />
      {children}
    </span>
  );
}
export function Empty({
  icon,
  title,
  text,
  action,
}: {
  icon: ReactNode;
  title: string;
  text: string;
  action?: ReactNode;
}) {
  return (
    <div className="empty">
      <div className="empty-icon">{icon}</div>
      <h3>{title}</h3>
      <p>{text}</p>
      {action}
    </div>
  );
}
export function SectionHead({
  title,
  description,
  action,
}: {
  title: string;
  description?: string;
  action?: ReactNode;
}) {
  return (
    <div className="section-head">
      <div>
        <h1>{title}</h1>
        {description && <p>{description}</p>}
      </div>
      {action}
    </div>
  );
}

/** Small, bounded collections keep records reachable without rendering an archive. */
export function PagedRecords<T>({ items, children, label, pageSize = 4, mobilePageSize = pageSize }: {
  items: T[];
  children: (visible: T[]) => ReactNode;
  label: string;
  pageSize?: number;
  mobilePageSize?: number;
}) {
  const [requestedPage, setPage] = useState(0);
  const [narrow, setNarrow] = useState(() => window.matchMedia("(max-width: 700px)").matches);
  useEffect(() => {
    const media = window.matchMedia("(max-width: 700px)");
    const update = () => setNarrow(media.matches);
    media.addEventListener("change", update);
    return () => media.removeEventListener("change", update);
  }, []);
  const size = narrow ? mobilePageSize : pageSize;
  const pageCount = Math.max(1, Math.ceil(items.length / size));
  const page = Math.min(requestedPage, pageCount - 1);
  return <div className="paged-records">
    {children(items.slice(page * size, (page + 1) * size))}
    {items.length > pageSize && <div className="collection-pagination" role="group" aria-label={`${label} pagination`}>
      <span role="status">{page * size + 1}–{Math.min((page + 1) * size, items.length)} of {items.length}</span>
      <div>
        <button type="button" className="icon-button" aria-label={`${label}: previous page`} disabled={page === 0} onClick={() => setPage(page - 1)}><ChevronLeft size={16} /></button>
        <select aria-label={`${label}: page`} value={page} onChange={event => setPage(Number(event.target.value))}>
          {Array.from({ length: pageCount }, (_, index) => <option key={index} value={index}>{index + 1}</option>)}
        </select>
        <span>of {pageCount}</span>
        <button type="button" className="icon-button" aria-label={`${label}: next page`} disabled={page === pageCount - 1} onClick={() => setPage(page + 1)}><ChevronRight size={16} /></button>
      </div>
    </div>}
  </div>;
}

export function DashboardViews<T extends string>({ value, onChange, views }: {
  value: T;
  onChange: (view: T) => void;
  views: { id: T; label: string }[];
}) {
  return <div className="workspace-views" role="group" aria-label="Dashboard view">
    {views.map(view => <button type="button" key={view.id} aria-pressed={value === view.id} onClick={() => onChange(view.id)}>{view.label}</button>)}
  </div>;
}

export function ReportFilters({ summary, children }: { summary: string; children: ReactNode }) {
  const [expanded, setExpanded] = useState(false);
  const id = useId();
  return <div className="report-filters">
    <button type="button" className="mobile-filter-toggle" aria-expanded={expanded} aria-controls={id} onClick={() => setExpanded(!expanded)}>
      <SlidersHorizontal size={16} aria-hidden="true" /><strong>Filters</strong><span>{summary}</span>
    </button>
    <div id={id} className="report-filter-content" data-expanded={expanded}>{children}</div>
  </div>;
}
export function Modal({
  title,
  subtitle,
  children,
  close,
  wide = false,
  variant = "modal",
}: {
  title: string;
  subtitle?: string;
  children: ReactNode;
  close: () => void;
  wide?: boolean;
  variant?: "modal" | "drawer" | "page";
}) {
  const ref = useRef<HTMLDivElement>(null);
  const titleId = useId();
  const closeRef = useRef(close);
  closeRef.current = close;
  useEffect(() => {
    const before = document.activeElement as HTMLElement | null;
    if (variant === "page") {
      ref.current?.querySelector<HTMLElement>("h1")?.focus();
      document.querySelector(".workspace-main")?.scrollTo({ top: 0 });
      return () => { if (before?.isConnected) before.focus({ preventScroll: true }); };
    }
    const old = document.body.style.overflow;
    const workspace = document.querySelector<HTMLElement>(".workspace-main");
    const oldWorkspaceOverflow = workspace?.style.overflowY;
    document.body.style.overflow = "hidden";
    if (workspace) workspace.style.overflowY = "hidden";
    // Keep the page out of the keyboard and accessibility navigation while an
    // overlay is open. The overlay itself lives outside .workspace-main.
    const background = Array.from(document.querySelectorAll<HTMLElement>(".workspace-main,.sidebar,.rail,.skip-link"));
    const inertBefore = background.map((node) => node.inert);
    background.forEach((node) => { node.inert = true; });
    ref.current?.focus();
    const handler = (e: KeyboardEvent) => {
      if (e.key === "Escape") closeRef.current();
      if (e.key === "Tab") {
        const nodes = Array.from(
          ref.current?.querySelectorAll<HTMLElement>(
            "button:not(:disabled),input:not(:disabled),select:not(:disabled),textarea:not(:disabled),a[href]",
          ) || [],
        );
        const visible = nodes.filter((node) => node.getClientRects().length > 0);
        const first = visible[0],
          last = visible[visible.length - 1];
        if (!first) { e.preventDefault(); return; }
        if (e.shiftKey && (document.activeElement === first || document.activeElement === ref.current)) {
          e.preventDefault();
          last?.focus();
        } else if (!e.shiftKey && document.activeElement === last) {
          e.preventDefault();
          first?.focus();
        }
      }
    };
    document.addEventListener("keydown", handler);
    return () => {
      document.body.style.overflow = old;
      if (workspace) workspace.style.overflowY = oldWorkspaceOverflow || "";
      background.forEach((node, index) => { node.inert = inertBefore[index]; });
      document.removeEventListener("keydown", handler);
      if (before?.isConnected) before.focus({ preventScroll: true });
    };
  }, [variant]);
  const heading = <header className="modal-head">
    <div>
      {variant === "page" ? <h1 id={titleId} tabIndex={-1}>{title}</h1> : <h2 id={titleId}>{title}</h2>}
      {subtitle && <p>{subtitle}</p>}
    </div>
    <button className={variant === "page" ? "button secondary" : "icon-button"}
      aria-label={variant === "page" ? "Back to workspace" : variant === "drawer" ? "Close panel" : "Close dialog"}
      onClick={close} type="button"><X size={20} />{variant === "page" && "Back"}</button>
  </header>;
  if (variant === "page") {
    const host = document.getElementById("workflow-page");
    return host ? createPortal(<section className="workflow-page modal" ref={ref} aria-labelledby={titleId}>{heading}{children}</section>, host) : null;
  }
  return createPortal(
    <div
      className={`modal-backdrop ${variant === "drawer" ? "drawer-backdrop" : ""}`}
      onMouseDown={(e) => {
        if (e.target === e.currentTarget) close();
      }}
    >
      <div
        className={`modal ${wide ? "wide" : ""} ${variant === "drawer" ? "drawer" : ""}`}
        ref={ref}
        role="dialog"
        aria-modal="true"
        aria-labelledby={titleId}
        tabIndex={-1}
      >
        {heading}
        {children}
      </div>
    </div>,
    document.querySelector(".app-shell") || document.body,
  );
}

/** Date editors and reference information stay in the page and do not trap focus. */
export function InlinePanel({ title, subtitle, close, children }: {
  title: string; subtitle?: string; close: () => void; children: ReactNode;
}) {
  const id = useId();
  const ref = useRef<HTMLElement>(null);
  useEffect(() => {
    const previous = document.activeElement as HTMLElement | null;
    ref.current?.querySelector<HTMLElement>("input,h2")?.focus();
    return () => { if (previous?.isConnected) previous.focus({ preventScroll: true }); };
  }, []);
  return <section className="inline-panel" ref={ref} aria-labelledby={id}>
    <header><div><h2 id={id} tabIndex={-1}>{title}</h2>{subtitle && <p>{subtitle}</p>}</div>
      <button type="button" className="icon-button" aria-label={`Close ${title.toLowerCase()}`} onClick={close}><X size={18} /></button>
    </header>{children}
  </section>;
}
export function Submit({
  busy,
  children = "Save changes",
}: {
  busy: boolean;
  children?: ReactNode;
}) {
  return (
    <button className="button primary" type="submit" disabled={busy}>
      {busy ? (
        <>
          <span className="spinner" /> Working…
        </>
      ) : (
        children
      )}
    </button>
  );
}
export function Form({
  onSubmit,
  children,
  className = "",
}: {
  onSubmit: (data: FormData) => Promise<void>;
  children: ReactNode;
  className?: string;
}) {
  return (
    <form
      className={`form ${className}`}
      onSubmit={(e: FormEvent<HTMLFormElement>) => {
        e.preventDefault();
        void onSubmit(new FormData(e.currentTarget));
      }}
    >
      {children}
    </form>
  );
}
export function Field({
  label,
  children,
  hint,
}: {
  label: string;
  children: ReactNode;
  hint?: string;
}) {
  return (
    <label className="field">
      <span>{label}</span>
      {children}
      {hint && <small>{hint}</small>}
    </label>
  );
}
export function SearchBox({
  value,
  onChange,
  placeholder = "Search requests…",
}: {
  value: string;
  onChange: (s: string) => void;
  placeholder?: string;
}) {
  return (
    <div className="search-box">
      <Search size={16} />
      <input
        aria-label={placeholder}
        placeholder={placeholder}
        value={value}
        onChange={(e) => onChange(e.target.value)}
      />
      {value && (
        <button
          className="icon-button mini"
          aria-label="Clear search"
          onClick={() => onChange("")}
        >
          <X size={14} />
        </button>
      )}
    </div>
  );
}
export function DataTable<T>({
  data,
  columns,
  onRow,
  mobileCard,
  mobileSortLabel = "Sort requests",
  empty = "Nothing here yet.",
  pageSize = 6,
}: {
  data: T[];
  columns: ColumnDef<T, unknown>[];
  onRow?: (row: T) => void;
  mobileCard?: (row: T) => ReactNode;
  mobileSortLabel?: string;
  empty?: string;
  pageSize?: number;
}) {
  const [sorting, setSorting] = useState<SortingState>([]);
  const [customPageSize, setCustomPageSize] = useState(false);
  const [pagination, setPagination] = useState(() => ({
    pageIndex: 0,
    pageSize: window.matchMedia("(max-width: 700px)").matches ? Math.min(4, pageSize) : pageSize,
  }));
  useEffect(() => {
    if (customPageSize) return;
    const media = window.matchMedia("(max-width: 700px)");
    const update = () => setPagination({ pageIndex: 0, pageSize: media.matches ? Math.min(4, pageSize) : pageSize });
    update();
    media.addEventListener("change", update);
    return () => media.removeEventListener("change", update);
  }, [pageSize, customPageSize]);
  // Parent refreshes can create a new array for the same records. Keep the
  // chosen page in that case; reset when filtering changes the record IDs.
  const recordIds = data.map(row => typeof row === "object" && row !== null && "id" in row ? String(row.id) : JSON.stringify(row)).join("\u001f");
  useEffect(() => {
    setPagination(current => ({ ...current, pageIndex: 0 }));
  }, [recordIds]);
  const sortId = useId();
  const table = useReactTable({
    data,
    columns,
    state: { sorting, pagination },
    onSortingChange: (update) => {
      setSorting(update);
      setPagination(current => ({ ...current, pageIndex: 0 }));
    },
    onPaginationChange: setPagination,
    autoResetPageIndex: false,
    getCoreRowModel: getCoreRowModel(),
    getSortedRowModel: getSortedRowModel(),
    getPaginationRowModel: getPaginationRowModel(),
  });
  return (
    <>
      {mobileCard && (
        <div className="mobile-table-sort">
          <label htmlFor={sortId}>{mobileSortLabel}</label>
          <select
            id={sortId}
            value={
              sorting[0]
                ? `${sorting[0].id}:${sorting[0].desc ? "desc" : "asc"}`
                : ""
            }
            onChange={(event) => {
              const [id, direction] = event.target.value.split(":");
              setSorting(id ? [{ id, desc: direction === "desc" }] : []);
              setPagination(current => ({ ...current, pageIndex: 0 }));
            }}
          >
            <option value="">Default order</option>
            {table
              .getAllLeafColumns()
              .filter((column) => column.getCanSort())
              .flatMap((column) => {
                const label = column.columnDef.header;
                if (typeof label !== "string") return [];
                return [
                  <option key={`${column.id}:asc`} value={`${column.id}:asc`}>
                    {label} — ascending
                  </option>,
                  <option key={`${column.id}:desc`} value={`${column.id}:desc`}>
                    {label} — descending
                  </option>,
                ];
              })}
          </select>
        </div>
      )}
      <div className={`table-scroll ${mobileCard ? "has-mobile-cards" : ""}`} role="region" aria-label="Results table" tabIndex={0}>
        <table>
          <thead>
            {table.getHeaderGroups().map((g) => (
              <tr key={g.id}>
                {g.headers.map((h) => (
                  <th
                    key={h.id}
                    aria-sort={
                      h.column.getCanSort()
                        ? h.column.getIsSorted() === "asc"
                          ? "ascending"
                          : h.column.getIsSorted() === "desc"
                            ? "descending"
                            : "none"
                        : undefined
                    }
                  >
                    {h.column.getCanSort() ? (
                      <button
                        className="sort-button"
                        onClick={h.column.getToggleSortingHandler()}
                      >
                        {flexRender(h.column.columnDef.header, h.getContext())}
                        {h.column.getIsSorted() === "asc" ? (
                          <ArrowUp size={12} />
                        ) : h.column.getIsSorted() === "desc" ? (
                          <ArrowDown size={12} />
                        ) : (
                          <ArrowUpDown size={11} />
                        )}
                      </button>
                    ) : (
                      flexRender(h.column.columnDef.header, h.getContext())
                    )}
                  </th>
                ))}
              </tr>
            ))}
          </thead>
          <tbody>
            {table.getRowModel().rows.map((row) => (
              <tr
                key={row.id}
                className={onRow ? "clickable-row" : ""}
                tabIndex={onRow ? 0 : undefined}
                onClick={(event) => {
                  if (
                    (event.target as HTMLElement).closest(
                      "button,a,input,select,textarea",
                    )
                  )
                    return;
                  onRow?.(row.original);
                }}
                onKeyDown={(event) => {
                  if (!onRow || event.target !== event.currentTarget) return;
                  if (event.key === "Enter" || event.key === " ") {
                    event.preventDefault();
                    onRow(row.original);
                  }
                }}
              >
                {row.getVisibleCells().map((cell) => (
                  <td key={cell.id}>
                    {flexRender(cell.column.columnDef.cell, cell.getContext())}
                  </td>
                ))}
              </tr>
            ))}
          </tbody>
        </table>
        {!data.length && <div className="table-empty">{empty}</div>}
      </div>
      {mobileCard && (
        <div className="mobile-request-list">
          {table.getRowModel().rows.map((row) => (
            <div className="mobile-request-card" key={row.id}>
              {mobileCard(row.original)}
            </div>
          ))}
          {!data.length && <div className="table-empty">{empty}</div>}
        </div>
      )}
      {data.length > 0 && (
        <div className="pagination">
          <label className="table-page-size">Rows
            <select aria-label="Rows per page" value={pagination.pageSize} onChange={event => {
              setCustomPageSize(true);
              setPagination({ pageIndex: 0, pageSize: Number(event.target.value) });
            }}>
              {[...new Set([4, 6, 8, 12, 16, pageSize])].sort((a, b) => a - b).map(size => <option key={size} value={size}>{size}</option>)}
            </select>
          </label>
          <span>
            {table.getState().pagination.pageIndex * pagination.pageSize + 1}–
            {Math.min(
              (table.getState().pagination.pageIndex + 1) * pagination.pageSize,
              data.length,
            )}{" "}
            of {data.length} results
          </span>
          <div>
            <button
              className="icon-button"
              aria-label="Previous page"
              disabled={!table.getCanPreviousPage()}
              onClick={() => table.previousPage()}
            >
              <ChevronLeft size={16} />
            </button>
            <select aria-label="Results page" value={pagination.pageIndex} onChange={event => table.setPageIndex(Number(event.target.value))}>
              {Array.from({ length: table.getPageCount() }, (_, index) => <option key={index} value={index}>{index + 1}</option>)}
            </select>
            <button
              className="icon-button"
              aria-label="Next page"
              disabled={!table.getCanNextPage()}
              onClick={() => table.nextPage()}
            >
              <ChevronRight size={16} />
            </button>
          </div>
        </div>
      )}
    </>
  );
}
export const SuccessIcon = () => (
  <span className="success-icon">
    <Check size={22} />
  </span>
);
