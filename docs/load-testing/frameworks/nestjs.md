# NestJS Load Testing

Use this guide if your API is built with NestJS.

## Main Things To Know

- NestJS adds structure and developer ergonomics on top of Node.js.
- The main performance cost often comes from pipes, guards, interceptors, validation, and serialization layers.
- Under heavy load, too much framework-level abstraction on hot routes can add measurable overhead.

## Before You Test

- run with production settings
- keep validation and transformation settings the same as production
- benchmark the real auth path, not only open routes
- test the actual adapter in use, usually Express or Fastify

## Recommended Runtime Shape

- multiple instances or clustered processes
- monitor event-loop delay and CPU
- compare Express adapter vs Fastify adapter if performance is a major concern

## What Usually Breaks First

- expensive DTO validation and transformation
- heavy interceptors or guards
- sync CPU work in request handlers
- DB pool or cache saturation

## What To Watch

- latency percentiles by route
- time spent in auth and validation
- event-loop delay
- CPU per instance
- downstream resource usage

## Example

```bash
TARGET_URL=http://localhost:3000 PATH=/api/v1/users k6 run examples/k6/load.js
```

## NestJS-Specific Tuning Ideas

- keep validation selective on hot routes
- avoid unnecessary class transformation work
- use Fastify adapter if raw throughput matters
- cache repeated reads
- move expensive side effects out of the request path

## Rate Limiting For Load Tests

Many NestJS APIs use guards or throttle modules on top of Express or Fastify.
If those protections stay low during a benchmark, you will measure framework-level throttling instead of backend capacity.

For a search endpoint:

- keep strict limits on login, OTP, register, and password reset
- use a separate higher limit for search during tests
- bind the exception to a test account, API key, or allowlisted IP

### Capacity Formula

Use:

`required per-minute limit >= target RPS * 60`

Examples:

- `20 RPS` needs at least `1200/minute`
- `50 RPS` needs at least `3000/minute`
- `100 RPS` needs at least `6000/minute`

### Practical Recommendation

If your load test shows low latency but many `429` responses:

- the throttle guard is doing its job
- but the app's real throughput is still unknown

Document rate-limit behavior and backend-capacity behavior as two separate results.

### @nestjs/throttler Example

If you use `@nestjs/throttler`, define separate named throttles and override the search route explicitly.

```ts
import { Module } from '@nestjs/common';
import { APP_GUARD } from '@nestjs/core';
import { ThrottlerGuard, ThrottlerModule, minutes } from '@nestjs/throttler';

@Module({
  imports: [
    ThrottlerModule.forRoot([
      {
        name: 'default',
        ttl: minutes(1),
        limit: 100,
      },
      {
        name: 'sensitive',
        ttl: minutes(1),
        limit: 5,
      },
      {
        name: 'search',
        ttl: minutes(1),
        limit: 5000,
      },
    ]),
  ],
  providers: [
    {
      provide: APP_GUARD,
      useClass: ThrottlerGuard,
    },
  ],
})
export class AppModule {}
```

On the controller:

```ts
import { Controller, Get, Post } from '@nestjs/common';
import { Throttle } from '@nestjs/throttler';

@Controller('api/v1')
export class AppController {
  @Get('search')
  @Throttle({ search: { limit: 5000, ttl: 60000 } })
  search() {
    return { ok: true };
  }

  @Post('users/user-login/login')
  @Throttle({ sensitive: { limit: 5, ttl: 60000 } })
  login() {
    return { ok: true };
  }
}
```

If your app runs behind a proxy, make sure the framework is configured to trust the proxy correctly.
Otherwise throttling may be keyed to the wrong IP and distort results.

## Safe Interpretation

If NestJS serves fewer RPS than a plain Fastify app, that is expected for some workloads.
Compare at equal functionality, not equal framework overhead alone.
