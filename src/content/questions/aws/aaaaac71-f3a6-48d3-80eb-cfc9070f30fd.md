---
title: "EC2 instance types, Graviton and purchasing options: what should you know?"
stack: aws
difficulty: easy
tags: ["ec2", "compute", "cost"]
created: "2026-12-19T10:47:54.499Z"
---

## Reference

An instance type name encodes **family, generation, attributes and size**: `m7g.xlarge` is general purpose (`m`), 7th generation, Graviton (`g`), `xlarge`. Choose the family by workload shape, then choose the purchasing option by how predictable your usage is.

| Family | Optimized for | Examples |
|---|---|---|
| T (t3, t4g) | Burstable general purpose (CPU credits) | Dev, small sites |
| M | General purpose, balanced | App servers |
| C | Compute | Batch, encoding, game servers |
| R / X | Memory | Caches, in-memory DBs |
| I / D | Local NVMe / dense storage | Databases, data warehouses |
| P / G / Inf / Trn | GPU and ML accelerators | Training, inference |

Attribute letters: `g` Graviton (Arm), `a` AMD, `i` Intel, `d` local NVMe, `n` enhanced networking, `e` extra memory/storage.

**Graviton** (AWS-designed Arm CPUs) typically gives better price-performance than comparable x86 (AWS cites up to around 40%, with lower power use). Most Node.js, Java, Go, Python workloads run unchanged; you need Arm builds of native dependencies and **multi-arch container images** (`docker buildx --platform linux/amd64,linux/arm64`). It also applies to RDS/Aurora, ElastiCache, Lambda (`arm64`) and Fargate.

**Purchasing options**

| Option | Discount | Commitment | Best for |
|---|---|---|---|
| On-Demand | none | None, per-second billing | Spiky, new or short workloads |
| Compute Savings Plan | up to ~66% | $/hour for 1 or 3 years; applies to EC2, Fargate, Lambda across families/Regions | Steady baseline, flexibility |
| EC2 Instance Savings Plan | up to ~72% | 1 or 3 years, one family in a Region | Stable fleet |
| Reserved Instances | up to ~72% | 1 or 3 years, instance attributes (Convertible lets you change) | Legacy; Savings Plans usually simpler |
| Spot | up to ~90% | None, can be reclaimed with a **2-minute warning** | Stateless, fault-tolerant, batch, CI, containers |
| Capacity Reservation / Dedicated Hosts | none / varies | Capacity guarantee / licensing, compliance | Guaranteed capacity, BYOL |

Typical mix: Savings Plans for the always-on baseline, On-Demand for variable load, Spot (diversified across many instance types and AZs) for fault-tolerant work.

```bash
aws ec2 run-instances --image-id resolve:ssm:/aws/service/ami-amazon-linux-latest/al2023-ami-kernel-default-arm64 \
  --instance-type t4g.small --iam-instance-profile Name=app-profile \
  --metadata-options HttpTokens=required
```

> **Follow-up:** "What if a T instance runs out of CPU credits?" In standard mode it is throttled to baseline; in unlimited mode (default for T3/T4g) it keeps bursting and you pay surplus charges. Sustained load belongs on M or C.

---
