---
title: "What are RPO and RTO, and how do you design backups and disaster recovery?"
stack: devops
difficulty: hard
tags: ["reliability", "backup", "dr"]
created: "2026-12-19T11:01:29.975Z"
---

## Reference

**RPO** (Recovery Point Objective) is how much data you can afford to lose, measured in time (RPO 5 min means restore to within 5 minutes before the failure). **RTO** (Recovery Time Objective) is how long you can be down. Both are business decisions that dictate cost: lower values need more infrastructure.

| DR strategy | RTO | RPO | Cost | How |
|---|---|---|---|---|
| Backup and restore | Hours | Hours | $ | Backups copied to another region; rebuild with IaC |
| Pilot light | Tens of minutes | Minutes | $$ | Data replicated, minimal core running, scale up on disaster |
| Warm standby | Minutes | Seconds-minutes | $$$ | Scaled-down full copy always running |
| Multi-region active-active | Near zero | Near zero | $$$$ | Both serve traffic; hard data consistency problems |

Concrete practices:

- **3-2-1 rule**: 3 copies, 2 media/types, 1 off-site (other region/account). Make backups **immutable** (S3 Object Lock, separate account) to survive ransomware or a compromised admin.
- Databases: automated snapshots plus **point-in-time recovery** (WAL archiving) for low RPO; test restoring to a new instance.
- **A backup you haven't restored is not a backup.** Schedule restore drills, measure the real RTO, and automate the runbook.
- Rebuild from code: IaC + GitOps means infrastructure is reproducible; only *data* needs backups. Keep IaC state and secrets recoverable too.
- Replication is not backup: a `DROP TABLE` or corruption replicates instantly to replicas.
- Define dependencies: DNS, identity provider, CI/CD and registry also need a DR story (can you deploy if your CI is down?).

```bash
# Postgres point-in-time recovery sketch (managed services expose this as a restore-to-time option)
aws rds restore-db-instance-to-point-in-time \
  --source-db-instance-identifier prod-db \
  --target-db-instance-identifier prod-db-restore \
  --restore-time 2026-10-08T09:55:00Z
```

> **Follow-up:** Multi-AZ vs multi-region? Multi-AZ protects against a datacenter failure with automatic failover (high availability); multi-region protects against a whole-region outage or logical disasters at much higher cost and complexity.
