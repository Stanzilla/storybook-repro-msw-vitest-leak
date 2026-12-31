# storybook-repro-msw-vitest-leak

Minimal reproduction for `msw-storybook-addon` 3.0.4 with `@storybook/addon-vitest` 11.1.2 (`isolate: false`) showing that a request started by `StoryA` can reach `StoryB`'s MSW handlers.

## Steps to reproduce

```bash
pnpm install
pnpm test
```

## Expected vs actual

- **Expected:** Requests initiated by `StoryA` do not reach `StoryB`'s MSW handlers.
- **Actual:** `StoryB` fails with `AssertionError: expected [ '?story=A' ] to deeply equal []` because `StoryA`'s follow-up request fires after `StoryB`'s `beforeEach` has already reset and installed `StoryB`'s handlers.

