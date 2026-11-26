const test = require("node:test");
const assert = require("node:assert");
const { isTestPath } = require("../src/patterns.js");

const tests = [
  "tests/test_models.py",
  "app/tests/unit/helpers.py",
  "src/foo/test_utils.py",
  "src/foo/utils_test.py",
  "conftest.py",
  "pkg/sub/conftest.py",
  "src/components/Button.test.tsx",
  "src/components/Button.spec.ts",
  "lib/index.test.mjs",
  "src/__tests__/api.js",
  "src/__mocks__/fs.js",
  "src/__snapshots__/Button.test.tsx.snap",
  "e2e/login.e2e.ts",
  "cypress/e2e/home.cy.ts",
  "jest.config.js",
  "vitest.config.ts",
  "src/setupTests.ts",
  "spec/models/user_spec.rb",
  "spec/factories/users.rb",
  "spec/rails_helper.rb",
  "test/models/user_test.rb",
  "test/fixtures/users.yml",
  ".rspec",
  "server/handler_test.go",
];

const notTests = [
  "src/app.py",
  "src/testing_utils_impl.py",
  "src/latest.py",
  "src/contest.py",
  "app/models/user.rb",
  "app/services/test_runner_service.rb",
  "src/components/Button.tsx",
  "src/specification.ts",
  "lib/attestation.js",
  "README.md",
  "package.json",
  "config/routes.rb",
];

test("detects test files", () => {
  for (const p of tests) assert.ok(isTestPath(p), `expected test: ${p}`);
});

test("leaves source files alone", () => {
  for (const p of notTests) assert.ok(!isTestPath(p), `expected non-test: ${p}`);
});
