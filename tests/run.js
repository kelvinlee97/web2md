// Core pipeline self-test: open with file:// directly, no server, no extension needed.
// Assertions: fixture exact counts / full mode / root detection / truncation failure path /
// determinism / text symmetry.

const container = document.createElement('div');
container.innerHTML = FIXTURE_HTML;
document.body.appendChild(container);

const results = [];
const assert = (name, cond) => results.push([name, !!cond]);

const article = domToMarkdown(container, 'article');
const post = parseMarkdown(article.md);
const report = buildReport(article.pre, article.md, article.notes);

// 1. Article mode exact counts
assert('headings 3', article.pre.headings.length === 3);
assert('paragraphs 7', article.pre.paragraphs.length === 7);
assert('listItems 8', article.pre.listItems.length === 8);
assert('links 7 (nav excluded)', article.pre.links.length === 7);
assert('images 2', article.pre.images.length === 2);
assert('figures 1', article.pre.figures.length === 1);
assert('tables 1', article.pre.tables.length === 1);
assert('codeBlocks 1', article.pre.codeBlocks.length === 1);
assert('report.pass', report.pass === true);
assert('pass summary does not stack counts', report.summary === 'Checked — no conversion differences found');

// 2. Full page mode: nav/footer counted
const full = domToMarkdown(container, 'full');
const fullReport = buildReport(full.pre, full.md, full.notes);
assert('full links 8', full.pre.links.length === 8);
assert('full paragraphs 9', full.pre.paragraphs.length === 9);
assert('full report.pass', fullReport.pass === true);

// 3. Article root detection
const det = detectArticleRoot(document);
assert('root is #content', det.root.id === 'content');
assert('not a fallback', det.isFallback === false);

// 4. Failure path: truncated md → must report incomplete with specific missing items
const truncated = buildReport(article.pre, article.md.slice(0, -30), article.notes);
assert('truncated pass=false', truncated.pass === false);
assert('diff summary lists failed items', truncated.summary === 'Conversion differences found, please check: ' + truncated.checks.filter((c) => !c.ok).map((c) => c.label).join(', '));
assert('truncated has missing detail', truncated.checks.some((c) => c.missing.length > 0));

// 5. Determinism (the core guarantee behind copy == preview)
assert('two serializations produce identical bytes', domToMarkdown(container, 'article').md === article.md);

// 6. URL normalization for parenthesized URLs
const paren = article.pre.links.find((l) => l.url.includes('wikipedia'));
assert('parenthesized URL normalized', paren && paren.url === 'https://en.wikipedia.org/wiki/A_(film)');
const parenPost = post.links.find((l) => l.url.includes('wikipedia'));
assert('parenthesized URL consistent before/after', parenPost && parenPost.url === paren.url);

// 7. Text symmetry (the integrity safety net)
assert('text symmetry', normalizeText(article.pre.text) === normalizeText(post.text));

// 8. Heading order preserved (position-sensitive, catches "lost intro" bugs)
assert('heading order consistent', JSON.stringify(article.pre.headings) === JSON.stringify(post.headings));

// 9. Hidden content excluded on both sides
const mdNoHidden = !article.md.includes('Hidden attribute') && !article.md.includes('Display none');
assert('hidden content not output', mdNoHidden);

// 10. Inline SVG source not output, only a note left
assert('svg has a skip note', article.notes.some((n) => n.includes('SVG')));
assert('svg source not output', !article.md.includes('<rect'));

// 11. Class-name nav div excluded in article mode, kept in full mode
assert('class-nav excluded in article', !article.md.includes('Explore here'));
assert('class-nav kept in full', full.md.includes('Explore here'));

// 12. Space inserted between adjacent element child nodes (metadata doesn't run together)
const meta = article.pre.listItems.find((l) => l.includes('Category'));
assert('metadata item has a space', meta === 'Category Claude Code Agents');

// 13. Visible aria-hidden text kept (letter-by-letter animated titles must not be dropped)
assert('visible aria-hidden text kept', article.md.includes('Aria-hidden but visible paragraph'));

const previewOf = (html) => {
  const source = document.createElement('div');
  source.innerHTML = html;
  const parsed = new DOMParser().parseFromString(mdToHtml(domToMarkdown(source, 'article').md), 'text/html');
  return parsed.body;
};
const attributeNames = (el) => el.getAttributeNames().sort().join(' ');

