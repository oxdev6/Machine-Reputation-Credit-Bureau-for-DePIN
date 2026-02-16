# Releasing

Guidance for maintainers on versioning and releasing the Machine Reputation & Credit Bureau—aligned with the [releasing documentation](https://github.com/zestai/zrp/blob/main/releasing.rst) approach in Zest’s ZRP repo.

## Versioning

- **Repo / package manager:** The root and workspace packages use a single logical version (e.g. `0.1.0`) for the project. Bump in root `package.json` and in each package’s `package.json` as needed.
- **Scoring algorithm:** The **algorithm version** (e.g. `1.0.0`) is in `@mrcb/core` as `DEFAULT_SCORING_VERSION` and is stored with every score. Bump it when weights, thresholds, or scoring logic change in a way that changes outputs for the same inputs.

## Pre-release checklist

- [ ] All tests pass: `pnpm test`
- [ ] Build succeeds: `pnpm build`
- [ ] Docs are updated (README, [API.md](API.md), [model_development.md](model_development.md), [feature_definitions.md](feature_definitions.md) if inputs/outputs changed)
- [ ] If scoring logic or weights changed: bump `DEFAULT_SCORING_VERSION` in `packages/core/src/constants.ts` and document in a model card or changelog
- [ ] Changelog or release notes updated with user-facing changes

## Release steps

1. **Bump versions** in root and in each package that is published (if any). Today the workspace is private; when publishing to npm, bump `version` in each published package.
2. **Tag** the release: `git tag v0.1.0` (or similar). Push tags: `git push origin v0.1.0`.
3. **GitHub Release** (optional): Create a release from the tag and attach release notes. Point to install instructions and docs.
4. **Publish to npm** (when applicable): From repo root, publish only the packages that are meant to be public (e.g. `@mrcb/sdk`, `@mrcb/core`, `@mrcb/scoring`) using `pnpm --filter <package> publish --access public` (or restrict to org). Do not publish private apps (api, dashboard) unless intended.

## Algorithm version vs package version

- **Package version** (e.g. `0.2.0`): reflects the release of the codebase and may include API, SDK, and non-scoring changes.
- **Algorithm version** (e.g. `1.0.0`): reflects the scoring formula and weights. Only bump when score outputs can change for the same inputs. Keeps audits and reproducibility clear.

## After release

- Ensure the default API and dashboard (or hosted instances) use the new build.
- If you maintain a Binder or other runnable environment for examples, update the image or instructions to the new version.
