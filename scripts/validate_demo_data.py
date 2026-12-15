"""Check the exported synthetic CSVs independently with Python and SQLite."""
import csv
import json
import sqlite3
from datetime import datetime
from pathlib import Path

root = Path(__file__).resolve().parents[1] / "data" / "demo"
summary = json.loads((root / "summary.json").read_text(encoding="utf-8"))
connection = sqlite3.connect(":memory:")
rows_by_table = {}
for name, expected in summary["counts"].items():
    with (root / f"{name}.csv").open(encoding="utf-8-sig", newline="") as source:
        reader = csv.DictReader(source)
        columns = reader.fieldnames
        rows = list(reader)
    assert len(rows) == expected, f"Row count mismatch: {name}"
    rows_by_table[name] = rows
    fields = ",".join(f'"{c}" TEXT' for c in columns)
    connection.execute(f'CREATE TABLE "{name}" ({fields})')
    connection.executemany(f'INSERT INTO "{name}" VALUES ({",".join("?" for _ in columns)})', [[r[c] for c in columns] for r in rows])
    if "id" in columns:
        assert len({r["id"] for r in rows}) == len(rows), f"Duplicate IDs: {name}"

anchor = summary["anchor"]
epoch = int(datetime.fromisoformat(anchor.replace("Z", "+00:00")).timestamp() * 1000)
checks = {
    "request owners and assignees": """SELECT COUNT(*) FROM requests r
        LEFT JOIN profiles c ON c.id=r.clientId LEFT JOIN profiles a ON a.id=r.assigneeId
        WHERE c.role IS NOT 'client' OR (r.assigneeId<>'' AND a.role IS NOT 'staff')""",
    "payment joins and dates": f"""SELECT COUNT(*) FROM payments p LEFT JOIN requests r ON r.id=p.ticketId
        WHERE r.id IS NULL OR p.createdAt<r.createdAt OR p.createdAt>'{anchor}'
        OR (p.status='Paid' AND (p.paidAt='' OR p.paidAt<p.createdAt OR p.paidAt>'{anchor}'))
        OR (p.status<>'Paid' AND p.paidAt<>'')""",
    "payments before delivery": """SELECT COUNT(*) FROM requests r WHERE r.deliveredAt<>'' AND
        (NOT EXISTS(SELECT 1 FROM payments p WHERE p.ticketId=r.id)
        OR EXISTS(SELECT 1 FROM payments p WHERE p.ticketId=r.id AND (p.status<>'Paid' OR p.paidAt>r.deliveredAt)))""",
    "budgets and installments": """SELECT COUNT(*) FROM
        (SELECT r.id FROM requests r JOIN payments p ON p.ticketId=r.id
        GROUP BY r.id HAVING SUM(CAST(p.amount AS REAL))>MAX(CAST(r.budget AS REAL)) OR MIN(CAST(p.amount AS REAL))<=0)""",
    "request event chronology": f"""SELECT COUNT(*) FROM requests WHERE createdAt>'{anchor}'
        OR dueDate<date(createdAt,'+8 hours') OR (deliveredAt<>'' AND (deliveredAt<createdAt OR deliveredAt>'{anchor}'))
        OR (status='Completed' AND (deliveredAt='' OR rating=''))""",
    "delivery output records": """SELECT COUNT(*) FROM requests r WHERE deliveredAt<>''
        AND NOT EXISTS(SELECT 1 FROM documents d WHERE d.ticketId=r.id AND d.isOutput='true')""",
    "document joins": """SELECT COUNT(*) FROM documents d LEFT JOIN profiles p ON p.id=d.ownerId
        LEFT JOIN requests r ON r.id=d.ticketId WHERE p.id IS NULL OR r.id IS NULL
        OR (d.isOutput='true' AND (d.ownerId<>r.assigneeId OR d.createdAt>r.deliveredAt))""",
    "message participants and dates": f"""SELECT COUNT(*) FROM messages m LEFT JOIN requests r ON r.id=m.ticketId
        WHERE r.id IS NULL OR m.senderId NOT IN(r.clientId,r.assigneeId) OR m.createdAt<r.createdAt OR m.createdAt>'{anchor}'""",
    "attendance owners and dates": f"""SELECT COUNT(*) FROM attendance_entries e LEFT JOIN requests r ON r.id=e.ticketId
        WHERE r.id IS NULL OR e.staffId<>r.assigneeId OR CAST(e.startedAt AS INTEGER)<CAST(strftime('%s',r.createdAt) AS INTEGER)*1000
        OR CAST(e.endedAt AS INTEGER)>{epoch} OR CAST(e.endedAt AS INTEGER)<=CAST(e.startedAt AS INTEGER)
        OR (r.deliveredAt<>'' AND CAST(e.endedAt AS INTEGER)>CAST(strftime('%s',r.deliveredAt) AS INTEGER)*1000)""",
    "overlapping assistant sessions": """SELECT COUNT(*) FROM attendance_entries a JOIN attendance_entries b
        ON a.staffId=b.staffId AND a.id<b.id AND CAST(a.startedAt AS INTEGER)<CAST(b.endedAt AS INTEGER)
        AND CAST(b.startedAt AS INTEGER)<CAST(a.endedAt AS INTEGER)""",
    "attendance segment totals": """SELECT COUNT(*) FROM (SELECT e.id FROM attendance_entries e
        LEFT JOIN attendance_segments s ON s.entryId=e.id GROUP BY e.id
        HAVING MIN(CAST(s."from" AS INTEGER))<>CAST(e.startedAt AS INTEGER)
        OR MAX(CAST(s."to" AS INTEGER))<>CAST(e.endedAt AS INTEGER)
        OR SUM(CAST(s."to" AS INTEGER)-CAST(s."from" AS INTEGER))<>CAST(e.endedAt AS INTEGER)-CAST(e.startedAt AS INTEGER))""",
    "appointment owners and conflicts": """SELECT COUNT(*) FROM appointments a
        LEFT JOIN profiles c ON c.id=a.clientId LEFT JOIN profiles s ON s.id=a.staffId
        WHERE c.role IS NOT 'client' OR s.role IS NOT 'staff' OR a.end<=a.start
        OR EXISTS(SELECT 1 FROM appointments b WHERE a.id<b.id AND (a.staffId=b.staffId OR a.clientId=b.clientId)
        AND a.start<b.end AND b.start<a.end)""",
}
for label, query in checks.items():
    failures = connection.execute(query).fetchone()[0]
    assert failures == 0, f"{label}: {failures} invalid records"
    print(f"PASS: {label}")

segments = rows_by_table["attendance_segments"]
assert {r["kind"] for r in segments} == {"work", "break", "unverified"}
assert len({(r["entryId"], r["sequence"]) for r in segments}) == len(segments)
for entry in rows_by_table["attendance_entries"]:
    parts = sorted((r for r in segments if r["entryId"] == entry["id"]), key=lambda r: int(r["sequence"]))
    assert all(int(p["to"]) > int(p["from"]) for p in parts)
    assert all(a["to"] == b["from"] for a, b in zip(parts, parts[1:]))
print(f"Verified {len(checks)} SQL checks, all CSV row counts, unique IDs and contiguous attendance segments.")
connection.executescript((root / "starter_analysis.sql").read_text(encoding="utf-8"))
print("Verified all five starter analysis queries execute successfully.")
