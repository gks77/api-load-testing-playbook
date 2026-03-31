# Axum Load Testing

Use this guide if your API is built with Axum in Rust.

## Main Things To Know

- Axum is lightweight and sits close to the Tokio async runtime.
- Performance depends heavily on async correctness, database drivers, and payload work.
- Async handlers still suffer if they call blocking code or overload downstream systems.

## Before You Test

- build in release mode
- use the same middleware and tracing setup as production
- confirm database and HTTP clients are configured for realistic concurrency
- test real auth and serialization paths

## Recommended Runtime Shape

- monitor runtime saturation and task pressure
- tune connection pools based on downstream capacity
- compare read-heavy and write-heavy endpoints separately

## What Usually Breaks First

- blocking work inside async handlers
- database pool exhaustion
- large payload serialization cost
- downstream service latency

## What To Watch

- latency percentiles
- CPU and memory
- database pool wait time
- timeout and error rate
- request concurrency versus downstream throughput

## Example

```bash
TARGET_URL=http://localhost:3000 PATH=/api/items k6 run examples/k6/stress.js
```

## Axum-Specific Tuning Ideas

- keep handlers async end to end
- isolate blocking work onto dedicated threads when needed
- reduce serialization overhead on hot paths
- benchmark with realistic database load

## Rate Limiting For Load Tests

If your Axum service uses tower middleware, gateway limits, or WAF rules, watch for `429` before calling the result a backend limit.

For hot routes like search:

- keep strict limits on login and registration
- use a separate higher limit for search during tests
- prefer a dedicated test identity or allowlisted source

Use:

`required per-minute limit >= target RPS * 60`

If sequential requests work but sustained load quickly turns into `429`, you are likely measuring rate protection rather than Axum handler capacity.

## Safe Interpretation

If Axum shows great raw throughput on simple routes but poor results on business endpoints, inspect async boundaries and downstream I/O first.
