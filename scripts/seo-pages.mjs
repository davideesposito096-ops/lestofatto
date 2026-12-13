import { readFileSync, writeFileSync, readdirSync, existsSync } from "node:fs";
import { CONTENT } from "../src/content.js";
import { VARIANT_CONTENT } from "../src/variant-content.js";

const js = readFileSync("src/main.js", "utf8");
function extractArray(name) {
  const i = js.indexOf("const " + name + " = [");
  if (i < 0) throw new Error(name + " not found");
  let depth = 0; const start = js.indexOf("[", i);
  for (let j = start; j < js.length; j++) {
    if (js[j] === "[") depth++;
    if (js[j] === "]") { depth--; if (depth === 0) return "(" + js.slice(start, j + 1) + ")"; }
  }
  throw new Error("unterminated " + name);
}
function extractObj(name) {
  const i = js.indexOf("const " + name + " = {");
  if (i < 0) throw new Error(name + " not found");
  let depth = 0; const start = js.indexOf("{", i);
  for (let j = start; j < js.length; j++) {
    if (js[j] === "{") depth++;
    if (js[j] === "}") { depth--; if (depth === 0) return "(" + js.slice(start, j + 1) + ")"; }
  }
  throw new Error("unterminated " + name);
}
const TOOLS = eval(extractArray("TOOLS"));
const VARIANTS = eval(extractArray("VARIANTS"));
const TOOL_META = eval(extractObj("TOOL_META"));
const BASE_META = eval(extractObj("BASE_META"));

const esc = (s) => String(s).replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");
const variantName = (v) => v.name || (v.from && v.to ? `${v.from} in ${v.to}` : v.slug);
const variantDesc = (v) =>
  v.from && v.to
    ? `Converti ${v.from} in ${v.to} gratis nel browser, senza registrazione. Il formato di uscita è già impostato: aggiungi il file e scarica il risultato.`
    : `${variantName(v)} gratis nel browser. I file restano sul tuo computer, senza registrazione e senza limiti.`;
const toolById = Object.fromEntries(TOOLS.map((t) => [t.id, t]));
const site = "https://lestofatto.it";

// Find built asset names
const assetsDir = "dist/assets";
if (!existsSync(assetsDir)) throw new Error("dist missing: run vite build first");
const files = readdirSync(assetsDir);
const cssFile = files.find((f) => f.endsWith(".css"));
const jsFile = files.find((f) => f.startsWith("index-") && f.endsWith(".js"));
if (!cssFile || !jsFile) throw new Error("built assets not found");

const baseHtml = readFileSync("dist/index.html", "utf8");

function makePage(title, desc, slug, seoHtml, opts = {}) {
  let h = baseHtml;
  const canonical = (opts.canonical || slug).replace(/^\/+/, "");
  // Title + meta
  h = h.replace(/<title>[\s\S]*?<\/title>/i, `<title>${esc(title)}</title>`);
  if (!/<title>/i.test(h)) h = h.replace("</title>", "</title>");
  if (!/<title>/i.test(baseHtml)) {
    // no title tag in base: insert after <meta charset>
    h = h.replace(/(<meta charset[^>]*>)/i, `$1<title>${esc(title)}</title>`);
  }
  h = h.replace(/<meta name="description" content="[^"]*" ?\/?>/i, `<meta name="description" content="${esc(desc)}" />`);
  h = h.replace(/<meta name="robots" content="[^"]*" ?\/?>/i, `<meta name="robots" content="${opts.noindex ? "noindex,follow" : "index,follow"}" />`);
  h = h.replace(/<link rel="canonical" href="[^"]*" ?\/?>/i, `<link rel="canonical" href="${site}/${canonical}" />`);
  h = h.replace(/<meta property="og:title" content="[^"]*" ?\/?>/i, `<meta property="og:title" content="${esc(title)}" />`);
  h = h.replace(/<meta property="og:description" content="[^"]*" ?\/?>/i, `<meta property="og:description" content="${esc(desc)}" />`);
  h = h.replace(/<meta property="og:url" content="[^"]*" ?\/?>/i, `<meta property="og:url" content="${site}/${canonical}" />`);
  h = h.replace(/<meta name="twitter:title" content="[^"]*" ?\/?>/i, `<meta name="twitter:title" content="${esc(title)}" />`);
  h = h.replace(/<meta name="twitter:description" content="[^"]*" ?\/?>/i, `<meta name="twitter:description" content="${esc(desc)}" />`);
  // Remove JSON-LD FAQ that describes home only? Keep but it's generic - keep as is for tool pages FAQ is different; safest: remove FAQPage script
  h = h.replace(/<script type="application\/ld\+json">[\s\S]*?FAQPage[\s\S]*?<\/script>/, "");
  // Inject SEO content into seoBody and unhide, set toolTitle text as h1-like (toolTitle is h2; add h1 visually hidden? better: replace hero h1? Keep simple: set toolTitle text and add hidden h1)
  h = h.replace(`<h2 id="toolTitle" class="tool-title"></h2>`, `<h1 id="toolTitle" class="tool-title">${esc(opts.h1 || title.replace(" gratis online — LestoFatto", "").replace(" gratis — LestoFatto", ""))}</h1>`);
  // La home ha gia' il suo H1: sulle pagine strumento lo si trasforma in testo
  // decorativo, lasciando un solo H1 (il nome dello strumento).
  h = h.replace(/<h1 class="reveal in">([\s\S]*?)<\/h1>/i, '<p class="hero-title reveal in">$1</p>');
  h = h.replace(`<section id="tool" class="tool" hidden>`, `<section id="tool" class="tool">`);
  h = h.replace(`<section id="seoContent" class="seo" hidden>`, `<section id="seoContent" class="seo">`);
  h = h.replace(`<div id="seoBody"></div>`, `<div id="seoBody">${seoHtml}</div>`);
  // Related tools: inject simple links list
  const relLinks = seoHtml.includes("related-marker")
    ? ""
    : "";
  return h;
}

