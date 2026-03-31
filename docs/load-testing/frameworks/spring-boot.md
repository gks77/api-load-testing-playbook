# Spring Boot Load Testing

Use this guide if your API is built with Spring Boot.

## Main Things To Know

- Spring Boot can scale very well, but throughput depends heavily on thread pools, connection pools, serialization, and database access.
- Default settings are rarely the best settings for peak throughput.
- You should benchmark the whole app, not the framework in isolation.

## Before You Test

- run the packaged application, not a development profile
- expose metrics with Actuator or another metrics backend
- match JVM heap and container limits to production
- use realistic database, cache, and auth configuration

## Recommended Runtime Shape

- monitor Tomcat, Jetty, or Undertow thread usage
- tune DB pool size with HikariCP or your chosen pool
- size JVM heap intentionally instead of accepting random defaults

## What Usually Breaks First

- servlet thread pool saturation
- database connection pool exhaustion
- slow ORM queries
- GC pressure on allocation-heavy endpoints
- blocking downstream calls

## What To Watch

- p95 and p99 latency
- request thread utilization
- DB pool usage and wait time
- GC pauses
- CPU and heap usage

## Example

```bash
TARGET_URL=http://localhost:8080 PATH=/api/orders k6 run examples/k6/stress.js
```

## Spring Boot-Specific Tuning Ideas

- inspect slow SQL before changing framework settings
- right-size the servlet and DB pools together
- reduce object churn on hot endpoints
- cache repeated reads
- measure GC behavior during stress and soak tests

## Rate Limiting For Load Tests

If your Spring Boot API has rate limiting at the application, gateway, ingress, or WAF layer, make sure you are not measuring `429` protection behavior instead of backend capacity.

For a search-heavy API, the cleanest pattern is:

- keep strict limits on sensitive endpoints like login, OTP, password reset, and registration
- use a separate higher limit for search endpoints during controlled tests
- use a dedicated load-test user, API key, or allowlisted IP

### Capacity Formula

Use:

`required per-minute limit >= target RPS * 60`

Examples:

- `20 RPS` needs at least `1200/minute`
- `50 RPS` needs at least `3000/minute`
- `100 RPS` needs at least `6000/minute`

Give yourself headroom during tests so you are not accidentally measuring the limiter.

### Where To Check In Spring Boot Systems

Rate limiting may live in different places:

- a servlet filter or interceptor
- Spring Security logic
- Spring Cloud Gateway
- API gateway or ingress rules
- Nginx, ALB, CDN, or WAF protection

If any one of those returns `429`, your load test is measuring that protection layer first.

### Practical Recommendation

For controlled product or staging tests:

1. leave sensitive endpoint limits unchanged
2. raise or bypass rate limits only for the search path
3. keep the exception limited to a test account, test API key, or test IP
4. document the throttle rule separately from backend capacity

If you see low latency with many `429` responses, the app may still have significant unused capacity behind the limiter.

### Bucket4j Spring Boot Starter Example

If you use the Bucket4j Spring Boot Starter, a clean pattern is to give search its own higher-capacity filter instead of weakening limits everywhere.

Example `application.properties`:

```properties
bucket4j.enabled=true

# Search endpoint: high limit for controlled load tests
bucket4j.filters[0].cache-name=buckets
bucket4j.filters[0].url=^(/api/v1/search/).*
bucket4j.filters[0].rate-limits[0].bandwidths[0].capacity=5000
bucket4j.filters[0].rate-limits[0].bandwidths[0].time=1
bucket4j.filters[0].rate-limits[0].unit=minutes
bucket4j.filters[0].rate-limits[0].refill-speed=interval

# Sensitive endpoint: keep much tighter controls
bucket4j.filters[1].cache-name=buckets
bucket4j.filters[1].url=^(/api/v1/users/user-login/login/).*
bucket4j.filters[1].rate-limits[0].bandwidths[0].capacity=5
bucket4j.filters[1].rate-limits[0].bandwidths[0].time=1
bucket4j.filters[1].rate-limits[0].unit=minutes
bucket4j.filters[1].rate-limits[0].refill-speed=interval
```

Use this pattern when:

- search is a core product path
- login and OTP routes must stay protected
- you want to measure search capacity separately from auth protection

If you deploy multiple Spring Boot instances, make sure the limiter storage matches your deployment model.
An in-memory limiter can behave very differently from a shared distributed store.

## Safe Interpretation

If latency rises sharply while CPU still looks moderate, thread or connection pool limits are often the first place to investigate.
