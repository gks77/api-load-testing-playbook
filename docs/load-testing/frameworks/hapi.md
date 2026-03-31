# Hapi Load Testing

Use this guide if your API is built with Hapi on Node.js.

## Main Things To Know

- Hapi provides a rich feature set, but feature depth can add overhead on hot routes.
- As with other Node frameworks, blocking sync work can stall the event loop.
- Validation, auth, and plugin layers deserve extra attention during load tests.

## Before You Test

- run with production settings
- benchmark the real auth and validation path
- use the same plugins enabled in production
- keep logging realistic and non-blocking where possible

## Recommended Runtime Shape

- multiple instances or clustered processes on multi-core machines
- monitor event-loop delay
- tune downstream connection pools alongside app concurrency

## What Usually Breaks First

- expensive validation
- synchronous CPU-heavy work
- database or cache saturation
- plugin overhead on hot routes

## What To Watch

- p95 latency
- event-loop delay
- CPU per process
- error and timeout rate
- downstream resource usage

## Example

```bash
TARGET_URL=http://localhost:3000 PATH=/api/users k6 run examples/k6/stress.js
```

## Hapi-Specific Tuning Ideas

- keep validation focused on real risk points
- trim plugin and extension overhead on hot paths
- move CPU-heavy work out of the request lifecycle
- scale with more processes instead of overloading one event loop

## Rate Limiting For Load Tests

Hapi services may enforce limits through plugins, gateways, or edge protection.
If those values stay low during a benchmark, your test is measuring `429` behavior instead of backend capacity.

For a search route:

- keep login and sensitive routes strict
- use a separate higher limit for search during tests
- use a dedicated test identity or allowlisted source

Use:

`required per-minute limit >= target RPS * 60`

If requests remain fast but are rejected under sustained traffic, the limiter is currently in front of the app bottleneck.

## Safe Interpretation

If Hapi underperforms compared with a minimal Node stack, compare equal functionality before drawing framework conclusions.
