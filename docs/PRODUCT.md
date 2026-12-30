# Product principles: Web2MD

## Who it is for

People who save web articles as Markdown for notes, a reading list or an AI tool, and need to know whether anything was lost.

## The promise

One click gives clean Markdown and an honest report of what did not make it.

## Standards

1. **Never lose content silently.** This is the reason the product exists. If something is skipped, truncated or unsupported, the report says so.
2. **Do not overclaim.** A passing check means "no conversion differences found". It does not mean "the whole page was captured". Keep that distinction in every piece of copy.
3. **Never switch modes silently.** If no clear article is found, convert the whole body with article-mode filtering and say so.
4. **What you see is what you copy.** Preview, source, clipboard and download all come from the same Markdown.
5. **One click to a result.** No setup, account or options page before the first conversion.
6. **Same page, same output.** Conversion is deterministic. No AI rewriting or summarizing.
7. **Name what is missing.** List the specific items, not only a count.

## Where the product falls short today

- The report does not list regions that article mode removes, or unsupported items inside inline text.
- Lists of missing items stop at 20 without saying so. Table and text checks show counts only.

## Trade-offs

- A false warning is better than a false "all good". Fix false warnings, but never by hiding a real difference.
- Readable Markdown beats pixel-level fidelity.
- A smaller feature set beats a dependency or a build step.

## Not doing

Cloud sync, accounts, batch crawling, bypassing paywalls or logins, bundling images offline, editing the result.

## A change is good when

- A real page that failed now converts correctly, and a test covers it.
- `serialize.js` and `integrity.js` were updated together. See the invariant in [CLAUDE.md](../CLAUDE.md).
- README, store listing and in-app text still describe what it really does.

## To confirm with Kelvin

- The "Not doing" list is inferred from the current scope.