function relatedHtml(tool, currentVariantSlug = null) {
  const sibs = VARIANTS.filter((x) => x.parent === tool.id && x.slug !== currentVariantSlug).slice(0, 4);
  const items = [
    `<a class="tile" href="/${tool.id}"><span class="tile-name">${esc(tool.name)}</span><span class="tile-go">Apri →</span></a>`,
    ...sibs.map((x) => `<a class="tile" href="/${x.slug}"><span class="tile-name">${esc(variantName(x))}</span><span class="tile-go">Apri →</span></a>`),
  ].join("");
  return `<div class="tiles" style="grid-template-columns:repeat(auto-fill,minmax(180px,1fr))">${items}</div>`;
}

function seoForTool(t) {
  const e = CONTENT[t.id];
  if (!e) return `<p>${esc(t.desc)}</p>`;
  const paras = e.how.map((p) => `<p>${esc(p)}</p>`).join("");
  const bullets = e.bullets?.length ? `<ul class="seo-bullets">${e.bullets.map((b) => `<li>${esc(b)}</li>`).join("")}</ul>` : "";
  const vlist = VARIANTS.filter((x) => x.parent === t.id);
  const vLinks = vlist.length ? `<h3>Conversioni singole</h3><ul class="seo-bullets">${vlist.map((x) => `<li><a href="/${x.slug}">${esc(variantName(x))}</a></li>`).join("")}</ul>` : "";
  const faqs = (e.faqs || []).map(([q, a]) => `<details><summary>${esc(q)}</summary><p>${esc(a)}</p></details>`).join("");
  return `<h2>${esc(t.name)} — come funziona</h2>${paras}${bullets}${vLinks}<h3>Domande frequenti</h3>${faqs}<h3>Strumenti correlati</h3>${relatedHtml(t)}`;
}

function seoForVariant(v) {
  const parent = toolById[v.parent];
  const nm = variantName(v);
  const vc = VARIANT_CONTENT[v.slug];
  const intro = vc?.intro || `Convertire ${nm} è semplice: il formato di uscita è già impostato, aggiungi il file e scarica il risultato.`;
  const useCases = vc?.useCases || ["Conversione di un file", "Preparazione di un allegato", "Uniformare formati diversi"];
  const limits = vc?.limits || "La conversione avviene nel browser; la memoria del dispositivo è l'unico limite pratico.";
  const faqs = (vc?.faqs || [["I miei file restano privati?", "Sì: la conversione avviene nel browser e nessun file viene caricato su un server."]])
    .map(([q, a]) => `<details><summary>${esc(q)}</summary><p>${esc(a)}</p></details>`).join("");
  return `<h2>${esc(nm)} — come funziona</h2><p>${esc(intro)}</p><h3>Quando usarlo</h3><ul class="seo-bullets">${useCases.map((x) => `<li>${esc(x)}</li>`).join("")}</ul><h3>Limiti da sapere</h3><p>${esc(limits)}</p><h3>Domande frequenti</h3>${faqs}<h3>Strumenti correlati</h3>${relatedHtml(parent, v.slug)}`;
}

let count = 0;
for (const t of TOOLS) {
  const meta = TOOL_META[t.id];
  if (!meta) continue;
  const html = makePage(meta.title, meta.desc, t.id, seoForTool(t));
  writeFileSync(`dist/${t.id}.html`, html, "utf8");
  count++;
}
for (const v of VARIANTS) {
  const vc = VARIANT_CONTENT[v.slug] || {};
  const title = vc.title || `${variantName(v)} gratis online — LestoFatto`;
  const desc = vc.description || variantDesc(v);
  const html = makePage(title, desc, v.slug, seoForVariant(v), {
    canonical: vc.canonical,
    noindex: vc.index === false,
    h1: variantName(v),
  });
  writeFileSync(`dist/${v.slug}.html`, html, "utf8");
  count++;
}
// Home: ensure title exists
let home = baseHtml;
if (!/<title>/i.test(home)) {
  home = home.replace(/(<meta charset[^>]*>)/i, `$1<title>${esc(BASE_META.title)}</title>`);
  writeFileSync("dist/index.html", home, "utf8");
}
console.log("seo_dist_pages", count);
