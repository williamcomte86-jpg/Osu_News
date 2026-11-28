/* ====== EDIT HERE: every link on the site comes from this file ====== */
const CONFIG = {
  youtube: "https://www.youtube.com/@Osu_News",
  tiktok: "https://www.tiktok.com/@osu_news",
  instagram: "https://www.instagram.com/osu__news/",
  discord: "https://discord.gg/7Cp25stnEK",
  email: "contact@example.com",
  // Your YouTube channel ID (starts with UC...). YouTube Studio > Settings > Channel > Advanced settings
  youtubeChannelId: ""
};
/* =========================================================================== */
const PAGES = [["index.html","Home"],["news.html","News"],["articles.html","Articles"],["videos.html","Videos"],["socials.html","Socials"],["about.html","About"]];
const page = document.body.dataset.page;
document.querySelector("header").innerHTML = `
  <a class="logo" href="index.html"><span class="dot"></span>Osu_News</a>
  <button class="burger" aria-label="Menu" aria-expanded="false">Menu</button>
  <nav>${PAGES.map(([h,t])=>`<a href="${h}" ${h.startsWith(page)?'aria-current="page"':''}>${t}</a>`).join("")}
  <a class="btn small" href="${CONFIG.discord}" target="_blank" rel="noopener">Discord</a></nav>`;
document.querySelector("footer").innerHTML = `
  <p><strong>Osu_News</strong>: osu! news, every week. Fan channel, not affiliated with ppy / osu!.</p>
  <p><a href="${CONFIG.youtube}" target="_blank" rel="noopener">YouTube</a>
  <a href="${CONFIG.tiktok}" target="_blank" rel="noopener">TikTok</a>
  <a href="${CONFIG.instagram}" target="_blank" rel="noopener">Instagram</a>
  <a href="${CONFIG.discord}" target="_blank" rel="noopener">Discord</a></p>`;
const b = document.querySelector(".burger");
b.onclick = () => { const o = document.body.classList.toggle("open"); b.setAttribute("aria-expanded", o); };
document.querySelectorAll("[data-link]").forEach(a => { a.href = CONFIG[a.dataset.link]; a.target = "_blank"; a.rel = "noopener"; });
const yt = document.getElementById("yt");
if (yt) {
  if (CONFIG.youtubeChannelId.startsWith("UC")) {
    yt.innerHTML = `<iframe src="https://www.youtube.com/embed/videoseries?list=UU${CONFIG.youtubeChannelId.slice(2)}" title="Latest Osu_News videos" loading="lazy" allowfullscreen></iframe>`;
  } else {
    yt.innerHTML = `<p class="note">Add your <code>youtubeChannelId</code> in <code>site.js</code> to show all your YouTube videos here.</p>`;
  }
}