const svgBlock = previewOf('<pre><code class="language-svg">&lt;form action="https://example.com"&gt;&lt;a href="https://example.com"&gt;x&lt;/a&gt;&lt;/form&gt;</code></pre>');
assert('svg code block previewed as text', svgBlock.querySelectorAll('form, a').length === 0 && svgBlock.querySelector('pre code').textContent.startsWith('<form action='));

const altLink = previewOf('<p><img src="https://example.com/a.png" alt="[x](https://example.com style=position:fixed )"></p>');
assert('link syntax in image alt adds no attributes', attributeNames(altLink.querySelector('img')) === 'alt src' && !altLink.querySelector('a'));

const srcLink = previewOf('<p>![a](https://example.com/[x](https://example.com style=position:fixed ))</p>');
assert('link syntax in image URL adds no attributes', attributeNames(srcLink.querySelector('img')) === 'alt src' && !srcLink.querySelector('a'));

const linkedImage = previewOf('<p><a href="https://example.com/p"><img src="https://example.com/a.png" alt="Alt"> caption</a> and <a href="https://example.com/*a*">text</a></p>');
assert('linked image still previewed', linkedImage.querySelector('a > img')?.getAttribute('alt') === 'Alt');
assert('link URL kept intact', linkedImage.querySelectorAll('a')[1].getAttribute('href') === 'https://example.com/*a*');

const convert = (html) => {
  const source = document.createElement('div');
  source.innerHTML = html;
  const { md, pre, notes } = domToMarkdown(source, 'article');
  return { report: buildReport(pre, md, notes), body: new DOMParser().parseFromString(mdToHtml(md), 'text/html').body };
};
const lineSeparator = String.fromCharCode(0x2028);
for (const [name, html, selector, count] of [
  ['paragraph starting with a fence and a space', '<p>```a b</p><p>after</p>', 'p', 2],
  ['paragraph starting with code that contains backticks', '<p><code>a`` b</code> text</p><p>after</p>', 'p', 2],
  ['fence and a space after a line break', '<p>before<br>```a b</p>', 'p', 1],
  ['list item code with a line separator', '<ul><li><code>a' + lineSeparator + 'b</code></li><li>c</li></ul>', 'li', 2],
  ['heading code with a line separator', '<h2><code>a' + lineSeparator + 'b</code></h2>', 'h2', 1],
  ['list item code with a carriage return', '<ul><li><code>a&#13;b</code></li></ul>', 'li', 1],
]) {
  const { report: converted, body } = convert(html);
  assert(name + ' converts', converted.pass && body.querySelectorAll(selector).length === count);
}

const itemTexts = (body) => Array.from(body.querySelectorAll('li'), (li) => normalizeText(li.firstChild.textContent)).join(' ');
for (const [name, html, items] of [
  ['item after a nested list', '<ul><li>a<ul><li>b</li></ul></li><li>c</li><li>d</li></ul>', 'a b c d'],
  ['items after two nested levels', '<ul><li>a<ul><li>b<ul><li>c</li></ul></li><li>d</li></ul></li><li>e</li></ul>', 'a b c d e'],
  ['items after a line break in a nesting item', '<ul><li>a<br>x<ul><li>b</li></ul></li><li>c</li></ul>', 'a b c'],
]) {
  assert(name + ' previewed', itemTexts(convert(html).body) === items);
}

