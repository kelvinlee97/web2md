# Design principles: Web2MD

Covers the result page in `ui/`. Tokens are at the top of `ui/ui.css`.

## Character

A clean reading desk. The converted text is the main thing on the page, and the report is a plain statement of fact.

## Order on the page

1. Title, source URL and mode.
2. Copy and download.
3. The report.
4. Preview, with the Markdown source one click away.

Copy is the primary action. It is the only filled button.

## The report

- **Pass:** a one-line result plus the scope note, details closed.
- **Differences:** name what differs, details open.
- Say what happened in words. Color only supports it.
- No scores, percentages or celebration. "Checked — no conversion differences found" is the tone.

## Visual standards

| Token | Light | Dark |
|---|---|---|
| `--bg` / `--paper` | `#f5f6f8` / `#fff` | `#171a20` / `#20242c` |
| `--text` / `--muted` | `#242b36` / `#626b78` | `#e4e8ef` / `#abb3c1` |
| `--accent` | `#335cce` | `#adc2ff` |

- Every new color needs a light and a dark value.
- System fonts only. Reading text is 17px / 1.8, in a column of at most 860px.
- Buttons are at least 44px high. Focus is a 3px accent outline.
- Long titles, URLs and code wrap or scroll inside their own box. The page never scrolls sideways.
- At 600px and below, reduce padding. Only the page title gets smaller; reading text stays 17px.

## Feedback

- Confirm on the button itself: "Copied ✓".
- If copying fails, offer the download instead.
- Errors should say what to do next, such as clicking the icon again. Some still do not.

## Avoid

Popups, onboarding tours, badges on the toolbar icon, animation, and promotional content on the result page.

## Before shipping

Check light and dark, 375px wide, a passing report, a failing report, the fallback notice and the error page.
