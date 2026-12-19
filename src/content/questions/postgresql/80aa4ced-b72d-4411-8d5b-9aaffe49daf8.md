---
title: "How do you handle replication lag, read replicas, and synchronous commit trade-offs?"
stack: postgresql
difficulty: hard
tags: ["replication", "ha", "synchronous-commit", "hot-standby"]
created: "2026-12-19T09:03:44.069Z"
---

## Reference

Measure lag in both bytes and time; accept staleness on async replicas or pay latency for synchronous replication; and design reads that need read-your-writes to go to the primary (or wait for an LSN).

```sql
-- on the primary
SELECT application_name, state, sync_state,
       pg_wal_lsn_diff(pg_current_wal_lsn(), replay_lsn) AS bytes_behind,
       write_lag, flush_lag, replay_lag
FROM pg_stat_replication;

-- on a standby
SELECT now() - pg_last_xact_replay_timestamp() AS replay_delay;   -- misleading if no writes happen
```

`synchronous_commit` levels:

| Setting | Commit returns when | Durability / latency |
|---------|--------------------|----------------------|
| `off` | WAL not yet flushed locally | May lose last ~ms-s of commits on crash; no corruption; fastest |
| `local` | Flushed locally only | Ignores sync standbys |
| `remote_write` | Standby received and wrote (OS cache) | Survives primary crash, not standby OS crash |
| `on` | Standby **flushed** WAL to disk (if `synchronous_standby_names` set), else local flush | Zero data loss on failover with a sync standby; adds a network round trip |
| `remote_apply` | Standby **replayed** it | Read-your-writes on that standby; slowest |

```conf
synchronous_standby_names = 'ANY 1 (replica_a, replica_b)'   # quorum: tolerate one standby down
```

Pitfalls:

- With a single sync standby and no quorum, if the standby dies **writes hang** until you remove it from `synchronous_standby_names`. Use quorum (`ANY n`).
- **Hot standby query conflicts**: a long query on a standby conflicts with WAL replay (vacuum cleanup, locks). Either the query is cancelled (`canceling statement due to conflict with recovery`, controlled by `max_standby_streaming_delay`) or replay is delayed (lag grows). `hot_standby_feedback = on` avoids cancellations but makes the primary's vacuum retain dead tuples (bloat).
- Lag causes: slow standby disk, long-running replay conflicts, big transactions, `wal_level=logical` decoding, network.
- Read-after-write: route a user's reads to the primary for N seconds after a write, or capture `pg_current_wal_lsn()` on write and wait until the replica's `pg_last_wal_replay_lsn()` passes it.
- Failover: automated tools (Patroni, repmgr, cloud-managed) promote the most advanced standby; async failover can lose commits, and the old primary must be rewound (`pg_rewind`) before rejoining.

> **Follow-up:** What does `synchronous_commit = on` do when no `synchronous_standby_names` is set? It only waits for the local WAL flush, so it is not synchronous replication.
