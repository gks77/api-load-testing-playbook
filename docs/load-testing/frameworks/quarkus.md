# Quarkus Load Testing

Use this guide if your API is built with Quarkus.

## Main Things To Know

- Quarkus can start fast and run lean, but your real API limit still depends on I/O model, thread usage, persistence, and payload cost.
- Reactive code helps only when the whole request path behaves accordingly.

## Before You Test

- run the production build you actually deploy
- expose metrics and health endpoints
- benchmark the real persistence and auth path
- compare warm JVM behavior with your normal operating profile

## Recommended Runtime Shape

- monitor worker threads and connection pools together
- compare blocking and reactive endpoints separately if your app mixes both
- benchmark read and write endpoints independently

## What Usually Breaks First

- blocking operations in reactive flows
- database pool exhaustion
- allocation-heavy endpoints
- external dependency latency

## What To Watch

- p95 and p99 latency
- CPU and memory
- database wait time
- error rate
- GC behavior during sustained runs

## Example

```bash
TARGET_URL=http://localhost:8080 PATH=/api/orders k6 run examples/k6/load.js
```

## Quarkus-Specific Tuning Ideas

- separate reactive and blocking bottleneck analysis
- inspect SQL and pool sizing before changing framework settings
- reduce serialization cost on hot routes
- compare warm-cache and cold-cache runs

## Rate Limiting For Load Tests

Quarkus systems may enforce limits in filters, gateways, ingress, or WAF layers.
If those protections stay low, your benchmark can measure throttling instead of real backend throughput.

For a search-heavy path:

- keep sensitive routes strict
- apply a separate higher limit for search during tests
- bind any bypass to a test identity, API key, or source IP

Use:

`required per-minute limit >= target RPS * 60`

If latency stays low while `429` rises, the limiter is the active cap, not the Quarkus service itself.

## Safe Interpretation

If Quarkus shows good simple-route numbers but weak business-endpoint results, inspect persistence and blocking behavior before scaling out.
