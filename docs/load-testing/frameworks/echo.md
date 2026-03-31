# Echo Load Testing

Use this guide if your API is built with Echo in Go.

## Main Things To Know

- Echo can perform very well for JSON APIs with low routing overhead.
- Real bottlenecks usually come from handlers, allocations, database calls, and external services.
- Small benchmark wins disappear quickly when the endpoint does real work.

## Before You Test

- run the production binary
- use realistic middleware, auth, and body parsing
- configure database and cache pools explicitly
- keep logs reasonable for high-throughput routes

## Recommended Runtime Shape

- benchmark with realistic `GOMAXPROCS`
- monitor allocations and GC during sustained tests
- size downstream pools with request concurrency in mind

## What Usually Breaks First

- slow queries
- excessive allocations on hot routes
- lock contention
- downstream waits

## What To Watch

- p95 and p99 latency
- allocation rate
- GC behavior
- CPU saturation
- database latency

## Example

```bash
TARGET_URL=http://localhost:1323 PATH=/api/orders k6 run examples/k6/load.js
```

## Echo-Specific Tuning Ideas

- reduce allocations inside handlers
- reuse clients and buffers where appropriate
- inspect query shape before rewriting handler code
- compare warm-cache and cold-cache runs

## Rate Limiting For Load Tests

Echo services often apply rate limiting in middleware or at the proxy layer.
If those values stay low, your test will measure `429` responses instead of actual API capacity.

For search APIs:

- keep sensitive routes strict
- raise limits only for the search path during tests
- use a dedicated test account or allowlisted IP where possible

Use:

`required per-minute limit >= target RPS * 60`

Separate rate-limit behavior from backend throughput in your results.

## Safe Interpretation

If an Echo API falls over at modest traffic, look at allocations and downstream waits before blaming routing performance.
