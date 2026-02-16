# Contributing to Machine Reputation & Credit Bureau

Thank you for your interest in contributing. This document gives a short guide to how to contribute, aligned with the [contributing approach](https://github.com/zestai/zrp#contributing) of projects like Zest’s ZRP.

## How to contribute

- **Small changes:** Bug fixes, docs typos, or minor improvements — feel free to open a pull request directly.
- **Larger changes:** New features, scoring changes, or API changes — open an **issue** first so maintainers and others can discuss the plan, avoid duplicate work, and keep the project aligned.

## Code and docs

- **Style:** Follow the existing style in the repo (TypeScript/JavaScript in packages and apps). Run `pnpm lint` where available.
- **Tests:** Run `pnpm test` before submitting. Add tests for new behavior when possible.
- **Docs:** Update [README.md](README.md), [docs/](docs/), or [examples/](examples/) if your change affects setup, API, scoring, or usage.

## Pull request process

1. Fork the repo and create a branch from `main` (or the default branch).
2. Make your changes and ensure build and tests pass: `pnpm build`, `pnpm test`.
3. Open a PR with a clear title and description. Link any related issue.
4. Address review feedback. Maintainers will merge when ready.

## Scoring and algorithm changes

If you change scoring logic, weights, or thresholds:

- Bump **algorithm version** in `packages/core/src/constants.ts` (`DEFAULT_SCORING_VERSION`).
- Document the change in [docs/model_development.md](docs/model_development.md) or a model card.
- Note the change in the PR and in release notes.

See [docs/releasing.md](docs/releasing.md) for versioning and release steps.

## Code of conduct

Please follow our [Code of Conduct](CODE_OF_CONDUCT.md). Be respectful and constructive; we want the project to be welcoming for everyone.

## Questions

Open a [GitHub Discussion](https://github.com/<org>/machine-reputation-credit-bureau/discussions) or an issue if you have questions or ideas.
