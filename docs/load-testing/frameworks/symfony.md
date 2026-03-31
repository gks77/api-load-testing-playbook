# Symfony API Load Testing

Use this guide if your API is built with Symfony.

## Main Things To Know

- Symfony performance depends strongly on PHP runtime setup, middleware, Doctrine query behavior, and cache usage.
- The framework can handle strong production traffic when PHP-FPM and the database are tuned properly.
- Never test in debug mode.

## Before You Test

- set production environment values
- disable debug mode
- warm caches as production would
- benchmark through the real web server and PHP-FPM path

## Recommended Runtime Shape

- tune PHP-FPM workers carefully
- keep OPcache enabled
- size database and Redis settings like production
- compare warm-cache and cold-cache behavior

## What Usually Breaks First

- Doctrine N+1 queries
- PHP-FPM worker saturation
- session or cache backend slowness
- expensive serialization or validation

## What To Watch

- p95 latency
- PHP-FPM busy workers
- database query time
- Redis latency
- CPU and memory usage

## Example

```bash
TARGET_URL=http://localhost:8000 PATH=/api/products k6 run examples/k6/stress.js
```

## Symfony-Specific Tuning Ideas

- inspect Doctrine query count and indexing first
- cache repeated reads
- reduce middleware on hot paths
- right-size PHP-FPM workers with database limits in mind

## Rate Limiting For Load Tests

Symfony applications may rate limit through Symfony components, reverse proxies, or edge protection.
If those values stay low, your benchmark can hit `429` before PHP-FPM or Doctrine become the real bottleneck.

For a search-heavy route:

- keep login and other sensitive flows strict
- use a separate higher limit for search during tests
- tie any bypass to a controlled test identity or source

Use:

`required per-minute limit >= target RPS * 60`

### Symfony RateLimiter Example

```yaml
framework:
  rate_limiter:
    search:
      policy: 'fixed_window'
      limit: 5000
      interval: '1 minute'
    sensitive:
      policy: 'fixed_window'
      limit: 5
      interval: '1 minute'
```

Apply the high-capacity limiter only to the search route during controlled tests.

## Safe Interpretation

If Symfony degrades quickly, Doctrine query shape and PHP-FPM limits often explain more than framework overhead alone.
