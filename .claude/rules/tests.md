---
paths:
  - "**/{test,tests,__tests__}/**"
  - "**/{test_*.py,*_test.*,*.test.*,*.spec.*}"
---
- Test each behaviour that decides, transforms or validates, on its nominal, edge and error paths;
  code that only wires a library, the OS or a framework is run rather than mocked, the gap named.
- A test asserts the exact value of what it measures, and only that. Show that it can fail (red
  before the fix, a mutant that changes the output); a bugfix gets a test that fails without it.
- A test turns green when the code is fixed or the test is proven wrong; before loosening an
  assertion, keep what it checked.
- A fixture of external data keeps the real magnitudes and one value on the wrong side of each
  threshold; before translating test data, check the order, prefix and format the test relies on.
