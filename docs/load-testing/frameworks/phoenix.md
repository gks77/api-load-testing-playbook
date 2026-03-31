# Phoenix Load Testing

Use this guide if your API is built with Phoenix in Elixir.

## Main Things To Know

- Phoenix can handle high concurrency well, but database throughput, Ecto behavior, and payload work still set the practical limit.
- BEAM concurrency helps with connection-heavy workloads, but it does not remove downstream bottlenecks.

## Before You Test

- run production-like releases
- benchmark through the same endpoint and middleware stack as production
- configure database pools and caches realistically
- keep telemetry visible during the run

## Recommended Runtime Shape

- monitor scheduler utilization and database pools together
- compare socket-heavy and standard HTTP API workloads separately
- keep a close eye on Ecto query behavior

## What Usually Breaks First

- Ecto query inefficiency
- database pool limits
- expensive serialization
- downstream dependency latency

## What To Watch

- latency percentiles
- scheduler utilization
- database wait time
- CPU and memory
- timeout and error rate

## Example

```bash
TARGET_URL=http://localhost:4000 PATH=/api/users k6 run examples/k6/load.js
```

## Phoenix-Specific Tuning Ideas

- inspect Ecto query counts and indexes first
- size DB pools based on real concurrent load
- benchmark warm-cache and cold-cache runs
- treat BEAM concurrency as a strength, not a substitute for database tuning

## Rate Limiting For Load Tests

Phoenix deployments may enforce limits through plugs, gateways, or edge protection.
If those rules stay low, your benchmark can hit `429` before the app or database is truly stressed.

For a search endpoint:

- keep auth and sensitive routes strict
- give search a separate higher limit during tests
- tie any bypass to a controlled test identity or source

Use:

`required per-minute limit >= target RPS * 60`

If concurrency looks strong but a large share becomes `429`, document the limiter separately from Phoenix capacity.

## Safe Interpretation

If Phoenix holds up under concurrency but write-heavy endpoints still degrade, the database is often the first place to investigate.
