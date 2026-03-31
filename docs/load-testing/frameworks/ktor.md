# Ktor Load Testing

Use this guide if your API is built with Ktor.

## Main Things To Know

- Ktor is flexible and can perform very well, but results depend on engine choice, coroutines usage, and downstream systems.
- Async-style code still suffers if database or HTTP clients block underneath.

## Before You Test

- run the production build
- use realistic engine, coroutine, and serialization settings
- benchmark the same auth and middleware behavior as production
- size database pools intentionally

## Recommended Runtime Shape

- monitor request handling threads and coroutine pressure
- size connection pools with workload characteristics in mind
- compare read and write paths separately

## What Usually Breaks First

- blocking calls hidden under coroutine-based handlers
- database saturation
- serialization cost on large payloads
- thread or pool pressure

## What To Watch

- p95 and p99 latency
- CPU and heap usage
- database wait time
- error rate
- GC behavior during long runs

## Example

```bash
TARGET_URL=http://localhost:8080 PATH=/api/customers k6 run examples/k6/load.js
```

## Ktor-Specific Tuning Ideas

- keep coroutine-based handlers non-blocking end to end
- inspect serialization cost on hot routes
- tune engine and pool settings together
- profile database access before scaling the app tier

## Rate Limiting For Load Tests

Ktor deployments may apply limits in Ktor plugins, gateways, ingress rules, or WAF layers.
If those protections stay low, your test can hit `429` before Ktor itself becomes the bottleneck.

For a search-heavy endpoint:

- keep auth and sensitive routes strict
- use a separate higher limit for search during tests
- tie any bypass to a test account or test IP

Use:

`required per-minute limit >= target RPS * 60`

If you see low latency and many `429` responses, document the limiter separately from application capacity.

## Safe Interpretation

If Ktor performance is unstable, verify where blocking calls enter the pipeline before adjusting framework settings.
