# FastAPI Load Testing

Use this guide if your API is built with FastAPI.

## Main Things To Know

- FastAPI can perform very well, but real throughput depends on whether your code and dependencies are actually async.
- Blocking database calls or blocking HTTP clients can erase the benefit of async endpoints.
- Never treat async syntax alone as proof of scalability.

## Before You Test

- run with Uvicorn or Gunicorn plus Uvicorn workers
- disable reload and development settings
- confirm database drivers and HTTP clients match your async or sync model
- seed realistic data and auth flows

## Recommended Runtime Shape

- use multiple workers for multi-core machines
- benchmark both worker count and connection pool settings
- keep one eye on event-loop blocking

## What Usually Breaks First

- sync work inside `async def`
- blocking ORM or driver usage
- too few workers
- response validation or serialization cost on large payloads
- database pool exhaustion

## What To Watch

- p95 and p99 latency
- event-loop lag
- worker CPU usage
- DB pool usage and wait time
- timeout rate

## Test Flow

1. Test one simple async read endpoint.
2. Test one write endpoint with database interaction.
3. Compare low-load and high-load latency.
4. If CPU is low but latency is high, look for blocking I/O.

## Example

```bash
TARGET_URL=http://localhost:8000 PATH=/api/items k6 run examples/k6/stress.js
```

## FastAPI-Specific Tuning Ideas

- keep blocking code out of async routes
- use efficient JSON serialization
- tune worker count instead of only adding one giant instance
- cache repeated reads
- move heavy background work off the request path

## Rate Limiting For Load Tests

FastAPI apps often use rate limits in the app, gateway, ingress, or WAF layer.
If those limits are low, your test result will describe protection behavior instead of real API capacity.

For a search-heavy route:

- keep login and OTP limits strict
- use a separate higher limit for search during tests
- use a dedicated test identity or allowlisted IP

Use:

`required per-minute limit >= target RPS * 60`

If your responses remain fast but many become `429`, you have not found the FastAPI bottleneck yet.

## Safe Interpretation

If FastAPI underperforms, verify whether the workload is really async end to end before comparing it with other frameworks.
