# Authenticated Search API Throttling Example

This short case study shows why load-test results can be misleading when auth restrictions and throttling are active.

## Scenario

- deployed search endpoint protected by bearer-token auth
- token bound to device or request fingerprint signals
- Django REST Framework user throttling configured at `100/minute`
- search endpoint is a main product path

## What Happened

At first, copied tokens failed with `401` because the backend detected a device or session mismatch.

After switching to a login-first flow from the same machine and reusing the same `User-Agent`, the smoke test succeeded.

That confirmed:

- the endpoint was reachable
- the auth flow worked
- the session protection could be satisfied for testing

## The Misleading Result

A staged authenticated load test ramped to `20 RPS`.

The endpoint stayed fast, but a large share of requests failed.

That could easily be misread as:

- "Django cannot handle the traffic"
- "the search API is overloaded"

But that was not the real bottleneck.

## What The Follow-Up Checks Showed

- sequential authenticated requests worked
- small parallel bursts also worked
- repeated authenticated requests eventually returned `429`

Observed rejection:

```json
{"detail":"Request was throttled. Expected available in 5 seconds."}
```

In one verification run, the first non-`200` response appeared at request `93`.

## Root Cause

The system was primarily measuring DRF throttling, not backend saturation.

Example throttle configuration:

```python
"user": "100/minute"
```

That is roughly:

`1.67 RPS`

So any test above that level will quickly measure throttling rather than real search capacity.

## Lesson

Before using load-test results to judge framework or API performance, check:

- application throttling
- gateway throttling
- ingress or proxy limits
- CDN and WAF protections
- auth/session binding rules

## Better Test Design

For a hot route like search:

- keep strict limits on sensitive endpoints
- give search its own higher-capacity scope during controlled tests
- use a dedicated load-test account
- keep auth fingerprint inputs consistent
- separate `429` protection results from backend latency and throughput results

## Practical Summary

The correct takeaway was not:

- "the API can only handle 5 RPS"

The correct takeaway was:

- "the current search endpoint test is capped by throttling and session protection, so backend capacity is still unknown until those controls are adjusted for the test window"
