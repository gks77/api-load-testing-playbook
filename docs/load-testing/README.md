# Backend API Load Testing Guide

You cannot answer "how many requests per second can this API serve?" with framework choice alone.
The real answer depends on:

- the endpoint being tested
- request and response size
- database usage
- caching
- authentication and authorization
- deployment shape
- CPU, memory, network, and storage
- latency objective such as p95 under 200 ms

This docs pack gives you a practical way to measure API capacity across major backend frameworks.

## Best Default Approach

If you want one repeatable approach that works well for most backend APIs, use:

- `k6` for HTTP load generation
- application metrics from your framework
- system metrics from the host or container
- database and cache metrics if the API touches them

Use `k6` as the default because it is simple, scriptable, good for CI, and works well for REST and JSON APIs.

## Prerequisites

Before using the example scripts:

- install `k6`
- run your API in production-like mode
- point `TARGET_URL` at the running service
- have app, host, and database metrics visible during the run

## What To Measure

For every framework, track the same core outputs:

- throughput: requests per second
- latency: p50, p90, p95, p99
- error rate: 4xx, 5xx, timeouts
- saturation: CPU, memory, open connections, thread or worker exhaustion
- downstream pressure: database query time, Redis latency, queue lag

Do not optimize for maximum RPS alone. The useful number is:

`maximum RPS while keeping latency and error rate inside your target`

## Test Types

- smoke test: confirms the test setup works
- load test: checks normal expected traffic
- stress test: keeps increasing traffic until the system degrades
- spike test: sudden burst to see recovery behavior
- soak test: long run to find leaks, connection exhaustion, and GC issues

## Suggested Workflow

1. Pick one API endpoint and one user flow.
2. Define success criteria such as `p95 < 300 ms` and `errors < 1%`.
3. Run a smoke test first.
4. Run a baseline load test at expected traffic.
5. Run a stress test until latency or errors cross your limit.
6. Record where the bottleneck is: app, DB, cache, network, or runtime.
7. Tune one thing at a time and repeat.

## Framework Guides

- [Actix Web](frameworks/actix-web.md)
- [Axum](frameworks/axum.md)
- [Echo](frameworks/echo.md)
- [Django](frameworks/django.md)
- [FastAPI](frameworks/fastapi.md)
- [Flask](frameworks/flask.md)
- [Express](frameworks/express.md)
- [Fastify](frameworks/fastify.md)
- [Hapi](frameworks/hapi.md)
- [Ktor](frameworks/ktor.md)
- [Micronaut](frameworks/micronaut.md)
- [NestJS](frameworks/nestjs.md)
- [Phoenix](frameworks/phoenix.md)
- [Quarkus](frameworks/quarkus.md)
- [Spring Boot](frameworks/spring-boot.md)
- [ASP.NET Core](frameworks/aspnet-core.md)
- [Gin](frameworks/gin.md)
- [Fiber](frameworks/fiber.md)
- [Laravel](frameworks/laravel.md)
- [Rails](frameworks/rails.md)
- [Symfony](frameworks/symfony.md)

## Shared Docs And Examples

- [Methodology](methodology.md)
- [Authenticated Deployed APIs](authenticated-deployed-apis.md)
- [Case Study: Authenticated Search API Throttling](case-studies/authenticated-search-throttling.md)
- [k6 Examples README](../../examples/k6/README.md)
- [Smoke Test Example](../../examples/k6/smoke.js)
- [Load Test Example](../../examples/k6/load.js)
- [Stress Test Example](../../examples/k6/stress.js)
- [Spike Test Example](../../examples/k6/spike.js)
- [Login Then Load Example](../../examples/k6/login-bearer-load.js)

## Recommended Rule Of Thumb

If you are starting from zero, do this:

1. Start with `examples/k6/load.js`.
2. Point it at one real endpoint.
3. Increase arrival rate gradually.
4. Watch p95 latency, 5xx errors, DB saturation, and CPU.
5. Call that your safe capacity only when the system stays stable for the full test duration.

That process matters more than the framework name.
