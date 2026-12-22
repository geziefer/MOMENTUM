---
paths:
  - "src/**/*.{tsx,css}"
---

# User interface

- Use semantic HTML: `button` for actions, `table` for tabular data, a `label` for every input.
- Every control works with the keyboard and has a visible focus style.
- Take colours and spacing from the CSS variables in `src/styles.css`. No hard-coded colours in components.
- Never show a state by colour alone. Add text or an icon.
- Handle the empty case: say what is missing instead of showing a blank area.
- The page must work from 375 px to 1440 px wide without horizontal scrolling.
