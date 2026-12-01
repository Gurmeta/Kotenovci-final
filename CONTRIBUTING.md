# Contributing

Corrections, photos and memories of Kotenovtsi are welcome; an
[issue](https://github.com/Gurmeta/Kotenovci-final/issues/new/choose) is enough.

## Workflow

1. Create a branch from `main`: `feat/…`, `fix/…`, `docs/…` or `chore/…`.
2. Write commit messages in the
   [Conventional Commits](https://www.conventionalcommits.org/) style.
3. Run `npm run lint && npm run test && npm run build`.
4. Add a line under "Unreleased" in `CHANGELOG.md`.
5. Open a pull request. The `check` job must pass; pull requests are
   squash-merged.

## Releases

Versions follow [Semantic Versioning](https://semver.org/): *major* for a
redesign or removed pages, *minor* for new content or features, *patch* for
fixes and corrections.

1. On a branch, run `npm version <major|minor|patch> --no-git-tag-version`.
2. In `CHANGELOG.md`, rename "Unreleased" to the new version and date, add a
   new empty "Unreleased" section and update the links at the bottom.
3. Merge the pull request.
4. Tag the merge commit and push the tag:

   ```bash
   git switch main && git pull --ff-only
   git tag -a vX.Y.Z -m "vX.Y.Z"
   git push origin vX.Y.Z
   ```

The release workflow checks the code, verifies that the tag matches
`package.json` and publishes a GitHub release with the changelog notes and
the built site. Published version tags are never moved or deleted.
