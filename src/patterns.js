const TEST_PATTERNS = [
  // Test directories at any depth: tests/, spec/, __tests__/, e2e suites, ...
  /(^|\/)(tests?|specs?|__tests__|__mocks__|__snapshots__|__fixtures__|e2e|cypress|playwright)\//i,

  // Python
  /(^|\/)test_[^/]*\.py$/i,
  /(^|\/)[^/]*_tests?\.py$/i,
  /(^|\/)conftest\.py$/i,

  // JS / TS / Node
  /\.(test|spec|e2e|cy)\.(js|jsx|ts|tsx|mjs|cjs|mts|cts)$/i,
  /\.snap$/i,
  /(^|\/)(jest|vitest|playwright|cypress|karma)\.config\.[^/]+$/i,
  /(^|\/)(jest|vitest)\.setup\.[^/]+$/i,
  /(^|\/)setupTests\.(js|jsx|ts|tsx)$/i,

  // Ruby / Rails
  /(^|\/)[^/]*_(spec|test)\.rb$/i,
  /(^|\/)\.rspec$/i,

  // Go
  /_test\.go$/i,
];

function isTestPath(path) {
  if (!path) return false;
  return TEST_PATTERNS.some((re) => re.test(path));
}

if (typeof module !== "undefined") module.exports = { isTestPath, TEST_PATTERNS };
