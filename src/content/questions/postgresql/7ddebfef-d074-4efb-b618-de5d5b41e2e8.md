---
title: "How does the Write-Ahead Log (WAL) work and what are checkpoints?"
stack: postgresql
difficulty: medium
tags: ["wal", "checkpoint", "durability"]
created: "2026-12-19T09:03:18.069Z"
---

## Reference

Before a data page change is written to the table file, the change is first appended to the WAL, a sequential log. On `COMMIT`, PostgreSQL only has to `fsync` the WAL, not the scattered data pages. After a crash it replays WAL from the last checkpoint. A **checkpoint** flushes all dirty buffers to disk so recovery can start from there and old WAL can be recycled.

![WAL write path](https://i.tomnut.com/interview/wal-write-path.webp)

Write path:

1. A backend modifies the page in `shared_buffers` (page becomes dirty) and appends a WAL record to `wal_buffers`, tagged with an LSN.
2. At commit, the WAL up to that LSN is flushed (`synchronous_commit = on`). Only then is the client acknowledged.
3. The checkpointer / bgwriter later write dirty pages to data files, always after the WAL covering them was flushed (write-ahead rule).
4. Crash: redo from the last checkpoint's redo pointer.

| Parameter | Default | Meaning |
|-----------|---------|---------|
| `checkpoint_timeout` | 5min | Max time between checkpoints |
| `max_wal_size` | 1GB | Soft limit that triggers a checkpoint ("requested") |
| `checkpoint_completion_target` | 0.9 | Spread checkpoint writes over this fraction of the interval |
| `synchronous_commit` | on | `off` = may lose last ~3x`wal_writer_delay` of commits, but **no corruption** |
| `wal_level` | replica | `logical` needed for logical replication |
| `full_page_writes` | on | First change to a page after a checkpoint logs the whole 8 KB page (torn-page protection) |

```sql
SELECT checkpoints_timed, checkpoints_req,   -- PG17+: pg_stat_checkpointer (num_timed, num_requested)
       buffers_written
FROM pg_stat_bgwriter;                         -- on PG < 17

SELECT pg_current_wal_lsn(), pg_walfile_name(pg_current_wal_lsn());
```

WAL is also the foundation for replication, PITR, and logical decoding.

> **Follow-up:** Is `synchronous_commit = off` the same as `fsync = off`? No. The former risks losing the last few commits after a crash; `fsync = off` risks **corrupting the database**. Never use the latter in production.
