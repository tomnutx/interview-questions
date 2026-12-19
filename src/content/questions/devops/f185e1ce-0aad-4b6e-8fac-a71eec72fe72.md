---
title: "What makes a good alert, and how do you avoid alert fatigue?"
stack: devops
difficulty: hard
tags: ["observability", "alerting", "oncall"]
created: "2026-12-19T11:01:26.975Z"
---

## Reference

Page a human only for conditions that are **urgent, actionable and user-impacting**. Everything else is a ticket, a dashboard or nothing. Alert on **symptoms** (users see errors/slowness), not causes (CPU at 80%); use causes for diagnosis dashboards.

```yaml
# Prometheus alerting rule (symptom-based, with `for` and a runbook)
groups:
  - name: api-slo
    rules:
      - alert: ApiHighErrorRate
        expr: |
          sum(rate(http_requests_total{job="api",status=~"5.."}[5m]))
            / sum(rate(http_requests_total{job="api"}[5m])) > 0.02
        for: 10m
        labels: { severity: page, team: backend }
        annotations:
          summary: "API 5xx ratio above 2% for 10m"
          runbook_url: https://wiki.example.com/runbooks/api-5xx
          dashboard: https://grafana.example.com/d/api
```

Checklist for each alert: Does it need action *now*? Is there a runbook? Does it have an owner? Is the threshold tied to an SLO? Is it deduplicated and grouped (**Alertmanager** grouping, inhibition so a node-down alert silences its pod alerts, routing by severity and team)? Use `for:` to avoid flapping on blips, and multi-window burn rates.

Anti-patterns: alerting on every metric, alerts nobody acts on (delete them), no ownership, paging at 3am for a single failed retryable job, alerting on a dependency you can't fix without context. Track **alert quality** (percent actionable, pages per on-call shift, time to acknowledge) and review noisy alerts weekly. Sustainable on-call: follow-the-sun or rotations of enough people, compensation, and the rule that repeated manual fixes become automation.
