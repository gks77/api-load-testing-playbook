# Load Testing Methodology

This guide applies to any backend API framework.

## 1. Define The Goal

Before running any test, write down:

- target endpoint or workflow
- expected steady-state traffic
- peak traffic
- acceptable latency target such as `p95 < 250 ms`
- acceptable error rate such as `< 0.5%`
- test environment description

Without a goal, a raw RPS number is misleading.

## 2. Test In A Realistic Environment

Try to match production conditions as closely as possible:

- same runtime mode as production
- similar CPU and memory limits
- same database engine and connection pool strategy
- same reverse proxy or ingress
- preferably a separate machine or container for the load generator
- realistic payload sizes
- realistic auth, cache, and downstream calls

Avoid testing with debug mode enabled.

## 3. Use Realistic Data

Load tests are often too optimistic because they hit an empty database or a trivial endpoint.

Prepare:

- enough rows or documents to resemble production access patterns
- realistic indexes
- test users and auth tokens
- hot and cold cache scenarios

## 4. Measure Four Things Together

Never look at throughput alone.

- throughput: how many requests complete per second
- latency: especially p95 and p99
- failures: HTTP 5xx, timeouts, connection resets
- saturation: CPU, memory, worker exhaustion, thread pool pressure, DB pool exhaustion

If throughput rises but p95 explodes, you found overload rather than healthy capacity.

## 5. Run Tests In This Order

### Smoke test

Use a tiny load first to validate scripts, auth, data, and dashboards.

### Baseline load test

Run the expected normal traffic for 10 to 20 minutes.

Use this to answer:

- is latency stable?
- are errors zero or near zero?
- is CPU comfortable?
- is DB pool usage healthy?

### Stress test

Increase traffic step by step until the system breaks your SLO.

Use this to find:

- the first unstable RPS point
- the main bottleneck
- whether failures are graceful or catastrophic

### Spike test

Send a sudden burst to see:

- queue buildup
- autoscaling lag
- connection storms
- recovery time after the burst

### Soak test

Run the system for 1 to 6 hours or longer to catch:

- memory leaks
- unclosed connections
- pool starvation
- GC pressure
- background job interference

## 6. Watch The Whole Stack

Your framework is only one layer. During each run, collect:

- app metrics
- reverse proxy metrics
- database metrics
- cache metrics
- host or container metrics

Common bottlenecks:

- DB connection pool is too small
- ORM creates N+1 queries
- sync code blocks event-loop or worker threads
- too few app workers
- too many app workers causing context-switch or DB overload
- serialization or JSON encoding is expensive
- logging is synchronous or too verbose
- rate limiting, throttling, WAF, or anti-abuse rules reject requests before the app is truly saturated

## 7. Use Arrival Rate, Not Only Virtual Users

If the goal is API capacity, arrival-rate testing usually maps better to RPS goals than only setting a fixed VU count.

Good questions to answer:

- at 100 RPS, what is p95?
- at 300 RPS, what is the error rate?
- at what RPS do we cross p95 > 500 ms?

## 8. Interpret Results Carefully

Your useful output is not:

- "Spring Boot can do 8k RPS"
- "Django is slower than FastAPI"

Your useful output is:

- "This `GET /products` endpoint sustains 420 RPS at p95 180 ms and 0.1% errors on 4 vCPU with PostgreSQL and Redis"

That result is portable and actionable.

## 9. Common Mistakes

- testing only `/health`
- testing locally from the same machine as the app
- leaving debug or development mode enabled
- ignoring DB and cache metrics
- ignoring rate limits or WAF rules that can cap traffic before backend saturation
- comparing frameworks with different endpoint logic
- driving too much load from an underpowered load generator
- changing many variables at once

## 10. A Simple Pass/Fail Template

Use a table like this for each endpoint:

| Endpoint | Target RPS | Observed RPS | p95 | Error % | Bottleneck | Pass |
| --- | --- | --- | --- | --- | --- | --- |
| `GET /users/:id` | 200 | 220 | 140 ms | 0.0% | none | yes |
| `POST /orders` | 100 | 82 | 680 ms | 2.1% | DB writes | no |

## 11. Reusable Commands

Examples:

```bash
TARGET_URL=http://localhost:8000 PATH=/health k6 run examples/k6/smoke.js
TARGET_URL=http://localhost:8000 PATH=/api/items k6 run examples/k6/load.js
TARGET_URL=http://localhost:8000 PATH=/api/items k6 run examples/k6/stress.js
TARGET_URL=http://localhost:8000 PATH=/api/items k6 run examples/k6/spike.js
```

## 12. What "Good" Looks Like

A test is useful when:

- the traffic pattern is realistic
- the environment is credible
- the app metrics explain the result
- the result includes both latency and error rate
- the bottleneck is identified

That is how you turn load testing into engineering decisions instead of just charts.
