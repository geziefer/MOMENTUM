---
paths:
  - "src/**/*.test.{ts,tsx}"
---

# Tests

- Start the test name with the acceptance criterion it proves: `it("AC2: hides closed opportunities", ...)`.
- Test what a user sees or what a function returns, never internal state.
- Find elements by role, label or visible text. Use test ids only when nothing else identifies the element.
- Use a fixed date such as `2026-01-15`, never the current date.
- Build the data a test needs inside the test. Do not rely on the sample data in `src/data/`, because it changes.
- Change an existing test only when the specification changes the behaviour it describes. Never loosen or remove a test to make it pass.
