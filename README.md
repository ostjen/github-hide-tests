<p align="center">
  <img src="icons/icon128.png" width="96" alt="GitHub Hide Tests icon">
</p>

<h1 align="center">GitHub Hide Tests</h1>

<p align="center">
  Hide test files in GitHub PRs and review what the code actually does.<br>
  <strong>Agents write the tests; you judge the behavior.</strong>
</p>

---

Coding agents produce pull requests where most of the diff is tests, fixtures, mocks and snapshots. The change that matters, what the product now *does*, is buried in between.

**GitHub Hide Tests** adds a single checkbox to every PR diff. Turn it on and test files disappear, so your review goes to the behavior: intent, design and product judgment, the part a human is there for. Turn it off whenever you want to check the tests too.

## Features

- **One-click toggle** on PR "Files changed" pages, commits and compare views
- **Hides tests from the diff and the file tree**, including folders that only contain tests
- **Adjusts the "viewed" counter**: `8 / 17 viewed` becomes `6 / 12 viewed` with a `5 tests hidden` badge
- **Remembers your choice** across PRs and tabs
- Works with both the **classic and new GitHub PR UI**, including diffs that load as you scroll
- **Private**: no network requests, no tracking, no accounts. It stores a single on/off setting.

## What counts as a test

| Ecosystem | Patterns |
| --- | --- |
| Any | `test/`, `tests/`, `spec/`, `specs/`, `__tests__/`, `__mocks__/`, `__snapshots__/`, `__fixtures__/`, `e2e/`, `cypress/`, `playwright/` |
| Python | `test_*.py`, `*_test.py`, `*_tests.py`, `conftest.py` |
| JS / TS / Node | `*.test.*`, `*.spec.*`, `*.e2e.*`, `*.cy.*`, `*.snap`, `jest/vitest/playwright/cypress/karma.config.*`, `jest/vitest.setup.*`, `setupTests.*` |
| Ruby / Rails | `*_spec.rb`, `*_test.rb`, `.rspec` (plus `spec/factories`, `test/fixtures`, `rails_helper.rb` via the folder rule) |
| Go | `*_test.go` |

Patterns live in [`src/patterns.js`](src/patterns.js). PRs adding more ecosystems are welcome.

## Install

**From source**

1. Clone this repo
2. Open `chrome://extensions` and enable **Developer mode**
3. Click **Load unpacked** and select the repo folder

## Development

```sh
npm test         # run the pattern tests (Node 18+, no dependencies)
npm run build    # package dist/github-hide-tests-<version>.zip for the Chrome Web Store
```

```
manifest.json        Extension manifest (MV3)
src/patterns.js      Test-file detection
src/content.js       Content script: toggle, hiding, viewed counter
src/content.css      Toggle and badge styles
icons/               Icon source (icon.svg) and PNG sizes
test/                Node test suite for the patterns
docs/                Chrome Web Store listing copy
```

GitHub changes its markup often. If something stops being hidden, open an issue with the HTML of one file header (from DevTools) and the PR URL if it's public.

## License

[MIT](LICENSE)
