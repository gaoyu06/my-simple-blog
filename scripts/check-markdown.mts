// Run: node --experimental-strip-types scripts/check-markdown.mts
import assert from "node:assert/strict";
import { extractExcerpt, renderArticle, renderMarkdown } from "../src/lib/markdown.ts";

const evil = await renderMarkdown('hi <img src=x onerror="alert(1)"> <script>alert(2)</script>', { allowHtml: false });
assert.ok(!/<img|<script/.test(evil), evil);

const { html, headings } = await renderArticle("## 第一节\n\n![a](/uploads/posts/x/a.png)\n\n### 小节\n");
assert.deepEqual(headings.map((h) => [h.depth, h.text]), [[2, "第一节"], [3, "小节"]]);
assert.match(html, /loading="lazy"/);
assert.match(html, /\/_next\/image\?url=%2Fuploads%2Fposts%2Fx%2Fa\.png&#x26;w=1080/);
console.log("markdown ok");

const doubled = await renderArticle("```rust\nlet a = 1;\n\n    b();\n\n)?;\n\n```\n");
assert.equal((doubled.html.match(/data-line=""/g) ?? []).length, 3, doubled.html);
const spaced = await renderArticle("```text\na\n\nb\nc\n```\n");
assert.equal((spaced.html.match(/data-line=""/g) ?? []).length, 4);
console.log("fence repair ok");

const cjk = await renderMarkdown("使用Cursor的**BYOK （Bring Your Own Key）**功能");
assert.match(cjk, /<strong>BYOK （Bring Your Own Key）<\/strong>/, cjk);
const lead = await renderArticle("```text\n\n读取\n\n↓\n\n完成\n\n```\n");
assert.equal((lead.html.match(/data-line=""/g) ?? []).length, 3, lead.html);
console.log("cjk + leading blank ok");

// LaTeX display + inline math, with backslash preservation inside math.
const mathHtml = await renderMarkdown(
  "行内公式 $T_{\\text{model}} < T_{\\text{real}}$ 和 $P \\propto n^3$。\n\n$$P_{\\max}(H_R \\mid E) = \\frac{1}{1 + R}$$\n",
);
assert.match(mathHtml, /class="katex"/, mathHtml);
assert.match(mathHtml, /class="katex-display"/, mathHtml);
assert.doesNotMatch(mathHtml, /katex-error/, mathHtml);

// Currency dollar signs must not be eaten as math.
const currencyHtml = await renderMarkdown(
  "本地 $330，云端成本 $340–$1,030；范围是 $0.25–$0.35 / 百万 Token，或者 $6 – $10。",
);
assert.doesNotMatch(currencyHtml, /class="katex"/, currencyHtml);
assert.match(currencyHtml, /\$330/, currencyHtml);
assert.match(currencyHtml, /\$0\.25–\$0\.35/, currencyHtml);

// Excerpt should strip block math cleanly and keep literal currency $.
const excerpt = extractExcerpt("成本 $330。\n\n$$\\frac{a}{b}$$\n\n后续正文。");
assert.doesNotMatch(excerpt, /\\frac/, excerpt);
assert.match(excerpt, /\$330/, excerpt);
console.log("katex + currency guard ok");
