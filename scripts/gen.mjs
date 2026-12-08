// Serverdagi mangalardan SEO sahifalar (manhwa/<nom>/index.html), sitemap.xml va bosh sahifadagi ro'yxatni yaratadi.
// 18+ asarlar serverdan umuman kelmaydi (mehmon ko'rinishi), shuning uchun indekslanmaydi.
import fs from "node:fs";
const read = f => fs.readFileSync(f, "utf8");
const cfg = read("config.js");
const grab = k => (new RegExp("\\b" + k + "\\s*:\\s*\"([^\"]*)\"").exec(cfg) || [])[1] || "";
const API = grab("api").replace(/\/+$/, ""), SITE = (grab("site") || "https://zerion.uz").replace(/\/+$/, ""), READER = (grab("reader") || "https://read.zerion.uz").replace(/\/+$/, "");
if (!API) { console.log("config.js ichida api yo'q: o'tkazib yuborildi"); process.exit(0); }
const esc = s => String(s == null ? "" : s).replace(/[&<>"']/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
const slug = t => String(t).toLowerCase().replace(/[ʻ'’‘`]/g, "").replace(/[^a-z0-9]+/g, "-").replace(/^-+|-+$/g, "");
const clip = (s, n) => { s = String(s || "").replace(/\s+/g, " ").trim(); return s.length > n ? s.slice(0, n - 1).replace(/\s+\S*$/, "") + "…" : s; };
const wait = ms => new Promise(r => setTimeout(r, ms));
async function get() { // Render uxlab qolgan bo'lishi mumkin: bir necha marta urinamiz
  for (let i = 0; i < 8; i++) { try { const r = await fetch(API + "/api/manga"); if (r.ok) { const j = await r.json(); if (Array.isArray(j)) return j; } } catch (e) { } await wait(10000); }
  return null;
}
const list = await get();
if (!list || !list.length) { console.log("API javob bermadi yoki ro'yxat bo'sh: sahifalar o'zgartirilmadi"); process.exit(0); }

const TYPES = ["manga", "manhwa", "manhua", "novella"], seen = new Set();
const items = list.filter(m => m && m.title && !(m.age >= 18)).map(m => {
  const cs = m.chapters || [], chs = cs.filter(c => c.num != null).map(c => ({ n: c.num, v: !!c.vip })).sort((a, b) => a.n - b.n), at = cs.reduce((a, c) => Math.max(a, c.at || 0), m.at || 0);
  let type = String(m.type || "manga").toLowerCase(); if (!TYPES.includes(type)) type = "manga";
  let s = slug(m.title) || String(m.id); if (seen.has(type + "/" + s)) s += "-" + m.id; seen.add(type + "/" + s);
  return { id: m.id, title: m.title, type, slug: s, desc: m.desc || "", genres: m.genres || [], tags: m.tags || [], en: m.titleEn || "", ru: m.titleRu || "", author: m.author || "", status: m.status || "", rating: m.rating || 0, reads: m.reads || 0, n: cs.length, chs, at, cover: /^https:\/\//.test(m.cover || "") ? m.cover : "" };
}).sort((a, b) => b.at - a.at);
if (!items.length) { console.log("Ko'rsatiladigan manga yo'q"); process.exit(0); }
const fmtN = n => n < 1e3 ? String(n) : n < 1e6 ? (n / 1e3).toFixed(n < 1e4 ? 1 : 0).replace(/\.0$/, "") + "K" : (n / 1e6).toFixed(1).replace(/\.0$/, "") + "M", vw = m => m.reads >= 1 ? " · 👁 " + fmtN(m.reads) : "";
const cap = s => s.charAt(0).toUpperCase() + s.slice(1);
const url = m => `${SITE}/${m.type}/${m.slug}/`, iso = t => new Date(t || Date.now()).toISOString();

// ---- eski yaratilgan papkalarni tozalaymiz (faqat generator yozadigan papkalar) ----
for (const t of TYPES) fs.rmSync(t, { recursive: true, force: true });

// ---- bosh sahifa: ro'yxat HTML ichiga yoziladi (qidiruv robotlari JS siz ham ko'radi) ----
const cardHtml = m => `<a class="mc" href="/${m.type}/${m.slug}/"><div class="p">${m.cover ? `<img src="${esc(m.cover)}" alt="${esc(m.title)} muqovasi" loading="lazy">` : `<div class="ph">${esc(m.title)}</div>`}</div><div class="t">${esc(m.title)}</div><div class="s">★ ${m.rating ? m.rating.toFixed(1) : "-"} · ${m.n} bob${vw(m)}</div></a>`;
let idx = read("index.html");
idx = idx.replace(/<!--g-->[\s\S]*?<!--\/g-->/, "<!--g-->" + items.map(cardHtml).join("") + "<!--/g-->");
fs.writeFileSync("index.html", idx);

// ---- har bir asar uchun sahifa ----
const tpl = idx;
for (const m of items) {
  const title = `${m.title}${m.en ? " (" + m.en + ")" : ""} o'qish — AniManxwa`, link = url(m), img = m.cover || SITE + "/icon.png";
  const alts = [m.en, m.ru].filter(Boolean), desc = clip(m.desc, 155) || `${m.title}${alts.length ? " (" + alts.join(", ") + ")" : ""} — ${m.genres.slice(0, 3).join(", ")} ${cap(m.type)}. ${m.n} bob. AniManxwa ilovasida o'zbek tilida o'qing.`;
  const ld = { "@context": "https://schema.org", "@type": "ComicSeries", name: m.title, description: clip(m.desc, 300) || desc, image: img, genre: m.genres, ...(alts.length ? { alternateName: alts } : {}), keywords: m.tags.join(", "), inLanguage: "uz", url: link, ...(m.author ? { author: { "@type": "Person", name: m.author } } : {}) };
  const rel = items.filter(x => x !== m).slice(0, 12).map(x => `<a href="/${x.type}/${x.slug}/">${esc(x.title)}</a>`).join("");
  const body = `<main id="land" class="panel seo">
  ${m.cover ? `<img class="scov" src="${esc(m.cover)}" alt="${esc(m.title)} muqovasi" width="200" height="286">` : ""}
  <p id="label" class="label">${esc(cap(m.type))}</p>
  <h1 id="title">${esc(m.title)}</h1>
  ${alts.length ? `<p class="alt">${alts.map(esc).join(" · ")}</p>` : ""}
  <p class="meta">★ ${m.rating ? m.rating.toFixed(1) : "-"} · ${m.n} bob${vw(m)}${m.status ? " · " + esc(m.status) : ""}${m.author ? " · " + esc(m.author) : ""}</p>
  <p id="sub">${esc(clip(m.desc, 600))}</p>
  ${m.genres.length ? `<p class="chl">Janr:</p><p class="genres">${m.genres.map(g => `<a href="/?janr=${encodeURIComponent(g.replace(/ /g, "-"))}">${esc(g)}</a>`).join("")}</p>` : ""}
  ${m.tags.length ? `<p class="chl">Teg:</p><p class="genres">${m.tags.map(t => `<a href="/?teg=${encodeURIComponent(t.replace(/ /g, "-"))}">#${esc(t)}</a>`).join("")}</p>` : ""}
  <h2 class="chh">Boblar</h2>
  <div class="chs">${m.chs.slice(-120).reverse().map(x => `<a href="${READER}/${m.type}/${m.slug}/${x.n}">${x.n}-bob${x.v ? " 🔒" : ""}</a>`).join("")}</div>
  <a class="btn main" href="${READER}/${m.type}/${m.slug}/">📖 Saytda o'qish</a>
  <a id="open" class="btn" href="#" hidden>Ilovada o'qish</a>
  <a id="get2" class="btn" href="#">Ilovani yuklab olish</a>
  <p id="note" class="note"></p>
  <section class="cmts" id="cmx"></section>
  <nav class="rel"><b>Boshqa asarlar</b><br>${rel}</nav>
  <a class="note" href="/">← Barcha mangalar</a>
</main>`;
  let h = tpl
    .replace("<head>", '<head>\n<base href="/">')
    .replace(/<title>[\s\S]*?<\/title>/, `<title>${esc(title)}</title>`)
    .replace(/<meta name="description" content="[^"]*">/, `<meta name="description" content="${esc(desc)}">`)
    .replace(/<meta property="og:title" content="[^"]*">/, `<meta property="og:title" content="${esc(title)}">`)
    .replace(/<meta property="og:description" content="[^"]*">/, `<meta property="og:description" content="${esc(desc)}">`)
    .replace(/<meta property="og:image" content="[^"]*">/, `<meta property="og:image" content="${esc(img)}">\n<meta property="og:url" content="${link}">\n<meta property="og:type" content="book">\n<meta name="twitter:card" content="summary_large_image">`)
    .replace(/<link rel="canonical" href="[^"]*">/, `<link rel="canonical" href="${link}">`)
    .replace("</head>", `<script type="application/ld+json">${JSON.stringify(ld).replace(/</g, "\\u003c")}</script>\n</head>`)
    .replace(/<main id="home"[\s\S]*?<\/main>/, '<main id="home" class="wrap" hidden></main>')
    .replace(/<main id="land"[\s\S]*?<\/main>/, body)
    .replace('<script src="config.js">', `<script>window.AXP=${JSON.stringify({ t: m.type, s: m.slug, id: m.id })};</script>\n<script src="config.js">`);
  fs.mkdirSync(`${m.type}/${m.slug}`, { recursive: true });
  fs.writeFileSync(`${m.type}/${m.slug}/index.html`, h);
}

// ---- sitemap.xml (rasmlar bilan) ----
const x = s => esc(s);
const sm = `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9" xmlns:image="http://www.google.com/schemas/sitemap-image/1.1">\n<url><loc>${SITE}/</loc><lastmod>${iso(items[0].at)}</lastmod></url>\n` +
  items.map(m => `<url><loc>${x(url(m))}</loc><lastmod>${iso(m.at)}</lastmod>${m.cover ? `<image:image><image:loc>${x(m.cover)}</image:loc><image:title>${x(m.title)}</image:title></image:image>` : ""}</url>`).join("\n") + "\n</urlset>\n";
fs.writeFileSync("sitemap.xml", sm);
console.log(`Tayyor: ${items.length} ta sahifa, sitemap.xml`);
