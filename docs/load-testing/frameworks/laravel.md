# Laravel API Load Testing

Use this guide if your API is built with Laravel.

## Main Things To Know

- Laravel productivity is excellent, but performance depends heavily on database queries, middleware, and PHP process management.
- The framework itself is often not the main limit for normal CRUD APIs.
- Never test in debug mode.

## Before You Test

- set production environment values
- disable debug mode
- cache config, routes, and views where relevant
- benchmark through the same Nginx plus PHP-FPM setup used in production

## Recommended Runtime Shape

- tune PHP-FPM worker counts carefully
- keep OPcache enabled
- use realistic database and Redis settings
- warm caches before load tests if production usually runs warm

## What Usually Breaks First

- Eloquent N+1 queries
- PHP-FPM worker saturation
- slow session or cache backends
- expensive middleware and serialization

## What To Watch

- p95 latency
- PHP-FPM busy workers
- DB query time
- Redis latency
- CPU and memory usage

## Example

```bash
TARGET_URL=http://localhost:8000 PATH=/api/users k6 run examples/k6/stress.js
```

## Laravel-Specific Tuning Ideas

- eager load relationships
- cache repeated reads
- reduce middleware on hot routes
- right-size PHP-FPM workers with DB capacity in mind
- inspect slow queries before scaling hardware

## Rate Limiting For Load Tests

Laravel apps often use route-specific limiters.
If those limits stay low, your benchmark will measure `429` responses instead of backend capacity.

For a search-heavy API:

- keep login, OTP, and other sensitive routes strict
- give search its own higher limiter during tests
- use a dedicated test account or allowlisted source if possible

Use:

`required per-minute limit >= target RPS * 60`

### Laravel RateLimiter Example

```php
use Illuminate\Cache\RateLimiting\Limit;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\RateLimiter;

RateLimiter::for('search', function (Request $request) {
    return Limit::perMinute(5000)->by($request->user()?->id ?: $request->ip());
});

RateLimiter::for('sensitive', function (Request $request) {
    return Limit::perMinute(5)->by($request->user()?->id ?: $request->ip());
});
```

Then attach the limiter to the relevant routes so search capacity can be tested without weakening sensitive endpoints.

## Safe Interpretation

If Laravel slows down early, Eloquent query shape and PHP-FPM limits are often more important than framework overhead.
