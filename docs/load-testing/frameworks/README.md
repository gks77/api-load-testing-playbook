# Framework Guides

These guides explain how to think about API load testing for specific backend frameworks.

## Available Guides

- [ASP.NET Core](aspnet-core.md)
- [Actix Web](actix-web.md)
- [Axum](axum.md)
- [Django](django.md)
- [Echo](echo.md)
- [Express](express.md)
- [FastAPI](fastapi.md)
- [Fastify](fastify.md)
- [Fiber](fiber.md)
- [Flask](flask.md)
- [Gin](gin.md)
- [Hapi](hapi.md)
- [Ktor](ktor.md)
- [Laravel](laravel.md)
- [Micronaut](micronaut.md)
- [NestJS](nestjs.md)
- [Phoenix](phoenix.md)
- [Quarkus](quarkus.md)
- [Rails](rails.md)
- [Spring Boot](spring-boot.md)
- [Symfony](symfony.md)

## How To Use These Guides

1. Read the shared [methodology](../methodology.md).
2. Open the guide for your framework.
3. Pick one realistic endpoint.
4. Run the starter `k6` scripts from the repository root.
5. Compare the result against your latency and error budget, not raw RPS alone.
