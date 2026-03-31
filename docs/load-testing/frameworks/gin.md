# Gin Load Testing

Use this guide if your API is built with Gin in Go.

## Main Things To Know

- Gin is lightweight and often provides strong throughput for JSON APIs.
- Real limits usually come from handler code, database access, and allocation patterns rather than the router itself.

## Before You Test

- build the optimized binary you plan to deploy
- run with realistic environment variables and connection pools
- test the same middleware stack used in production
- make sure logs are not distorting the result

## Recommended Runtime Shape

- benchmark with realistic `GOMAXPROCS`
- monitor garbage collection and allocations
- keep database pool and HTTP client settings explicit

## What Usually Breaks First

- excessive allocations in hot handlers
- slow DB calls
- lock contention
- downstream service waits
- unbounded goroutine growth

## What To Watch

- p95 and p99 latency
- GC pause behavior
- CPU usage
- allocation rate
- database and downstream latency

## Example

```bash
TARGET_URL=http://localhost:8080 PATH=/api/search k6 run examples/k6/stress.js
```

## Gin-Specific Tuning Ideas

- reduce allocations on hot routes
- reuse buffers and clients where appropriate
- avoid unnecessary reflection-heavy work
- inspect database query shape before rewriting Go code

## Rate Limiting For Load Tests

Gin services often implement rate limits in middleware or at the proxy layer.
If those limits are too low, a load test will measure throttling before it measures Go handler capacity.

For search-heavy endpoints:

- keep auth and sensitive routes strict
- raise limits only on search during tests
- use a dedicated test account or allowlisted IP if possible

Use:

`required per-minute limit >= target RPS * 60`

Document `429` behavior separately from backend latency and throughput.

## Safe Interpretation

If Gin performance drops under load, look at allocations, database waits, and lock contention before blaming the framework.
