# Framework Name Load Testing

Use this guide if your API is built with Framework Name.

## Main Things To Know

- what materially affects performance in this framework
- what developers often misunderstand
- which defaults are dangerous for benchmarking

## Before You Test

- production mode requirements
- runtime or server choices
- realistic database and cache setup
- logging and observability requirements

## Recommended Runtime Shape

- how to think about workers, threads, processes, or event loops
- what should be sized together
- anything specific to this framework's deployment model

## What Usually Breaks First

- likely bottlenecks for this framework
- common mistakes that distort results

## What To Watch

- latency percentiles
- resource saturation signals
- runtime-specific metrics
- downstream bottlenecks

## Test Flow

1. start with one realistic endpoint
2. run a smoke test
3. run a baseline load test
4. increase rate until the SLO breaks
5. identify the first real bottleneck

## Example

```bash
TARGET_URL=http://localhost:8000 PATH=/api/example k6 run examples/k6/load.js
```

## Framework-Specific Tuning Ideas

- practical tuning ideas
- query or serialization hints
- deployment sizing advice

## Safe Interpretation

Explain how to interpret a weak or strong result without over-attributing it to the framework itself.
