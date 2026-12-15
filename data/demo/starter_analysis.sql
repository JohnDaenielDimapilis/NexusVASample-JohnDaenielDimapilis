-- SQLite examples. Import each CSV into a table matching its file name first.
-- Blank cells represent missing values. Currency is synthetic USD.

-- 1. Payments marked Paid by local paid month, independently of request due dates.
SELECT strftime('%Y-%m', paidAt, '+8 hours') AS paid_month,
       COUNT(*) AS payment_records,
       ROUND(SUM(CAST(amount AS REAL)), 2) AS marked_paid_usd
FROM payments WHERE status = 'Paid'
GROUP BY paid_month ORDER BY paid_month;

-- 2. Aggregate installments before joining, so each request is counted once.
WITH payment_totals AS (
  SELECT ticketId,
         SUM(CASE WHEN status = 'Paid' THEN CAST(amount AS REAL) ELSE 0 END) AS paid,
         SUM(CASE WHEN status <> 'Paid' THEN CAST(amount AS REAL) ELSE 0 END) AS unpaid
  FROM payments GROUP BY ticketId
)
SELECT c.company, COUNT(r.id) AS requests,
       ROUND(SUM(COALESCE(p.paid, 0)), 2) AS marked_paid_usd,
       ROUND(SUM(COALESCE(p.unpaid, 0)), 2) AS unpaid_usd
FROM requests r JOIN profiles c ON c.id = r.clientId
LEFT JOIN payment_totals p ON p.ticketId = r.id
GROUP BY c.id, c.company ORDER BY unpaid_usd DESC;

-- 3. Submission-month rate with its denominator. Unsubmitted requests are separate.
SELECT strftime('%Y-%m', deliveredAt, '+8 hours') AS submission_month,
       category, COUNT(*) AS submitted,
       SUM(CASE WHEN date(deliveredAt, '+8 hours') <= dueDate THEN 1 ELSE 0 END) AS on_time,
       ROUND(100.0 * SUM(CASE WHEN date(deliveredAt, '+8 hours') <= dueDate THEN 1 ELSE 0 END) / COUNT(*), 1) AS on_time_pct
FROM requests WHERE deliveredAt <> ''
GROUP BY submission_month, category ORDER BY submission_month, category;

-- 4. Current unfinished, undelivered requests past due at the snapshot's anchor.
-- This is not a reconstruction of backlog on a previous date.
SELECT r.number, c.company, r.title, r.dueDate, r.status,
       COALESCE(NULLIF(r.assigneeId, ''), 'Unassigned') AS assignee_id
FROM requests r JOIN profiles c ON c.id = r.clientId
WHERE r.status <> 'Completed' AND r.deliveredAt = '' AND r.dueDate < '2026-12-16'
ORDER BY r.dueDate, r.number;

-- 5. Compare segment categories; never include breaks as work hours.
SELECT kind, COUNT(*) AS segments,
       ROUND(SUM(CAST("to" AS INTEGER) - CAST("from" AS INTEGER)) / 3600000.0, 2) AS hours
FROM attendance_segments GROUP BY kind ORDER BY kind;
