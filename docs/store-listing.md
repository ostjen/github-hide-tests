# Chrome Web Store listing

## Name
GitHub Hide Tests

## Short description (manifest, max 132 chars)
Hide test files in GitHub PRs and review what the code actually does. Agents write the tests; you judge the behavior.

## Category
Developer Tools

## Detailed description

Coding agents write code fast, and they write tests even faster. A single agent-generated pull request can easily be 30% behavior change and 70% tests, fixtures, mocks and snapshots. Reviewers end up scrolling through thousands of lines of assertions to find the few hundred that actually change how the product works.

GitHub Hide Tests adds one checkbox to every pull request diff: **Hide tests**. Check it, and every test file disappears from the diff and the file tree, so you can focus on what matters most in human review: the behavior.

**Why this matters when agents write the code**
Agents are good at making tests pass. They are less reliable at deciding what the code should do in the first place. Human review is where intent, design and product judgment come in, and that judgment applies to the implementation. Read the behavior first, decide whether it's right, then check the tests if you want to.

**What it does**
• Adds a "Hide tests" checkbox to PR "Files changed" pages, commits and compare views
• Hides matching files from both the diff and the file tree, and shows how many were hidden
• Remembers your choice across PRs and tabs
• Works with the classic and new GitHub PR experiences, including diffs that load as you scroll

**What counts as a test**
• Python: test_*.py, *_test.py, conftest.py, tests/
• JavaScript / TypeScript / Node: *.test.*, *.spec.*, *.cy.*, *.e2e.*, __tests__/, __mocks__/, __snapshots__/, *.snap, Jest/Vitest/Playwright/Cypress config
• Ruby / Rails: *_spec.rb, *_test.rb, spec/, test/ (including factories and fixtures), .rspec
• Go: *_test.go

**Private by design**
No accounts, no tracking, no network requests. The extension only runs on github.com and stores a single on/off setting in your browser.

## Privacy tab

**Single purpose:**
Hides test files from GitHub pull request diffs so reviewers can focus on behavior changes.

**Permission justification: storage**
Remembers whether the "Hide tests" checkbox is on or off across pages and tabs.

**Permission justification: host (github.com)**
The content script runs on GitHub pull request, commit and compare pages to add the checkbox and hide test files in the diff.

**Data usage:**
Does not collect or transmit any user data.
