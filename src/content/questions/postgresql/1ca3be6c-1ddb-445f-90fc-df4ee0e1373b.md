---
title: "How does CREATE INDEX CONCURRENTLY work and what can go wrong?"
stack: postgresql
difficulty: hard
tags: ["indexes", "concurrently", "migrations"]
created: "2026-12-19T09:03:31.069Z"
---

## Reference

`CREATE INDEX CONCURRENTLY` (CIC) builds the index without blocking writes: it takes only a `SHARE UPDATE EXCLUSIVE` lock, scans the table twice, and waits for transactions that could hold older snapshots before marking the index valid. It takes longer and uses more I/O than a plain build, and it cannot run inside a transaction block.

Phases: (1) catalog entry created as `indisvalid = false`, wait for existing writers; (2) first heap scan builds the index; (3) wait again, second scan merges tuples inserted meanwhile; (4) wait for all transactions older than the second snapshot, then mark valid.

```sql
CREATE INDEX CONCURRENTLY idx_orders_user ON orders (user_id);   -- not inside BEGIN...COMMIT

-- failure (deadlock, cancel, unique violation) leaves an INVALID index that still taxes writes
SELECT indexrelid::regclass, indisvalid
FROM pg_index WHERE NOT indisvalid;

DROP INDEX CONCURRENTLY idx_orders_user;           -- then retry
REINDEX INDEX CONCURRENTLY idx_orders_user;        -- PG12+: rebuild bloated/invalid index online
```

Gotchas:

- **Long-running transactions stall CIC** at the wait phases (it must wait for every older snapshot), so it can hang for hours. Check `pg_stat_progress_create_index` and `pg_stat_activity`.
- Failed CIC leaves an invalid index; a failed `UNIQUE` CIC still enforces uniqueness for new writes while invalid.
- Run one CIC per table at a time (self-conflicting lock).
- Replace a constraint index online: build a unique index concurrently, then `ALTER TABLE ... ADD CONSTRAINT ... PRIMARY KEY USING INDEX idx` (short lock).
- Migration tools (Rails/Flyway/Alembic) wrap migrations in transactions by default; disable that for the CIC migration.
- On a partitioned table, `CREATE INDEX CONCURRENTLY` on the parent is not supported; create it per partition concurrently, then create the parent index with `ON ONLY` and attach the child indexes.

> **Follow-up:** Why not always CIC? ~2x slower, double scan, and the invalid-index risk; on a table nobody is writing yet a plain `CREATE INDEX` is fine.
