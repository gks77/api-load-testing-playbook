# Rails API Load Testing

Use this guide if your API is built with Ruby on Rails.

## Main Things To Know

- Rails API performance depends heavily on Active Record query shape, Puma worker and thread settings, and caching.
- The framework can handle serious traffic when tuned, but defaults are not always enough for peak load.

## Before You Test

- run in production mode
- precompile and cache what production would cache
- benchmark through Puma and the real reverse proxy path
- keep PostgreSQL, Redis, and sidekiq-like background traffic realistic

## Recommended Runtime Shape

- tune Puma workers and threads together
- make sure DB pool size matches total app concurrency
- monitor GC and object allocation during longer tests

## What Usually Breaks First

- Active Record N+1 queries
- DB pool exhaustion
- too many Puma threads for the database size
- object allocation and GC pressure
- slow serialization on large JSON responses

## What To Watch

- p95 and p99 latency
- Puma queueing and worker health
- DB pool and query time
- GC behavior
- memory growth in soak tests

## Example

```bash
TARGET_URL=http://localhost:3000 PATH=/api/accounts k6 run examples/k6/load.js
```

## Rails-Specific Tuning Ideas

- fix N+1 queries first
- keep DB pool aligned with Puma concurrency
- cache read-heavy endpoints
- trim object allocation on hot paths
- compare warm-cache and cold-cache behavior

## Rate Limiting For Load Tests

Rails apps often apply throttling with Rack middleware or edge-layer protection.
If those limits stay low, a benchmark will measure `429` behavior before Puma, Active Record, or PostgreSQL become the bottleneck.

For a hot route like search:

- keep login and sensitive routes strict
- apply a separate higher limit for search during tests
- use a dedicated test account or allowlisted source if possible

Use:

`required per-minute limit >= target RPS * 60`

### Rack::Attack Example

```rb
class Rack::Attack
  throttle('search', limit: 5000, period: 1.minute) do |req|
    req.ip if req.path.start_with?('/api/search')
  end

  throttle('sensitive', limit: 5, period: 1.minute) do |req|
    req.ip if req.path.start_with?('/users/sign_in')
  end
end
```

Use route-specific throttles so search capacity can be tested without weakening sensitive endpoints.

## Safe Interpretation

If Rails stalls under load, inspect Active Record behavior and Puma plus DB pool sizing before blaming Ruby itself.
