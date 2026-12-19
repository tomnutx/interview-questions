---
title: "How does EC2 Auto Scaling work?"
stack: aws
difficulty: easy
tags: ["ec2", "auto-scaling", "availability"]
created: "2026-12-19T10:47:55.499Z"
---

## Reference

An **Auto Scaling group (ASG)** keeps a number of identical instances (min, desired, max) running across AZs from a **launch template**, replaces unhealthy ones, and scales the desired capacity based on policies. Behind an ALB it gives self-healing, elastic capacity.

Parts:

- **Launch template**: AMI, instance type(s), security groups, instance profile, user data. Versioned.
- **Health checks**: EC2 status by default; enable **ELB health checks** so an instance failing the application check is replaced.
- **Scaling policies**
  - **Target tracking** (recommended): hold a metric near a target, for example average CPU 50% or **ALB `RequestCountPerTarget`**.
  - **Step / simple**: thresholds from CloudWatch alarms.
  - **Scheduled**: known peaks (business hours).
  - **Predictive**: forecasts from history for cyclical load.
- **Warm-up and cooldown** avoid flapping while new instances boot.
- **Mixed instances policy**: several instance types and an On-Demand/Spot split, with **capacity rebalancing** to proactively replace Spot instances at risk.
- **Instance refresh** for rolling AMI updates, **lifecycle hooks** for drain/initialization, **warm pools** for faster scale-out.

```ts
import * as autoscaling from 'aws-cdk-lib/aws-autoscaling';

const asg = new autoscaling.AutoScalingGroup(this, 'Asg', {
  vpc, minCapacity: 2, maxCapacity: 10,
  instanceType: new ec2.InstanceType('m7g.large'),
  machineImage: ecs.EcsOptimizedImage.amazonLinux2023(ecs.AmiHardwareType.ARM),
  healthChecks: autoscaling.HealthChecks.withAdditionalChecks({ additionalTypes: [autoscaling.AdditionalHealthCheckType.ELB] }),
});
asg.scaleOnCpuUtilization('Cpu', { targetUtilizationPercent: 50 });
```

For queue workers, scale on **backlog per instance** (queue depth divided by instances) rather than CPU. Scaling is also available for ECS services, DynamoDB, Aurora replicas and Lambda provisioned concurrency through Application Auto Scaling.

> **Follow-up:** "Why can scaling be too slow?" Boot plus app warm-up time (minutes) versus a sudden spike. Remedies: lower the target, warm pools, pre-baked AMIs, scheduled/predictive scaling, or move to containers/Lambda.

---
