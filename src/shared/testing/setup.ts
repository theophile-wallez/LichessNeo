// Fills happy-dom's gaps once for every test file, rather than each test
// patching what it needs.

// A table section's `rows`, which the forum's labels read on the table head.
if (!('rows' in HTMLTableSectionElement.prototype)) {
  Object.defineProperty(HTMLTableSectionElement.prototype, 'rows', {
    get(this: HTMLTableSectionElement) {
      return this.querySelectorAll(':scope > tr');
    },
  });
}

// The build's constant (build-mode.ts): a release build's, unless a test stubs it.
Reflect.set(globalThis, 'LN_EXT_DEV_BUILD', false);
Reflect.set(globalThis, 'LN_EXT_PREVIEW', '');
Reflect.set(globalThis, 'LN_EXT_PREVIEW_LINKS', []);
// The move list's rules (content/round-tags), which a test passes itself.
Reflect.set(globalThis, 'LN_EXT_ROUND_SHEET', '');
