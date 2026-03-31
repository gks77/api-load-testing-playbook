# Testing Authenticated Deployed APIs

Use this guide when your deployed API requires login or when tokens are bound to device/session checks.

## When You Need This

You likely need an authenticated test flow if:

- the API requires a bearer token
- the token is short-lived
- the backend binds the token to login IP, user-agent, or device fingerprint
- reusing an old token causes `401` or "session compromised" errors

## Recommended Pattern

For deployed APIs with token-based auth:

1. log in from the same machine that will run the load test
2. keep the same `User-Agent` and other fingerprint-related headers
3. use the returned access token immediately
4. start with a smoke test, then a gentle load test

If the backend binds the token to the login fingerprint, a token copied from another device may fail even if it is not expired.

## Reusable k6 Script

Use [login-bearer-load.js](../../examples/k6/login-bearer-load.js) when the API returns an access token from a login endpoint.

The script:

- logs in once in `setup()`
- extracts the access token from the login response
- sends authenticated requests to the target endpoint
- keeps your login flow out of the repository by reading env vars

## Required Environment Variables

- `LOGIN_URL`: login endpoint
- `LOGIN_BODY`: JSON string for the login body
- `LOGIN_HEADERS`: JSON string for login headers
- `TARGET_URL`: base API URL
- `PATH`: target endpoint path
- `HEADERS`: JSON string for target request headers except authorization

Optional:

- `ACCESS_FIELD`: defaults to `access`
- `METHOD`: target request method, defaults to `GET`
- `BODY`: target request body
- `START_RATE`, `STAGE1_RATE`, `STAGE2_RATE`, `STAGE3_RATE`

## Generic Example

```bash
LOGIN_URL=https://api.example.com/api/v1/login/ \
LOGIN_BODY='{"email":"test@example.com","password":"secret"}' \
LOGIN_HEADERS='{"accept":"application/json","Content-Type":"application/json","User-Agent":"load-testing-check/1.0"}' \
TARGET_URL=https://api.example.com \
PATH='/api/v1/search/?type=campaign' \
HEADERS='{"accept":"application/json","User-Agent":"load-testing-check/1.0"}' \
START_RATE=2 \
STAGE1_RATE=5 \
STAGE2_RATE=10 \
STAGE3_RATE=20 \
/opt/homebrew/bin/k6 run examples/k6/login-bearer-load.js
```

## Important Notes

- keep the login and target requests aligned on `User-Agent` if your backend validates it
- use a dedicated load-test account
- do not commit passwords or live tokens to the repository
- if production traffic matters, start with low rates and monitor the system live

## Interpreting Failures

- `401 token_not_valid`: token is expired, revoked, or not accepted for that request
- `401 session compromised` or device mismatch: login and target request fingerprints do not match
- `429 Request was throttled`: you are hitting an intentional protection limit, not necessarily the backend's true capacity
- low latency with 100% failures: you are measuring rejection speed, not business-endpoint capacity

## If You Hit 429 Too Early

If authenticated tests start returning `429` quickly:

- confirm whether the limiter is per token, per user, per IP, or per endpoint
- use a dedicated test account or allowlisted IP for load tests
- temporarily raise or disable throttling in a staging environment
- document the limiter separately from backend capacity

Otherwise you may publish a misleading result like "the API only handles 5 RPS" when the real limit is a throttle rule rather than the application itself.

## What To Publish In A Repo

Good public docs should include:

- the auth pattern
- the exact headers that must stay consistent
- how to keep secrets out of version control
- how to start with safe rates on production-like systems
- how to interpret auth-related false negatives
