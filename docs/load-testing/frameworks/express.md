# Express Load Testing

Use this guide if your API is built with Express.

## Main Things To Know

- Express runs on Node.js, so a single process uses one event loop.
- Slow sync work blocks the whole process.
- Throughput depends a lot on middleware cost, JSON work, and downstream latency.

## Before You Test

- run with `NODE_ENV=production`
- use a production process manager or container setup
- test with clustering or multiple instances if that matches production
- make sure logs are not the dominant cost

## Recommended Runtime Shape

- multiple Node processes for multi-core hosts
- reverse proxy or load balancer in front
- connection pooling for databases and HTTP clients

## What Usually Breaks First

- synchronous CPU-heavy code
- oversized middleware chains
- blocking JSON or crypto work
- connection pool limits
- too much logging on hot paths

## What To Watch

- event-loop delay
- CPU usage per process
- p95 latency
- 5xx and timeout rates
- database wait time

## Example

```bash
TARGET_URL=http://localhost:3000 PATH=/api/products k6 run examples/k6/stress.js
```

## Express-Specific Tuning Ideas

- remove unnecessary middleware from hot routes
- avoid sync filesystem or crypto calls on the request path
- move CPU-heavy work to background jobs or worker threads
- compress only when it helps enough to justify CPU cost
- scale out with more processes instead of overloading one event loop

## Rate Limiting For Load Tests

Many Express apps use middleware-based rate limiting.
If that limiter stays enabled at low values during a load test, you will measure middleware protection instead of API capacity.

For hot routes like search:

- keep strict limits on login, OTP, and registration
- use a separate higher limit for search endpoints during tests
- use a dedicated test account, API key, or allowlisted IP

### Capacity Formula

Use:

`required per-minute limit >= target RPS * 60`

Examples:

- `20 RPS` needs at least `1200/minute`
- `50 RPS` needs at least `3000/minute`
- `100 RPS` needs at least `6000/minute`

### Where To Check In Node Deployments

Rate limiting may live in:

- Express middleware
- reverse proxy or ingress rules
- CDN or WAF rules
- API gateway policies

If any one of these returns `429`, the load test result is capped before the app is truly saturated.

### Practical Recommendation

For a real search-capacity test:

1. leave sensitive-route limits unchanged
2. raise limits only on the search route or search scope
3. keep the exception limited to a test identity or test IP
4. record `429` separately from `5xx` so protection is not confused with backend failure

### express-rate-limit Example

If you use `express-rate-limit`, keep the search limiter separate from sensitive routes.

```js
import express from 'express';
import { rateLimit } from 'express-rate-limit';

const app = express();

const searchLimiter = rateLimit({
  windowMs: 60 * 1000,
  limit: 5000,
  standardHeaders: 'draft-8',
  legacyHeaders: false,
  keyGenerator: (req) => req.user?.id || req.ip,
});

const sensitiveLimiter = rateLimit({
  windowMs: 60 * 1000,
  limit: 5,
  standardHeaders: 'draft-8',
  legacyHeaders: false,
  keyGenerator: (req) => req.user?.id || req.ip,
});

app.use('/api/v1/search', searchLimiter);
app.use('/api/v1/users/user-login/login', sensitiveLimiter);
```

Optional dedicated test-user bypass:

```js
const searchLimiter = rateLimit({
  windowMs: 60 * 1000,
  limit: 5000,
  standardHeaders: 'draft-8',
  legacyHeaders: false,
  keyGenerator: (req) => req.user?.id || req.ip,
  skip: (req) => req.user?.email === 'loadtest@example.com',
});
```

Use a bypass only in controlled tests.
For multi-instance deployments, prefer a shared store such as Redis instead of the default in-memory store.

## Safe Interpretation

If Express slows down early, inspect event-loop blocking and middleware depth before assuming Node.js cannot handle the traffic.
