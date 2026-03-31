# Flask API Load Testing

Use this guide if your API is built with Flask.

## Main Things To Know

- Flask itself is lightweight; performance is usually shaped by WSGI server choice, worker count, and downstream calls.
- Flask apps often look fast in simple demos and then slow down because of ORM or per-request setup overhead.
- Never benchmark the built-in dev server.

## Before You Test

- run with Gunicorn or uWSGI
- disable debug mode
- confirm database pools and caches are configured like production
- keep request logging realistic

## Recommended Runtime Shape

- multiple workers behind a reverse proxy
- tune worker count based on CPU and database limits
- separate static delivery from API testing if relevant

## What Usually Breaks First

- per-request DB setup
- slow ORM queries
- too few workers
- synchronous external HTTP calls
- large JSON encoding cost

## What To Watch

- worker utilization
- latency percentiles
- DB query time
- error rate and timeouts
- memory growth during soak tests

## Example

```bash
TARGET_URL=http://localhost:5000 PATH=/api/orders k6 run examples/k6/load.js
```

## Flask-Specific Tuning Ideas

- reuse expensive clients and connections
- reduce ORM chatter
- cache expensive responses
- paginate large list endpoints
- keep middleware and request hooks lean

## Rate Limiting For Load Tests

Flask APIs are often protected by middleware, Flask extensions, or reverse-proxy rate limits.
If those limits are low, a benchmark can become a throttle test instead of an app-capacity test.

For hot routes like search:

- keep strict limits on login and sensitive flows
- use a separate higher limit for search during tests
- prefer a dedicated test identity or allowlisted source

Use:

`required per-minute limit >= target RPS * 60`

If your `429` rate rises while latency stays low, the limiter is the current bottleneck, not Flask itself.

## Safe Interpretation

Flask can serve high traffic well when the endpoint is simple and workers are tuned correctly.
Most low-capacity results come from app design or deployment choices rather than Flask alone.
