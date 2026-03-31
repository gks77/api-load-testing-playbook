# Actix Web Load Testing

Use this guide if your API is built with Actix Web in Rust.

## Main Things To Know

- Actix Web can deliver very strong throughput with low overhead.
- Real limits usually come from database access, locking, payload handling, or downstream dependencies.
- Fast router benchmarks do not replace endpoint-level load tests.

## Before You Test

- run a release build
- use production-like database and cache settings
- benchmark the real middleware stack
- keep logging realistic so it does not dominate the request path

## Recommended Runtime Shape

- size worker threads to match CPU and workload
- monitor database pool limits alongside request concurrency
- watch tail latency, not only average latency

## What Usually Breaks First

- database pool exhaustion
- blocking operations inside handlers
- lock contention around shared state
- payload parsing or serialization cost on large bodies

## What To Watch

- p95 and p99 latency
- CPU saturation
- database wait time
- timeout and error rates
- memory growth during soak tests

## Example

```bash
TARGET_URL=http://localhost:8080 PATH=/api/users k6 run examples/k6/load.js
```

## Actix Web-Specific Tuning Ideas

- avoid blocking calls on async handlers
- inspect pool sizing together with worker count
- reduce shared-state contention
- benchmark realistic payload sizes, not only tiny JSON responses

## Rate Limiting For Load Tests

If your Actix Web service is protected by middleware, proxy rules, or WAF throttling, make sure you are not benchmarking `429` behavior instead of backend capacity.

For a search-heavy route:

- keep strict limits on login and OTP flows
- use a separate higher limit for search during tests
- prefer a dedicated test identity or allowlisted source

Use:

`required per-minute limit >= target RPS * 60`

If responses stay fast but a large share becomes `429`, you are measuring protection rules first, not Actix Web saturation.

## Safe Interpretation

If an Actix Web API slows down early, the bottleneck is often in I/O or shared-state design rather than the framework core.
