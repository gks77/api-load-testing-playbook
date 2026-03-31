# Fastify Load Testing

Use this guide if your API is built with Fastify.

## Main Things To Know

- Fastify is designed for low overhead and usually outperforms heavier Node frameworks on simple JSON APIs.
- The same Node.js event-loop limits still apply.
- Validation, serialization, and plugin choices affect capacity.

## Before You Test

- run in production mode
- validate that schema definitions reflect real payloads
- benchmark with the plugins you actually use
- confirm DB and cache settings are realistic

## Recommended Runtime Shape

- multiple processes or instances for multi-core hosts
- reverse proxy or load balancer in front
- keep hot routes lean and schema-driven

## What Usually Breaks First

- synchronous CPU work
- plugin overhead on hot routes
- database saturation
- JSON serialization for large responses

## What To Watch

- event-loop delay
- latency percentiles
- per-process CPU
- error rate under sustained load
- downstream service latency

## Example

```bash
TARGET_URL=http://localhost:3000 PATH=/api/healthz k6 run examples/k6/load.js
```

## Fastify-Specific Tuning Ideas

- define response schemas for faster serialization
- trim plugin and hook overhead on hot paths
- keep handlers small and non-blocking
- scale with more processes when CPU climbs

## Rate Limiting For Load Tests

Fastify apps often use plugin-based rate limiting.
If the limiter is tuned for production protection, it can become the first bottleneck during a benchmark.

For a search-heavy API:

- keep strict limits on sensitive endpoints
- apply a separate higher limit for search during tests
- use a dedicated test account or allowlisted IP when possible

### Capacity Formula

Use:

`required per-minute limit >= target RPS * 60`

Examples:

- `20 RPS` needs at least `1200/minute`
- `50 RPS` needs at least `3000/minute`
- `100 RPS` needs at least `6000/minute`

### Practical Recommendation

If you see fast responses but frequent `429` errors:

- you are measuring the rate limiter
- not the true Fastify handler or downstream capacity

Separate those two results in your docs and dashboards.

### @fastify/rate-limit Example

If you use `@fastify/rate-limit`, you can apply a higher limit only to the search route.

```js
import Fastify from 'fastify';

const fastify = Fastify({ logger: true });

await fastify.register(import('@fastify/rate-limit'), {
  global: false,
  max: 100,
  timeWindow: '1 minute',
});

fastify.get('/api/v1/search', {
  config: {
    rateLimit: {
      max: 5000,
      timeWindow: '1 minute',
    },
  },
}, async (request, reply) => {
  return { ok: true };
});

fastify.post('/api/v1/users/user-login/login', {
  config: {
    rateLimit: {
      max: 5,
      timeWindow: '1 minute',
    },
  },
}, async (request, reply) => {
  return { ok: true };
});
```

Optional allowlist for a controlled test source:

```js
fastify.get('/api/v1/search', {
  config: {
    rateLimit: {
      max: 5000,
      timeWindow: '1 minute',
      allowList: ['203.0.113.10'],
    },
  },
}, handler);
```

If the app runs on multiple instances, use a shared backing store rather than relying only on per-instance memory.

## Safe Interpretation

Fastify usually handles high raw RPS well for simple endpoints, but real limits still come from your handler logic and downstream services.