/* ---------- News (news/*.json) and articles (articles/*.md) ---------- */
const esc = t => String(t ?? "").replace(/[&<>"]/g, c => ({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;"}[c]));
const fmt = d => new Date(d).toLocaleDateString("en-GB", {day:"numeric", month:"long", year:"numeric"});
const okUrl = u => /^(https?:\/\/[^\s"<>]+|[\w\-./]+)$/.test(u || "") && !/^javascript:/i.test(u);
const empty = m => `<p class="note">${m}</p>`;
const fail = el => (el.innerHTML = empty(location.protocol === "file:" ? "This page cannot load news and articles when opened as a local file. Publish the site on GitHub Pages, or run a local server (see README)." : "Could not load the content. Check the index.json file of this folder."));

/* Reads <dir>/index.json (list of file names), then each file. A broken file is skipped, not fatal. */
async function loadFolder(dir, parse) {
  const v = "?v=" + Date.now();
  const names = await fetch(`${dir}/index.json${v}`).then(r => r.json());
  const res = await Promise.allSettled(names.map(n => fetch(`${dir}/${n}${v}`).then(async r => {
    if (!r.ok) throw new Error("not found");
    return parse(await r.text(), n);
  })));
  res.forEach((r, i) => r.status === "rejected" && console.warn(`Skipped ${dir}/${names[i]}:`, r.reason));
  return res.filter(r => r.status === "fulfilled").map(r => r.value).sort((a, b) => new Date(b.date) - new Date(a.date));
}
const loadNews = () => loadFolder("news", t => JSON.parse(t));
const loadArticles = () => loadFolder("articles", (t, n) => ({...front(t), id: n.replace(/\.md$/, "")}));

/* Front matter: a block between two --- lines at the top of the .md file */
function front(text) {
  const m = text.replace(/\r/g, "").match(/^---\n([\s\S]*?)\n---\n?([\s\S]*)$/);
  if (!m) throw new Error("missing front matter");
  const o = {body: m[2]};
  m[1].split("\n").forEach(l => { const k = l.indexOf(":"); if (k > 0) o[l.slice(0, k).trim()] = l.slice(k + 1).trim(); });
  o.tags = (o.tags || "").split(",").map(t => t.trim()).filter(Boolean);
  if (!o.title || isNaN(new Date(o.date))) throw new Error("title or date missing/invalid");
  return o;
}

/* Small Markdown renderer. Everything is escaped first, so article text can never inject HTML. */
function inline(t) {
  return esc(t)
    .replace(/`([^`]+)`/g, "<code>$1</code>")
    .replace(/!\[([^\]]*)\]\(([^)\s]+)\)/g, (m, a, u) => okUrl(u) ? `<img src="${u}" alt="${a}" loading="lazy">` : m)
    .replace(/\[([^\]]+)\]\(([^)\s]+)\)/g, (m, a, u) => okUrl(u) ? `<a href="${u}" target="_blank" rel="noopener">${a}</a>` : m)
    .replace(/\*\*([^*]+)\*\*/g, "<strong>$1</strong>")
    .replace(/(^|[\s(])\*([^*\s][^*]*)\*/g, "$1<em>$2</em>");
}
function md(src) {
  const L = src.replace(/\r/g, "").split("\n"), out = [];
  let i = 0;
  const take = (re) => { const a = []; while (i < L.length && re.test(L[i])) a.push(L[i++]); return a; };
  while (i < L.length) {
    const l = L[i];
    let m;
    if (!l.trim()) { i++; continue; }
    if (l.startsWith("```")) { i++; const c = []; while (i < L.length && !L[i].startsWith("```")) c.push(L[i++]); i++; out.push(`<pre><code>${esc(c.join("\n"))}</code></pre>`); }
    else if ((m = l.match(/^(#{2,3}) (.+)/))) { out.push(`<h${m[1].length}>${inline(m[2])}</h${m[1].length}>`); i++; }
    else if (/^---+$/.test(l.trim())) { out.push("<hr>"); i++; }
    else if ((m = l.match(/^youtube:\s*([\w-]{11})\s*$/))) { out.push(`<div class="video"><iframe src="https://www.youtube.com/embed/${m[1]}" title="YouTube video" loading="lazy" allowfullscreen></iframe></div>`); i++; }
    else if ((m = l.match(/^!\[([^\]]*)\]\(([^)\s]+)\)\s*$/)) && okUrl(m[2])) { out.push(`<figure><img src="${m[2]}" alt="${esc(m[1])}" loading="lazy">${m[1] ? `<figcaption>${esc(m[1])}</figcaption>` : ""}</figure>`); i++; }
    else if (l.startsWith(">")) out.push(`<blockquote>${take(/^>/).map(x => inline(x.replace(/^>\s?/, ""))).join("<br>")}</blockquote>`);
    else if (/^[-*] /.test(l)) out.push(`<ul>${take(/^[-*] /).map(x => `<li>${inline(x.slice(2))}</li>`).join("")}</ul>`);
    else if (/^\d+\. /.test(l)) out.push(`<ol>${take(/^\d+\. /).map(x => `<li>${inline(x.replace(/^\d+\.\s/, ""))}</li>`).join("")}</ol>`);
    else if (l.startsWith("|")) {
      const rows = take(/^\|/).filter(r => !/^\|[\s:|-]+\|?$/.test(r)).map(r => r.replace(/^\||\|\s*$/g, "").split("|").map(c => inline(c.trim())));
      out.push(`<div class="scroll"><table><thead><tr>${rows[0].map(c => `<th>${c}</th>`).join("")}</tr></thead><tbody>${rows.slice(1).map(r => `<tr>${r.map(c => `<td>${c}</td>`).join("")}</tr>`).join("")}</tbody></table></div>`);
    }
    else { const p = []; while (i < L.length && L[i].trim() && !/^(#{2,3} |```|>|[-*] |\d+\. |\||youtube:|---+$)/.test(L[i])) p.push(L[i++]); out.push(`<p>${p.map(inline).join("<br>")}</p>`); }
  }
  return out.join("\n");
}

const newsCard = n => `<article class="card news-item"><time datetime="${esc(n.date)}">${fmt(n.date)}</time>
  <h3>${esc(n.title)}</h3><p>${esc(n.text)}</p>${okUrl(n.link) && n.link ? `<p><a href="${esc(n.link)}" target="_blank" rel="noopener">Read more</a></p>` : ""}</article>`;
const tags = a => a.length ? `<p class="tags">${a.map(t => `<span>${esc(t)}</span>`).join("")}</p>` : "";

const newsEl = document.getElementById("news-list");
if (newsEl) loadNews().then(a => newsEl.innerHTML = a.length ? a.map(newsCard).join("") : empty("No news yet. Come back soon!")).catch(() => fail(newsEl));

const latestEl = document.getElementById("latest-news");
if (latestEl) loadNews().then(a => latestEl.innerHTML = a.length ? a.slice(0, 3).map(newsCard).join("") : empty("No news yet.")).catch(() => fail(latestEl));

const artEl = document.getElementById("articles-list");
if (artEl) loadArticles().then(a => artEl.innerHTML = a.length ? a.map(x => `<a class="card" href="article.html?id=${encodeURIComponent(x.id)}">
  ${okUrl(x.cover) && x.cover ? `<img class="cover" src="${esc(x.cover)}" alt="" loading="lazy">` : ""}<time datetime="${esc(x.date)}">${fmt(x.date)}</time><h3>${esc(x.title)}</h3><p>${esc(x.summary)}</p>${tags(x.tags)}</a>`).join("") : empty("No articles yet.")).catch(() => fail(artEl));

const oneEl = document.getElementById("article");
if (oneEl) loadArticles().then(a => {
  const x = a.find(i => i.id === new URLSearchParams(location.search).get("id"));
  if (!x) { oneEl.innerHTML = empty("Article not found. <a href='articles.html'>See all articles</a>"); return; }
  document.title = x.title + " | Osu_News";
  oneEl.innerHTML = `<time datetime="${esc(x.date)}">${fmt(x.date)}</time><h1>${esc(x.title)}</h1>${tags(x.tags)}${okUrl(x.cover) && x.cover ? `<img class="cover" src="${esc(x.cover)}" alt="">` : ""}${md(x.body)}<p><a href="articles.html">Back to all articles</a></p>`;
}).catch(() => fail(oneEl));
