---
title: "What are replication slots and why can they take down a primary?"
stack: postgresql
difficulty: hard
tags: ["replication", "slots", "wal", "incident"]
created: "2026-12-19T09:03:43.069Z"
---

## Reference

A replication slot makes the primary **retain WAL** until the consumer (a standby or logical subscriber/CDC tool like Debezium) confirms it. This prevents the consumer from falling irrecoverably behind, but if the consumer is down, slow, or abandoned, WAL accumulates in `pg_wal` until the disk fills and the primary crashes or stops accepting writes.

```sql
SELECT slot_name, slot_type, active, wal_status,
       pg_size_pretty(pg_wal_lsn_diff(pg_current_wal_lsn(), restart_lsn)) AS retained_wal,
       safe_wal_size
FROM pg_replication_slots;
--  slot_name | slot_type | active | wal_status | retained_wal
--  debezium  | logical   | f      | extended   | 412 GB        <- consumer is dead
```

Risks and mitigations:

| Risk | Detail | Mitigation |
|------|--------|------------|
| Disk full from retained WAL | Inactive/lagging slot | Alert on `retained_wal`; set `max_slot_wal_keep_size` (PG13+) so the slot is invalidated (`wal_status = lost`) instead of killing the primary |
| Vacuum blocked | Logical slots hold `catalog_xmin`; physical slots with `hot_standby_feedback` hold `xmin` | Monitor `xmin`/`catalog_xmin` age; drop abandoned slots |
| Abandoned slot after decommissioning a consumer | Retention forever | `SELECT pg_drop_replication_slot('name');` |
| Long transactions delay logical decoding | Large txns are decoded at commit | Keep txns small; `logical_decoding_work_mem`, streaming of in-progress txns |
| Slots not carried to the new primary on failover | Consumer loses position | PG17 failover slots (`failover = true` + `sync_replication_slots`), or tools like Patroni that manage slots |
| Heartbeat / low-traffic DB | Debezium slot LSN stalls on idle databases while other DBs write WAL | Write heartbeat rows regularly |

`max_replication_slots` limits how many exist. A restore of a standby from backup requires recreating its slot. After recreating a logical slot you must re-snapshot the data.

> **Follow-up:** Temporary vs permanent slots? Temporary slots (used by `pg_basebackup -X stream`) vanish at session end; permanent slots persist across restarts and are the dangerous ones.
