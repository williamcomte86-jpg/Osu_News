/* ====== EDIT HERE: every link on the site comes from this file ====== */
const CONFIG = {
  youtube: "https://www.youtube.com/@Osu_News",
  tiktok: "https://www.tiktok.com/@osu_news",
  instagram: "https://www.instagram.com/osu_news",
  discord: "https://discord.gg/YOUR-INVITE",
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

/* ---------- News & articles (data lives in news.json / articles.json) ---------- */
const esc = t => String(t ?? "").replace(/[&<>"]/g, c => ({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;"}[c]));
const fmt = d => new Date(d).toLocaleDateString("en-GB", {day:"numeric", month:"long", year:"numeric"});
const load = f => fetch(f + "?v=" + Date.now()).then(r => r.json()).then(a => a.sort((x, y) => new Date(y.date) - new Date(x.date)));
const safeUrl = u => /^https?:\/\//.test(u || "") ? esc(u) : "";
const newsCard = n => `<article class="card news-item"><time datetime="${esc(n.date)}">${fmt(n.date)}</time>
  <h3>${esc(n.title)}</h3><p>${esc(n.text)}</p>${safeUrl(n.link) ? `<p><a href="${safeUrl(n.link)}" target="_blank" rel="noopener">Read more</a></p>` : ""}</article>`;
const empty = m => `<p class="note">${m}</p>`;
const fail = el => (el.innerHTML = empty("Could not load the content. Check that the JSON file is valid."));

const newsEl = document.getElementById("news-list");
if (newsEl) load("news.json").then(a => newsEl.innerHTML = a.length ? a.map(newsCard).join("") : empty("No news yet. Come back soon!")).catch(() => fail(newsEl));

const latestEl = document.getElementById("latest-news");
if (latestEl) load("news.json").then(a => latestEl.innerHTML = a.length ? a.slice(0, 3).map(newsCard).join("") : empty("No news yet.")).catch(() => fail(latestEl));

const artEl = document.getElementById("articles-list");
if (artEl) load("articles.json").then(a => artEl.innerHTML = a.length ? a.map(x => `<a class="card" href="article.html?id=${encodeURIComponent(x.id)}">
  <time datetime="${esc(x.date)}">${fmt(x.date)}</time><h3>${esc(x.title)}</h3><p>${esc(x.summary)}</p></a>`).join("") : empty("No articles yet.")).catch(() => fail(artEl));

const oneEl = document.getElementById("article");
if (oneEl) load("articles.json").then(a => {
  const x = a.find(i => i.id === new URLSearchParams(location.search).get("id"));
  if (!x) { oneEl.innerHTML = empty("Article not found. <a href='articles.html'>See all articles</a>"); return; }
  document.title = x.title + " | Osu_News";
  const body = String(x.body || "").split(/\n\s*\n/).map(p => p.startsWith("## ") ? `<h2>${esc(p.slice(3))}</h2>` : `<p>${esc(p).replace(/\n/g, "<br>")}</p>`).join("");
  oneEl.innerHTML = `<time datetime="${esc(x.date)}">${fmt(x.date)}</time><h1>${esc(x.title)}</h1>${body}<p><a href="articles.html">Back to all articles</a></p>`;
}).catch(() => fail(oneEl));