const fence = '`'.repeat(3);
for (const [name, html, code] of [
  ['code block containing a fence', '<pre>a\n' + fence + 'js\nb\n' + fence + '\nc</pre><p>after</p>', 'a\n' + fence + 'js\nb\n' + fence + '\nc'],
  ['code block containing a longer fence', '<pre>`' + fence + '\nb</pre><p>after</p>', '`' + fence + '\nb'],
  ['quoted code block containing a fence', '<blockquote><pre>' + fence + '\nb</pre></blockquote><p>after</p>', fence + '\nb'],
  ['inline code containing two backticks', '<p><code>a``b</code></p><p>after</p>', 'a``b'],
  ['inline code containing only a fence', '<p><code>' + fence + '</code></p><p>after</p>', fence],
  ['inline code with a fence on its own line', '<p><code>a\n' + fence + '\nb</code></p><p>after</p>', 'a ' + fence + ' b'],
]) {
  const { report: converted, body } = convert(html);
  assert(name + ' stays whole', converted.pass && body.querySelectorAll('code').length === 1 &&
    body.querySelector('code').textContent === code && body.lastElementChild.textContent === 'after');
}
for (const [name, html] of [
  ['paragraph', '<p>' + fence + 'js</p><p>after</p>'],
  ['loose text', '<div>' + fence + 'js</div><p>after</p>'],
  ['line after a break', '<p>a<br>' + fence + 'js</p><p>after</p>'],
  ['list item', '<ul><li>' + fence + 'js</li></ul><p>after</p>'],
  ['paragraph link after a break', '<p><a href="https://example.com/">a<br>' + fence + 'js</a></p><p>after</p>'],
]) {
  const { report: converted, body } = convert(html);
  assert('literal fence in a ' + name + ' stays text', converted.pass && !body.querySelector('code') &&
    body.firstElementChild.textContent.trim().endsWith(fence + 'js') && body.lastElementChild.textContent === 'after');
}
for (const [name, html] of [
  ['heading', '<h2>a<br>' + fence + 'js</h2><p>after</p>'],
  ['block link', '<a href="https://example.com/">a<br>' + fence + 'js</a><p>after</p>'],
]) {
  const { body } = convert(html);
  assert('literal fence after a break in a ' + name + ' swallows nothing', !body.querySelector('code') && body.lastElementChild.textContent === 'after');
}
const multilineAlt = convert('<img src="https://example.com/a.png" alt="a&#10;' + fence + 'js"><p>after</p>');
assert('fence in a multi-line alt stays in the alt', multilineAlt.report.pass && multilineAlt.body.querySelector('img')?.alt === 'a ' + fence + 'js' && multilineAlt.body.lastElementChild.textContent === 'after');
for (const html of ['<p>a <code></code> b</p>', '<p>a <code></code> b <code></code> c</p>']) {
  const { body } = convert(html);
  assert('empty inline code previewed empty: ' + html, !body.textContent.includes('`') && Array.from(body.querySelectorAll('code')).every((code) => !code.textContent));
}
assert('empty inline code adds no fence', !/^~{3}/m.test(domToMarkdown(Object.assign(document.createElement('div'), { innerHTML: '<p><del><code></code></del></p>' }), 'article').md));
const indentedFence = convert('<p>a<br> ' + fence + 'js</p><p>after</p>');
assert('indented literal fence previewed without a backslash', indentedFence.report.pass && !indentedFence.body.textContent.includes('\\') && indentedFence.body.textContent.includes(fence + 'js'));
for (const [name, lineBreak] of [['carriage return', '&#13;'], ['line separator', '&#8232;'], ['paragraph separator', '&#8233;']]) {
  assert('fence after a ' + name + ' in inline code unchanged', convert('<p><code>a' + lineBreak + fence + 'js' + lineBreak + 'b</code></p>').body.querySelector('code')?.textContent === 'a ' + fence + 'js b');
}
assert('code span after a literal backslash kept', convert('<p>x<br>\\' + fence + ' a ' + fence + '</p>').body.querySelector('code')?.textContent === ' a ');
const fencedLink = convert('<p><a href="https://example.com/">a<br>' + fence + 'js</a> and <code>b</code></p>').body;
assert('escaped fence before later code previewed without a backslash', !fencedLink.textContent.includes('\\') && fencedLink.querySelector('code')?.textContent === 'b');
const manyBackticks = document.createElement('div');
manyBackticks.innerHTML = '<p><code> ' + 'a`'.repeat(40000) + 'x</code></p>';
const manyBackticksMd = domToMarkdown(manyBackticks, 'article').md;
const previewStart = performance.now();
mdToHtml(manyBackticksMd);
assert('long inline code with many backticks previewed quickly', performance.now() - previewStart < 300);
const crlfCode = document.createElement('div');
crlfCode.appendChild(document.createElement('p')).appendChild(document.createElement('code')).textContent = 'a``\r\nb';
assert('CRLF in inline code becomes one space', domToMarkdown(crlfCode, 'article').md === fence + 'a`` b' + fence + '\n');
assert('literal fence escaped for other Markdown readers', domToMarkdown(Object.assign(document.createElement('div'), { innerHTML: '<ul><li>' + fence + 'js</li></ul>' }), 'article').md === '- \\' + fence + 'js\n');

const list = document.getElementById('results');
for (const [name, ok] of results) {
  const li = document.createElement('li');
  li.textContent = name;
  li.className = ok ? 'pass' : 'fail';
  list.appendChild(li);
}
const failed = results.filter(([, ok]) => !ok).length;
const title = document.querySelector('h1');
title.textContent = failed ? failed + ' FAILED / ' + results.length : 'ALL PASS (' + results.length + ')';
title.className = failed ? 'bad' : 'good';
console.log(title.textContent, failed ? results.filter(([, ok]) => !ok) : '');
