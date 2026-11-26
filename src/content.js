(() => {
  const STORAGE_KEY = "hideTests";
  const DIFF_PAGE = /^\/[^/]+\/[^/]+\/(pull\/\d+\/(files|changes|commits)|commit\/|compare\/)/;
  const PAGE_ID = /^\/[^/]+\/[^/]+\/(pull\/\d+|commit\/[^/]+|compare\/[^/]+)/;
  // Classic UI wraps each file in copilot-diff-entry > div.file; the React UI uses div#diff-<sha256>.
  const FILE_SELECTOR = "copilot-diff-entry, div.file, div[id^='diff-']";
  const PATH_ATTRS = ["data-tagsearch-path", "data-file-path", "data-path"];
  const TREE_FILE = "li[data-tree-entry-type='file'], [role='treeitem']:not([aria-expanded])";
  const TREE_DIR = "li[data-tree-entry-type='directory'], [role='treeitem'][aria-expanded]";
  const VIEWED_RE = /^(\d+)\s*\/\s*(\d+)\s*((?:files?\s+)?viewed)$/i;

  let enabled = false;
  let scheduled = false;
  let currentPage = null;
  // Remembered across re-renders: the React UI may unmount diffs that scroll out of view.
  const viewedTests = new Set();

  const clean = (s) => s.replace(/[\u200e\u200f\u202a-\u202e]/g, "").trim();
  const norm = (s) => clean(s).replace(/\s+/g, " ");
  const plural = (n, word) => `${n} ${word}${n === 1 ? "" : "s"}`;

  const isFileContainer = (el) => !el.id.startsWith("diff-") || /^diff-[0-9a-f]{32,64}$/.test(el.id);

  function fileContainers() {
    return [...document.querySelectorAll(FILE_SELECTOR)].filter(isFileContainer);
  }

  function insideFile(el) {
    for (let c = el.closest(FILE_SELECTOR); c; c = c.parentElement?.closest(FILE_SELECTOR)) {
      if (isFileContainer(c)) return true;
    }
    return false;
  }

  function filePath(container) {
    for (const attr of PATH_ATTRS) {
      const value = container.getAttribute(attr) ?? container.querySelector(`[${attr}]`)?.getAttribute(attr);
      if (value) return clean(value);
    }
    const header = container.querySelector("a[href^='#diff-'] code, h3 code, a[href^='#diff-']");
    // Renamed files render as "old → new"
    return header ? clean(header.textContent).split(/\s*→\s*/).pop() || null : null;
  }

  function isViewed(container) {
    if (container.querySelector("input[name='viewed']:checked, input.js-reviewed-checkbox:checked")) return true;
    return [...container.querySelectorAll("[aria-pressed='true'], [aria-checked='true'], input:checked")].some((el) =>
      /viewed/i.test(`${el.getAttribute("aria-label") ?? ""} ${(el.closest("label") ?? el).textContent}`)
    );
  }

  function treeFiles() {
    return [...document.querySelectorAll(TREE_FILE)]
      .map((el) => {
        // Classic tree keeps the path in a hidden filter span; the React tree uses the item id.
        const raw = el.hasAttribute("data-tree-entry-type")
          ? el.querySelector("[data-filterable-item-text]")?.textContent
          : el.id;
        return { el, path: raw ? clean(raw) : null };
      })
      .filter((f) => f.path);
  }

  function hideTestOnlyDirs() {
    // Deepest first, so a parent sees its children's final state
    for (const dir of [...document.querySelectorAll(TREE_DIR)].reverse()) {
      const files = [...dir.querySelectorAll(TREE_FILE)];
      const testOnly = files.length > 0 && files.every((f) => f.classList.contains("ght-hidden"));
      dir.classList.toggle("ght-hidden", enabled && testOnly);
    }
  }

  function findViewedCounters() {
    const found = new Set();
    const walker = document.createTreeWalker(document.body, NodeFilter.SHOW_TEXT, {
      acceptNode: (n) => (/viewed/i.test(n.nodeValue) ? NodeFilter.FILTER_ACCEPT : NodeFilter.FILTER_SKIP),
    });
    while (walker.nextNode()) {
      let el = walker.currentNode.parentElement;
      if (!el || el.closest("#ght-toggle") || insideFile(el)) continue;
      // The phrase may be split across spans ("8" + " / 17 viewed"): keep the outermost element holding all of it
      let match = null;
      for (let depth = 0; el && depth < 4; depth++, el = el.parentElement) {
        if (VIEWED_RE.test(norm(el.textContent))) match = el;
      }
      if (match) found.add(match);
    }
    return found;
  }

  function updateViewedCounters(testCount) {
    const counters = enabled && testCount ? findViewedCounters() : new Set();
    for (const el of document.querySelectorAll(".ght-counter")) {
      if (!counters.has(el)) el.classList.remove("ght-counter");
    }
    for (const el of counters) {
      const [, viewed, total, label] = norm(el.textContent).match(VIEWED_RE);
      const newTotal = Math.max(0, Number(total) - testCount);
      const newViewed = Math.min(newTotal, Math.max(0, Number(viewed) - viewedTests.size));
      // Drawn with CSS pseudo-elements so GitHub's React-owned text nodes are never touched
      el.dataset.ghtText = `${newViewed} / ${newTotal} ${label}`;
      el.dataset.ghtBadge = `${plural(testCount, "test")} hidden`;
      el.title = `${plural(testCount, "test file")} excluded by GitHub Hide Tests`;
      el.classList.add("ght-counter");
    }
  }

  function apply() {
    scheduled = false;
    const onDiffPage = DIFF_PAGE.test(location.pathname);
    renderToggle(onDiffPage);
    if (!onDiffPage) return;

    const page = location.pathname.match(PAGE_ID)?.[0];
    if (page !== currentPage) {
      currentPage = page;
      viewedTests.clear();
    }

    const testPaths = new Set();
    for (const el of fileContainers()) {
      const path = filePath(el);
      const isTest = isTestPath(path);
      el.classList.toggle("ght-hidden", enabled && isTest);
      if (!isTest) continue;
      testPaths.add(path);
      if (isViewed(el)) viewedTests.add(path);
      else viewedTests.delete(path);
    }
    for (const { el, path } of treeFiles()) {
      const isTest = isTestPath(path);
      el.classList.toggle("ght-hidden", enabled && isTest);
      if (isTest) testPaths.add(path);
    }
    hideTestOnlyDirs();
    updateViewedCounters(testPaths.size);
    updateToggle(testPaths.size);
  }

  function schedule() {
    if (scheduled) return;
    scheduled = true;
    requestAnimationFrame(apply);
  }

  function setEnabled(value) {
    enabled = !!value;
    schedule();
  }

  function renderToggle(show) {
    const existing = document.getElementById("ght-toggle");
    if (!show || existing) {
      if (!show) existing?.remove();
      return;
    }
    const box = document.createElement("label");
    box.id = "ght-toggle";
    box.innerHTML = `
      <input type="checkbox">
      <img src="${chrome.runtime.getURL("icons/icon32.png")}" alt="">
      <span class="ght-label">Hide tests</span>`;
    box.querySelector("input").addEventListener("change", (e) => {
      chrome.storage.local.set({ [STORAGE_KEY]: e.target.checked });
      setEnabled(e.target.checked);
    });
    document.body.appendChild(box);
  }

  function updateToggle(testCount) {
    const box = document.getElementById("ght-toggle");
    if (!box) return;
    box.querySelector("input").checked = enabled;
    box.classList.toggle("ght-active", enabled);
    const text = !testCount
      ? "No test files"
      : `${enabled ? "Hiding" : "Hide"} ${plural(testCount, "test file")}`;
    const label = box.querySelector(".ght-label");
    if (label.textContent !== text) label.textContent = text;
  }

  const isOurs = (node) => {
    const el = node.nodeType === Node.ELEMENT_NODE ? node : node.parentElement;
    return !!el?.closest("#ght-toggle");
  };

  chrome.storage.local.get(STORAGE_KEY, (res) => setEnabled(res[STORAGE_KEY]));
  chrome.storage.onChanged.addListener((changes) => {
    if (STORAGE_KEY in changes) setEnabled(changes[STORAGE_KEY].newValue);
  });

  // GitHub is an SPA with lazy-loaded diffs and live "viewed" counts; re-apply on any DOM change but our own.
  new MutationObserver((mutations) => {
    if (mutations.some((m) => !isOurs(m.target))) schedule();
  }).observe(document.body, { childList: true, subtree: true, characterData: true });
})();
