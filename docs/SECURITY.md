# Threat model: Web2MD

## What we protect

1. **The page being converted.** It may be private: email, internal documents, account pages.
2. **The user's browser.** An extension page has more access than a normal web page.
3. **The promise in [PRIVACY.md](../PRIVACY.md):** conversion is local and nothing is collected.

## Who we defend against

A hostile web page that tries to run code in the extension, or to make the report lie. We also defend against ourselves adding permissions or network calls over time.

## Trust boundaries and rules

| Boundary | Rule |
|---|---|
| Web page → extension | Everything from the page is untrusted: text, titles, URLs, alt text, class names, code language |
| Markdown → preview | Escape first, then add our own tags. Use `textContent` wherever HTML is not needed. Page markup must never pass through as HTML |
| Links and images | Allow known-safe URL schemes only. Never `javascript:` |
| Page → background | Accept only our own message type, from a tab |
| Extension → internet | We send nothing. No analytics, remote code, remote fonts or APIs |

## Must hold

1. **Permissions stay at** `activeTab`, `scripting`, `storage`, `contextMenus`. No host permissions and no always-on content scripts. Adding one needs Kelvin's decision and an update to the privacy policy and store listing.
2. **Run only when the user clicks.**
3. **Results live in `chrome.storage.session`,** never in `local` or `sync`.
4. **Keep the default extension CSP.** Never loosen it. No inline scripts, `eval` or remote code. CSP is the second layer, not a reason to skip escaping.
5. **No runtime dependencies,** so there is no package supply chain to trust.
6. Tests and screenshots use made-up pages, not real private ones.

## Accepted risks

- The preview loads images from their original URLs, so those hosts see a request, as they did when the page was open.
- A page can hide content from the converter or show it differently. We report on what we extracted.
- The Markdown can contain any link the page had, except `javascript:`. We do not vet destinations.
- A result stays readable in the browser session until the browser closes.

## Do not over-engineer

No accounts, server or stored history, so no need for login security, encryption at rest or rate limiting.

## Reporting a problem

Open a [GitHub issue](https://github.com/kelvinlee97/web2md/issues) asking for a private contact. Do not include exploit details or private page content.
