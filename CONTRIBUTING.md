# Contributing

Thanks for helping improve this repository.

The goal of this project is to make backend API load testing easier to understand across frameworks.
Please optimize for practical guidance, not benchmark hype.

## What Good Contributions Look Like

- framework-specific guidance that is accurate and actionable
- clear warnings about common bottlenecks
- reproducible example scripts
- honest tradeoffs instead of absolute claims
- references to official documentation where it helps

## What To Avoid

- claims like "Framework X is always faster than Framework Y"
- synthetic benchmark results without environment details
- framework marketing language
- advice that only works in development mode
- raw RPS numbers without latency, error rate, and bottleneck context

## Repo Structure

- `README.md`: project overview
- `docs/load-testing/README.md`: main guide
- `docs/load-testing/methodology.md`: shared methodology
- `docs/load-testing/frameworks/`: framework-specific playbooks
- `examples/k6/`: reusable starter scripts

## Adding A New Framework Guide

1. Copy [docs/load-testing/framework-template.md](docs/load-testing/framework-template.md).
2. Create a new file in `docs/load-testing/frameworks/`.
3. Add the framework to:
   - `README.md`
   - `docs/load-testing/README.md`
   - `docs/load-testing/frameworks/README.md`
4. Keep the guide practical and concise.

## Style Guidelines

- prefer practical language over theory-heavy explanations
- explain what usually breaks first
- mention what to monitor during tests
- focus on API workloads, not generic web-page benchmarks
- use relative links so the docs render correctly on GitHub

## If You Share Results

Include at least:

- endpoint or workflow tested
- payload characteristics
- runtime and deployment shape
- CPU and memory
- database and cache details
- observed throughput
- latency percentiles
- error rate
- main bottleneck

That context matters more than the headline RPS number.
