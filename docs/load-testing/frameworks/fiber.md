# Fiber Load Testing

Use this guide if your API is built with Fiber.

## Main Things To Know

- Fiber is designed for speed and low overhead.
- It often performs very well in raw HTTP benchmarks, but production limits still come from app logic and downstream systems.
- Fast raw router benchmarks do not guarantee high business-endpoint throughput.

## Before You Test

- benchmark the real middleware stack
- keep body parsing and serialization realistic
- use production-like database and cache connections
- confirm logging is not dominating request cost

## Recommended Runtime Shape

- multi-core deployment with realistic CPU limits
- explicit database and client pool settings
- route-level metrics for hot endpoints

## What Usually Breaks First

- downstream I/O
- heavy payload encoding or decoding
- allocation spikes on large bodies
- database saturation

## What To Watch

- latency percentiles
- CPU and memory
- allocation behavior
- error and timeout rates
- downstream pool pressure

## Example

```bash
TARGET_URL=http://localhost:3000 PATH=/api/posts k6 run examples/k6/load.js
```

## Fiber-Specific Tuning Ideas

- keep handlers simple and allocation-aware
- avoid excessive middleware on hot paths
- benchmark real payload sizes, not only tiny JSON
- tune downstream pools together with app concurrency

## Rate Limiting For Load Tests

Fiber apps frequently use middleware or edge-layer throttling.
If those protections stay low, your test can hit `429` before the app or database is truly under pressure.

For a search endpoint:

- keep sensitive endpoints locked down
- raise limits only on search during controlled tests
- use a dedicated test account or allowlisted source

Use:

`required per-minute limit >= target RPS * 60`

If latency stays low while `429` climbs, you are measuring protection, not Fiber throughput.

## Safe Interpretation

Fiber can post strong synthetic benchmark numbers, but your real API limit is still set by business logic and I/O.
