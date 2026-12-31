# Contribution Guide

## Branches and pull requests

- Start from an up-to-date `main` and use a short-lived branch named for its purpose, such as `feat/...`, `fix/...`, or `docs/...`.
- Send changes through a pull request into `main`; do not push directly to `main`.
- Keep the pull request focused and avoid merge commits from `main` in the feature branch. Update it with a rebase when it falls behind.
- Before merging, require the `build`, `playwright`, and `cli` checks to pass and resolve every review thread.
- Merge with squash. GitHub deletes the source branch after merge.

## Deployments

- Use the Vercel preview generated for the pull request to review the change.
- Production deployments should come from `main` after the pull request is merged. Confirm the production branch in Vercel project settings; a successful deployment status alone does not establish which domain alias received the deployment.

## Commits

Use conventional commits: `feat`, `fix`, `docs`, `style`, `refactor`, `perf`, `test`, or `chore`.
