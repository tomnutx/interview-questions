---
title: "ECS vs EKS vs Fargate vs Lambda vs App Runner: how do you choose?"
stack: aws
difficulty: hard
tags: ["compute", "containers", "serverless", "architecture"]
created: "2026-12-19T10:47:56.499Z"
---

## Reference

Pick the **most managed option that fits the workload**. Lambda for event-driven and spiky short work, **ECS on Fargate** as the default for containers without cluster ops, **EKS** when you need Kubernetes (ecosystem, portability, existing skills), and EC2-backed capacity when you need GPUs, special hardware or lowest unit cost at steady load.

| Option | Model | Strengths | Limits / cost |
|---|---|---|---|
| **Lambda** | Functions, event-driven, scale to zero | No servers, per-ms billing, huge event ecosystem | 15 min max, cold starts, statelessness, concurrency and per-request costs at constant high load |
| **ECS on Fargate** | Containers, serverless compute | No nodes to patch, simple, deep AWS integration, Graviton and Spot supported | Pricier per vCPU than well-packed EC2, fewer knobs, no privileged containers/GPUs |
| **ECS on EC2** | Containers on your instances | Cheaper at scale, GPUs, daemon tasks | You patch and scale the fleet |
| **EKS** (EC2, Fargate or **Auto Mode**) | Managed Kubernetes | Portable API, CRDs, Helm, operators, huge ecosystem | Control plane about $0.10/hour per cluster, upgrade burden, complexity; Auto Mode manages nodes for you |
| **ECS Express Mode** | Container image + two roles -> Fargate service behind an ALB | App Runner-like simplicity with the full ECS feature set | Newer; container images only |
| **App Runner** | Source/image to HTTPS service | Minimal config, autoscaling, built-in LB and TLS | **Closed to new customers since April 30, 2026**, no new features; AWS points to ECS Express Mode |
| **Lambda Managed Instances** | Lambda programming model on EC2 instances you pick (Nov 2025) | Lambda DX with EC2 pricing options, multi-concurrency per environment | EC2 price plus about 15% management fee; for steady, predictable load |
| **Elastic Beanstalk / Lightsail** | PaaS-like / simple VPS | Fast start | Legacy / limited, rarely the best 2026 choice |

Decision cues:

1. **Request-driven glue, webhooks, cron, event processing** -> Lambda.
2. **Long-running HTTP service, WebSockets, steady traffic, background workers** -> ECS Fargate.
3. **Platform team, multi-cloud intent, Kubernetes tooling (Argo CD, Istio, operators)** -> EKS.
4. **Constant high utilization and cost pressure** -> containers on EC2 with Savings Plans or Spot, bin-packed.
5. **Spiky container workloads needing scale to zero** -> Lambda container images or Fargate with scheduled scaling.

Cost intuition: Lambda is cheapest for low or bursty traffic and gets expensive for sustained load around the clock; Fargate costs more than EC2 per vCPU but saves operational time; EKS adds control plane and platform engineering overhead. Always **Graviton** where possible.

```bash
# Smallest path to a running container service
aws ecs create-service --cluster prod --service-name api \
  --task-definition api:12 --desired-count 2 --launch-type FARGATE \
  --network-configuration 'awsvpcConfiguration={subnets=[subnet-a,subnet-b],securityGroups=[sg-app]}' \
  --load-balancers targetGroupArn=arn:aws:elasticloadbalancing:...,containerName=api,containerPort=3000
```

> **Follow-up:** "When does Lambda stop being cost-effective?" Roughly when a function runs near-continuously at high concurrency; compare the monthly Lambda bill to the same load on Fargate or EC2 Savings Plans.

---
