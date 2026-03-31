# ASP.NET Core Load Testing

Use this guide if your API is built with ASP.NET Core.

## Main Things To Know

- ASP.NET Core can deliver very high throughput, but async usage, thread-pool behavior, JSON settings, and database calls still dominate real results.
- The framework is usually not the bottleneck for standard CRUD APIs.

## Before You Test

- run in production mode
- test Kestrel or the full reverse-proxy setup used in production
- keep logging realistic
- confirm EF Core or other data access is tuned and indexed

## Recommended Runtime Shape

- size container or host CPU and memory like production
- monitor thread pool, GC, and Kestrel request stats
- benchmark both read and write endpoints

## What Usually Breaks First

- blocked thread pool because of sync-over-async patterns
- slow EF Core queries
- DB pool exhaustion
- large object allocations and GC pressure
- external dependency latency

## What To Watch

- p95 and p99 latency
- request queueing
- thread-pool starvation signals
- GC metrics
- database latency and connection counts

## Example

```bash
TARGET_URL=http://localhost:5000 PATH=/api/customers k6 run examples/k6/load.js
```

## ASP.NET Core-Specific Tuning Ideas

- avoid sync-over-async patterns
- trim serialization cost on hot routes
- profile EF Core query shape
- keep connection pools healthy
- watch GC during long tests, not only short spikes

## Rate Limiting For Load Tests

ASP.NET Core apps often sit behind rate limiting at the app, gateway, or ingress layer.
If those limits are low, a load test will hit `429` before Kestrel, thread pools, or the database are truly stressed.

For a search endpoint:

- keep tight limits on login and sensitive routes
- use a separate higher limit for search during tests
- bind any bypass to a test user, API key, or allowlisted IP

Use:

`required per-minute limit >= target RPS * 60`

Examples:

- `20 RPS` needs at least `1200/minute`
- `50 RPS` needs at least `3000/minute`

With the built-in rate limiter middleware, define separate named policies for normal traffic, sensitive routes, and search so you can test search capacity without weakening auth protections.

## Safe Interpretation

If throughput falls before CPU is saturated, inspect thread-pool starvation or downstream waits before scaling out blindly.
