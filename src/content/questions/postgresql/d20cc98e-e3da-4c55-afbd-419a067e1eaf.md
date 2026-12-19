---
title: "What are the table-level and row-level lock modes?"
stack: postgresql
difficulty: medium
tags: ["locks", "concurrency"]
created: "2026-12-19T09:03:22.069Z"
---

## Reference

PostgreSQL has 8 table-level lock modes (taken automatically by statements and by `LOCK TABLE`) and 4 row-level modes (taken by `UPDATE`, `DELETE`, `SELECT ... FOR ...`). Ordinary `SELECT` only takes the weakest table lock, so reads never block writes. `ACCESS EXCLUSIVE` conflicts with everything and is what most schema changes need.

Table locks, weakest to strongest:

| Mode | Taken by | Conflicts with (summary) |
|------|----------|--------------------------|
| `ACCESS SHARE` | `SELECT` | only `ACCESS EXCLUSIVE` |
| `ROW SHARE` | `SELECT FOR UPDATE/SHARE` | `EXCLUSIVE`, `ACCESS EXCLUSIVE` |
| `ROW EXCLUSIVE` | `INSERT/UPDATE/DELETE/MERGE` | `SHARE` and stronger |
| `SHARE UPDATE EXCLUSIVE` | `VACUUM`, `ANALYZE`, `CREATE INDEX CONCURRENTLY`, some `ALTER TABLE` | itself and stronger (so only one vacuum/CIC per table) |
| `SHARE` | `CREATE INDEX` (non-concurrent) | blocks writes, allows reads |
| `SHARE ROW EXCLUSIVE` | `CREATE TRIGGER`, some `ALTER TABLE` | self-exclusive |
| `EXCLUSIVE` | `REFRESH MATERIALIZED VIEW CONCURRENTLY` | blocks all but plain reads |
| `ACCESS EXCLUSIVE` | `DROP`, `TRUNCATE`, `VACUUM FULL`, most `ALTER TABLE`, `LOCK TABLE` default | everything, including `SELECT` |

Row locks:

| Mode | Used by | Blocks |
|------|---------|--------|
| `FOR UPDATE` | `DELETE`, `UPDATE` of key columns, explicit | all other row locks |
| `FOR NO KEY UPDATE` | `UPDATE` not touching key columns | all except `FOR KEY SHARE` |
| `FOR SHARE` | explicit | updates and deletes, allows other shares |
| `FOR KEY SHARE` | foreign key checks on the referenced row | only `FOR UPDATE` |

`FOR KEY SHARE` / `FOR NO KEY UPDATE` exist so inserting child rows does not block non-key updates of the parent.

```sql
-- who holds / waits for what
SELECT l.pid, l.locktype, l.mode, l.granted, c.relname
FROM pg_locks l LEFT JOIN pg_class c ON c.oid = l.relation
WHERE l.pid <> pg_backend_pid() ORDER BY l.granted, l.pid;
```

Row locks live in tuple headers, not in memory, so there is no lock-escalation and no limit on the number of locked rows. Locks are held until the end of the transaction (except advisory session locks and savepoint rollback).

> **Follow-up:** Why is `ALTER TABLE` risky on a busy table even if fast? It queues for `ACCESS EXCLUSIVE`; every later query then queues behind it (see the diagnosing blocking question).
