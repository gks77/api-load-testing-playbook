# API Load Testing Playbook

Framework-specific guidance for load testing and stress testing backend APIs.

This repository is for developers who want answers like:

- "I built my API with Django. What should I measure first?"
- "If I use Spring Boot, what usually becomes the bottleneck?"
- "How do I estimate safe RPS without fooling myself?"
- "What should I watch besides requests per second?"

Most load-testing repositories focus on tools.
This one focuses on the engineering playbook around the tools.

## What This Repo Covers

- shared load-testing methodology for backend APIs
- framework-specific playbooks
- reusable `k6` starter scripts
- guidance on interpreting throughput, latency, and saturation together
- practical bottleneck hints by framework

## Before You Use The Snippets

The framework and library examples in this repository are starter patterns, not universal production-ready drop-ins.

Use them as:

- a starting point for your own stack
- a way to think about scope-specific throttles and realistic testing
- a checklist for what to validate in your own framework version

Always verify:

- framework and library version compatibility
- proxy, gateway, CDN, and WAF behavior
- whether limits are enforced per IP, per user, per token, or per route

## Why This Exists

There are many great load-testing tools and many scattered blog posts.
There are far fewer practical, framework-by-framework guides that explain:

- what to run
- what to monitor
- what usually breaks first
- how to interpret the results safely

That is the gap this repository is trying to fill.

## Start Here

- [Backend API Load Testing Guide](docs/load-testing/README.md)
- [Methodology](docs/load-testing/methodology.md)
- [Framework Guides](docs/load-testing/frameworks/README.md)
- [k6 Examples](examples/k6/README.md)

## Frameworks Covered

| Framework | Guide |
| --- | --- |
| Django / DRF | [docs/load-testing/frameworks/django.md](docs/load-testing/frameworks/django.md) |
| FastAPI | [docs/load-testing/frameworks/fastapi.md](docs/load-testing/frameworks/fastapi.md) |
| Flask | [docs/load-testing/frameworks/flask.md](docs/load-testing/frameworks/flask.md) |
| Express | [docs/load-testing/frameworks/express.md](docs/load-testing/frameworks/express.md) |
| Fastify | [docs/load-testing/frameworks/fastify.md](docs/load-testing/frameworks/fastify.md) |
| NestJS | [docs/load-testing/frameworks/nestjs.md](docs/load-testing/frameworks/nestjs.md) |
| Spring Boot | [docs/load-testing/frameworks/spring-boot.md](docs/load-testing/frameworks/spring-boot.md) |
| ASP.NET Core | [docs/load-testing/frameworks/aspnet-core.md](docs/load-testing/frameworks/aspnet-core.md) |
| Actix Web | [docs/load-testing/frameworks/actix-web.md](docs/load-testing/frameworks/actix-web.md) |
| Axum | [docs/load-testing/frameworks/axum.md](docs/load-testing/frameworks/axum.md) |
| Echo | [docs/load-testing/frameworks/echo.md](docs/load-testing/frameworks/echo.md) |
| Gin | [docs/load-testing/frameworks/gin.md](docs/load-testing/frameworks/gin.md) |
| Hapi | [docs/load-testing/frameworks/hapi.md](docs/load-testing/frameworks/hapi.md) |
| Ktor | [docs/load-testing/frameworks/ktor.md](docs/load-testing/frameworks/ktor.md) |
| Fiber | [docs/load-testing/frameworks/fiber.md](docs/load-testing/frameworks/fiber.md) |
| Laravel | [docs/load-testing/frameworks/laravel.md](docs/load-testing/frameworks/laravel.md) |
| Micronaut | [docs/load-testing/frameworks/micronaut.md](docs/load-testing/frameworks/micronaut.md) |
| Rails | [docs/load-testing/frameworks/rails.md](docs/load-testing/frameworks/rails.md) |
| Phoenix | [docs/load-testing/frameworks/phoenix.md](docs/load-testing/frameworks/phoenix.md) |
| Quarkus | [docs/load-testing/frameworks/quarkus.md](docs/load-testing/frameworks/quarkus.md) |
| Symfony | [docs/load-testing/frameworks/symfony.md](docs/load-testing/frameworks/symfony.md) |

## Quick Start

1. Install `k6`.
2. Run your API in production-like mode.
3. Start with the shared methodology.
4. Read the guide for your framework.
5. Run one of the starter scripts against a real endpoint.

Example:

```bash
TARGET_URL=http://localhost:8000 PATH=/api/items k6 run examples/k6/load.js
```

## Principles

- framework choice alone does not determine API capacity
- safe RPS matters more than maximum RPS
- p95 and p99 latency matter as much as throughput
- database, cache, and connection-pool behavior often dominate results
- the same framework can perform very differently under different deployment shapes
- gateway, CDN, WAF, and rate-limit rules can cap traffic before the app is truly saturated

## Contributing

Contributions are welcome, especially:

- new framework guides
- corrections to runtime or tuning guidance
- better examples for `k6`, Locust, or Artillery
- benchmark methodology improvements
- real-world case studies with clear environment details

See [CONTRIBUTING.md](CONTRIBUTING.md) and the [framework template](docs/load-testing/framework-template.md).

## Case Studies

- [Authenticated Search API Throttling Example](docs/load-testing/case-studies/authenticated-search-throttling.md)

## Scope

This repository is documentation-first.
It is not trying to publish one universal benchmark scoreboard across frameworks.

The goal is to help developers produce better, more honest, and more reproducible load tests for their own APIs.
