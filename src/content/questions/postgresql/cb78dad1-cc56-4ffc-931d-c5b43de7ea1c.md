---
title: "What is the difference between streaming (physical) replication and logical replication?"
stack: postgresql
difficulty: medium
tags: ["replication", "wal", "logical"]
created: "2026-12-19T09:03:42.069Z"
---

## Reference

**Streaming replication** ships the raw WAL stream to a standby that replays it byte-for-byte: an exact binary copy of the whole cluster, read-only (hot standby), same major version and architecture. **Logical replication** decodes WAL into row-level changes (INSERT/UPDATE/DELETE) per table through a publication/subscription model: the subscriber is a normal writable database and can run a different version or have different indexes.

![Streaming vs logical replication](https://i.tomnut.com/interview/replication-streaming-vs-logical.webp)

| | Streaming (physical) | Logical |
|--|----------------------|---------|
| Unit | Whole cluster (all DBs) | Selected tables (publication), optional row filters/column lists |
| Standby is | Read-only | Writable independent DB |
| Versions | Same major | Cross-version (upgrades!) |
| DDL | Replicated (it's the same bytes) | **Not replicated**; apply schema changes yourself first |
| Sequences | Replicated | Not replicated by default |
| Use for | HA, failover, read replicas, backups | Zero-downtime major upgrades, CDC/ETL, selective sync, multi-region |
| `wal_level` | `replica` | `logical` |
| Overhead | Low | Higher (decoding), needs replica identity |

```sql
-- Streaming: on the primary
--   wal_level = replica, max_wal_senders = 10, a replication role, pg_hba entry
-- Standby: pg_basebackup -h primary -D /var/lib/postgresql/data -R -X stream

SELECT client_addr, state, sync_state,
       pg_wal_lsn_diff(pg_current_wal_lsn(), replay_lsn) AS replay_lag_bytes
FROM pg_stat_replication;

-- Logical
-- publisher:
CREATE PUBLICATION pub_orders FOR TABLE orders, order_items;
-- subscriber (tables must already exist):
CREATE SUBSCRIPTION sub_orders
  CONNECTION 'host=primary dbname=shop user=repl' PUBLICATION pub_orders;
```

Details: logical replication needs a **replica identity** (primary key by default) to identify rows for `UPDATE`/`DELETE`; tables without a PK need `REPLICA IDENTITY FULL` (expensive). PG17 added `pg_createsubscriber` (convert a physical standby into a logical subscriber), failover of logical slots to standbys, and `pg_upgrade` preserving logical slots.

Replication is **asynchronous by default**: a failover can lose recent commits unless you use synchronous replication.

> **Follow-up:** Replica vs backup? A replica faithfully replicates a `DROP TABLE` or bad `UPDATE` within seconds; you still need backups/PITR.
