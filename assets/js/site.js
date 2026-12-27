/* ====== EDIT HERE: every link on the site comes from this file ====== */
const CONFIG = {
  youtube: "https://www.youtube.com/@Osu_News",
  tiktok: "https://www.tiktok.com/@osu_news",
  instagram: "https://www.instagram.com/osu__news/",
  discord: "https://discord.gg/7Cp25stnEK",
  mapsSubmit: "https://docs.google.com/spreadsheets/d/1wo-vhFqNk5qq9GlxpaOmM5L-OtGx4rvsS9pwO6Mgrlg/edit?usp=sharing",   // community sheet: everyone adds their map of the week
  mapsSelected: "https://docs.google.com/spreadsheets/d/1yNM-cRPzOotJBWvCIciCLOHahSFSLgRyN-GYGg6FWps/edit?usp=sharing", // maps picked by the Osu_News team
  emailSupport: "support@osu-news.com", // problems with the site, general issues
  emailContact: "contact@osu-news.com", // join the team, improvement ideas
  emailJobs: "jobs@osu-news.com", // applications to join the team
  emailSubmit: "submit@osu-news.com", // news tips sent by the community ("Send us a news" page)
  submitForm: "", // optional: link of a Google Form for news tips (leave "" to use only the email form)
  tipsApi: "https://osu-news-tips.william-raptor-collabosu.workers.dev", // optional: address of the Cloudflare Worker (code kept outside the site, in Bureau\Osu_news\09_Worker), e.g. "https://osu-news-tips.yourname.workers.dev". Turns on direct sending, screenshots, tracking codes and the scouts wall
  onesignalAppId: "6042bed7-7d45-406f-aca6-cb6f027cf332", // OneSignal App ID (public): turns on phone notifications
  onesignalSafariId: "web.onesignal.auto.1a908d8f-b1c2-454b-a8c2-6bb9d82d2555", // OneSignal Safari web ID (public), for Safari on Mac
  buttondown: "", // optional: Buttondown username, turns on the weekly newsletter sign-up
  discordServerId: "", // optional: Discord server ID (Server Settings > Widget) to show the online counter
  goatcounter: "raptor",
  statsSince: "2026-11-28", // first day of the "All time" statistics (site launch) // GoatCounter site code, e.g. "osu-news" for osu-news.goatcounter.com (enables visit statistics)
  releaseDay: 1,   // weekly episode day: 0=Sunday, 1=Monday ... 6=Saturday
  releaseHourGMT: 16, // release hour in GMT/UTC (16 = 16:00 GMT)
  // Your YouTube channel ID (starts with UC...). YouTube Studio > Settings > Channel > Advanced settings
  youtubeChannelId: "UC4izmRi5D5MACagvP1NrY4g"
};
/* =========================================================================== */
const PAGES = [["index.html","Home"],["news.html","News"],["articles.html","Articles"],["episodes.html","Episodes"],["maps.html","Map of the week"],["artists.html","Artists"],["rankings.html","Rankings"],["events.html","Events"],["calendar.html","Calendar"],["guess.html","Guess the map"],["socials.html","Socials"],["about.html","About"]];
const url = h => h === "index.html" ? "./" : h.replace(".html", "");
const page = document.body.dataset.page;
document.querySelector("header").innerHTML = `
  <a class="skip-link" href="#main">Skip to content</a>
  <a class="logo" href="./" translate="no"><span class="dot" aria-hidden="true"></span>Osu_News</a>
  <button class="burger" aria-label="Menu" aria-expanded="false">Menu</button>
  <nav aria-label="Main">${PAGES.map(([h,t])=>`<a href="${url(h)}" ${h.startsWith(page)?'aria-current="page"':''}>${t}</a>`).join("")}
  <button class="theme" aria-label="Toggle light/dark theme"><svg class="i" viewBox="0 0 24 24" aria-hidden="true"><path d="M12 2v2" /><path d="M14.837 16.385a6 6 0 1 1-7.223-7.222c.624-.147.97.66.715 1.248a4 4 0 0 0 5.26 5.259c.589-.255 1.396.09 1.248.715" /><path d="M16 12a4 4 0 0 0-4-4" /><path d="m19 5-1.256 1.256" /><path d="M20 12h2" /></svg></button><a class="btn small" href="${CONFIG.discord}" target="_blank" rel="noopener">Discord</a></nav>`;
{ const m = document.querySelector("main"); if (m && !m.id) m.id = "main"; if (m) m.tabIndex = -1; }
document.querySelector("footer").innerHTML = `
  <p><strong>Osu_News</strong>: osu! news, every week. Fan channel, not affiliated with ppy / osu!.</p>
  <p><a href="${CONFIG.youtube}" target="_blank" rel="noopener">YouTube</a>
  <a href="${CONFIG.tiktok}" target="_blank" rel="noopener">TikTok</a>
  <a href="${CONFIG.instagram}" target="_blank" rel="noopener">Instagram</a>
  <a href="${CONFIG.discord}" target="_blank" rel="noopener">Discord</a> <a href="partners">Partners</a> <a href="start">New to osu!</a> <a href="records">Hall of fame</a> <a href="mapping">Mapping hub</a> <a href="loved">Project Loved</a> <a href="2026">2026 in osu!</a> <a href="glossary">Glossary</a> <a href="saved">Saved</a> <a href="submit">Send a news</a> <a href="legal">Legal &amp; privacy</a> <a href="feed.xml">RSS</a></p>
  <p><button type="button" class="btn ghost small" data-install hidden>Install the app</button> <button type="button" class="btn ghost small" data-push hidden>Get notifications</button></p>`;
const b = document.querySelector(".burger");
b.onclick = () => { const o = document.body.classList.toggle("open"); b.setAttribute("aria-expanded", o); };

/* ---------- Phone layout: bottom tab bar + "More" sheet ---------- */
const TAB_ICONS = {
  home: '<path d="M3 11.5 12 4l9 7.5V20a1 1 0 0 1-1 1h-5v-6h-6v6H4a1 1 0 0 1-1-1z"/>',
  news: '<path d="M4 5h13v14H6a2 2 0 0 1-2-2zM17 9h3v8a2 2 0 0 1-2 2h-1M7 9h7M7 12.5h7M7 16h4"/>',
  events: '<rect x="3.5" y="5" width="17" height="15.5" rx="2"/><path d="M3.5 10h17M8 3v4M16 3v4"/>',
  map: '<circle cx="12" cy="12" r="8.5"/><circle cx="12" cy="12" r="3.5"/>',
  more: '<path d="M4 7h16M4 12h16M4 17h16"/>'
};
const ico = k => `<svg viewBox="0 0 24 24" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">${TAB_ICONS[k]}</svg>`;
const TABS = [["index.html", "Home", "home"], ["news.html", "News", "news"], ["events.html", "Events", "events"], ["maps.html", "Map", "map"]];
const tabbar = document.createElement("nav");
tabbar.className = "tabbar"; tabbar.setAttribute("aria-label", "Quick navigation");
tabbar.innerHTML = TABS.map(([h, t, i]) => `<a href="${url(h)}" ${h.startsWith(page) || (h === "events.html" && page === "event.html") ? 'aria-current="page"' : ""}>${ico(i)}<span>${t}</span></a>`).join("")
  + `<button type="button" class="more" aria-expanded="false" aria-controls="sheet">${ico("more")}<span>More</span></button>`;
const sheet = document.createElement("div");
sheet.className = "sheet"; sheet.id = "sheet"; sheet.hidden = true;
sheet.innerHTML = `<div class="sheet-bg"></div><div class="sheet-card" role="dialog" aria-label="Menu"><span class="sheet-grip"></span>
  <div class="sheet-links">${[...PAGES, ["saved.html", "Saved"], ["glossary.html", "Glossary"], ["submit.html", "Send a news"], ["mapping.html", "Mapping hub"], ["loved.html", "Project Loved"], ["partners.html", "Partners"]].map(([h, t]) => `<a href="${url(h)}" ${h.startsWith(page) ? 'aria-current="page"' : ""}>${t}</a>`).join("")}</div>
  <div class="sheet-actions"><button type="button" class="btn small" data-install hidden>Install the app</button><button type="button" class="btn small" data-push hidden>Get notifications</button><a class="btn small" href="${CONFIG.discord}" target="_blank" rel="noopener">Discord</a><button type="button" class="btn ghost small sheet-theme">Light / dark</button></div></div>`;
if (page !== "admin.html") document.body.append(tabbar, sheet); else document.body.classList.add("no-tabbar");
const more = tabbar.querySelector(".more");
const setSheet = o => { sheet.hidden = !o; more.setAttribute("aria-expanded", o); document.body.classList.toggle("sheet-open", o); };
more.onclick = () => setSheet(sheet.hidden);
sheet.querySelector(".sheet-bg").onclick = () => setSheet(false);
sheet.querySelector(".sheet-theme").onclick = () => document.querySelector(".theme").click();
addEventListener("keydown", e => { if (e.key === "Escape" && !sheet.hidden) setSheet(false); });

/* ---------- "Install the app" (PWA) ---------- */
const isStandalone = () => matchMedia("(display-mode: standalone)").matches || navigator.standalone === true;
const isIOS = /iphone|ipad|ipod/i.test(navigator.userAgent) || (navigator.platform === "MacIntel" && navigator.maxTouchPoints > 1);
let installEvt = null;
const canInstall = () => !isStandalone() && (installEvt || isIOS);
const iosHelp = document.createElement("dialog");
iosHelp.className = "ios-help";
iosHelp.innerHTML = `<h2>Install Osu_News</h2><ol>
  <li>Open <strong>osu-news.com</strong> in <strong>Safari</strong>.</li>
  <li>Tap the <strong>Share</strong> button <span class="share-ico" aria-hidden="true">⬆</span> (bottom of the screen on iPhone, top on iPad).</li>
  <li>Scroll down and tap <strong>Add to Home Screen</strong>, then <strong>Add</strong>.</li></ol>
  <p>The app opens full screen, like any other app.</p><form method="dialog"><button class="btn small">Got it</button></form>`;
document.body.append(iosHelp);
const doInstall = async () => {
  if (installEvt) { installEvt.prompt(); try { await installEvt.userChoice; } catch (e) {} installEvt = null; refreshInstall(); }
  else if (isIOS) { setSheet(false); iosHelp.showModal ? iosHelp.showModal() : iosHelp.setAttribute("open", ""); }
};
let dismissed = false; try { dismissed = localStorage.getItem("installBanner") === "no"; } catch (e) {}
function refreshInstall() {
  const ok = canInstall();
  document.querySelectorAll("[data-install]").forEach(btn => { btn.hidden = !ok; btn.onclick = doInstall; });
  const old = document.querySelector(".install-banner");
  if (!ok || dismissed || page !== "index.html" || !matchMedia("(max-width:760px)").matches) { if (old) old.remove(); return; }
  if (old) return;
  const bn = document.createElement("div");
  bn.className = "install-banner";
  bn.innerHTML = `<img src="assets/images/app/icon-192.png" alt="" width="44" height="44"><p><strong>Osu_News on your phone</strong><br>Install the app: one tap from your home screen.</p><button type="button" class="btn small" data-install>Install</button><button type="button" class="x" aria-label="Hide">✕</button>`;
  bn.querySelector(".x").onclick = () => { dismissed = true; try { localStorage.setItem("installBanner", "no"); } catch (e) {} bn.remove(); };
  document.querySelector("main").prepend(bn);
  bn.querySelector("[data-install]").onclick = doInstall;
}
addEventListener("beforeinstallprompt", e => { e.preventDefault(); installEvt = e; refreshInstall(); });
addEventListener("appinstalled", () => { installEvt = null; refreshInstall(); });
document.querySelectorAll("[data-link]").forEach(a => {
  const v = CONFIG[a.dataset.link] || "#";
  if (v.includes("@") && !v.startsWith("http")) a.href = "mailto:" + v;
  else { a.href = v; a.target = "_blank"; a.rel = "noopener"; }
});
document.querySelectorAll("[data-mail]").forEach(e => e.textContent = CONFIG[e.dataset.mail]);
const yt = document.getElementById("yt");
if (yt) {
  if (CONFIG.youtubeChannelId.startsWith("UC")) {
    yt.innerHTML = `<iframe src="https://www.youtube.com/embed/videoseries?list=UULF${CONFIG.youtubeChannelId.slice(2)}&hl=en" title="Latest Osu_News videos" loading="lazy" allowfullscreen></iframe>`;
  } else {
    yt.innerHTML = `<p class="note">Add your <code>youtubeChannelId</code> in <code>site.js</code> to show all your YouTube videos here.</p>`;
  }
}

/* ---------- News (data/news/*.json) and articles (data/articles/*.md) ---------- */
const esc = t => String(t ?? "").replace(/[&<>"]/g, c => ({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;"}[c]));
const fmt = d => new Date(d).toLocaleDateString("en-GB", {day: "numeric", month: "long", year: "numeric", timeZone: "UTC"});
const okUrl = u => /^(https?:\/\/[^\s"<>]+|blob:https?:\/\/[^\s"<>]+|[\w\-./]+)$/.test(u || "") && !/^javascript:/i.test(u); // blob: = local preview in the admin panel
const empty = m => `<p class="note">${m}</p>`;
const fail = el => (el.innerHTML = empty(location.protocol === "file:" ? "This page cannot load news and articles when opened as a local file. Publish the site on GitHub Pages, or run a local server (see README)." : "Could not load the content. Check the index.json file of this folder."));

/* Reads <dir>/index.json (list of file names), then each file. A broken file is skipped, not fatal. */
async function loadFolder(dir, parse) {
  dir = "data/" + dir; // all content lives in data/ (news, articles, events, maps, votes)
  const v = "?v=" + Date.now();
  const names = await fetch(`${dir}/index.json${v}`).then(r => r.json());
  const res = await Promise.allSettled(names.map(n => fetch(`${dir}/${n}${v}`).then(async r => {
    if (!r.ok) throw new Error("not found");
    return parse(await r.text(), n);
  })));
  res.forEach((r, i) => r.status === "rejected" && console.warn(`Skipped ${dir}/${names[i]}:`, r.reason));
  return res.filter(r => r.status === "fulfilled").map(r => r.value).sort((a, b) => new Date(b.date) - new Date(a.date));
}
/* An item linked to an event ("event" field) without its own image uses the event's image. */
let evImgCache;
function eventImages() {
  if (!evImgCache) evImgCache = loadFolder("events", (t, n) => ({id: n.replace(".json", ""), image: JSON.parse(t).image})).then(a => Object.fromEntries(a.map(e => [e.id, e.image]))).catch(() => ({}));
  return evImgCache;
}
const withEventImage = (key, list) => list.some(x => x.event && !x[key]) ? eventImages().then(m => list.map(x => x.event && !x[key] && m[x.event] ? {...x, [key]: m[x.event]} : x)) : list;
const loadNews = () => loadFolder("news", (t, n) => ({...JSON.parse(t), _id: n.replace(".json", "")})).then(l => withEventImage("image", l)).then(l => markNew("news", l, "_id"));
const loadArticles = () => loadFolder("articles", (t, n) => ({...front(t), id: n.replace(/\.md$/, "")})).then(l => withEventImage("cover", l)).then(l => markNew("articles", l, "id"));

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
    else if ((m = l.match(/^(#{2,3}) (.+)/))) { out.push(`<h${m[1].length} id="s${out.length}">${inline(m[2])}</h${m[1].length}>`); i++; }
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

/* ---------- "New" badge: items not seen since the visitor's last visit (kept for the whole visit) ---------- */
/* items the visitor has read during this visit: an opened article, or every news once the News page is opened */
const readIds = type => { try { return JSON.parse(sessionStorage.getItem("read-" + type) || "[]"); } catch (e) { return []; } };
function markRead(type, ids) {
  try { sessionStorage.setItem("read-" + type, JSON.stringify([...new Set([...readIds(type), ...ids])])); } catch (e) {}
}
const NEW_BADGE = '<span class="new-badge">New</span>';
function markNew(type, list, key) {
  try {
    const ids = list.map(x => x[key]);
    let fresh = JSON.parse(sessionStorage.getItem("fresh-" + type) || "null");
    const seen = JSON.parse(localStorage.getItem("seen-" + type) || "null");
    if (!fresh) { fresh = seen ? ids.filter(i => !seen.includes(i)) : []; sessionStorage.setItem("fresh-" + type, JSON.stringify(fresh)); }
    localStorage.setItem("seen-" + type, JSON.stringify([...new Set([...ids, ...(seen || [])])].slice(0, 400)));
    const read = type === "news" && page === "news.html" ? [] : readIds(type); // on the News page, keep the "New" badges for this visit
    list.forEach(x => { x._new = fresh.includes(x[key]) && !read.includes(x[key]); });
  } catch (e) {}
  return list;
}

/* ---------- Saved articles (favorites), readable offline in the app ---------- */
const SAVED_CACHE = "osu-news-saved";
const getSaved = () => { try { return JSON.parse(localStorage.getItem("saved") || "[]"); } catch (e) { return []; } };
const setSaved = l => { try { localStorage.setItem("saved", JSON.stringify(l)); } catch (e) {} };
const isSaved = id => getSaved().some(x => x.id === id);
const offlineFiles = x => ["saved", "article?id=" + encodeURIComponent(x.id), "data/articles/index.json", `data/articles/${x.id}.md`, "assets/css/style.css", "assets/js/site.js", ...(x.cover && okUrl(x.cover) ? [x.cover] : [])];
async function keepOffline(x, keep) {
  if (!("caches" in window)) return;
  try {
    const c = await caches.open(SAVED_CACHE);
    if (keep) await Promise.all(offlineFiles(x).map(u => fetch(u, {cache: "no-store"}).then(r => r.ok && c.put(u, r)).catch(() => {})));
    else await c.delete("data/articles/" + x.id + ".md").catch(() => {});
  } catch (e) {}
}
function saveButton(btn, x) {
  if (!btn) return;
  const draw = () => { const on = isSaved(x.id); btn.textContent = on ? "Saved (read it offline)" : "Save for later"; btn.setAttribute("aria-pressed", on); };
  btn.onclick = () => {
    const on = isSaved(x.id), l = getSaved().filter(y => y.id !== x.id);
    if (!on) l.unshift({id: x.id, title: x.title, date: x.date, summary: x.summary || "", cover: x.cover || "", saved: Date.now()});
    setSaved(l); keepOffline(x, !on); draw();
  };
  draw();
}

/* ---------- osu! glossary: terms in articles get a definition on hover / tap ---------- */
let glossaryP;
const loadGlossary = () => glossaryP || (glossaryP = fetch("data/glossary.json?v=" + Date.now()).then(r => r.ok ? r.json() : []).catch(() => []));
let tip;
function showTip(el) {
  if (!tip) { tip = document.createElement("div"); tip.className = "gloss-tip"; tip.setAttribute("role", "tooltip"); tip.id = "gloss-tip"; document.body.append(tip); }
  tip.innerHTML = `<strong>${esc(el.dataset.term)}</strong> ${esc(el.dataset.def)}<a href="glossary#${encodeURIComponent(el.dataset.term)}">Glossary</a>`;
  tip.hidden = false;
  const r = el.getBoundingClientRect(), w = Math.min(300, innerWidth - 24);
  tip.style.width = w + "px";
  tip.style.left = Math.max(12, Math.min(r.left + r.width / 2 - w / 2, innerWidth - w - 12)) + scrollX + "px";
  const h = tip.offsetHeight, above = r.top - h - 10 > 70;
  tip.style.top = (above ? r.top - h - 8 : r.bottom + 8) + scrollY + "px";
  el.setAttribute("aria-describedby", "gloss-tip");
}
const hideTip = () => { if (tip) tip.hidden = true; };
async function glossify(rootEl) {
  if (!rootEl) return;
  const terms = (await loadGlossary()).filter(g => !g.noauto).flatMap(g => [g.term, ...(g.aliases || [])].filter(Boolean).map(t => ({t, g})));
  if (!terms.length) return;
  terms.sort((a, b) => b.t.length - a.t.length);
  const done = new Set();
  const walker = document.createTreeWalker(rootEl, NodeFilter.SHOW_TEXT, {acceptNode: n => n.parentElement.closest("a,code,pre,h1,h2,h3,button,.gloss,.tags,time,.crumbs,.share,.pager,.toc") ? NodeFilter.FILTER_REJECT : NodeFilter.FILTER_ACCEPT});
  const nodes = []; while (walker.nextNode()) nodes.push(walker.currentNode);
  for (const node of nodes) {
    let text = node.nodeValue, hit = null;
    for (const {t, g} of terms) {
      if (done.has(g.term)) continue;
      const strict = t === t.toUpperCase() || /\d/.test(t);
      const m = new RegExp(`(?<![\\w-])${t.replace(/[.*+?^${}()|[\]\\]/g, "\\$&")}(?![\\w-])`, strict ? "" : "i").exec(text);
      if (m && (!hit || m.index < hit.m.index)) hit = {m, g};
    }
    if (!hit) continue;
    done.add(hit.g.term);
    const after = node.splitText(hit.m.index); after.nodeValue = after.nodeValue.slice(hit.m[0].length);
    const span = document.createElement("span");
    span.className = "gloss"; span.tabIndex = 0; span.textContent = hit.m[0];
    span.dataset.term = hit.g.term; span.dataset.def = hit.g.def;
    after.before(span);
    nodes.push(after);
  }
}
document.addEventListener("mouseover", e => { const g = e.target.closest && e.target.closest(".gloss"); if (g) showTip(g); else if (!e.target.closest || !e.target.closest(".gloss-tip")) hideTip(); });
document.addEventListener("focusin", e => { if (e.target.classList && e.target.classList.contains("gloss")) showTip(e.target); });
document.addEventListener("click", e => { const g = e.target.closest && e.target.closest(".gloss"); if (g) showTip(g); else if (!e.target.closest(".gloss-tip")) hideTip(); });
addEventListener("scroll", hideTip, {passive: true});
addEventListener("keydown", e => { if (e.key === "Escape") hideTip(); });

const newsCard = n => {
  const acts = (okUrl(n.link) && n.link ? `<a class="btn small" href="${esc(n.link)}"${/^https?:\/\/(www\.)?osu-news\.com/.test(n.link) ? "" : ' target="_blank" rel="noopener"'}>Read more</a>` : "") + (n.event ? `<a class="btn ghost small" href="event?id=${encodeURIComponent(n.event)}">See the event page</a>` : "");
  return `<article class="card news-item" id="${esc(n._id)}">${n.image && okUrl(n.image) ? `<img class="cover" src="${esc(n.image)}" alt="" loading="lazy">` : ""}${n._new ? NEW_BADGE : ""}<time datetime="${esc(n.date)}">${fmt(n.date)}</time>
  <h3>${esc(n.title)}</h3><p>${esc(n.text)}</p>${acts ? `<div class="actions">${acts}</div>` : ""}${shareBar("https://osu-news.com/n/" + n._id, n.title)}</article>`;
};
/* brand guide: each show segment has its colour (Beatmap pink, Tournaments gold, Mapping blue, Replay green, Spotlight purple) */
const rub = t => { const s = String(t).toLowerCase();
  if (/tournament|world cup|\bowc\b|\bcwc\b|\bmwc|\btwc\b|cup|bracket|result|esports|qualifier|finals?\b/.test(s)) return "tourn";
  if (/mapping|mapper|storyboard|featured artist|mentorship|modding/.test(s)) return "mapping";
  if (/replay|score|\bpp\b|record|\bfc\b/.test(s)) return "replay";
  if (/player|spotlight|interview|profile/.test(s)) return "spot";
  if (/beatmap|map pool|mappool|map of the week|ranked|loved|\bmaps?\b/.test(s)) return "beatmap";
  return ""; };
const tagSpan = t => { const r = rub(t); return `<span${r ? ` data-rub="${r}"` : ""}>${esc(t)}</span>`; };
const tags = a => a.length ? `<p class="tags">${a.map(tagSpan).join("")}</p>` : "";
const artCard = x => `<a class="card" href="article?id=${encodeURIComponent(x.id)}">${x.cover && okUrl(x.cover) ? `<img class="cover" src="${esc(x.cover)}" alt="" loading="lazy">` : ""}${x._new ? NEW_BADGE : ""}<time datetime="${esc(x.date)}">${fmt(x.date)}</time><h3>${esc(x.title)}</h3><p>${esc(x.summary)}</p>${tags(x.tags)}</a>`;

/* ---------- News page: compact list grouped by day (like an esports news feed) and one page per news: news?id=<file name> ---------- */
const newsDay = d => { const t = new Date(); t.setHours(12, 0, 0, 0); return Math.round((t - new Date(d + "T12:00:00")) / 864e5); };
const newsAgo = d => { const n = newsDay(d); return n <= 0 ? "today" : n === 1 ? "yesterday" : n < 7 ? `${n} days ago` : n < 14 ? "a week ago" : n < 31 ? `${Math.floor(n / 7)} weeks ago` : fmt(d); };
const newsGroup = d => { const n = newsDay(d); return n <= 0 ? "Today's news" : n === 1 ? "Yesterday's news" : new Date(d + "T12:00:00Z").toLocaleDateString("en-GB", {weekday: "long", day: "numeric", month: "long", year: "numeric", timeZone: "UTC"}); };
const newsThumb = (n, cls = "nw-thumb") => n.image && okUrl(n.image) ? `<span class="${cls}"><img src="${esc(n.image)}" alt="" loading="lazy" decoding="async"></span>` : `<span class="${cls} nw-thumb-logo" aria-hidden="true"><span class="dot"></span></span>`;
const newsKind = n => okUrl(n.link) && n.link ? (/^https?:\/\/(www\.)?osu-news\.com\/article/.test(n.link) ? "Article" : "Source") : n.event ? "Event" : "";
const newsRow = (n, big) => `<a class="nw-row${big ? " nw-big" : ""}" href="news?id=${encodeURIComponent(n._id)}">${newsThumb(n, big ? "nw-thumb nw-thumb-big" : "nw-thumb")}
  <span class="nw-main"><strong>${esc(n.title)}</strong>${big ? `<small class="nw-sum">${esc(n.text)}</small>` : ""}</span>
  <span class="nw-meta">${n._new ? NEW_BADGE : ""}<time datetime="${esc(n.date)}">${newsAgo(n.date)}</time>${newsKind(n) ? `<small>${newsKind(n)}</small>` : ""}</span></a>`;
const newsEl = document.getElementById("news-list");
if (newsEl) loadNews().then(a => {
  const id = new URLSearchParams(location.search).get("id") || decodeURIComponent(location.hash.slice(1));
  const one = id && a.find(n => n._id === id);
  const h1 = document.querySelector("main h1");
  if (one) {
    /* one news */
    document.title = one.title + " | Osu_News";
    if (h1) { h1.hidden = true; const sub = h1.nextElementSibling; if (sub && sub.querySelector('a[href="submit"]')) sub.hidden = true; }
    const ext = !/^https?:\/\/(www\.)?osu-news\.com/.test(one.link || "");
    const acts = (okUrl(one.link) && one.link ? `<a class="btn" href="${esc(one.link)}"${ext ? ' target="_blank" rel="noopener"' : ""}>${newsKind(one) === "Article" ? "Read the article" : "Read the source"}</a>` : "") + (one.event ? `<a class="btn ghost" href="event?id=${encodeURIComponent(one.event)}">See the event page</a>` : "");
    const others = a.filter(n => n !== one).slice(0, 6);
    newsEl.innerHTML = `<p class="nw-back"><a href="news">← All news</a></p><article class="nw-one" id="${esc(one._id)}">
      ${one.image && okUrl(one.image) ? `<img class="nw-cover" src="${esc(one.image)}" alt="" loading="lazy">` : ""}
      <p class="nw-date"><time datetime="${esc(one.date)}">${fmt(one.date)}</time> · ${newsAgo(one.date)}</p><h1>${esc(one.title)}</h1><p class="nw-text">${esc(one.text)}</p>
      ${acts ? `<div class="actions">${acts}</div>` : ""}${shareBar("https://osu-news.com/n/" + one._id, one.title)}</article>
      ${others.length ? `<h2 class="nw-group">More news</h2><div class="nw-list">${others.map(n => newsRow(n)).join("")}</div>` : ""}`;
    if (typeof gcView === "function") gcView("/news/" + one._id, one.title);
    return;
  }
  if (!a.length) { newsEl.innerHTML = empty("No news yet"); return; }
  /* list grouped by day; only the newest news with an image is shown bigger, like a headline */
  let days = 30;
  const draw = () => {
    const shown = a.filter(n => newsDay(n.date) < days), rest = a.length - shown.length;
    const list = shown.length ? shown : a.slice(0, 10);
    let g = "", out = "", bigDone = false;
    for (const n of list) {
      const k = newsGroup(n.date);
      if (k !== g) { if (g) out += "</div>"; g = k; out += `<h2 class="nw-group">${k}</h2><div class="nw-list">`; }
      const big = !bigDone && n.image && okUrl(n.image); if (big) bigDone = true;
      out += newsRow(n, big);
    }
    if (g) out += "</div>";
    const left = a.length - list.length;
    newsEl.innerHTML = out + (left > 0 ? `<button class="btn ghost nw-more" type="button">Older news (${left})</button>` : "");
    const b = newsEl.querySelector(".nw-more"); if (b) b.onclick = () => { days += 30; draw(); };
  };
  draw();
}).catch(() => fail(newsEl));

const latestEl = document.getElementById("latest-news");
if (latestEl) loadNews().then(a => latestEl.innerHTML = a.length ? a.slice(0, 3).map(newsCard).join("") : empty("No news yet.")).catch(() => fail(latestEl));

const artEl = document.getElementById("articles-list");
if (artEl) loadArticles().then(a => {
  if (!a.length) { artEl.innerHTML = empty("No articles yet."); return; }
  const all = [...new Set(a.flatMap(x => x.tags))].sort();
  let tag = "", q = "";
  document.getElementById("filters").innerHTML = `<input type="search" id="q" placeholder="Search articles…" aria-label="Search articles"><div class="tags" id="chips">${["All", ...all].map(t => `<button class="chip" data-t="${t === "All" ? "" : esc(t)}">${esc(t)}</button>`).join("")}</div>`;
  const draw = () => {
    const r = a.filter(x => (!tag || x.tags.includes(tag)) && `${x.title} ${x.summary || ""} ${x.tags.join(" ")}`.toLowerCase().includes(q));
    artEl.innerHTML = r.length ? r.map(artCard).join("") : empty("No article matches your search.");
    document.querySelectorAll(".chip").forEach(c => c.setAttribute("aria-pressed", c.dataset.t === tag));
  };
  document.getElementById("q").oninput = e => { q = e.target.value.trim().toLowerCase(); draw(); };
  document.getElementById("chips").onclick = e => { if (e.target.dataset.t !== undefined) { tag = e.target.dataset.t; draw(); } };
  draw();
}).catch(() => fail(artEl));

const oneEl = document.getElementById("article");
if (oneEl) loadArticles().then(a => {
  const i = a.findIndex(x => x.id === new URLSearchParams(location.search).get("id")), x = a[i];
  if (!x) { oneEl.innerHTML = empty("Article not found. <a href='articles'>See all articles</a>"); return; }
  document.title = x.title + " | Osu_News";
  gcView("/article/" + x.id, x.title);
  const html = md(x.body), mins = Math.max(1, Math.round(x.body.split(/\s+/).length / 200));
  const heads = [...html.matchAll(/<h2 id="(s\d+)">(.*?)<\/h2>/g)];
  const toc = heads.length >= 3 ? `<nav class="toc" aria-label="Contents"><strong>In this article</strong><ol>${heads.map(h => `<li><a href="#${h[1]}">${h[2]}</a></li>`).join("")}</ol></nav>` : "";
  const link = (y, label) => y ? `<a class="card" href="article?id=${encodeURIComponent(y.id)}"><time>${label}</time><h3>${esc(y.title)}</h3></a>` : "<span></span>";
  oneEl.innerHTML = `<p class="crumbs"><a href="./">Home</a> › <a href="articles">Articles</a></p><time datetime="${esc(x.date)}">${fmt(x.date)} · ${mins} min read</time><h1>${esc(x.title)}</h1>${tags(x.tags)}<p class="save-row"><button type="button" class="chip save-btn" data-save="${esc(x.id)}"></button></p>${x.cover && okUrl(x.cover) ? `<img class="cover" src="${esc(x.cover)}" alt="">` : ""}${toc}${html}${shareBar("https://osu-news.com/p/" + encodeURIComponent(x.id), x.title)}<div class="pager">${link(a[i + 1], "← Older")}${link(a[i - 1], "Newer →")}</div>`;
  saveButton(oneEl.querySelector(".save-btn"), x);
  glossify(oneEl);
}).catch(() => fail(oneEl));

/* ---------- Theme toggle, icons, back to top ---------- */
const root = document.documentElement;
try { const t = localStorage.getItem("theme"); if (t) root.dataset.theme = t; } catch (e) {}
const sysDark = matchMedia("(prefers-color-scheme:dark)");
const isDark = () => root.dataset.theme ? root.dataset.theme === "dark" : sysDark.matches;
const SUN = '<svg viewBox="0 0 24 24" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><circle cx="12" cy="12" r="4.2"/><path d="M12 2.5v2.2M12 19.3v2.2M4.6 4.6l1.6 1.6M17.8 17.8l1.6 1.6M2.5 12h2.2M19.3 12h2.2M4.6 19.4l1.6-1.6M17.8 6.2l1.6-1.6"/></svg>';
const MOON = '<svg viewBox="0 0 24 24" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="2" stroke-linejoin="round"><path d="M20.5 14.2A8.5 8.5 0 0 1 9.8 3.5a8.5 8.5 0 1 0 10.7 10.7z"/></svg>';
function paintTheme() {
  const d = isDark(), btn = document.querySelector(".theme");
  if (btn) { btn.innerHTML = d ? SUN : MOON; btn.setAttribute("aria-label", d ? "Switch to light mode" : "Switch to dark mode"); btn.title = btn.getAttribute("aria-label"); }
  const sheetBtn = document.querySelector(".sheet-theme"); if (sheetBtn) sheetBtn.textContent = d ? "Light mode" : "Dark mode";
  const bg = getComputedStyle(root).getPropertyValue("--bg").trim();
  document.querySelectorAll('meta[name="theme-color"]').forEach(m => m.setAttribute("content", bg)); // browser bar / phone status bar
}
document.querySelector(".theme").onclick = () => {
  const n = isDark() ? "light" : "dark"; root.dataset.theme = n;
  try { localStorage.setItem("theme", n); } catch (e) {}
  paintTheme();
};
sysDark.addEventListener && sysDark.addEventListener("change", paintTheme);
paintTheme();
const ICONS = {
  youtube: '<rect x="2" y="5" width="20" height="14" rx="4"/><path d="M10 9l5 3-5 3z" fill="var(--card)"/>',
  tiktok: '<path d="M14 3v11.5a3.5 3.5 0 1 1-3.5-3.5M14 3c.4 2.6 2 4.2 5 4.5" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round"/>',
  instagram: '<rect x="3" y="3" width="18" height="18" rx="5" fill="none" stroke="currentColor" stroke-width="2"/><circle cx="12" cy="12" r="4" fill="none" stroke="currentColor" stroke-width="2"/><circle cx="17.3" cy="6.7" r="1.2"/>',
  emailJobs: '<rect x="3" y="7" width="18" height="13" rx="3" fill="none" stroke="currentColor" stroke-width="2"/><path d="M9 7V5a2 2 0 0 1 2-2h2a2 2 0 0 1 2 2v2M3 13h18" fill="none" stroke="currentColor" stroke-width="2"/>',
  emailSupport: '<circle cx="12" cy="12" r="9" fill="none" stroke="currentColor" stroke-width="2"/><circle cx="12" cy="12" r="3.5" fill="none" stroke="currentColor" stroke-width="2"/><path d="M5.6 5.6l3.9 3.9M14.5 14.5l3.9 3.9M18.4 5.6l-3.9 3.9M9.5 14.5l-3.9 3.9" stroke="currentColor" stroke-width="2"/>',
  emailContact: '<rect x="3" y="5" width="18" height="14" rx="3" fill="none" stroke="currentColor" stroke-width="2"/><path d="M4 7l8 6 8-6" fill="none" stroke="currentColor" stroke-width="2"/>',
  mapsSubmit: '<rect x="4" y="3" width="16" height="18" rx="3" fill="none" stroke="currentColor" stroke-width="2"/><path d="M4 9h16M4 15h16M10 9v12" fill="none" stroke="currentColor" stroke-width="2"/>',
  mapsSelected: '<path d="M12 3l2.7 5.6 6.1.9-4.4 4.3 1 6.1L12 17l-5.4 2.9 1-6.1L3.2 9.5l6.1-.9z"/>',
  discord: '<path d="M5 5h14a2 2 0 0 1 2 2v9a2 2 0 0 1-2 2h-6l-4 3v-3H5a2 2 0 0 1-2-2V7a2 2 0 0 1 2-2z"/><circle cx="9" cy="11.5" r="1.4" fill="var(--card)"/><circle cx="15" cy="11.5" r="1.4" fill="var(--card)"/>'
};
document.querySelectorAll(".card[data-link]").forEach(a => a.insertAdjacentHTML("afterbegin", `<svg class="ico" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">${ICONS[a.dataset.link] || ""}</svg>`));
const toTop = document.createElement("button");
toTop.className = "totop"; toTop.textContent = "↑"; toTop.setAttribute("aria-label", "Back to top"); toTop.hidden = true;
toTop.onclick = () => scrollTo({top: 0, behavior: matchMedia("(prefers-reduced-motion:reduce)").matches ? "auto" : "smooth"});
document.body.append(toTop);
addEventListener("scroll", () => toTop.hidden = scrollY < 600, {passive: true});

/* ---------- Live countdown to the next weekly episode (home page) ---------- */
const nextRelease = (now = new Date()) => {
  const t = new Date(Date.UTC(now.getUTCFullYear(), now.getUTCMonth(), now.getUTCDate(), CONFIG.releaseHourGMT ?? 16));
  t.setUTCDate(t.getUTCDate() + ((CONFIG.releaseDay ?? 1) - now.getUTCDay() + 7) % 7);
  if (t <= now) t.setUTCDate(t.getUTCDate() + 7);
  return t;
};
const p2 = n => String(n).padStart(2, "0");
const cd = document.getElementById("countdown");
if (cd) {
  const note = document.getElementById("release-note");
  const tick = () => {
    const now = new Date(), next = nextRelease(now), ms = next - now;
    if (7 * 864e5 - ms < 3 * 36e5) cd.innerHTML = '<p class="out">New episode is out now</p>';
    else {
      const s = Math.floor(ms / 1000);
      cd.innerHTML = [[Math.floor(s / 86400), "days"], [Math.floor(s % 86400 / 3600), "hours"], [Math.floor(s % 3600 / 60), "min"], [s % 60, "sec"]]
        .map(([n, l]) => `<div class="tile"><b>${p2(n)}</b><span>${l}</span></div>`).join("");
    }
    if (note && !note.textContent) note.textContent = `Every ${next.toLocaleDateString("en-GB", {weekday: "long", timeZone: "UTC"})} at ${p2(CONFIG.releaseHourGMT ?? 16)}:00 GMT · your time: ${next.toLocaleString("en-GB", {weekday: "long", hour: "2-digit", minute: "2-digit"})}`;
  };
  tick(); setInterval(tick, 1000);
}

/* ---------- Release time around the world (home page) ---------- */
const tzEl = document.getElementById("tz");
if (tzEl) {
  const zones = [["gb", "United Kingdom", "Europe/London"], ["eu", "Central Europe", "Europe/Paris"], ["us", "New York", "America/New_York"],
    ["us", "Los Angeles", "America/Los_Angeles"], ["ca", "Toronto", "America/Toronto"], ["au", "Sydney", "Australia/Sydney"], ["in", "India", "Asia/Kolkata"],
    ["cn", "China", "Asia/Shanghai"], ["jp", "Japan", "Asia/Tokyo"], ["ru", "Russia (Moscow)", "Europe/Moscow"]];
  const next = nextRelease(), mine = Intl.DateTimeFormat().resolvedOptions().timeZone;
  const wall = z => { const p = Object.fromEntries(new Intl.DateTimeFormat("en-GB", {timeZone: z, year: "numeric", month: "numeric", day: "numeric", hour: "numeric", minute: "numeric", hourCycle: "h23"}).formatToParts(next).map(x => [x.type, x.value])); return Date.UTC(p.year, p.month - 1, p.day, p.hour, p.minute); };
  zones.sort((a, b) => wall(a[2]) - wall(b[2])); // earliest local time first
  const dayOf = z => next.toLocaleDateString("en-GB", {weekday: "long", timeZone: z}), base = dayOf("UTC");
  const row = (icon, n, z, me) => `<tr${me ? ' class="me"' : ""}><td>${icon}${n}</td><td>${next.toLocaleTimeString("en-GB", {hour: "2-digit", minute: "2-digit", timeZone: z})}${dayOf(z) !== base ? ` <small>(${dayOf(z)})</small>` : ""}</td></tr>`;
  tzEl.innerHTML = `<table><caption>Release time around the world</caption><tbody>${row('<span class="cc">YOU</span>', "Your time", mine, true)}${zones.map(([c, n, z]) => row(`<img class="flag" src="assets/images/flags/${c}.svg" alt="" width="26" height="17">`, n, z)).join("")}</tbody></table>
    <p>Times adjust automatically for daylight saving.</p>`;
}
/* ---------- Share buttons ---------- */
const shareBar = (url, title) => `<p class="share"><span>Share:</span><button type="button" class="chip" data-copy="${esc(url)}">Copy link</button><a class="chip" target="_blank" rel="noopener" href="https://twitter.com/intent/tweet?text=${encodeURIComponent(title)}&url=${encodeURIComponent(url)}">X</a>${navigator.share ? `<button type="button" class="chip" data-share="${esc(url)}" data-title="${esc(title)}">More…</button>` : ""}</p>`;
document.addEventListener("click", e => {
  const c = e.target.closest("[data-copy]"), sh = e.target.closest("[data-share]");
  if (c) navigator.clipboard.writeText(c.dataset.copy).then(() => { c.textContent = "Copied"; setTimeout(() => c.textContent = "Copy link", 1500); }).catch(() => {});
  if (sh) navigator.share({title: sh.dataset.title, url: sh.dataset.share}).catch(() => {});
});

/* ---------- Accessibility: skip link ---------- */
const mainEl = document.querySelector("main");
if (mainEl) { mainEl.id = "main"; mainEl.tabIndex = -1; document.body.insertAdjacentHTML("afterbegin", '<a class="skip" href="#main">Skip to content</a>'); }

/* ---------- Add to calendar (home page) ---------- */
const calEl = document.getElementById("cal");
if (calEl) {
  const ical = d => d.toISOString().replace(/[-:]|\.\d{3}/g, ""), st = nextRelease(), en = new Date(+st + 36e5);
  const ics = ["BEGIN:VCALENDAR", "VERSION:2.0", "PRODID:-//Osu_News//EN", "BEGIN:VEVENT", "UID:weekly-episode@osu-news.com", "DTSTAMP:" + ical(new Date()), "DTSTART:" + ical(st), "DTEND:" + ical(en),
    "RRULE:FREQ=WEEKLY", "SUMMARY:New Osu_News episode", "DESCRIPTION:Weekly osu! news - https://osu-news.com", "URL:https://osu-news.com", "END:VEVENT", "END:VCALENDAR"].join("\r\n");
  const g = `https://calendar.google.com/calendar/render?action=TEMPLATE&text=${encodeURIComponent("New Osu_News episode")}&dates=${ical(st)}/${ical(en)}&recur=${encodeURIComponent("RRULE:FREQ=WEEKLY")}&details=${encodeURIComponent("Weekly osu! news - https://osu-news.com")}`;
  calEl.innerHTML = `<a class="btn small" download="osu-news.ics" href="data:text/calendar;charset=utf-8,${encodeURIComponent(ics)}">Add to calendar (.ics)</a><a class="btn small" target="_blank" rel="noopener" href="${g}">Google Calendar</a>`;
}

/* ---------- Maps of the week, episodes, partners ---------- */
const jsonDir = d => loadFolder(d, t => JSON.parse(t));
/* ---------- Anti-spoiler: the next map of the week stays hidden until its episode is out (Monday, release hour GMT) ---------- */
const mapRelease = m => Date.parse(`${m.date}T${String(CONFIG.releaseHourGMT ?? 16).padStart(2, "0")}:00:00Z`);
const upcomingMap = maps => maps.filter(m => !m.error && mapRelease(m) > Date.now() && mapRelease(m) - Date.now() < 8 * 864e5)
  .sort((a, b) => mapRelease(a) - mapRelease(b))[0];
const leftTxt = ms => { const s = Math.max(0, Math.floor(ms / 1e3)), d = Math.floor(s / 86400), h = Math.floor(s % 86400 / 3600), mi = Math.floor(s % 3600 / 60), se = s % 60;
  return (d ? `${d}d ` : "") + `${String(h).padStart(2, "0")}h ${String(mi).padStart(2, "0")}m ${String(se).padStart(2, "0")}s`; };
/* Spoiler card: never puts the hidden map's title or its real image in the page. It shows spoiler-free hints and a
   teaser: tiny pictures of a few pixels made in advance (data "teaser" + "teaserLevels"), shown as big blocks.
   The real image is never loaded before the episode, so there is nothing sharp to find with "Inspect". */
const spHints = m => {
  const h = [];
  if (m.stars) h.push(`★ ${Math.floor(+m.stars)}+`);
  if (m.mode) h.push(m.mode);
  if (m.length) h.push(`~${Math.max(1, Math.round(+m.length / 60))} min`);
  if (m.bpm) h.push(`BPM ~${Math.round(+m.bpm / 10) * 10}`);
  if (m.storyboard) h.push("Storyboard");
  for (const x of (Array.isArray(m.hints) ? m.hints : String(m.hints || "").split(","))) if (String(x).trim()) h.push(String(x).trim());
  return h.slice(0, 6);
};
const spLevel = m => { const n = +m.teaserLevels || 0, p = 1 - (mapRelease(m) - Date.now()) / (7 * 864e5); return Math.min(n - 1, Math.max(0, Math.floor(p * n))); };
const spTeaser = m => m.teaser && okUrl(m.teaser) && +m.teaserLevels ? `${m.teaser}-${spLevel(m)}.png` : "";
const spoilerCard = (m, small) => `<div class="mw-spoiler${small ? " small" : ""}" role="note" aria-label="Map of the week, hidden until the episode is out">
  <div class="mw-sp-pix">${spTeaser(m) ? `<img src="${esc(spTeaser(m))}" alt="" data-teaser="${esc(m.teaser)}" data-levels="${+m.teaserLevels}" data-release="${mapRelease(m)}">` : ""}<span class="mw-sp-q" aria-hidden="true">?</span></div>
  <div class="mw-sp-txt"><p class="mw-sp-k">Guess the map</p><b>${small ? "Next map of the week" : "The next map of the week is hidden"}</b>
  ${spHints(m).length ? `<ul class="mw-sp-hints" aria-label="Hints">${spHints(m).map(x => `<li>${esc(x)}</li>`).join("")}</ul>` : ""}
  <span class="mw-sp-left mono" data-release="${mapRelease(m)}">${leftTxt(mapRelease(m) - Date.now())}</span>
  <small>The picture gets a little sharper every day. Revealed with the episode on ${new Date(mapRelease(m)).toLocaleString("en-GB", {weekday: "long", day: "numeric", month: "long", hour: "2-digit", minute: "2-digit", timeZone: "UTC"})} GMT.</small>
  ${small ? "" : `<a class="mw-sp-dc" href="${esc(CONFIG.discord)}" target="_blank" rel="noopener">Post your guess on Discord</a>`}</div></div>`;
/* moves each teaser to its next, slightly sharper level */
const drawPix = () => document.querySelectorAll(".mw-sp-pix img[data-teaser]").forEach(im => {
  const m = {date: "", teaserLevels: +im.dataset.levels}, n = m.teaserLevels, p = 1 - (+im.dataset.release - Date.now()) / (7 * 864e5);
  const lv = Math.min(n - 1, Math.max(0, Math.floor(p * n))), src = `${im.dataset.teaser}-${lv}.png`;
  if (!im.src.endsWith(src)) im.src = src;
});
/* ticks every countdown on the page, and reloads the block once the episode is out */
const tickSpoilers = onReveal => {
  const t = setInterval(() => {
    const els = document.querySelectorAll(".mw-sp-left[data-release]");
    if (!els.length) return clearInterval(t);
    els.forEach(el => { const ms = +el.dataset.release - Date.now(); el.textContent = leftTxt(ms); if (ms <= 0) { clearInterval(t); onReveal(); } });
  }, 1000);
  const t2 = setInterval(() => document.querySelector(".mw-sp-pix img") ? drawPix() : clearInterval(t2), 10 * 60e3);
};
const link = (u, label) => okUrl(u) && u ? `<p><a href="${esc(u)}" target="_blank" rel="noopener">${label}</a></p>` : "";
const mapsEl = document.getElementById("maps-list");
if (mapsEl) jsonDir("maps").then(a => {
  // a map is revealed with its episode: Monday (its date) at the weekly release hour (GMT)
  const out = m => Date.now() >= Date.parse(`${m.date}T${String(CONFIG.releaseHourGMT ?? 16).padStart(2, "0")}:00:00Z`);
  const shown = a.filter(m => m.title && !m.pending && out(m));
  const next = upcomingMap(a);
  const teaser = next ? spoilerCard(next) : "";
  if (next) tickSpoilers(() => location.reload());
  if (!shown.length) { mapsEl.innerHTML = teaser || empty("No map of the week yet. It is revealed with each Monday episode."); return; }
  /* osu!-like colour for the star rating */
  const srColor = s => s < 2 ? "#4fc0ff" : s < 2.7 ? "#4fffd5" : s < 4 ? "#7cff4f" : s < 5.3 ? "#f6f05c" : s < 6.5 ? "#ff8068" : s < 7.5 ? "#ff3c71" : s < 8.5 ? "#6563de" : "#18158e";
  const stars = m => m.stars ? `<span class="mw-sr" style="--sr:${srColor(+m.stars)}">★ ${Number(m.stars).toFixed(2)}</span>` : "";
  const imgOf = m => [m.custom, m.image].find(x => x && okUrl(x)) || "";
  const bgOf = m => [m.custom, m.image, m.background].find(x => x && okUrl(x)) || "";
  const [top, ...rest] = shown;
  mapsEl.innerHTML = teaser + `<article class="mw-top">${bgOf(top) ? `<img class="mw-bg" src="${esc(bgOf(top))}" alt="" loading="lazy">` : ""}
    <div class="mw-top-in">
      ${imgOf(top) ? `<img class="mw-cover" src="${esc(imgOf(top))}" alt="" loading="lazy">` : ""}
      <div class="mw-info"><p class="mw-k">${next ? "Last week" : "This week"} · episode of ${fmt(top.date)}</p><h2>${esc(top.title)}</h2>
        <p class="mw-by">${esc(top.artist || "")}${top.mapper ? ` · mapped by <b>${esc(top.mapper)}</b>` : ""}</p>
        <p class="mw-meta">${top.difficulty ? `<span>[${esc(top.difficulty)}]</span>` : ""}${stars(top)}${top.mode ? `<span>${esc(top.mode)}</span>` : ""}</p>
        ${top.note ? `<p class="mw-note">“${esc(top.note)}”</p>` : ""}
        ${okUrl(top.link) && top.link ? `<div class="cta"><a class="btn" href="${esc(top.link)}" target="_blank" rel="noopener">Play it on osu!</a></div>` : ""}</div>
    </div></article>
    ${rest.length ? `<div class="hm-head mw-prev-h"><h2>Previous maps</h2><span class="ep-count">${rest.length} map${rest.length > 1 ? "s" : ""}</span></div>
    <div class="mw-grid">${rest.map(m => `<a class="mw-card" href="${okUrl(m.link) && m.link ? esc(m.link) : "#"}" target="_blank" rel="noopener"><span class="mw-card-img">${imgOf(m) ? `<img src="${esc(imgOf(m))}" alt="" loading="lazy">` : ""}${stars(m)}</span>
      <span class="mw-card-b"><small>Week of ${fmt(m.date)}</small><b>${esc(m.title)}</b><span>${esc(m.artist || "")}${m.mapper ? ` · ${esc(m.mapper)}` : ""}</span>${m.difficulty ? `<em>[${esc(m.difficulty)}]</em>` : ""}</span></a>`).join("")}</div>` : ""}`;
}).catch(() => fail(mapsEl));


/* ---------- Partners page ----------
   data/partners.json: [{"category": "site|app|discord|tournament|creator|other", "name", "description", "link",
                         "tier": "community|featured|spotlight" (paid listing, optional), "logo": "image url" (optional)}]
   data/partners-offer.json: monthly plans, rules and contact address shown in "Get your project on this page". */
const ptEl = document.getElementById("partners-list");
if (ptEl) {
  const PT_GROUPS = [["site", "Friendly &amp; recommended sites", "Websites the community uses every day."],
    ["app", "Friendly &amp; recommended apps", "Tools to play, map and record better."],
    ["discord", "Discord servers", "Places to hang out with other players."],
    ["tournament", "Tournaments", "Brackets worth following."],
    ["creator", "Creators", "Channels and artists we love."],
    ["other", "More friends", ""]];
  const PT_COLORS = ["#ff66aa", "#66ccff", "#f5c542", "#4cd9a0", "#c77dff", "#ff9f5a"];
  const ptHash = s => [...s].reduce((h, c) => (h * 31 + c.charCodeAt(0)) >>> 0, 7);
  const ptHost = u => { try { return new URL(u).hostname.replace(/^www\./, ""); } catch (e) { return ""; } };
  const ptMark = p => p.logo && okUrl(p.logo) ? `<img class="pt-mark" src="${esc(p.logo)}" alt="" loading="lazy">`
    : `<span class="pt-mark" style="--c:${PT_COLORS[ptHash(p.name || "?") % PT_COLORS.length]}" aria-hidden="true">${esc(((s => s.charAt(0).toUpperCase() + s.slice(1))((p.name || "?").replace(/[^\p{L}\p{N}]/gu, "").slice(0, 2))) || "?")}</span>`;
  const ptCard = p => {
    const paid = ["community", "featured", "spotlight"].includes(p.tier), host = ptHost(p.link);
    const open = okUrl(p.link) && p.link ? `<a class="pt-go" href="${esc(p.link)}" target="_blank" rel="noopener">Visit <span aria-hidden="true">→</span></a>` : "";
    return `<article class="card pt-card${p.tier === "featured" ? " pt-featured" : ""}${p.tier === "spotlight" ? " pt-spot" : ""}">
      <div class="pt-top">${ptMark(p)}<div><h3>${esc(p.name)}</h3>${host ? `<p class="pt-host">${esc(host)}</p>` : ""}</div>${paid ? `<span class="pt-badge" title="Paid listing: this project supports Osu_News">Partner</span>` : ""}</div>
      <p class="pt-desc">${esc(p.description)}</p>${open}</article>`;
  };
  const ptRank = p => ({spotlight: 0, featured: 1, community: 2})[p.tier] ?? 3;
  fetch("data/partners.json?v=" + Date.now()).then(r => r.json()).then(a => {
    const spot = a.filter(p => p.tier === "spotlight");
    const known = PT_GROUPS.slice(0, -1).map(g => g[0]);
    let html = spot.length ? `<h2>In the spotlight</h2><div class="grid pt-grid pt-spotgrid">${spot.map(ptCard).join("")}</div>` : "";
    html += PT_GROUPS.map(([k, t, sub]) => {
      const l = a.filter(p => p.tier !== "spotlight" && (k === "other" ? !known.includes(p.category) : p.category === k)).sort((x, y) => ptRank(x) - ptRank(y));
      const invite = k === "discord" || k === "tournament" ? `<a class="card pt-card pt-empty" href="#get-featured"><span class="pt-plus" aria-hidden="true">+</span><h3>Your ${k === "discord" ? "server" : "tournament"} here?</h3><p class="pt-desc">Get listed from ${esc(window.PT_FROM || "a few euros")} a month.</p></a>` : "";
      if (!l.length && !invite) return "";
      return `<section class="pt-group"><h2>${t}</h2>${sub ? `<p class="pt-groupsub">${sub}</p>` : ""}<div class="grid pt-grid">${l.map(ptCard).join("")}${invite}</div></section>`;
    }).join("");
    ptEl.innerHTML = html || empty("Coming soon.");
  }).catch(() => fail(ptEl));
}
const poEl = document.getElementById("partner-offer");
if (poEl) fetch("data/partners-offer.json?v=" + Date.now()).then(r => r.json()).then(o => {
  const cur = o.currency || "€", mail = o.contact || "contact@osu-news.com";
  const price = t => `${cur}${t.price}`;   // English format: €2
  const apply = t => "mailto:" + mail + "?subject=" + encodeURIComponent(`Partner request - ${t.name} plan`) + "&body=" + encodeURIComponent(
    `Hi Osu_News team!\n\nPlan: ${t.name} (${price(t)} / month)\nProject name:\nLink:\nType (Discord server, tournament, website, app, creator):\nShort description (1-2 sentences):\nLogo (optional link):\n\nI have read the partner rules.\n`);
  const cheapest = Math.min(...(o.tiers || []).map(t => +t.price || Infinity));
  if (isFinite(cheapest)) window.PT_FROM = cheapest + cur;
  if (isFinite(cheapest)) document.querySelectorAll(".pt-empty .pt-desc").forEach(p => p.textContent = `Get listed from ${cheapest}${cur} a month.`);
  poEl.innerHTML = `${o.intro ? `<p class="pt-sub">${esc(o.intro)}</p>` : ""}
    <div class="pt-tiers">${(o.tiers || []).map(t => `<article class="pt-tier${t.popular ? " pt-pop-tier" : ""}">${t.popular ? `<span class="pt-ribbon">Most popular</span>` : ""}
      <h3>${esc(t.name)}</h3><p class="pt-price"><strong>${esc(price(t))}</strong><span>/ month</span></p>${t.for ? `<p class="pt-for">${esc(t.for)}</p>` : ""}
      <ul>${(t.perks || []).map(x => `<li>${esc(x)}</li>`).join("")}</ul>
      <a class="btn${t.popular ? "" : " ghost"}" href="${esc(apply(t))}">Apply for ${esc(t.name)}</a></article>`).join("")}</div>
    <div class="pt-how"><div><b>1</b><span>Send your request by email (the buttons above fill it in for you) or open a ticket on our <a href="${esc(CONFIG.discord)}" target="_blank" rel="noopener">Discord</a>.</span></div>
      <div><b>2</b><span>We check your project against the rules below, usually within a few days.</span></div>
      <div><b>3</b><span>Once accepted, we send you the payment details and your card goes live.</span></div></div>
    <h3 id="rules" class="pt-rules-title">Partner rules</h3>
    <ul class="pt-rules">${(o.rules || []).map(r => `<li>${esc(r)}</li>`).join("")}</ul>
    <p class="hint">Questions? Write to <a href="mailto:${esc(mail)}">${esc(mail)}</a>.</p>`;
}).catch(() => fail(poEl));

/* ---------- Discord widget (needs discordServerId in CONFIG) ---------- */
const dwEl = document.getElementById("dw");
if (dwEl && CONFIG.discordServerId) fetch(`https://discord.com/api/guilds/${CONFIG.discordServerId}/widget.json`).then(r => r.json()).then(w => { if (w.name) dwEl.innerHTML = `<div class="card dwidget"><span class="online" aria-hidden="true"></span><span><strong>${w.presence_count}</strong> online in <strong>${esc(w.name)}</strong></span>${w.instant_invite && okUrl(w.instant_invite) ? `<a class="btn small" href="${esc(w.instant_invite)}" target="_blank" rel="noopener">Join</a>` : ""}</div>`; }).catch(() => {});

/* ---------- Events (data/events/*.json): start/end dates, detail page, bracket, categories, related news ---------- */
const hasTime = e => /^\d{2}:\d{2}$/.test(e.time || "");
const evStart = e => hasTime(e) ? new Date(`${e.date}T${e.time}:00Z`) : new Date(`${e.date}T00:00:00Z`);
const evEnd = e => e.end && e.end >= e.date ? new Date(`${e.end}T23:59:59Z`) : hasTime(e) ? new Date(+evStart(e) + 3 * 36e5) : new Date(`${e.date}T23:59:59Z`);
const evRange = e => {
  if (!e.end || e.end <= e.date) return fmt(e.date);
  const a = new Date(e.date + "T12:00:00Z"), b = new Date(e.end + "T12:00:00Z");
  return a.getUTCMonth() === b.getUTCMonth() && a.getUTCFullYear() === b.getUTCFullYear() ? `${a.getUTCDate()} – ${fmt(e.end)}` : `${fmt(e.date)} – ${fmt(e.end)}`;
};
const evIcs = e => {
  const f = d => d.toISOString().replace(/[-:]|\.\d{3}/g, ""), nd = s => s.replace(/-/g, "");
  const endDay = new Date(new Date((e.end || e.date) + "T12:00:00Z").getTime() + 864e5).toISOString().slice(0, 10);
  const when = hasTime(e) && !e.end ? ["DTSTART:" + f(evStart(e)), "DTEND:" + f(evEnd(e))] : ["DTSTART;VALUE=DATE:" + nd(e.date), "DTEND;VALUE=DATE:" + nd(endDay)];
  const t = ["BEGIN:VCALENDAR", "VERSION:2.0", "PRODID:-//Osu_News//EN", "BEGIN:VEVENT", "UID:" + e._id + "@osu-news.com", "DTSTAMP:" + f(new Date()), ...when, "SUMMARY:" + e.title, "DESCRIPTION:" + (e.description || "").replace(/\n/g, " ") + " https://osu-news.com/event?id=" + e._id, "URL:https://osu-news.com/event?id=" + e._id, "END:VEVENT", "END:VCALENDAR"].join("\r\n");
  return "data:text/calendar;charset=utf-8," + encodeURIComponent(t);
};
const evCats = e => (e.categories || []).map(c => typeof c === "string" ? c : c.name).concat(e.type ? [e.type] : []);
const evStatus = e => { const n = Math.ceil((evStart(e) - Date.now()) / 864e5); return Date.now() >= evStart(e) && Date.now() <= evEnd(e) ? "Ongoing now" : n > 0 ? `Starts in ${n} day${n > 1 ? "s" : ""}` : n === 0 ? "Starts today" : "Finished"; };
const evWhen = e => e.end && e.end > e.date ? evRange(e) + (hasTime(e) ? ` · starts ${e.time} GMT` : "") : hasTime(e) ? `${evStart(e).toLocaleString("en-GB", {weekday: "long", day: "numeric", month: "long", hour: "2-digit", minute: "2-digit"})} (your time) · ${e.time} GMT` : evRange(e);
const evCard = e => {
  const d = new Date(e.date + "T12:00:00Z"), cats = evCats(e);
  return `<article class="card event"><div class="datebox"><b>${d.getUTCDate()}</b><span>${d.toLocaleDateString("en-GB", {month: "short", timeZone: "UTC"})}</span></div><div>
    ${cats.length ? `<p class="tags">${cats.map(tagSpan).join("")}</p>` : ""}<h3><a href="event?id=${encodeURIComponent(e._id)}">${esc(e.title)}</a></h3>
    <p>${esc(evWhen(e))} · <strong>${evStatus(e)}</strong></p>
    ${e.description ? `<p>${esc(e.description)}</p>` : ""}<p class="evlinks"><a href="event?id=${encodeURIComponent(e._id)}">${(e.results || []).length ? "See the results" : "Event page"}</a><a download="${esc(e.title)}.ics" href="${evIcs(e)}">Add to calendar</a></p></div></article>`;
};
const loadEvents = () => loadFolder("events", (t, n) => { const o = JSON.parse(t); return {...o, date: o.start || o.date, _id: n.replace(".json", "")}; }).then(a => a.sort((x, y) => evStart(x) - evStart(y)));
const upcoming = e => +evEnd(e) >= Date.now();
/* ---------- Flags (assets/images/flags/<cc>.png) and country names, shared by the events and rankings pages ---------- */
const regionName = (() => { let dn = null; try { dn = new Intl.DisplayNames(["en"], {type: "region"}); } catch (e) { /* old browser */ } return cc => { try { return (dn && dn.of(cc)) || cc; } catch (e) { return cc; } }; })();
const flagImg = (cc, cls = "flg") => cc && /^[a-z]{2}$/i.test(cc) ? `<img class="${cls}" src="assets/images/flags/${cc.toLowerCase()}.png" alt="${esc(cc.toUpperCase())}" title="${esc(regionName(cc.toUpperCase()))}" width="27" height="20" loading="lazy" decoding="async">` : "";
const ccOfName = (() => {
  let m = null;
  return name => {
    if (!m) {
      m = {}; const L = "ABCDEFGHIJKLMNOPQRSTUVWXYZ";
      for (const a of L) for (const b of L) { const n = regionName(a + b); if (n && n !== a + b) m[n.toLowerCase()] = a + b; }
      Object.assign(m, {"usa": "US", "united states": "US", "uk": "GB", "united kingdom": "GB", "south korea": "KR", "korea": "KR", "russia": "RU", "russian federation": "RU", "türkiye": "TR", "turkey": "TR", "czech republic": "CZ", "czechia": "CZ", "hong kong": "HK", "macau": "MO", "macao": "MO", "taiwan": "TW", "vietnam": "VN", "north macedonia": "MK"});
    }
    return m[String(name || "").trim().toLowerCase()] || "";
  };
})();
const num = n => Number(n).toLocaleString("en-US");
const arrow = (d, isNew) => isNew ? '<span class="mv new" title="New this week">NEW</span>' : d == null ? '<span class="mv"></span>' : d > 0 ? `<span class="mv up" title="Up ${num(d)} since last week">▲ ${num(d)}</span>` : d < 0 ? `<span class="mv down" title="Down ${num(-d)} since last week">▼ ${num(-d)}</span>` : '<span class="mv same" title="No change">=</span>';
const avatar = (id, url, size = 32) => `<img class="ava" src="${esc(url || (id ? `https://a.ppy.sh/${id}` : "assets/images/logo.svg"))}" alt="" width="${size}" height="${size}" loading="lazy" decoding="async" onerror="this.src='assets/images/logo.svg'">`;

/* ---------- Events page, laid out like an esports calendar: ongoing (Featured / Today / All), upcoming by month, past with winners.
   Optional fields of an event file: "format" (Online / LAN / International LAN), "location" + "locationCC" (e.g. "Banten, Indonesia" + "ID"),
   "teams" (e.g. "64" or "8+"), "prize" (e.g. "$10,000" or "Profile badges"), "mode" (osu!, osu!taiko, osu!catch, osu!mania, All modes),
   "logo" (square image) and "featured" (true = shown in the Featured tab). ---------- */
const ordinal = n => n + (n % 100 >= 11 && n % 100 <= 13 ? "th" : ["th", "st", "nd", "rd"][n % 10] || "th");
const evDay = d => `${d.toLocaleDateString("en-GB", {month: "short", timeZone: "UTC"})} ${ordinal(d.getUTCDate())}`;
const evDates = e => { const a = new Date(e.date + "T12:00:00Z"), b = e.end && e.end > e.date ? new Date(e.end + "T12:00:00Z") : null; return b ? `${evDay(a)} - ${evDay(b)}` : evDay(a); };
const evFormat = e => { const f = String(e.format || "").toLowerCase(); return f.includes("intl") || f.includes("international") ? "Intl. LAN" : f.includes("lan") ? "LAN" : f.includes("online") ? "Online" : ""; };
const evLogo = (e, cls = "ev-logo") => {
  const src = e.logo && okUrl(e.logo) ? e.logo : e.image && okUrl(e.image) ? e.image : "";
  return src ? `<span class="${cls}"><img src="${esc(src)}" alt="" loading="lazy" decoding="async"></span>` : `<span class="${cls} ev-ini" aria-hidden="true">${esc((e.title || "?").replace(/^osu!\s*/i, "").trim().charAt(0).toUpperCase())}</span>`;
};
const evWinner = e => { const w = (e.results || []).find(r => String(r.place).replace(/\D/g, "") === "1"); return w ? w.name : ""; };
/* Play days read from the "## Schedule" table in an event's details (e.g. "| Qualifiers | 9–10 Jan 2027 |").
   Sign-up, registration, screening and mappool lines are not play days. Dates are UTC days. */
const EV_MON = {jan: 0, feb: 1, mar: 2, apr: 3, may: 4, jun: 5, jul: 6, aug: 7, sep: 8, oct: 9, nov: 10, dec: 11};
const evPlayDays = e => {
  if (e._days) return e._days;
  const days = new Set(), md = String(e.details || ""), i = md.search(/^#{1,3}\s*schedule\b/im);
  if (i >= 0) {
    const rows = md.slice(i).split("\n").slice(1);
    for (const row of rows) {
      if (/^#{1,3}\s/.test(row)) break;
      const c = row.split("|").map(x => x.trim()).filter(Boolean);
      if (c.length < 2 || /^-+$/.test(c[1]) || /^date$/i.test(c[1])) continue;
      if (/regist|sign.?up|screening|mappool|applica|recruit/i.test(c[0])) continue;
      const txt = c.slice(1).join(" ").replace(/\([^)]*\)/g, " ");
      // a date: day, optional range "9–10" or "30 Jan – 1 Feb", month, optional year
      const re = /(\d{1,2})(?:\s*([A-Za-z]{3,9}))?\s*(?:[–\-→]|to)\s*(\d{1,2})\s+([A-Za-z]{3,9})\.?(?:\s+(\d{4}))?|(\d{1,2})\s+([A-Za-z]{3,9})\.?(?:\s+(\d{4}))?/g;
      let m, yDef = +String(e.start || "").slice(0, 4) || new Date().getUTCFullYear();
      while ((m = re.exec(txt))) {
        let a, b;
        if (m[1]) {
          const mb = EV_MON[m[4].slice(0, 3).toLowerCase()], ma = m[2] ? EV_MON[m[2].slice(0, 3).toLowerCase()] : mb;
          if (mb === undefined || ma === undefined) continue;
          const yb = +m[5] || yDef, ya = ma > mb ? yb - 1 : yb;
          a = Date.UTC(ya, ma, +m[1]); b = Date.UTC(yb, mb, +m[3]);
        } else {
          const mo = EV_MON[m[7].slice(0, 3).toLowerCase()]; if (mo === undefined) continue;
          a = b = Date.UTC(+m[8] || yDef, mo, +m[6]);
        }
        if (!(b >= a) || b - a > 14 * 864e5) continue;
        for (let t = a; t <= b; t += 864e5) days.add(new Date(t).toISOString().slice(0, 10));
      }
    }
  }
  return (e._days = days);
};
const evHasMatchToday = e => { const t = new Date().toDateString(); return (e.matches || []).some(m => m && m.time && new Date(m.time).toDateString() === t) || evPlayDays(e).has(new Date().toISOString().slice(0, 10)); };
const evBadges = e => {
  const now = Date.now(), start = +evStart(e), out = [];
  const f = evFormat(e); if (f) out.push(`<span class="ev-badge ${f === "Online" ? "ev-on" : "ev-lan"}">${f}</span>`);
  if (start > now && start - now < 2 * 864e5) out.push('<span class="ev-badge ev-soon">Starting soon</span>');
  else if (now >= start && +evEnd(e) - now < 864e5 && +evEnd(e) > now) out.push('<span class="ev-badge ev-soon">Last day</span>');
  if (evHasMatchToday(e)) out.push('<span class="ev-badge ev-live">Matches today</span>');
  return out.join("");
};
/* Where to watch: stream buttons. Twitch and YouTube get their own small mark; anything else gets a play mark. */
const WATCH_ICO = {
  twitch: '<path d="M5 3 3 7v12h5v3h3l3-3h4l4-4V3z" fill="none" stroke="currentColor" stroke-width="2" stroke-linejoin="round"/><path d="M11 8v5M16 8v5" stroke="currentColor" stroke-width="2" stroke-linecap="round"/>',
  youtube: '<rect x="2" y="5" width="20" height="14" rx="4" fill="none" stroke="currentColor" stroke-width="2"/><path d="M10 9.5v5l4.5-2.5z" fill="currentColor"/>',
  play: '<circle cx="12" cy="12" r="9" fill="none" stroke="currentColor" stroke-width="2"/><path d="M10 8.5v7l5.5-3.5z" fill="currentColor"/>'
};
const watchKind = u => /twitch\.tv/i.test(u) ? "twitch" : /youtu\.?be/i.test(u) ? "youtube" : "play";
const watchBtn = (l, cls = "btn ghost small") => `<a class="${cls} watch-btn watch-${watchKind(l.url)}" href="${esc(l.url)}" target="_blank" rel="noopener"><svg viewBox="0 0 24 24" aria-hidden="true">${WATCH_ICO[watchKind(l.url)]}</svg>${esc(l.label || l.url)}</a>`;
const evStreams = e => (Array.isArray(e.streams) ? e.streams : []).filter(l => l && l.url && okUrl(l.url));
/* Official osu! channels, shown in the "Where to watch" block of the events page */
const WATCH_CHANNELS = [
  {label: "osulive", url: "https://www.twitch.tv/osulive", note: "Twitch · official World Cup streams"},
  {label: "osulive_2", url: "https://www.twitch.tv/osulive_2", note: "Twitch · second stream when two matches run at once"},
  {label: "osu!", url: "https://www.youtube.com/@osugame", note: "YouTube · official videos"},
  {label: "osu!archive", url: "https://www.youtube.com/@osugamearchive", note: "YouTube · full World Cup matches (VODs)"}
];
const evTile = e => `<a class="ev-tile" href="event?id=${encodeURIComponent(e._id)}">${evLogo(e)}<span class="ev-tile-main"><strong>${esc(e.title)}</strong><small>${evDates(e)}${e.mode ? ` · ${esc(e.mode)}` : ""}</small></span><span class="ev-tile-badges">${evBadges(e)}</span></a>`;
const evRow = (e, past) => {
  const where = e.location ? `${flagImg(e.locationCC)}${esc(e.location)}` : evFormat(e) === "Online" || !evFormat(e) ? `<span class="ev-globe"><svg class="i" viewBox="0 0 24 24" aria-hidden="true"><circle cx="12" cy="12" r="10" /><path d="M12 2a14.5 14.5 0 0 0 0 20 14.5 14.5 0 0 0 0-20" /><path d="M2 12h20" /></svg></span>Online` : "";
  const win = past ? evWinner(e) : "";
  const third = past ? (win ? `<span class="ev-stat ev-s1"><b>${flagImg(ccOfName(win))}${esc(win)}</b><small>Winner</small></span>` : `<span class="ev-stat ev-s1"><b>—</b><small>Winner</small></span>`)
    : `<span class="ev-stat ev-s1"><b>${esc(e.teams || "—")}</b><small>${/^\d+\+?$/.test(String(e.teams || "")) ? "Teams" : "Participants"}</small></span>`;
  return `<a class="ev-row" href="event?id=${encodeURIComponent(e._id)}">${evLogo(e)}
    <span class="ev-main"><strong>${esc(e.title)}</strong><small>${where ? `${where} | ` : ""}${evDates(e)}</small></span>
    ${third}<span class="ev-stat ev-s2"><b>${esc(e.prize || "—")}</b><small>Prize</small></span>
    <span class="ev-type">${evFormat(e) ? `<span class="ev-badge ${evFormat(e) === "Online" ? "ev-on" : "ev-lan"}">${evFormat(e)}</span>` : ""}${e.mode ? `<small>${esc(e.mode)}</small>` : ""}</span></a>`;
};
const monthKey = d => new Date(d + "T12:00:00Z").toLocaleDateString("en-GB", {month: "long", year: "numeric", timeZone: "UTC"});
const evEl = document.getElementById("events-list");
if (evEl) loadEvents().then(a => {
  const now = Date.now();
  const live = a.filter(e => now >= +evStart(e) && now <= +evEnd(e));
  const soon = a.filter(e => +evStart(e) > now && +evStart(e) - now < 864e5);
  const later = a.filter(e => +evStart(e) > now && !soon.includes(e));
  const past = a.filter(e => +evEnd(e) < now).reverse();
  const tabs = {
    featured: [...live, ...soon].filter(e => e.featured === true || e.featured === "true" || e.featured === "Yes"),
    today: [...live, ...soon].filter(e => evHasMatchToday(e) || new Date(+evStart(e)).toDateString() === new Date().toDateString() || +evEnd(e) - now < 864e5 || soon.includes(e)),
    all: [...live, ...soon]
  };
  let tab = tabs.featured.length ? "featured" : "all";
  const byMonth = (list, isPast) => { let m = "", out = ""; for (const e of list) { const k = monthKey(isPast ? (e.end || e.date) : e.date); if (k !== m) { m = k; out += `<h3 class="ev-month">${k}</h3>`; } out += evRow(e, isPast); } return out; };
  const PAST_STEP = 8; let pastShown = PAST_STEP;
  const draw = () => {
    const list = tabs[tab];
    evEl.innerHTML = `<section class="ev-block"><div class="ev-head"><h2>Ongoing events</h2><div class="ev-tabs" role="tablist">${[["featured", "Featured"], ["today", "Today"], ["all", "All"]].map(([k, l]) => `<button class="ev-tab" role="tab" type="button" data-t="${k}" aria-selected="${k === tab}">${l}<span>${tabs[k].length}</span></button>`).join("")}</div></div>
      ${list.length ? `<div class="ev-tiles">${list.map(evTile).join("")}</div>` : `<p class="ev-empty">${tab === "today" ? "No event with matches today." : tab === "featured" ? "No featured event right now." : "No event in progress right now."}</p>`}</section>
      <section class="ev-block ev-wtw"><div class="ev-head"><h2>Where to watch</h2></div><div class="wtw-list">${WATCH_CHANNELS.map(c => `<a class="wtw" href="${esc(c.url)}" target="_blank" rel="noopener"><svg viewBox="0 0 24 24" aria-hidden="true">${WATCH_ICO[watchKind(c.url)]}</svg><span><b>${esc(c.label)}</b><small>${esc(c.note)}</small></span></a>`).join("")}</div><p class="ev-wtw-note">Each tournament page also lists its own streams.</p></section>
      <section class="ev-block"><div class="ev-head"><h2>Upcoming events</h2></div>${later.length ? `<div class="ev-list">${byMonth(later)}</div>` : '<p class="ev-empty">No upcoming event yet</p>'}</section>
      ${past.length ? `<section class="ev-block"><div class="ev-head"><h2>Past events</h2><span class="ev-count">${past.length}</span></div><div class="ev-list">${byMonth(past.slice(0, pastShown), true)}</div>${past.length > pastShown ? `<button class="chip ev-more" type="button">Show more past events</button>` : ""}</section>` : ""}`;
    evEl.querySelectorAll("[data-t]").forEach(b => b.onclick = () => { tab = b.dataset.t; draw(); });
    const more = evEl.querySelector(".ev-more"); if (more) more.onclick = () => { pastShown += PAST_STEP; draw(); };
  };
  draw();
}).catch(() => fail(evEl));
const nxEl = document.getElementById("next-events");
if (nxEl) loadEvents().then(a => { const up = a.filter(upcoming).slice(0, 3); if (up.length) { nxEl.innerHTML = up.map(evCard).join(""); document.getElementById("next-events-wrap").hidden = false; } }).catch(() => {});

/* Results (podium) and gallery of an event. Fields in the event file:
   "results": [{"place": "1", "name": "...", "link": "...", "image": "...", "note": "..."}]
   "gallery": [{"image": "...", "title": "...", "author": "...", "link": "..."}] */
const evResults = e => {
  const r = (e.results || []).filter(x => x && x.name);
  if (!r.length) return "";
  const medal = p => ({"1": "gold", "2": "silver", "3": "bronze"})[String(p).replace(/\D/g, "")] || "";
  return `<h2>Results</h2><div class="grid results">${r.map(x => {
    const img = x.image && okUrl(x.image) ? `<a href="${esc(x.image)}" target="_blank" rel="noopener"><img class="cover" src="${esc(x.image)}" alt="${esc(x.name)}" loading="lazy"></a>` : "";
    const name = x.link && okUrl(x.link) ? `<a href="${esc(x.link)}" target="_blank" rel="noopener">${esc(x.name)}</a>` : esc(x.name);
    return `<div class="card result ${medal(x.place)}">${img}<p class="place">${esc(x.place ? (/^\d+$/.test(x.place) ? "#" + x.place : x.place) : "")}</p><h3>${name}</h3>${x.note ? `<p>${esc(x.note)}</p>` : ""}</div>`;
  }).join("")}</div>`;
};
/* Match schedule: "matches": [{"time": "2026-12-05T16:00Z", "round": "...", "team1": "...", "team2": "...", "score": "4-3", "stream": "https://..."}]
   Times are stored in GMT and shown in the visitor's time zone. */
const evMatches = e => {
  const m = (e.matches || []).filter(x => x && x.time && !isNaN(Date.parse(x.time))).sort((a, b) => Date.parse(a.time) - Date.parse(b.time));
  if (!m.length) return "";
  const now = Date.now(), next = m.find(x => Date.parse(x.time) + 3 * 36e5 > now && !x.score);
  const when = t => new Date(t).toLocaleString("en-GB", {weekday: "short", day: "numeric", month: "short", hour: "2-digit", minute: "2-digit"});
  const rows = m.map(x => {
    const past = !!x.score || Date.parse(x.time) + 3 * 36e5 < now, live = !x.score && Date.parse(x.time) <= now && !past;
    const res = x.score ? `<strong>${esc(x.score)}</strong>` : live ? `<span class="live-tag">Live</span>` : "";
    const watch = x.stream && okUrl(x.stream) ? `<a href="${esc(x.stream)}" target="_blank" rel="noopener">${past ? "VOD" : "Watch"}</a>` : "";
    return `<tr class="${x === next ? "next" : past ? "past" : ""}"><td>${when(x.time)}</td><td>${esc(x.round || "")}</td><td>${esc(x.team1 || "?")} <small>vs</small> ${esc(x.team2 || "?")}</td><td>${res}</td><td>${watch}</td></tr>`;
  }).join("");
  return `<h2>Schedule</h2><p class="hint">Times in your time zone${next ? ` · next match: <strong>${when(next.time)}</strong>` : ""}</p><div class="scroll"><table class="matches"><thead><tr><th>When</th><th>Round</th><th>Match</th><th>Score</th><th></th></tr></thead><tbody>${rows}</tbody></table></div>`;
};
const evGallery = e => {
  const g = (e.gallery || []).filter(x => x && x.image && okUrl(x.image));
  if (!g.length) return "";
  return `<h2>Gallery</h2><div class="gallery">${g.map(x => `<figure><a href="${esc(x.link && okUrl(x.link) ? x.link : x.image)}" target="_blank" rel="noopener"><img src="${esc(x.image)}" alt="${esc(x.title || "")}" loading="lazy"></a>${x.title || x.author ? `<figcaption>${esc(x.title || "")}${x.author ? ` <span>by ${esc(x.author)}</span>` : ""}</figcaption>` : ""}</figure>`).join("")}</div>`;
};

/* Event detail page: event?id=<file name without .json> */
const evPage = document.getElementById("event");
if (evPage) Promise.all([loadEvents(), loadNews().catch(() => [])]).then(([evs, news]) => {
  const e = evs.find(x => x._id === new URLSearchParams(location.search).get("id"));
  if (!e) { evPage.innerHTML = empty("Event not found. <a href='events'>See all events</a>"); return; }
  document.title = e.title + " | Osu_News";
  gcView("/event/" + e._id, e.title);
  const cats = (e.categories || []).map(c => typeof c === "string" ? {name: c} : c);
  const links = (e.links || []).filter(l => l.url && okUrl(l.url));
  const rel = news.filter(n => n.event === e._id);
  const emb = e.bracketEmbed && /^https:\/\//.test(e.bracketEmbed) ? `<div class="bracket-wrap"><div class="bracket locked"><iframe src="${esc(e.bracketEmbed)}" title="Bracket" loading="lazy" allowfullscreen></iframe><button class="bracket-lock" type="button"><span>Click to explore the bracket</span></button></div>
    <div class="bracket-bar"><span class="bracket-hint">Scroll the page normally: the bracket is locked.</span><button class="chip" type="button" data-b="lock" hidden>Done, back to the page</button><button class="chip" type="button" data-b="full">Full screen</button><a class="chip" href="${esc(e.bracket && okUrl(e.bracket) ? e.bracket : e.bracketEmbed)}" target="_blank" rel="noopener">Open in a new tab</a></div></div>` : "";
  evPage.innerHTML = `<p class="crumbs"><a href="./">Home</a> › <a href="events">Events</a></p>
    ${evCats(e).length ? `<p class="tags">${evCats(e).map(tagSpan).join("")}</p>` : ""}<h1>${esc(e.title)}</h1>
    <p class="evmeta"><strong>${esc(evWhen(e))}</strong> · ${evStatus(e)}</p>
    ${evStreams(e).length ? `<div class="ev-watch"><span>${Date.now() > +evEnd(e) ? "Watch the matches again" : evHasMatchToday(e) ? "Matches today, watch live" : "Watch the matches"}</span><div class="cta">${evStreams(e).map(l => watchBtn(l)).join("")}</div></div>` : ""}
    ${e.image && okUrl(e.image) ? `<img class="cover natural" src="${esc(e.image)}" alt="">` : ""}
    ${e.description ? `<p class="lead">${esc(e.description)}</p>` : ""}
    <div class="cta"><a class="btn small" download="${esc(e.title)}.ics" href="${evIcs(e)}">Add to calendar</a>${e.bracket && okUrl(e.bracket) ? `<a class="btn small" href="${esc(e.bracket)}" target="_blank" rel="noopener">Open the bracket</a>` : ""}</div>
    ${cats.length ? `<h2>Categories</h2><div class="grid">${cats.map(c => `<div class="card"><h3>${esc(c.name)}</h3>${c.description ? `<p>${esc(c.description)}</p>` : ""}</div>`).join("")}</div>` : ""}
    ${e.details ? `<h2>Information</h2><div id="article">${md(e.details)}</div>` : ""}
    ${emb ? `<h2>Bracket</h2>${emb}` : ""}
    ${evMatches(e)}${evResults(e)}${evGallery(e)}
    ${links.length ? `<h2>Useful links</h2><div class="cta">${links.map(l => `<a class="btn ghost small" href="${esc(l.url)}" target="_blank" rel="noopener">${esc(l.label || l.url)}</a>`).join("")}</div>` : ""}
    ${rel.length ? `<h2>News about this event</h2><div class="stack">${rel.map(newsCard).join("")}</div>` : ""}
    ${shareBar("https://osu-news.com/e/" + encodeURIComponent(e._id), e.title)}`;
  bracketControls(evPage.querySelector(".bracket-wrap"));
  glossify(evPage.querySelector("#article"));
}).catch(() => fail(evPage));

/* Bracket: locked by default so the mouse wheel / finger scrolls the page instead of getting stuck in the embed.
   Click to explore; it locks again when the pointer leaves it, on "Done", or with Escape. */
function bracketControls(wrap) {
  if (!wrap) return;
  const box = wrap.querySelector(".bracket"), hint = wrap.querySelector(".bracket-hint"), done = wrap.querySelector('[data-b="lock"]'), full = wrap.querySelector('[data-b="full"]');
  const set = locked => {
    box.classList.toggle("locked", locked); done.hidden = locked;
    hint.textContent = locked ? "Scroll the page normally: the bracket is locked." : "Exploring the bracket: move the pointer out of it (or tap outside) to scroll the page again.";
  };
  wrap.querySelector(".bracket-lock").onclick = () => set(false);
  done.onclick = () => set(true);
  const out = ev => { if (!box.classList.contains("locked") && !document.fullscreenElement && !wrap.contains(ev.target)) set(true); };
  document.addEventListener("mousemove", out); document.addEventListener("pointerdown", out);
  document.addEventListener("keydown", ev => { if (ev.key === "Escape") set(true); });
  if (!box.requestFullscreen) full.hidden = true;
  full.onclick = () => { set(false); box.requestFullscreen().catch(() => {}); };
  document.addEventListener("fullscreenchange", () => { if (!document.fullscreenElement) set(true); });
}

/* ---------- Visit statistics (GoatCounter, no cookies) and click tracking ---------- */
if (CONFIG.goatcounter && document.body.dataset.page !== "admin.html") {
  const g = document.createElement("script");
  g.async = true; g.src = "https://gc.zgo.at/count.js"; g.dataset.goatcounter = `https://${CONFIG.goatcounter}.goatcounter.com/count`;
  // Article and event pages are counted once loaded, with their own path and title (see gcView)
  if (document.getElementById("article") || document.getElementById("event") || (document.getElementById("news-list") && new URLSearchParams(location.search).get("id"))) g.dataset.goatcounterSettings = JSON.stringify({no_onload: true});
  document.head.append(g);
}
/* Counts a detail page as "/article/<id>" or "/event/<id>" with its real title, so each one appears separately in the statistics */
function gcView(path, title) {
  if (!CONFIG.goatcounter || document.body.dataset.page === "admin.html") return;
  let tries = 0;
  const go = () => { if (window.goatcounter && goatcounter.count) goatcounter.count({path, title}); else if (++tries < 40) setTimeout(go, 250); };
  go();
}
document.addEventListener("click", e => {
  const a = e.target.closest("a");
  if (!a || !window.goatcounter || !goatcounter.count) return;
  const k = a.dataset.link || (a.protocol.startsWith("http") && a.hostname !== location.hostname ? "ext/" + a.hostname : "");
  if (k) goatcounter.count({path: "click/" + k, title: "Click: " + k, event: true});
});
/* ---------- "Live now" banner on the home page: events in progress ---------- */
if (document.body.dataset.page === "index.html" && document.querySelector("main")) loadEvents().then(a => {
  const now = Date.now(), live = a.filter(e => now >= +evStart(e) && now <= +evEnd(e));
  if (!live.length) return;
  const left = e => { const d = Math.ceil((+evEnd(e) - now) / 864e5); return d <= 1 ? "ends today" : `${d} days left`; };
  document.querySelector("main").insertAdjacentHTML("afterbegin", `<div class="livebar" role="region" aria-label="Events in progress"><span class="livedot" aria-hidden="true"></span><strong>Live now</strong>${live.map(e => `<a href="event?id=${encodeURIComponent(e._id)}">${esc(e.title)} <small>· ${left(e)}</small></a>`).join("")}</div>`);
}).catch(() => {});

/* ---------- Community vote (Discord poll) on the map of the week page ---------- */
const voteEl = document.getElementById("vote-box");
if (voteEl) jsonDir("votes").then(a => {
  const v = a.filter(x => !x.pending && !x.error && x.discord && (x.candidates || []).length)
    .sort((x, y) => (y.week > x.week ? 1 : -1))[0];
  if (!v) return;
  const ends = v.ends_at ? new Date(v.ends_at) : null;
  if (v.closed && ends && Date.now() - +ends > 10 * 864e5) return; // old vote: not shown any more
  const total = v.total_votes || 0, open = !v.closed && (!ends || +ends > Date.now());
  const left = ends ? Math.max(0, Math.ceil((+ends - Date.now()) / 36e5)) : 0;
  const url = CONFIG.discordServerId && v.discord.channel_id ? `https://discord.com/channels/${CONFIG.discordServerId}/${v.discord.channel_id}/${v.discord.message_id}` : CONFIG.discord;
  const status = open ? `Open · ${left > 48 ? Math.ceil(left / 24) + " days" : left + " h"} left` : v.closed ? "Closed" : "Counting the votes…";
  voteEl.innerHTML = `<section class="vote card"><div class="vote-head"><div><p class="kick">Community vote · episode of ${fmt(v.week)}</p><h2>${open ? "Vote for the next map of the week" : v.winner != null ? "The community has chosen!" : "Community vote"}</h2><p class="hint">${status}${total ? ` · ${total} vote${total > 1 ? "s" : ""}` : ""} · counts updated every 2 hours</p></div>${open ? `<a class="btn" href="${esc(url)}" target="_blank" rel="noopener">Vote on Discord</a>` : ""}</div>
    <div class="grid vote-grid">${v.candidates.map((c, i) => {
      const pct = total ? Math.round((c.votes || 0) * 100 / total) : 0, win = i === v.winner;
      return `<article class="card cand${win ? " win" : ""}">${c.image && okUrl(c.image) ? `<img class="cover" src="${esc(c.image)}" alt="" loading="lazy">` : ""}${win ? `<p class="badge">Winner</p>` : ""}<h3><a href="${esc(c.link)}" target="_blank" rel="noopener">${esc(c.title)}</a></h3><p>${esc(c.artist)} · mapped by <strong>${esc(c.mapper)}</strong></p><p class="mapmeta"><span>[${esc(c.difficulty)}]</span><span class="stars">★ ${Number(c.stars || 0).toFixed(2)}</span></p>
        <div class="bar" role="img" aria-label="${pct}% of the votes"><span style="width:${pct}%"></span></div><p class="hint">${c.votes || 0} vote${(c.votes || 0) > 1 ? "s" : ""} · ${pct}%</p></article>`;
    }).join("")}</div></section>`;
}).catch(() => {});

/* ---------- Installable app (PWA): offline support ---------- */
if ("serviceWorker" in navigator && location.protocol === "https:" && document.body.dataset.page !== "admin.html")
  addEventListener("load", () => navigator.serviceWorker.register("/sw.js").catch(() => {}));
refreshInstall();

/* ---------- Saved page ---------- */
const savedEl = document.getElementById("saved-list");
if (savedEl) {
  const bar = document.getElementById("sv-bar"), cnt = document.getElementById("sv-count");
  const draw = () => {
    const l = getSaved();
    if (bar) { bar.hidden = !l.length; cnt.textContent = `${l.length} saved article${l.length > 1 ? "s" : ""}`; }
    savedEl.innerHTML = l.length ? l.map(x => `<article class="sv-card"><a href="article?id=${encodeURIComponent(x.id)}">${x.cover && okUrl(x.cover) ? `<img src="${esc(x.cover)}" alt="" loading="lazy">` : `<span class="sv-ph"></span>`}<span class="sv-b"><time datetime="${esc(x.date)}">${fmt(x.date)}</time><b>${esc(x.title)}</b><span>${esc(x.summary)}</span></span></a><button type="button" class="sv-del" data-unsave="${esc(x.id)}" aria-label="Remove ${esc(x.title)} from saved">♥ Remove</button></article>`).join("")
      : `<div class="sv-empty"><div class="er-circle sv-heart" aria-hidden="true"><span class="er-x">♡</span></div><h2>Nothing saved yet</h2><p>Open an article and tap <strong>Save for later</strong>: it will be listed here, and readable without connection in the app.</p><a class="btn" href="articles">Browse the articles</a></div>`;
  };
  savedEl.onclick = e => { const id = e.target.dataset.unsave; if (!id) return; const x = getSaved().find(y => y.id === id); setSaved(getSaved().filter(y => y.id !== id)); if (x) keepOffline(x, false); draw(); };
  const clr = document.getElementById("sv-clear");
  if (clr) clr.onclick = () => { if (!confirm("Remove all your saved articles?")) return; getSaved().forEach(x => keepOffline(x, false)); setSaved([]); draw(); };
  draw();
}

/* ---------- Glossary page ----------
   data/glossary.json: [{"term", "aliases": [], "def", "cat": "mods|gameplay|scores|mapping|tournaments|community", "related": [terms] (optional), "noauto": true (optional: not underlined in articles)}] */
const glEl = document.getElementById("glossary-list");
if (glEl) loadGlossary().then(list => {
  const CATS = [["", "All"], ["mods", "Mods"], ["gameplay", "Gameplay"], ["scores", "Scores & pp"], ["mapping", "Mapping"], ["tournaments", "Tournaments"], ["community", "Game & community"]];
  const catName = c => (CATS.find(x => x[0] === c) || [, "Other"])[1];
  list = [...list].sort((a, b) => a.term.localeCompare(b.term, "en", {sensitivity: "base"}));
  const byTerm = Object.fromEntries(list.map(g => [g.term, g]));
  const letter = t => { const c = t.replace(/^osu!/i, "").charAt(0).toUpperCase(); return /[A-Z]/.test(c) ? c : "#"; };
  const related = g => {
    if (g.related && g.related.length) return g.related.filter(t => byTerm[t]);
    const inDef = list.filter(o => o !== g && o.term.length > 1 && new RegExp(`(^|[^\\w!])${o.term.replace(/[.*+?^${}()|[\]\\]/g, "\\$&")}([^\\w]|$)`, o.term === o.term.toUpperCase() ? "" : "i").test(g.def)).map(o => o.term);
    return inDef.slice(0, 3);
  };
  const q = document.getElementById("gq"), catsEl = document.getElementById("gl-cats"), azEl = document.getElementById("gl-az"), countEl = document.getElementById("gl-count");
  let cat = "";
  const card = g => `<article class="gl-card" id="${esc(g.term)}" data-c="${esc(g.cat || "")}">
    <div class="gl-top"><h3>${esc(g.term)}</h3><span class="gl-cat c-${esc(g.cat || "other")}">${esc(catName(g.cat))}</span></div>
    ${g.aliases && g.aliases.length ? `<p class="gl-alias">${g.aliases.map(esc).join(" · ")}</p>` : ""}
    <p class="gl-def">${esc(g.def)}</p>
    <div class="gl-foot">${related(g).length ? `<span class="gl-rel"><small>See also</small>${related(g).map(t => `<a href="#${encodeURIComponent(t)}" data-go="${esc(t)}">${esc(t)}</a>`).join("")}</span>` : "<span></span>"}
      <button class="gl-copy" type="button" data-copy="${esc(g.term)}" aria-label="Copy a link to ${esc(g.term)}">Copy link</button></div></article>`;
  const draw = () => {
    const v = (q.value || "").trim().toLowerCase();
    const r = list.filter(g => (!cat || g.cat === cat) && (!v || `${g.term} ${(g.aliases || []).join(" ")} ${g.def}`.toLowerCase().includes(v)));
    // exact matches on the term or an alias first when searching
    if (v) r.sort((a, b) => ([a.term, ...(a.aliases || [])].some(t => t.toLowerCase() === v) ? 0 : 1) - ([b.term, ...(b.aliases || [])].some(t => t.toLowerCase() === v) ? 0 : 1));
    countEl.textContent = r.length === list.length ? `${list.length} terms` : `${r.length} of ${list.length}`;
    catsEl.innerHTML = CATS.map(([k, l]) => `<button class="ev-tab" role="tab" type="button" data-cat="${k}" aria-selected="${k === cat}">${esc(l)}<span>${k ? list.filter(g => g.cat === k).length : list.length}</span></button>`).join("");
    const groups = {}; if (v) groups["Results"] = r; else r.forEach(g => (groups[letter(g.term)] = groups[letter(g.term)] || []).push(g));
    const letters = Object.keys(groups);
    azEl.innerHTML = v ? "" : ["#", ..."ABCDEFGHIJKLMNOPQRSTUVWXYZ"].map(L => letters.includes(L) ? `<a href="#gl-${L === "#" ? "num" : L}">${L}</a>` : `<span aria-hidden="true">${L}</span>`).join("");
    glEl.innerHTML = r.length ? letters.map(L => `<section class="gl-group" id="gl-${L === "#" ? "num" : L}"><h2 class="gl-letter">${L}</h2><div class="gl-grid">${groups[L].map(card).join("")}</div></section>`).join("") : empty("No term matches your search. Try another word, or ask us to add it.");
    catsEl.querySelectorAll("[data-cat]").forEach(b => b.onclick = () => { cat = b.dataset.cat; draw(); });
  };
  const focusTerm = t => { const el = document.getElementById(t); if (!el) return; document.querySelectorAll(".gl-card.hl").forEach(x => x.classList.remove("hl")); el.classList.add("hl"); el.scrollIntoView({block: "center", behavior: matchMedia("(prefers-reduced-motion: reduce)").matches ? "auto" : "smooth"}); };
  glEl.addEventListener("click", e => {
    const go = e.target.closest("[data-go]");
    if (go) { e.preventDefault(); if (!document.getElementById(go.dataset.go)) { q.value = ""; cat = ""; draw(); } history.replaceState(null, "", "#" + encodeURIComponent(go.dataset.go)); focusTerm(go.dataset.go); return; }
    const cp = e.target.closest("[data-copy]");
    if (cp) {
      const u = `${location.origin}${location.pathname}#${encodeURIComponent(cp.dataset.copy)}`;
      const ok = () => { cp.textContent = "Link copied"; cp.classList.add("done"); setTimeout(() => { cp.textContent = "Copy link"; cp.classList.remove("done"); }, 1600); };
      (navigator.clipboard ? navigator.clipboard.writeText(u) : Promise.reject()).then(ok).catch(() => { history.replaceState(null, "", "#" + encodeURIComponent(cp.dataset.copy)); ok(); });
    }
  });
  q.oninput = draw; draw();
  if (location.hash && !location.hash.startsWith("#gl-")) focusTerm(decodeURIComponent(location.hash.slice(1)));
});

/* ---------- "Send us a news" page ----------
   With CONFIG.tipsApi: the tip is sent directly to the team's private Discord (Cloudflare Worker), with a screenshot and a tracking code.
   Without it (or if the service is down): builds an email to the team. No account, no secret key in the site.
   Link to a category from another page with submit?cat=mapping (tournament, record, update, mapping, community, other); submit?track=ON-XXXXXX opens the tracking. */
const subForm = document.getElementById("submit-form");
if (subForm) {
  const API = CONFIG.tipsApi && /^https:\/\//.test(CONFIG.tipsApi) ? CONFIG.tipsApi.replace(/\/$/, "") : "";
  document.querySelectorAll("[data-submit-mail]").forEach(e => { e.textContent = CONFIG.emailSubmit; e.href = "mailto:" + CONFIG.emailSubmit; });
  const gf = document.getElementById("gform");
  if (gf && CONFIG.submitForm && okUrl(CONFIG.submitForm)) { gf.hidden = false; gf.querySelector("a").href = CONFIG.submitForm; }
  const $ = s => subForm.querySelector(s), byId = id => document.getElementById(id), linksEl = $("#sb-links"), KEY = "submitDraft", MINE = "myTips";
  const started = Date.now();
  const TIPS = {
    "Competitive / tournament": ["e.g. Team Japan wins the TWC 2026", "Name the tournament, the stage and the result. A link to the bracket or the VOD is perfect."],
    "Record / top play": ["e.g. New pp record by …", "Give the pp, the accuracy, the mods and the map. Link the score or the replay."],
    "Game update": ["e.g. New osu!(lazer) release brings …", "What changes for players? Link the changelog or the news post."],
    "Mapping": ["e.g. Huge collab map gets ranked", "Name the map, the mappers and why it stands out. Link the beatmap page."],
    "Community / art / events": ["e.g. A LAN event is coming to …", "Who is behind it, when and where (online or IRL)? Link the post or the website."],
    "Other": ["e.g. Something cool happened…", "Tell us what happened and why the community would care."]
  };
  const CAT_KEYS = {tournament: "Competitive / tournament", record: "Record / top play", update: "Game update", mapping: "Mapping", community: "Community / art / events", other: "Other"};
  const cat = () => (subForm.querySelector('[name="category"]:checked') || {}).value || "Other";
  const showCat = () => { const t = TIPS[cat()]; $("#s_title").placeholder = t[0]; byId("sb-cat-tip").textContent = t[1]; };
  const counts = () => subForm.querySelectorAll(".sb-count").forEach(c => { const f = byId(c.dataset.for); c.textContent = `${f.value.length} / ${f.maxLength}`; c.classList.toggle("warn", f.value.length > f.maxLength * .9); });
  const addLink = (val = "") => { const n = linksEl.children.length; if (n >= 3) return; linksEl.insertAdjacentHTML("beforeend", `<div class="sb-link"><input name="link" type="url" inputmode="url" placeholder="https://" aria-label="Source link ${n + 1}"><button type="button" class="sb-del" aria-label="Remove this link">✕</button></div>`); linksEl.lastElementChild.querySelector("input").value = val; byId("sb-add-link").hidden = linksEl.children.length >= 3; };
  linksEl.addEventListener("click", e => { const d = e.target.closest(".sb-del"); if (d) { d.parentElement.remove(); byId("sb-add-link").hidden = false; save(); } });
  byId("sb-add-link").onclick = () => { addLink(); linksEl.lastElementChild.querySelector("input").focus(); };

  /* draft kept in this browser only, until the tip is sent */
  const data = () => ({category: cat(), title: $("#s_title").value, details: $("#s_details").value, when: $("#s_when").value, mode: $("#s_mode").value,
    links: [...subForm.querySelectorAll('[name="link"]')].map(i => i.value.trim()).filter(Boolean), name: $("#s_name").value, contact: $("#s_contact").value,
    credit: $('[name="credit"]').checked, involved: $('[name="involved"]').checked});
  const save = () => { try { localStorage.setItem(KEY, JSON.stringify(data())); } catch (e) {} };
  const fill = d => {
    const r = subForm.querySelector(`[name="category"][value="${CSS.escape(d.category || "")}"]`); if (r) r.checked = true;
    for (const k of ["title", "details", "when", "mode", "name", "contact"]) if (d[k] != null) $(`[name="${k}"]`).value = d[k];
    if (d.credit != null) $('[name="credit"]').checked = d.credit; if (d.involved != null) $('[name="involved"]').checked = d.involved;
    const ls = d.links || []; linksEl.querySelector("input").value = ls[0] || ""; ls.slice(1).forEach(l => addLink(l));
  };
  try { const d = JSON.parse(localStorage.getItem(KEY) || "null"); if (d) fill(d); } catch (e) {}
  const params = new URLSearchParams(location.search);
  const qc = CAT_KEYS[params.get("cat")]; if (qc) subForm.querySelector(`[name="category"][value="${qc}"]`).checked = true;
  $("#s_when").max = new Date().toISOString().slice(0, 10);
  subForm.addEventListener("input", e => { if (e.target.type !== "file") { counts(); save(); } });
  subForm.addEventListener("change", e => { if (e.target.type !== "file") { showCat(); save(); } });
  showCat(); counts();

  /* screenshot (direct sending only): big pictures are made smaller in the browser before sending */
  let shot = null;
  const kb = n => n > 1048576 ? (n / 1048576).toFixed(1) + " MB" : Math.round(n / 1024) + " KB";
  const shrink = file => new Promise((res, rej) => {
    if (file.type === "image/gif") return file.size <= 8e6 ? res(file) : rej(new Error("This GIF is too big (8 MB maximum)."));
    const img = new Image(), u = URL.createObjectURL(file);
    img.onload = () => {
      const k = Math.min(1, 1920 / Math.max(img.width, img.height));
      if (k === 1 && file.size <= 1.5e6) { URL.revokeObjectURL(u); return res(file); }
      const c = document.createElement("canvas"); c.width = Math.round(img.width * k); c.height = Math.round(img.height * k);
      c.getContext("2d").drawImage(img, 0, 0, c.width, c.height); URL.revokeObjectURL(u);
      c.toBlob(b => b ? res(new File([b], "screenshot.jpg", {type: "image/jpeg"})) : rej(new Error("Could not read this picture.")), "image/jpeg", .85);
    };
    img.onerror = () => { URL.revokeObjectURL(u); rej(new Error("Could not read this picture.")); };
    img.src = u;
  });
  const setShot = async file => {
    byId("e_image").textContent = "";
    if (!file) { shot = null; byId("sb-prev").hidden = true; $("#s_image").value = ""; return; }
    if (!/^image\/(png|jpeg|webp|gif)$/.test(file.type)) { byId("e_image").textContent = "Choose a PNG, JPG, WEBP or GIF picture."; return; }
    if (file.size > 25e6) { byId("e_image").textContent = "This picture is too big (25 MB maximum before compression)."; return; }
    try { shot = await shrink(file); } catch (e) { byId("e_image").textContent = e.message; return; }
    const pv = byId("sb-prev"); pv.hidden = false; pv.querySelector("img").src = URL.createObjectURL(shot);
    byId("sb-prev-name").textContent = file.name; byId("sb-prev-size").textContent = kb(shot.size) + (shot !== file ? ` (was ${kb(file.size)})` : "");
  };
  if (API) {
    byId("sb-shot").hidden = false; byId("sb-go").textContent = "Send my tip";
    byId("sb-how").innerHTML = "Your tip goes straight to the team, no email needed. You get a tracking code to follow it. Your draft is kept in this browser until you send it.";
    $("#s_image").onchange = e => setShot(e.target.files[0]);
    byId("sb-img-del").onclick = () => setShot(null);
    const drop = subForm.querySelector(".sb-drop");
    ["dragenter", "dragover"].forEach(t => drop.addEventListener(t, e => { e.preventDefault(); drop.classList.add("over"); }));
    ["dragleave", "drop"].forEach(t => drop.addEventListener(t, e => { e.preventDefault(); drop.classList.remove("over"); }));
    drop.addEventListener("drop", e => { const f = e.dataTransfer.files[0]; if (f) setShot(f); });
  }

  const err = (id, msg) => { const el = byId("e_" + id); el.textContent = msg; const f = id === "link" ? null : byId("s_" + id); if (f) f.setAttribute("aria-invalid", msg ? "true" : "false"); return !msg; };
  const check = () => {
    const d = data(); let ok = true, first = null;
    const t = d.title.trim(), x = d.details.trim();
    if (!err("title", !t ? "Give your tip a title." : t.length < 8 ? "A bit longer, please (8 characters minimum)." : "")) { ok = false; first = first || "s_title"; }
    if (!err("details", !x ? "Tell us what happened." : x.length < 30 ? `A few more words, please (${30 - x.length} more characters).` : "")) { ok = false; first = first || "s_details"; }
    const bad = d.links.find(l => !/^https?:\/\/[^\s.]+\.[^\s]+$/i.test(l));
    if (!err("link", bad ? "This link does not look right. It should start with https://" : "")) { ok = false; first = first || "sb-links"; }
    if (first) { const f = byId(first); (f.tagName === "DIV" ? f.querySelector("input") : f).focus(); }
    return ok ? d : null;
  };
  const text = d => [`Category: ${d.category}${d.mode ? " · " + d.mode : ""}`, d.when ? `When: ${d.when}` : "", "", "What happened:", d.details.trim(), "",
    `Sources:${d.links.length ? "\n" + d.links.map(l => "- " + l).join("\n") : " -"}`, "",
    `From: ${d.name.trim() || "anonymous"}${d.contact.trim() ? " (" + d.contact.trim() + ")" : ""}`,
    `Credit me if used: ${d.credit ? "yes" : "no"}${d.involved ? "\nI am involved in this news." : ""}`, "", "Sent from osu-news.com/submit"].filter((l, i, a) => l !== "" || a[i - 1] !== "").join("\n");
  let last = "";
  const byMail = d => {
    last = `${d.title.trim()}\n\n${text(d)}`;
    location.href = `mailto:${CONFIG.emailSubmit}?subject=${encodeURIComponent("[News tip] " + d.title.trim())}&body=${encodeURIComponent(text(d))}`;
    const done = byId("submit-done"); done.hidden = false; done.focus();
    try { localStorage.removeItem(KEY); } catch (e) {}
  };
  const mine = () => { try { return JSON.parse(localStorage.getItem(MINE) || "[]"); } catch (e) { return []; } };
  const direct = async d => {
    const go = byId("sb-go"), es = byId("e_send"); es.innerHTML = ""; go.disabled = true; go.textContent = "Sending…";
    const fd = new FormData();
    for (const k of ["category", "title", "details", "when", "mode", "name", "contact"]) fd.append(k, String(d[k]).trim());
    d.links.forEach(l => fd.append("link", l)); fd.append("credit", d.credit ? "yes" : "no"); fd.append("involved", d.involved ? "yes" : "no");
    fd.append("website", $("#s_website").value); fd.append("t", String(Date.now() - started));
    if (shot) fd.append("image", shot, shot.name);
    try {
      const r = await fetch(API + "/tip", {method: "POST", body: fd}); const j = await r.json().catch(() => ({}));
      if (!r.ok || !j.code) { if (r.status >= 500 || !j.error) throw new Error("down"); es.textContent = j.error; return; }
      try { localStorage.setItem(MINE, JSON.stringify([{code: j.code, title: d.title.trim(), date: new Date().toISOString().slice(0, 10)}, ...mine()].slice(0, 20))); localStorage.removeItem(KEY); } catch (e) {}
      byId("sent-code").textContent = j.code; const done = byId("sent-done"); done.hidden = false; done.focus(); drawMine();
    } catch (e) {
      es.innerHTML = 'Our sending service did not answer. <button type="button" class="sb-mailbtn">Send it by email instead</button>';
      es.querySelector("button").onclick = () => byMail(d);
    } finally { go.disabled = false; go.textContent = "Send my tip"; }
  };
  subForm.onsubmit = e => { e.preventDefault(); const d = check(); if (!d) return; if (API) direct(d); else byMail(d); };
  const copy = (btn, txt, label) => (navigator.clipboard ? navigator.clipboard.writeText(txt) : Promise.reject()).then(() => { btn.textContent = "Copied"; setTimeout(() => btn.textContent = label, 1600); });
  byId("sb-copy").onclick = e => { const b = e.currentTarget; copy(b, last, "Copy my tip").catch(() => { b.textContent = "Select and copy the text below"; b.insertAdjacentHTML("afterend", `<textarea class="sb-raw" rows="6" readonly>${esc(last)}</textarea>`); }); };
  byId("sb-copy-code").onclick = e => copy(e.currentTarget, byId("sent-code").textContent, "Copy").catch(() => {});
  const reset = () => { subForm.reset(); [...linksEl.children].slice(1).forEach(x => x.remove()); byId("sb-add-link").hidden = false; ["title", "details", "link"].forEach(k => err(k, "")); byId("e_send").textContent = ""; setShot(null); try { localStorage.removeItem(KEY); } catch (e) {} showCat(); counts(); };
  byId("sb-clear").onclick = () => { if (confirm("Clear the whole form?")) reset(); };
  const again = () => { reset(); byId("submit-done").hidden = true; byId("sent-done").hidden = true; $("#s_title").focus(); };
  byId("sb-new").onclick = again; byId("sb-new2").onclick = again;

  /* tracking: a tip goes Received → Being checked → Used (or Not used this time) */
  const STEPS = [["received", "Received"], ["checking", "Being checked"], ["used", "Used"]];
  const statusCard = t => {
    const idx = t.status === "not_used" ? 2 : STEPS.findIndex(s => s[0] === t.status);
    const steps = STEPS.map(([k, l], i) => `<li class="${i < idx ? "done" : i === idx ? "cur" : ""}${t.status === "not_used" && i === 2 ? " no" : ""}">${t.status === "not_used" && i === 2 ? "Not used this time" : l}</li>`).join("");
    const msg = t.status === "used" ? (t.episode ? `Your tip is in the episode of <b>${fmt(t.episode)}</b>. Thank you.` : "Your tip was used. Thank you.")
      : t.status === "not_used" ? "We could not use this one, but thank you. Keep them coming." : t.status === "checking" ? "The team is checking your tip right now." : "The team got your tip and will look at it soon.";
    return `<div class="sb-status"><div class="sb-status-top"><b>${esc(t.code)}</b><span>${esc(t.title)}</span></div><ol class="sb-steps-bar">${steps}</ol><p>${msg}</p></div>`;
  };
  const track = async code => {
    const out = byId("track-result"); code = code.trim().toUpperCase();
    if (!/^ON-[A-Z0-9]{6}$/.test(code)) { out.innerHTML = '<p class="sb-err">A code looks like ON-AB12CD.</p>'; return; }
    out.innerHTML = '<p class="hint">Checking…</p>';
    try { const r = await fetch(`${API}/status?code=${encodeURIComponent(code)}`); const j = await r.json(); out.innerHTML = r.ok ? statusCard(j) : `<p class="sb-err">${esc(j.error || "Not found.")}</p>`; }
    catch (e) { out.innerHTML = '<p class="sb-err">Could not check right now. Try again in a moment.</p>'; }
  };
  const drawMine = async () => {
    const box = byId("my-tips"), list = mine().slice(0, 8); if (!list.length) { box.innerHTML = ""; return; }
    box.innerHTML = `<h3>Your tips from this browser</h3><div class="sb-mine">${list.map(t => `<button type="button" class="sb-mine-row" data-code="${esc(t.code)}"><b>${esc(t.code)}</b><span>${esc(t.title)}</span><em data-st="${esc(t.code)}">…</em></button>`).join("")}</div>`;
    box.querySelectorAll("[data-code]").forEach(b => b.onclick = () => { byId("track-code").value = b.dataset.code; track(b.dataset.code); });
    await Promise.all(list.map(t => fetch(`${API}/status?code=${encodeURIComponent(t.code)}`).then(r => r.ok ? r.json() : null).catch(() => null).then(j => {
      const el = box.querySelector(`[data-st="${CSS.escape(t.code)}"]`); if (el) { el.textContent = j ? j.label : "unknown"; el.className = "st-" + (j ? j.status : "x"); }
    })));
  };
  /* wall of scouts */
  const wall = async () => {
    try {
      const j = await fetch(API + "/wall").then(r => r.json()); const el = byId("scouts-list"); byId("scouts").hidden = false;
      const cls = t => t === "Elite scout" ? "t3" : t === "Super scout" ? "t2" : "t1";
      el.innerHTML = (j.scouts || []).length ? `<div class="sb-scouts">${j.scouts.map((s, i) => `<div class="sb-scout ${cls(s.tier)}"><span class="sb-rank">${i + 1}</span><span class="sb-scout-main"><b>${esc(s.name)}</b><small>${esc(s.tier)} · ${s.count} tip${s.count > 1 ? "s" : ""} used</small></span></div>`).join("")}</div>`
        : `<p class="sb-empty">No scout yet. Your tip could be the first one on this wall.</p>`;
    } catch (e) {}
  };
  if (API) {
    byId("track").hidden = false;
    byId("track-form").onsubmit = e => { e.preventDefault(); track(byId("track-code").value); };
    drawMine(); wall();
    const tc = params.get("track"); if (tc) { byId("track-code").value = tc; track(tc); byId("track").scrollIntoView(); }
  }
}

/* ---------- Weekly newsletter sign-up (Buttondown) ---------- */
document.querySelectorAll("[data-newsletter]").forEach(box => {
  if (!CONFIG.buttondown) { box.hidden = true; return; }
  box.hidden = false;
  box.innerHTML = `<h2>The week in your inbox</h2><p>Every Monday, the episode and all the news of the week by email. Free, one email per week, unsubscribe in one click.</p>
    <form class="nl-form" action="https://buttondown.com/api/emails/embed-subscribe/${encodeURIComponent(CONFIG.buttondown)}" method="post" target="nl-popup"><label class="sr" for="nl-email">Your email</label><input id="nl-email" type="email" name="email" placeholder="you@example.com" required autocomplete="email"><input type="hidden" name="tag" value="site"><button class="btn small" type="submit">Subscribe</button></form><p class="nl-done" hidden>Almost done: check your inbox and confirm your subscription.</p>`;
  box.querySelector("form").addEventListener("submit", () => { window.open("about:blank", "nl-popup", "width=520,height=640"); setTimeout(() => { box.querySelector(".nl-done").hidden = false; }, 400); });
});

/* ---------- Phone notifications (OneSignal) ---------- */
if (CONFIG.onesignalAppId && page !== "admin.html" && location.protocol === "https:") {
  window.OneSignalDeferred = window.OneSignalDeferred || [];
  const sdk = document.createElement("script"); sdk.src = "https://cdn.onesignal.com/sdks/web/v16/OneSignalSDK.page.js"; sdk.defer = true; document.head.append(sdk);
  const pushBtns = () => document.querySelectorAll("[data-push]");
  OneSignalDeferred.push(async OneSignal => {
    await OneSignal.init({appId: CONFIG.onesignalAppId, ...(CONFIG.onesignalSafariId ? {safari_web_id: CONFIG.onesignalSafariId} : {}), serviceWorkerPath: "push/onesignal/OneSignalSDKWorker.js", serviceWorkerParam: {scope: "/push/onesignal/"}, allowLocalhostAsSecureOrigin: true});
    const draw = () => { const on = OneSignal.User.PushSubscription.optedIn; pushBtns().forEach(b => { b.hidden = false; b.textContent = on ? "Notifications on (turn off)" : "Get notifications"; }); };
    pushBtns().forEach(b => b.onclick = async () => {
      if (isIOS && !isStandalone()) { setSheet(false); iosHelp.querySelector("h2").textContent = "Install the app first"; iosHelp.showModal(); return; }
      if (OneSignal.User.PushSubscription.optedIn) await OneSignal.User.PushSubscription.optOut();
      else { await OneSignal.Notifications.requestPermission(); await OneSignal.User.PushSubscription.optIn(); }
      draw();
    });
    OneSignal.User.PushSubscription.addEventListener("change", draw);
    draw();
  });
}

/* ---------- Tab bar / menu: dot on News and Articles when there is something new ---------- */
if (page !== "admin.html") Promise.all([loadNews().catch(() => []), loadArticles().catch(() => [])]).then(([n, a]) => {
  const dot = (href, count) => { if (!count) return; document.querySelectorAll(`header nav a[href="${href}"], .tabbar a[href="${href}"], .sheet a[href="${href}"]`).forEach(l => { if (!l.querySelector(".new-dot")) l.insertAdjacentHTML("beforeend", `<span class="new-dot" title="${count} new">${count}</span>`); }); };
  if (page === "news.html") markRead("news", n.map(x => x._id)); // the News page shows every news in full
  if (/\/article(\.html)?$/.test(location.pathname)) { /* the article page (its data-page is articles.html) */ const id = new URLSearchParams(location.search).get("id"); if (id) markRead("articles", [id]); }
  const left = (type, list, key) => { const r = readIds(type); return list.filter(x => x._new && !r.includes(x[key])).length; };
  dot("news", left("news", n, "_id")); dot("articles", left("articles", a, "id"));
});

/* ---------- Rankings page ----------
   data/rankings/<date>.json: weekly performance rankings (.github/scripts/rankings.py)
   data/owc/<year>.json: OWC teams and players (edited by hand) + data/rankings/owc-<year>.json: their rank, pp and avatar (.github/scripts/owc_rosters.py) */
const rkEl = document.getElementById("rankings");
if (rkEl) (async () => {
  const v = "?v=" + Date.now(), get = u => fetch(u + v).then(r => r.ok ? r.json() : null).catch(() => null);
  const names = (await get("data/rankings/index.json")) || [];
  const d = names.length ? await get(`data/rankings/${names[names.length - 1]}`) : null;
  const owcFiles = ((await get("data/owc/index.json")) || []).filter(n => /^\d{4}\.json$/.test(n)).sort();
  const owcYear = owcFiles.length ? owcFiles[owcFiles.length - 1].slice(0, 4) : null;
  const [owc, owcStats] = owcYear ? await Promise.all([get(`data/owc/${owcYear}.json`), get(`data/rankings/owc-${owcYear}.json`)]) : [null, null];
  const owcEvent = owc && owc.event ? await get(`data/events/${owc.event}.json`) : null;

  const label = k => k === "global" ? "Global" : regionName(k);
  const prof = (id, name) => id ? `<a href="https://osu.ppy.sh/users/${encodeURIComponent(id)}" target="_blank" rel="noopener">${esc(name)}</a>` : `<span>${esc(name)}</span>`;
  const TABS = [["perf", "Performance"], ["owc", owc ? `OWC ${owcYear} rosters` : ""], ["climbers", "Climbers"], ["plays", "Top plays"]].filter(t => t[1]);
  let tab = (location.hash.slice(1) && TABS.some(t => t[0] === location.hash.slice(1))) ? location.hash.slice(1) : "perf";
  let list = d ? Object.keys(d.lists)[0] : null, q = "", sort = "place", owcQ = "";

  /* --- Performance: podium + table --- */
  const perf = () => {
    if (!d) return empty("The first rankings will appear after the next weekly update.");
    const rows = d.lists[list].filter(p => !q || p.name.toLowerCase().includes(q));
    const podium = q ? "" : `<div class="rk-podium">${d.lists[list].slice(0, 3).map(p => `<div class="rk-pod p${p.r}">
      <span class="rk-pod-n">#${p.r}</span>${avatar(p.id, null, 72)}<h3>${flagImg(p.cc)}${prof(p.id, p.name)}</h3>
      <p class="rk-pod-pp">${num(Math.round(p.pp))}<small>pp</small></p><p class="rk-pod-meta">${p.acc ? p.acc.toFixed(2) + "% acc" : ""}${list !== "global" && p.g ? ` · #${num(p.g)} global` : ""}</p>${arrow(p.d, p.new)}</div>`).join("")}</div>`;
    const body = rows.filter(p => q || p.r > 3).map(p => `<div class="rk-line"><span class="rk-n">#${p.r}</span>${arrow(p.d, p.new)}<span class="rk-who">${avatar(p.id, null, 30)}${flagImg(p.cc)}${prof(p.id, p.name)}${list !== "global" && p.g ? `<small>#${num(p.g)} global</small>` : ""}</span><span class="rk-acc">${p.acc ? p.acc.toFixed(2) + "%" : ""}</span><span class="rk-pp">${num(Math.round(p.pp))}pp</span></div>`).join("");
    return `<div class="rk-bar"><div class="rk-chips" role="tablist" aria-label="Ranking">${Object.keys(d.lists).map(k => `<button class="chip rk-c" type="button" data-l="${esc(k)}" aria-pressed="${k === list}">${k === "global" ? '<svg class="i" viewBox="0 0 24 24" aria-hidden="true"><circle cx="12" cy="12" r="10" /><path d="M12 2a14.5 14.5 0 0 0 0 20 14.5 14.5 0 0 0 0-20" /><path d="M2 12h20" /></svg>' : flagImg(k)}${esc(label(k))}</button>`).join("")}</div>
      <input class="rk-search" type="search" placeholder="Find a player" aria-label="Find a player" value="${esc(q)}"></div>
      ${podium}<div class="rk-head"><span>Rank</span><span>Change</span><span>Player</span><span>Accuracy</span><span>Performance</span></div><div class="rk-lines">${body || empty("No player matches your search.")}</div>`;
  };

  /* --- OWC rosters --- */
  const owcView = () => {
    const st = {}; for (const t of (owcStats && owcStats.teams) || []) st[t.cc] = t.players;
    const res = {}, capt = {};
    for (const r of (owcEvent && owcEvent.results) || []) { const cc = ccOfName(r.name); if (cc) { res[cc] = String(r.place).replace(/\D/g, ""); const m = /^([^,(]+)\s*\(captain\)/i.exec(r.note || ""); if (m) capt[cc] = m[1].trim().toLowerCase(); } }
    let teams = owc.teams.map(t => {
      const ps = (st[t.cc] || t.players.map(n => ({name: n, listed: n}))).map(p => ({...p, cap: capt[t.cc] && (p.listed || p.name).toLowerCase() === capt[t.cc]}));
      const ranked = ps.filter(p => p.rank).sort((a, b) => a.rank - b.rank);
      const top4 = ranked.slice(0, 4), avg = top4.length ? Math.round(top4.reduce((s, p) => s + p.rank, 0) / top4.length) : null;
      return {...t, players: [...ranked, ...ps.filter(p => !p.rank)], avg, best: ranked[0] ? ranked[0].rank : null, place: res[t.cc] ? +res[t.cc] : null, name: regionName(t.cc)};
    });
    const total = teams.reduce((s, t) => s + t.players.length, 0);
    if (owcQ) teams = teams.filter(t => t.name.toLowerCase().includes(owcQ) || t.players.some(p => (p.name || "").toLowerCase().includes(owcQ) || (p.listed || "").toLowerCase().includes(owcQ)));
    const by = {place: (a, b) => (a.place || 99) - (b.place || 99) || (a.avg || 1e9) - (b.avg || 1e9), avg: (a, b) => (a.avg || 1e9) - (b.avg || 1e9), best: (a, b) => (a.best || 1e9) - (b.best || 1e9), az: (a, b) => a.name.localeCompare(b.name)};
    teams.sort(by[sort]);
    const champ = owc.teams.find(t => res[t.cc] === "1");
    const medal = p => p === 1 ? '<span class="owc-medal gold">Champion</span>' : p === 2 ? '<span class="owc-medal silver">2nd place</span>' : p === 3 ? '<span class="owc-medal bronze">3rd place</span>' : "";
    const card = t => `<article class="owc-team${t.place && t.place <= 3 ? " top" + t.place : ""}"><div class="owc-head">${flagImg(t.cc, "flg big")}<div><h3>${esc(t.name)}</h3><p>${t.avg ? `Team average <b>#${num(t.avg)}</b>` : `${t.players.length} players`}</p></div>${medal(t.place)}</div>
      <ol>${t.players.map(p => `<li>${avatar(p.id, p.avatar, 30)}<span class="owc-name"><span class="owc-n">${prof(p.id, p.name || p.listed)}${p.cap ? '<span class="owc-cap" title="Captain">C</span>' : ""}</span><small>${p.rank ? `${num(Math.round(p.pp || 0))}pp${p.crank ? ` · #${num(p.crank)} ${esc(t.cc)}` : ""}` : "rank not available yet"}</small></span>${p.rank ? `<span class="owc-r"><b>#${num(p.rank)}</b>${arrow(p.prev ? p.prev - p.rank : null)}</span>` : '<span class="owc-r"><b class="muted">—</b></span>'}</li>`).join("")}</ol></article>`;
    return `<div class="owc-hero">${champ ? `<div class="owc-champ">${flagImg(champ.cc, "flg big")}<div><small>osu! World Cup ${owcYear} champion</small><strong>${esc(regionName(champ.cc))}</strong></div></div>` : ""}
      <div class="owc-facts"><span><b>${owc.teams.length}</b> nations</span><span><b>${total}</b> players</span><span>${owcStats ? `Ranks updated ${fmt(owcStats.date)}${owcStats.previous ? ` · arrows since ${fmt(owcStats.previous)}` : ""}` : "Ranks, pp and avatars appear after the next weekly update"}</span></div></div>
      <div class="rk-bar"><label class="owc-sort">Sort by <select id="owc-sort">${[["place", "Final placement"], ["avg", "Team average rank"], ["best", "Best player"], ["az", "Country (A–Z)"]].map(([k, l]) => `<option value="${k}"${k === sort ? " selected" : ""}>${l}</option>`).join("")}</select></label>
      <input class="rk-search" id="owc-q" type="search" placeholder="Find a country or a player" aria-label="Find a country or a player" value="${esc(owcQ)}"></div>
      <div class="owc-grid">${teams.map(card).join("") || empty("No team matches your search.")}</div>`;
  };

  /* --- Climbers and top plays --- */
  const climbers = () => d && (d.climbers || []).length ? `<p class="hint">Biggest jumps in the global top 200, compared with ${fmt(d.previous)}.</p><div class="rk-climb">${d.climbers.map(c => `<a class="rk-cl" href="https://osu.ppy.sh/users/${encodeURIComponent(c.id)}" target="_blank" rel="noopener">${avatar(c.id, null, 48)}<span><strong>${flagImg(c.cc)}${esc(c.name)}</strong><small>#${num(c.from)} → #${num(c.to)}${c.gain ? ` · +${num(Math.round(c.gain))}pp` : ""}</small></span>${arrow(c.from - c.to)}</a>`).join("")}</div>` : empty("Climbers appear from the second weekly update, once there is a previous week to compare with.");
  const plays = () => d && (d.plays || []).length ? `<div class="rk-plays">${d.plays.map((s, i) => `<a class="rk-play" href="${esc(s.url)}" target="_blank" rel="noopener"><span class="rk-play-n">${i + 1}</span>${avatar(s.uid, null, 44)}<span class="rk-play-main"><strong>${esc(s.title)} <small>[${esc(s.version)}]</small></strong><small>${flagImg(s.cc)}${esc(s.name)} · ${esc(s.artist)}</small></span><span class="rk-play-stats"><b>${num(Math.round(s.pp))}pp</b><small>${s.mods && s.mods.length ? "+" + s.mods.map(esc).join("") + " · " : ""}${s.acc}% · ${s.fc ? "FC" : s.miss + " miss"}</small></span></a>`).join("")}</div>` : empty("No top play this week yet.");

  const draw = () => {
    rkEl.innerHTML = `<p class="hint">${d ? `osu! standard · updated ${fmt(d.date)}${d.previous ? ` · arrows show the change since ${fmt(d.previous)}` : " · arrows appear from the next weekly update"}` : ""}</p>
      <div class="rk-tabs" role="tablist">${TABS.map(([k, l]) => `<button class="rk-tab" role="tab" type="button" data-tab="${k}" aria-selected="${k === tab}">${esc(l)}</button>`).join("")}</div>
      <div class="rk-panel">${tab === "perf" ? perf() : tab === "owc" ? owcView() : tab === "climbers" ? climbers() : plays()}</div>`;
    rkEl.querySelectorAll("[data-tab]").forEach(b => b.onclick = () => { tab = b.dataset.tab; history.replaceState(null, "", "#" + tab); draw(); });
    rkEl.querySelectorAll("[data-l]").forEach(b => b.onclick = () => { list = b.dataset.l; draw(); });
    const s = rkEl.querySelector(".rk-search:not(#owc-q)"); if (s) s.oninput = e => { q = e.target.value.trim().toLowerCase(); const pos = e.target.selectionStart; draw(); const n = rkEl.querySelector(".rk-search:not(#owc-q)"); n.focus(); n.setSelectionRange(pos, pos); };
    const os = rkEl.querySelector("#owc-sort"); if (os) os.onchange = e => { sort = e.target.value; draw(); };
    const oq = rkEl.querySelector("#owc-q"); if (oq) oq.oninput = e => { owcQ = e.target.value.trim().toLowerCase(); const pos = e.target.selectionStart; draw(); const n = rkEl.querySelector("#owc-q"); n.focus(); n.setSelectionRange(pos, pos); };
  };
  draw();
})().catch(() => fail(rkEl));

/* ---------- Featured Artists page ----------
   data/artists/artists.json: every osu! Featured Artist (.github/scripts/featured_artists.py, every Wednesday) */
const faEl = document.getElementById("artists");
if (faEl) (async () => {
  const d = await fetch("data/artists/artists.json?v=" + Date.now()).then(r => r.ok ? r.json() : null).catch(() => null);
  if (!d || !(d.artists || []).length) { faEl.innerHTML = empty("The artist list appears after the first weekly update."); return; }
  const DAY = 864e5, now = Date.now();
  const all = d.artists.map(a => ({...a, _new: !!(a.added && now - Date.parse(a.added) < 30 * DAY)}));
  let fresh = all.filter(a => a._new), freshTitle = "New this month";
  if (!fresh.length) { fresh = all.filter(a => a.osu_new); freshTitle = "New on osu!"; fresh.forEach(a => a._new = true); }
  fresh.sort((a, b) => (b.added || "").localeCompare(a.added || "") || b.id - a.id);
  const gCount = {}; all.forEach(a => (a.genres || []).forEach(g => gCount[g] = (gCount[g] || 0) + 1));
  const genres = Object.keys(gCount).sort((a, b) => gCount[b] - gCount[a]);
  const labels = [...new Set(all.filter(a => a.label).map(a => a.label.name))].sort();
  const LINK = {spotify: "Spotify", youtube: "YouTube", soundcloud: "SoundCloud", bandcamp: "Bandcamp", twitter: "X", website: "Website", apple: "Apple Music", applemusic: "Apple Music", tiktok: "TikTok", instagram: "Instagram", twitch: "Twitch", facebook: "Facebook", patreon: "Patreon"};
  const ORDER = ["spotify", "youtube", "soundcloud", "bandcamp", "apple", "applemusic", "website", "twitter"];
  const linkList = a => Object.entries(a.links || {}).filter(([, u]) => okUrl(u)).sort((x, y) => ((ORDER.indexOf(x[0]) + 1) || 99) - ((ORDER.indexOf(y[0]) + 1) || 99));
  const pills = (a, max) => linkList(a).slice(0, max).map(([k, u]) => `<a class="fa-link fa-${esc(k)}" href="${esc(u)}" target="_blank" rel="noopener">${esc(LINK[k] || k[0].toUpperCase() + k.slice(1))}</a>`).join("");
  const osuUrl = a => `https://osu.ppy.sh/beatmaps/artists/${a.id}`;
  const maps = a => `https://osu.ppy.sh/beatmapsets?q=featured_artist%3D${a.id}`;
  const tr = n => `${num(n || 0)} track${n === 1 ? "" : "s"}`;
  const gTags = a => (a.genres || []).length ? `<span class="fa-genres">${a.genres.map(g => `<span>${esc(g)}</span>`).join("")}</span>` : "";
  const img = (u, cls) => u && okUrl(u) ? `<img class="${cls}" src="${esc(u)}" alt="" loading="lazy" onerror="this.style.visibility='hidden'">` : `<span class="${cls}"></span>`;

  const spot = a => `<article class="fa-spot" id="a${a.id}">
    <div class="fa-spot-bg">${img(a.header || a.cover, "fa-spot-img")}</div>
    <div class="fa-spot-body">${img(a.cover, "fa-spot-pic")}
      <div class="fa-spot-main">${NEW_BADGE}<h3><a href="${osuUrl(a)}" target="_blank" rel="noopener">${esc(a.name)}</a></h3>
        <p class="fa-meta">${tr(a.tracks)}${a.albums ? ` · ${a.albums} album${a.albums > 1 ? "s" : ""}` : ""}${a.added ? ` · added ${fmt(a.added)}` : ""}${a.label ? ` · ${esc(a.label.name)}` : ""}</p>
        ${gTags(a)}${a.bio ? `<p class="fa-bio">${esc(a.bio)}</p>` : ""}
        <div class="fa-links"><a class="fa-link fa-osu" href="${maps(a)}" target="_blank" rel="noopener">Beatmaps</a>${pills(a, 4)}</div></div></div></article>`;

  const card = a => `<article class="fa-card${a._new ? " is-new" : ""}" id="a${a.id}">
    <a class="fa-pic" href="${osuUrl(a)}" target="_blank" rel="noopener" aria-label="${esc(a.name)} on osu!">${img(a.cover, "fa-img")}${a._new ? NEW_BADGE : ""}${a.label && a.label.icon && okUrl(a.label.icon) ? `<img class="fa-label" src="${esc(a.label.icon)}" alt="${esc(a.label.name)}" title="${esc(a.label.name)}" loading="lazy">` : ""}</a>
    <div class="fa-body"><h3><a href="${osuUrl(a)}" target="_blank" rel="noopener">${esc(a.name)}</a></h3>
      <p class="fa-meta">${tr(a.tracks)}${a.label ? ` · ${esc(a.label.name)}` : ""}</p>${gTags(a)}
      <div class="fa-links"><a class="fa-link fa-osu" href="${maps(a)}" target="_blank" rel="noopener">Maps</a>${pills(a, 3)}</div></div></article>`;

  let q = "", genre = "", label = "", sort = "az", shown = 60;
  const SORTS = [["az", "Name (A–Z)"], ["new", "Newest first"], ["tracks", "Most tracks"]];
  const list = () => {
    let r = all.filter(a => (!genre || (a.genres || []).includes(genre)) && (!label || (a.label && a.label.name === label)) && (!q || a.name.toLowerCase().includes(q) || (a.genres || []).some(g => g.toLowerCase().includes(q))));
    const by = {az: (a, b) => a.name.localeCompare(b.name, "en", {sensitivity: "base", numeric: true}), new: (a, b) => b.id - a.id, tracks: (a, b) => (b.tracks || 0) - (a.tracks || 0) || a.name.localeCompare(b.name)};
    return r.sort(by[sort]);
  };
  const gridHtml = () => {
    const r = list();
    return `<p class="hint fa-found">${r.length === all.length ? `${num(r.length)} artists` : `${num(r.length)} of ${num(all.length)} artists`}</p>
      <div class="fa-grid">${r.slice(0, shown).map(card).join("") || empty("No artist matches your search.")}</div>
      ${r.length > shown ? `<button class="btn fa-more" type="button">Show more artists (${num(r.length - shown)} left)</button>` : ""}`;
  };
  faEl.innerHTML = `<div class="fa-facts"><span><b>${num(d.count)}</b> artists</span><span><b>${num(d.tracks)}</b> licensed tracks</span><span><b>${genres.length}</b> genres</span><span>Updated ${fmt(d.date)}</span></div>
    ${fresh.length ? `<section class="fa-new"><div class="ev-head"><h2>${freshTitle}</h2><span class="ev-count">${fresh.length}</span></div><div class="fa-spots">${fresh.slice(0, 6).map(spot).join("")}</div>${fresh.length > 6 ? `<p class="hint">And ${fresh.length - 6} more marked <b>New</b> in the list below.</p>` : ""}</section>` : ""}
    <section class="fa-all"><div class="ev-head"><h2>All artists</h2></div>
      <div class="rk-bar fa-tools"><input class="rk-search" id="fa-q" type="search" placeholder="Find an artist or a genre" aria-label="Find an artist or a genre">
        <label class="owc-sort">Sort by <select id="fa-sort">${SORTS.map(([k, l]) => `<option value="${k}">${l}</option>`).join("")}</select></label></div>
      <div class="rk-chips fa-chips" aria-label="Genre"><button class="chip" type="button" data-g="" aria-pressed="true">All genres</button>${genres.slice(0, 14).map(g => `<button class="chip" type="button" data-g="${esc(g)}" aria-pressed="false">${esc(g)} <small>${gCount[g]}</small></button>`).join("")}${labels.map(l => `<button class="chip fa-lab" type="button" data-lab="${esc(l)}" aria-pressed="false">Label: ${esc(l)}</button>`).join("")}</div>
      <div id="fa-grid"></div></section>`;
  const gridEl = faEl.querySelector("#fa-grid");
  const draw = () => { gridEl.innerHTML = gridHtml(); const m = gridEl.querySelector(".fa-more"); if (m) m.onclick = () => { shown += 60; draw(); }; };
  faEl.querySelector("#fa-q").oninput = e => { q = e.target.value.trim().toLowerCase(); shown = 60; draw(); };
  faEl.querySelector("#fa-sort").onchange = e => { sort = e.target.value; shown = 60; draw(); };
  faEl.querySelectorAll("[data-g]").forEach(b => b.onclick = () => { genre = b.dataset.g; faEl.querySelectorAll("[data-g]").forEach(x => x.setAttribute("aria-pressed", x === b)); shown = 60; draw(); });
  faEl.querySelectorAll("[data-lab]").forEach(b => b.onclick = () => { label = label === b.dataset.lab ? "" : b.dataset.lab; faEl.querySelectorAll("[data-lab]").forEach(x => x.setAttribute("aria-pressed", x.dataset.lab === label)); shown = 60; draw(); });
  draw();
  /* link from a news (artists#a123): show that artist and highlight it */
  const h = /^#a(\d+)$/.exec(location.hash);
  if (h) {
    let t = faEl.querySelector("#a" + h[1]);
    if (!t) { const i = list().findIndex(a => String(a.id) === h[1]); if (i >= 0) { shown = Math.ceil((i + 1) / 60) * 60; draw(); t = faEl.querySelector("#a" + h[1]); } }
    if (t) { t.classList.add("fa-hit"); setTimeout(() => t.scrollIntoView({behavior: "smooth", block: "center"}), 150); }
  }
})().catch(() => fail(faEl));

/* ---------- About page: numbers from the site's own data ---------- */
const abStats = document.getElementById("about-stats");
if (abStats) (async () => {
  const get = u => fetch(u + "?v=" + Date.now()).then(r => r.ok ? r.json() : null).catch(() => null);
  const [news, arts, evs, maps] = await Promise.all(["news", "articles", "events", "maps"].map(f => get(`data/${f}/index.json`)));
  const len = a => Array.isArray(a) ? a.length : null;
  const since = Date.parse((CONFIG.statsSince || "2026-11-28") + "T00:00:00Z");
  const vals = {weeks: Math.max(1, Math.ceil((Date.now() - since) / 6048e5)), news: len(news), articles: len(arts), events: len(evs), maps: len(maps)};
  abStats.querySelectorAll("[data-stat]").forEach(b => { const v = vals[b.dataset.stat]; if (v == null) { b.parentElement.remove(); return; }
    const end = v, t0 = performance.now(), reduce = matchMedia("(prefers-reduced-motion: reduce)").matches;
    const step = t => { const k = reduce ? 1 : Math.min(1, (t - t0) / 900); b.textContent = num(Math.round(end * (1 - Math.pow(1 - k, 3)))); if (k < 1) requestAnimationFrame(step); };
    requestAnimationFrame(step);
    const lab = b.nextElementSibling; if (v === 1 && lab && lab.dataset.one) lab.textContent = lab.dataset.one; });
})();

/* ---------- Legal page: highlight the section you are reading in the table of contents ---------- */
const lgToc = document.querySelector(".lg-toc");
if (lgToc && "IntersectionObserver" in window) {
  const links = [...lgToc.querySelectorAll("a")];
  const io = new IntersectionObserver(es => es.forEach(e => { if (e.isIntersecting) links.forEach(a => a.classList.toggle("on", a.getAttribute("href") === "#" + e.target.id)); }), {rootMargin: "-20% 0px -70% 0px"});
  document.querySelectorAll(".lg-sec").forEach(s => io.observe(s));
}

/* ---------- YouTube videos (data/videos/videos.json, from .github/scripts/videos_list.py) ----------
   Light player: only the thumbnail loads; the real YouTube player loads when you press play. */
const loadVideos = () => fetch("data/videos/videos.json?v=" + Date.now()).then(r => r.ok ? r.json() : []).catch(() => []);
const ytThumb = id => `https://i.ytimg.com/vi/${encodeURIComponent(id)}/maxresdefault.jpg`;
/* shorts: the vertical cover; episodes: the full HD thumbnail. If one does not exist, the next one is tried. */
const ytImg = (id, short) => { const e = encodeURIComponent(id), l = short ? ["oardefault", "maxresdefault", "hq720", "hqdefault"] : ["maxresdefault", "hq720", "sddefault", "hqdefault"];
  return `<img src="https://i.ytimg.com/vi/${e}/${l[0]}.jpg" data-alt="${l.slice(1).join(",")}" data-yid="${esc(id)}" alt="" loading="lazy" onload="ytChk(this)" onerror="ytNext(this)">`; };
window.ytNext = img => { const l = (img.dataset.alt || "").split(",").filter(Boolean); if (!l.length) { img.onerror = null; return; } img.dataset.alt = l.slice(1).join(","); img.src = `https://i.ytimg.com/vi/${encodeURIComponent(img.dataset.yid)}/${l[0]}.jpg`; };
window.ytChk = img => { if (img.naturalWidth && img.naturalWidth <= 120) ytNext(img); }; // YouTube answers a 120 px grey picture when a size is missing
const epNum = t => { const m = /#\s?(\d+)/.exec(t || ""); return m ? +m[1] : null; };
const cleanTitle = t => String(t || "").replace(/\s*#(osu|shorts)\b/gi, "").replace(/\s*\|\s*Osu[ _]News\s*#\d+\s*$/i, "").trim();
const ytLite = (v, cls = "") => `<div class="yt-lite ${cls}" data-yt="${esc(v.id)}" data-title="${esc(v.title)}">${ytImg(v.id, false)}<button type="button" class="yt-play" aria-label="Play: ${esc(v.title)}"><svg viewBox="0 0 68 48" aria-hidden="true"><path d="M66.5 7.7a8.5 8.5 0 0 0-6-6C55.2.3 34 .3 34 .3s-21.2 0-26.5 1.4a8.5 8.5 0 0 0-6 6C.1 13 .1 24 .1 24s0 11 1.4 16.3a8.5 8.5 0 0 0 6 6C12.8 47.7 34 47.7 34 47.7s21.2 0 26.5-1.4a8.5 8.5 0 0 0 6-6C67.9 35 67.9 24 67.9 24s0-11-1.4-16.3z" fill="#ff0033"/><path d="M45 24 27 14v20z" fill="#fff"/></svg></button></div>`;
document.addEventListener("click", e => {
  const b = e.target.closest(".yt-lite"); if (!b || b.querySelector("iframe")) return;
  b.innerHTML = `<iframe src="https://www.youtube-nocookie.com/embed/${encodeURIComponent(b.dataset.yt)}?autoplay=1&rel=0&hl=en" title="${esc(b.dataset.title)}" allow="autoplay; encrypted-media; picture-in-picture; fullscreen" allowfullscreen></iframe>`;
});
const views = n => `${num(n || 0)} view${n === 1 ? "" : "s"}`;

/* ---------- Home page (magazine layout) ---------- */
if (document.querySelector(".hm")) {
  /* the osu! circle counts down to the episode: the blue approach ring closes in on the circle as Monday gets closer */
  const ring = document.getElementById("hm-ring"), dEl = document.getElementById("hm-days"), uEl = document.getElementById("hm-unit");
  const paint = () => {
    const now = new Date(), next = nextRelease(now), ms = next - now, f = Math.max(0, Math.min(1, ms / 6048e5));
    const out = 6048e5 - ms < 3 * 36e5;
    if (out) { dEl.textContent = "LIVE"; uEl.textContent = "new episode"; }
    else if (ms >= 864e5) { const d = Math.floor(ms / 864e5); dEl.textContent = d; uEl.textContent = d > 1 ? "days" : "day"; }
    else if (ms >= 36e5) { const h = Math.floor(ms / 36e5); dEl.textContent = h; uEl.textContent = h > 1 ? "hours" : "hour"; }
    else { dEl.textContent = Math.max(1, Math.ceil(ms / 6e4)); uEl.textContent = "min"; }
  };
  paint(); setInterval(paint, 30000);

  /* latest episode + shorts */
  const epEl = document.getElementById("hm-episode"), shEl = document.getElementById("hm-shorts");
  loadVideos().then(vs => {
    const eps = vs.filter(v => !v.short), shorts = vs.filter(v => v.short).slice(0, 2), v = eps[0];
    if (!v) {
      epEl.innerHTML = CONFIG.youtubeChannelId.startsWith("UC") ? `<div class="hm-head"><h2>Latest episode</h2><a href="episodes">All episodes →</a></div><div class="yt-lite"><iframe src="https://www.youtube-nocookie.com/embed/videoseries?list=UULF${CONFIG.youtubeChannelId.slice(2)}&hl=en" title="Latest Osu_News videos" loading="lazy" allowfullscreen></iframe></div>` : empty("The first episode is coming soon");
      return;
    }
    const n = epNum(v.title);
    epEl.innerHTML = `<div class="hm-head"><h2>Latest episode</h2><a href="episodes">All episodes →</a></div>${ytLite(v, "big")}
      <div class="hm-ep-meta">${n ? `<span class="hm-epn">EP ${String(n).padStart(3, "0")}</span>` : ""}<h3>${esc(cleanTitle(v.title))}</h3><p>${fmt(v.published)} · ${views(v.views)}</p></div>`;
    if (shorts.length) {
      shEl.hidden = false;
      shEl.innerHTML = `<div class="hm-head"><h2>Shorts</h2><a href="${esc(CONFIG.youtube)}/shorts" target="_blank" rel="noopener">More →</a></div><div class="hm-shorts-row">${shorts.map(s => `<a class="hm-short" href="https://www.youtube.com/shorts/${encodeURIComponent(s.id)}" target="_blank" rel="noopener">${ytImg(s.id, true)}<span>${esc(cleanTitle(s.title))}</span><small>${views(s.views)}</small></a>`).join("")}</div>`;
    }
  });

  /* top story, latest news, articles */
  const topEl = document.getElementById("hm-top"), listEl = document.getElementById("hm-news"), artsEl = document.getElementById("hm-arts");
  const nLink = n => `news?id=${encodeURIComponent(n._id)}`;
  loadNews().then(a => {
    if (!a.length) { topEl.innerHTML = empty("No news yet."); return; }
    const top = a.find(n => n.image && okUrl(n.image)) || a[0], rest = a.filter(n => n !== top).slice(0, 7);
    topEl.innerHTML = `<a class="hm-top-link" href="${nLink(top)}">${top.image && okUrl(top.image) ? `<img src="${esc(top.image)}" alt="" loading="lazy">` : ""}<div class="hm-top-txt"><span class="hm-tag">Top story · ${newsAgo(top.date)}</span>${top._new ? NEW_BADGE : ""}<h2>${esc(top.title)}</h2><p>${esc(top.text)}</p></div></a>`;
    listEl.innerHTML = rest.map(n => `<li><a href="${nLink(n)}"><span class="hm-ago">${newsAgo(n.date)}</span><span class="hm-t">${esc(n.title)}</span>${n._new ? NEW_BADGE : ""}</a></li>`).join("") || `<li class="note">More news soon.</li>`;
  }).catch(() => fail(topEl));
  loadArticles().then(a => {
    artsEl.innerHTML = a.slice(0, 3).map(x => `<a class="hm-art" href="article?id=${encodeURIComponent(x.id)}">${x.cover && okUrl(x.cover) ? `<img src="${esc(x.cover)}" alt="" loading="lazy">` : `<span class="hm-art-ph"></span>`}<span><b>${esc(x.title)}</b><small>${fmt(x.date)}</small></span></a>`).join("") || empty("No articles yet.");
  }).catch(() => fail(artsEl));

  /* map of the week (+ open community vote) */
  const mapEl = document.getElementById("hm-map");
  Promise.all([jsonDir("maps").catch(() => []), jsonDir("votes").catch(() => [])]).then(([maps, votes]) => {
    const isOut = m => Date.now() >= Date.parse(`${m.date}T${p2(CONFIG.releaseHourGMT ?? 16)}:00:00Z`);
    const m = maps.filter(x => x.title && !x.pending && isOut(x))[0];
    const vote = votes.find(v => !v.pending && !v.closed && v.ends_at && +new Date(v.ends_at) > Date.now() && (v.candidates || []).length);
    const img = m && [m.custom, m.image].find(x => x && okUrl(x));
    const next = upcomingMap(maps);
    if (next) tickSpoilers(() => location.reload());
    mapEl.innerHTML = `<div class="hm-head"><h2>Map of the week</h2><a href="maps">All maps →</a></div>` + (next ? spoilerCard(next, true) : m ? `<a class="hm-map-card" href="maps">${img ? `<img src="${esc(img)}" alt="" loading="lazy">` : ""}<span class="hm-map-txt"><b>${esc(m.title)}</b><small>${esc(m.artist || "")}${m.mapper ? ` · mapped by ${esc(m.mapper)}` : ""}</small><span class="hm-map-meta">${m.difficulty ? `<i>[${esc(m.difficulty)}]</i>` : ""}${m.stars ? `<i class="stars">★ ${Number(m.stars).toFixed(2)}</i>` : ""}</span></span></a>` : empty("Revealed with Monday's episode"))
      + (vote ? `<a class="hm-vote" href="maps">Community vote open: pick the next map</a>` : `<p class="hm-small"><a data-link="mapsSubmit" href="${esc(CONFIG.mapsSubmit)}" target="_blank" rel="noopener">Submit your map →</a></p>`);
  });

  /* newest Featured Artists */
  const faBox = document.getElementById("hm-fa");
  fetch("data/artists/artists.json?v=" + Date.now()).then(r => r.ok ? r.json() : null).then(d => {
    if (!d || !(d.artists || []).length) { faBox.hidden = true; return; }
    const fresh = d.artists.filter(x => x.added || x.osu_new).sort((x, y) => (y.added || "").localeCompare(x.added || "") || y.id - x.id).slice(0, 3);
    faBox.innerHTML = `<div class="hm-head"><h2>New Featured Artists</h2><a href="artists">All ${num(d.count)} →</a></div><div class="hm-fa-list">${fresh.map(x => `<a class="hm-fa-row" href="artists#a${x.id}"><img src="${esc(x.cover)}" alt="" loading="lazy"><span><b>${esc(x.name)}</b><small>${num(x.tracks || 0)} track${x.tracks === 1 ? "" : "s"}${(x.genres || []).length ? " · " + esc(x.genres.slice(0, 2).join(", ")) : ""}</small></span></a>`).join("")}</div>`;
  }).catch(() => { faBox.hidden = true; });

  /* scouts wall (top 3) */
  const scEl = document.getElementById("hm-scouts-list"), API = CONFIG.tipsApi && /^https:\/\//.test(CONFIG.tipsApi) ? CONFIG.tipsApi.replace(/\/$/, "") : "";
  if (API) fetch(API + "/wall").then(r => r.json()).then(j => {
    const s = (j.scouts || []).slice(0, 3); if (!s.length) return;
    scEl.innerHTML = `<p class="hm-small">Top scouts</p><ol class="hm-sc">${s.map(x => `<li><b>${esc(x.name)}</b><small>${esc(x.tier)} · ${x.count}</small></li>`).join("")}</ol>`;
  }).catch(() => {});
}

/* ---------- Episodes page ---------- */
const epFeat = document.getElementById("ep-feature");
if (epFeat) {
  const sub = document.getElementById("ep-sub"); if (sub && /youtube\.com\/@/.test(CONFIG.youtube)) sub.href = CONFIG.youtube + "?sub_confirmation=1";
  const nx = nextRelease(), dd = Math.ceil((nx - Date.now()) / 864e5);
  document.getElementById("ep-next").textContent = `Next episode: ${nx.toLocaleString("en-GB", {weekday: "long", day: "numeric", month: "long", hour: "2-digit", minute: "2-digit"})} (your time)${dd > 0 ? ` · in ${dd} day${dd > 1 ? "s" : ""}` : ""}`;
  loadVideos().then(vs => {
    const eps = vs.filter(v => !v.short), shorts = vs.filter(v => v.short);
    if (!eps.length && !shorts.length) {
      epFeat.innerHTML = CONFIG.youtubeChannelId.startsWith("UC") ? `<div class="yt-lite big"><iframe src="https://www.youtube-nocookie.com/embed/videoseries?list=UULF${CONFIG.youtubeChannelId.slice(2)}&hl=en" title="Latest Osu_News videos" loading="lazy" allowfullscreen></iframe></div>` : empty("The first episode is coming soon");
      return;
    }
    const feature = v => {
      const n = epNum(v.title), url = `https://www.youtube.com/watch?v=${encodeURIComponent(v.id)}`;
      epFeat.innerHTML = `${ytLite(v, "big")}<div class="ep-feat-info">${n ? `<span class="hm-epn">EP ${String(n).padStart(3, "0")}</span>` : `<span class="hm-epn">Latest</span>`}
        <h2>${esc(cleanTitle(v.title))}</h2><p class="ep-meta">${fmt(v.published)} · ${views(v.views)}</p>
        <div class="cta"><a class="btn small" href="${url}" target="_blank" rel="noopener">Watch on YouTube</a></div>
        ${shareBar(url, cleanTitle(v.title))}</div>`;
    };
    feature(eps[0] || shorts[0]);
    if (eps.length) {
      document.getElementById("ep-all-wrap").hidden = false;
      document.getElementById("ep-count").textContent = `${eps.length} episode${eps.length > 1 ? "s" : ""}`;
      const grid = document.getElementById("ep-grid");
      grid.innerHTML = eps.map((v, i) => { const n = epNum(v.title); return `<button type="button" class="ep-card${i === 0 ? " on" : ""}" data-i="${i}"><span class="ep-thumb">${ytImg(v.id, false)}${n ? `<span class="ep-n">#${n}</span>` : ""}<span class="ep-playmini" aria-hidden="true">▶</span></span><span class="ep-card-t">${esc(cleanTitle(v.title))}</span><span class="ep-card-m">${fmt(v.published)} · ${views(v.views)}</span></button>`; }).join("");
      grid.onclick = e => { const c = e.target.closest(".ep-card"); if (!c) return; grid.querySelectorAll(".ep-card").forEach(x => x.classList.toggle("on", x === c)); feature(eps[+c.dataset.i]); epFeat.scrollIntoView({behavior: matchMedia("(prefers-reduced-motion: reduce)").matches ? "auto" : "smooth", block: "start"}); };
    }
    if (shorts.length) {
      document.getElementById("ep-shorts-wrap").hidden = false;
      document.getElementById("ep-shorts").innerHTML = shorts.slice(0, 12).map(s => `<a class="hm-short" href="https://www.youtube.com/shorts/${encodeURIComponent(s.id)}" target="_blank" rel="noopener">${ytImg(s.id, true)}<span>${esc(cleanTitle(s.title))}</span><small>${fmt(s.published)} · ${views(s.views)}</small></a>`).join("");
      scrollArrows(document.getElementById("ep-shorts"));
    }
  });
}

/* ---------- Socials page: brand icons and the notifications tile ---------- */
document.querySelectorAll(".so-ic[data-ic]").forEach(s => s.innerHTML = `<svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">${ICONS[s.dataset.ic] || ""}</svg>`);
document.querySelectorAll("[data-notify-btn]").forEach(b => b.onclick = () => {
  const p = [...document.querySelectorAll("[data-push]")].find(x => !x.hidden);
  if (p) p.click(); else b.querySelector("span").textContent = "Notifications are not available in this browser. Try the installed app or another browser.";
});

const $id = id => document.getElementById(id);
/* ---------- Shared: a top play row (Hall of fame, 2026 in review) ---------- */
const playRow = (p, rank) => {
  const mods = (p.mods || []).length ? (Array.isArray(p.mods) ? p.mods : (p.mods.match(/[A-Z]{2}/g) || [])) : [];
  const map = p.map || `${p.artist ? p.artist + " - " : ""}${p.title || ""}${p.version ? ` [${p.version}]` : ""}`;
  const link = p.score || p.url;
  const res = p.fc ? "FC" : p.miss ? `${p.miss} miss${p.miss > 1 ? "es" : ""}` : "";
  return `<article class="rc-row">${rank ? `<span class="rc-n mono">${rank}</span>` : ""}
    <span class="rc-who">${flagImg(p.cc)}<a href="https://osu.ppy.sh/users/${encodeURIComponent(p.uid || "")}" target="_blank" rel="noopener">${esc(p.name)}</a></span>
    <span class="rc-map">${okUrl(link) && link ? `<a href="${esc(link)}" target="_blank" rel="noopener">${esc(map)}</a>` : esc(map)}
      <small>${mods.map(m => `<i>+${esc(m)}</i>`).join("")}${p.acc ? `<em class="mono">${Number(p.acc).toFixed(2)}%</em>` : ""}${res ? `<em>${res}</em>` : ""}${p.date ? `<em>${fmt(p.date)}</em>` : ""}</small></span>
    <b class="rc-pp mono">${num(Math.round(p.pp))}<small>pp</small></b></article>`;
};

/* ---------- 2026 year in review: hidden until episode 3 (28 December, 16:00 GMT) ---------- */
const yrGate = document.getElementById("yr-gate");
if (yrGate) {
  const tpl = document.getElementById("yr-content");
  const REVEAL = +yrGate.querySelector("[data-release]").dataset.release;
  const fill = () => {
    fetch("data/records/2026-top-plays.json?v=" + Date.now()).then(r => r.json()).then(d => {
      $id("yr-plays").innerHTML = d.plays.map((p, i) => playRow(p, i + 1)).join("");
    }).catch(() => fail($id("yr-plays")));
    Promise.all([fetch("data/videos/videos.json?v=" + Date.now()).then(r => r.json()).catch(() => []),
      fetch("data/news/index.json?v=" + Date.now()).then(r => r.json()).catch(() => []),
      fetch("data/articles/index.json?v=" + Date.now()).then(r => r.json()).catch(() => [])]).then(([v, n, a]) => {
      const eps = v.filter(x => !x.short).length, shorts = v.filter(x => x.short).length;
      $id("yr-us").innerHTML = [[eps, eps === 1 ? "episode" : "episodes"], [shorts, "Shorts"], [n.length, "news"], [a.length, "articles"]]
        .map(([x, l]) => `<div><b class="mono">${num(x)}</b><span>${l}</span></div>`).join("");
    });
    const sh = $id("yr-share");
    if (sh) sh.onclick = () => navigator.clipboard.writeText(location.origin + "/2026").then(() => { sh.textContent = "Link copied"; setTimeout(() => sh.textContent = "Copy the link", 2000); });
  };
  const open = () => { yrGate.replaceWith(tpl.content.cloneNode(true)); fill(); };
  if (Date.now() >= REVEAL || new URLSearchParams(location.search).has("preview")) open();
  else { yrGate.querySelector("[data-release]").textContent = leftTxt(REVEAL - Date.now()); tickSpoilers(open); }
}

/* ---------- Hall of fame: every weekly rankings file (data/rankings/*.json) ---------- */
const rcWeeks = document.getElementById("rc-weeks");
if (rcWeeks) {
  fetch("data/rankings/index.json?v=" + Date.now()).then(r => r.json()).then(names => Promise.all(names.filter(n => /^\d{4}-\d\d-\d\d\.json$/.test(n))
    .map(n => fetch("data/rankings/" + n + "?v=" + Date.now()).then(r => r.json()).catch(() => null)))).then(weeks => {
    weeks = weeks.filter(w => w && (w.plays || []).length).sort((a, b) => b.date.localeCompare(a.date));
    if (!weeks.length) { rcWeeks.innerHTML = empty("The first week is saved on Sunday."); return; }
    rcWeeks.innerHTML = weeks.map(w => `<div class="rc-week"><p class="rc-wk">Week of ${fmt(w.date)}</p>${playRow(w.plays[0])}</div>`).join("");
    const seen = new Set(), all = [];
    weeks.forEach(w => w.plays.forEach(p => { const k = p.uid + "|" + p.url + "|" + p.pp; if (!seen.has(k)) { seen.add(k); all.push(p); } }));
    $id("rc-top").innerHTML = all.sort((a, b) => b.pp - a.pp).slice(0, 10).map((p, i) => playRow(p, i + 1)).join("");
    const cnt = {};
    weeks.forEach(w => w.plays.slice(0, 10).forEach(p => { const c = cnt[p.uid] || (cnt[p.uid] = {n: 0, p}); c.n++; }));
    $id("rc-players").innerHTML = Object.values(cnt).sort((a, b) => b.n - a.n || b.p.pp - a.p.pp).slice(0, 12)
      .map(({n, p}) => `<a class="rc-pl" href="https://osu.ppy.sh/users/${encodeURIComponent(p.uid)}" target="_blank" rel="noopener">${flagImg(p.cc)}<b>${esc(p.name)}</b><span class="mono">${n}×</span></a>`).join("");
  }).catch(() => fail(rcWeeks));
  fetch("data/records/2026-top-plays.json?v=" + Date.now()).then(r => r.json()).then(d => {
    $id("rc-y-note").textContent = `${d.in_top_500} of the 500 biggest osu! plays of all time were set in 2026. The top ${d.plays.length}, as of ${fmt(d.snapshot)}:`;
    $id("rc-year").innerHTML = d.plays.map((p, i) => playRow(p, i + 1)).join("");
  }).catch(() => {});
}

/* ---------- Press kit: numbers from data/stats.json (imported from the dashboard in the admin panel) ---------- */
const pkNums = document.getElementById("pk-nums");
if (pkNums) {
  Promise.all([fetch("data/stats.json?v=" + Date.now()).then(r => r.json()).catch(() => ({})),
    fetch("data/videos/videos.json?v=" + Date.now()).then(r => r.json()).catch(() => [])]).then(([s, v]) => {
    const eps = v.filter(x => !x.short).length || s.episodes || 0;
    const items = [[eps, eps === 1 ? "episode" : "episodes"], [s.total_video_views, "views on our videos"], [s.youtube_subscribers, "YouTube subscribers"],
      [s.discord_members, "Discord members"], [(s.instagram_followers || 0) + (s.tiktok_followers || 0), "Instagram and TikTok followers"], [s.site_visitors_week, "site visitors last week"]]
      .filter(([x]) => Number(x) > 0);
    pkNums.innerHTML = items.map(([x, l]) => `<div><b class="mono">${num(x)}</b><span>${l}</span></div>`).join("") || empty("Numbers coming soon.");
    if (s.updated) $id("pk-upd").textContent = `Updated on ${fmt(s.updated)}. We started in December 2026.`;
  });
}

/* ---------- Episodes page: most watched Shorts of the week, all platforms (data/videos/top-shorts.json, written by the stats dashboard) ---------- */
const epTop = document.getElementById("ep-top");
if (epTop) fetch("data/videos/top-shorts.json?v=" + Date.now()).then(r => r.ok ? r.json() : null).then(d => {
  const items = ((d && d.items) || []).filter(i => i && okUrl(i.url));
  if (!items.length || Date.now() - new Date(d.updated + "T12:00:00Z") > 10 * 864e5) return;
  const cls = {YouTube: "yt", TikTok: "tt", Instagram: "ig"};
  epTop.innerHTML = items.map((i, n) => `<li><a class="ep-top-i" href="${esc(i.url)}" target="_blank" rel="noopener">
    <span class="ep-top-th ${cls[i.platform] || ""}">${i.thumb && /^https:\/\/i\.ytimg\.com\//.test(i.thumb) ? `<img src="${esc(i.thumb)}" alt="" loading="lazy" decoding="async">` : ""}<b class="mono">${n + 1}</b></span>
    <span class="ep-top-t"><strong>${esc(i.title)}</strong><small><span class="ep-top-p ${cls[i.platform] || ""}">${esc(i.platform)}</span><span class="mono">${num(i.views)} views</span></small></span></a></li>`).join("");
  $id("ep-top-upd").textContent = "Updated " + new Date(d.updated + "T12:00:00Z").toLocaleDateString("en-GB", {day: "numeric", month: "short", timeZone: "UTC"});
  $id("ep-top-wrap").hidden = false;
}).catch(() => {});

/* ---------- Calendar page (calendar.html): tournaments (play days + registration deadlines from each event's "## Schedule"),
   contests, Osu News episodes (every release day), Project Loved vote deadline (data/loved/current.json)
   and optional extra dates (data/calendar-extra.json: [{"date","end","title","kind","url"}]). Subscription feed: calendar.ics ---------- */
const CAL_KINDS = {match: ["Tournaments", "#f5c842"], deadline: ["Deadlines", "#e8455a"], contest: ["Contests", "#c77dff"], episode: ["Osu News", "#ff66aa"], loved: ["Project Loved", "#5bb8f5"], other: ["Other", "#8a8a8a"]};
const calDay = t => new Date(t).toISOString().slice(0, 10);
const calScheduleRows = e => {
  const md = String(e.details || ""), i = md.search(/^#{1,3}\s*schedule\b/im), rows = [];
  if (i < 0) return rows;
  for (const row of md.slice(i).split("\n").slice(1)) {
    if (/^#{1,3}\s/.test(row)) break;
    const c = row.split("|").map(x => x.trim()).filter(Boolean);
    if (c.length < 2 || /^-+$/.test(c[1]) || /^date$/i.test(c[1])) continue;
    rows.push([c[0].replace(/\*\*/g, ""), c.slice(1).join(" ")]);
  }
  return rows;
};
const calDates = (txt, yDef) => { // every date written in a schedule cell, in order (ranges give their two ends)
  const out = [], re = /(\d{1,2})(?:\s*([A-Za-z]{3,9}))?\s*(?:[–\-]|to)\s*(\d{1,2})\s+([A-Za-z]{3,9})\.?(?:\s+(\d{4}))?|(\d{1,2})\s+([A-Za-z]{3,9})\.?(?:\s+(\d{4}))?/g;
  let m; txt = txt.replace(/\([^)]*\)/g, " ");
  while ((m = re.exec(txt))) {
    if (m[1]) {
      const mb = EV_MON[m[4].slice(0, 3).toLowerCase()], ma = m[2] ? EV_MON[m[2].slice(0, 3).toLowerCase()] : mb;
      if (mb === undefined || ma === undefined) continue;
      const yb = +m[5] || yDef, ya = ma > mb ? yb - 1 : yb;
      out.push([Date.UTC(ya, ma, +m[1]), Date.UTC(yb, mb, +m[3])]);
    } else {
      const mo = EV_MON[m[7].slice(0, 3).toLowerCase()]; if (mo === undefined) continue;
      const t = Date.UTC(+m[8] || yDef, mo, +m[6]); out.push([t, t]);
    }
  }
  return out;
};
const calShort = e => String(e.title || "").replace(/\s+\d{4}$/, "");
function calItems(events, loved, extra) {
  const items = [];
  for (const e of events) {
    const isContest = evCats(e).some(c => /contest|art|fanart|mapping/i.test(c)) && !evCats(e).some(c => /tournament/i.test(c));
    const rows = calScheduleRows(e), yDef = +String(e.start || e.date || "").slice(0, 4) || new Date().getUTCFullYear(), link = `event?id=${encodeURIComponent(e._id)}`;
    let used = false;
    for (const [stage, cell] of rows) {
      const ds = calDates(cell, yDef); if (!ds.length) continue;
      used = true;
      if (/regist|sign.?up|applica/i.test(stage)) { items.push({date: calDay(ds[ds.length - 1][1]), title: `${calShort(e)}: ${stage} close`, kind: "deadline", url: link}); continue; }
      if (/screening|mappool|recruit/i.test(stage)) continue;
      for (const [a, b] of ds) if (b >= a && b - a <= 14 * 864e5) items.push({date: calDay(a), end: b > a ? calDay(b) : "", title: `${calShort(e)}: ${stage}`, kind: "match", url: link});
    }
    if (!used || isContest) { // long events: their first and last day only (a bar on every day would hide everything else)
      const k = isContest ? "contest" : "match";
      if (e.end && e.end > e.date) items.push({date: e.date, title: `${e.title} starts`, kind: k, url: link}, {date: e.end, title: `${e.title} ${isContest ? "closes" : "ends"}`, kind: k, url: link});
      else items.push({date: e.date, title: e.title, kind: k, url: link});
    }
  }
  // Osu News: one episode every release day, from the first one
  const first = Date.UTC(2026, 11, 14, CONFIG.releaseHourGMT), now = Date.now();
  for (let t = first, n = 1; t < now + 120 * 864e5; t += 7 * 864e5, n++) {
    if (new Date(t).getUTCDay() !== CONFIG.releaseDay) continue;
    items.push({date: calDay(t), time: new Date(t).toISOString().slice(11, 16), title: `Osu News #${n} + Map of the Week`, kind: "episode", url: "episodes"});
  }
  if (loved && loved.ends) items.push({date: loved.ends.slice(0, 10), time: loved.ends.slice(11, 16), title: `${loved.title || "Project Loved"}: voting closes`, kind: "loved", url: "loved"});
  for (const x of extra || []) if (x && /^\d{4}-\d{2}-\d{2}$/.test(x.date || "") && x.title) {
    const ep = items.find(i => i.kind === "episode" && i.date === x.date && x.kind === "episode");
    if (ep) { ep.title = x.title; continue; }
    items.push({date: x.date, end: x.end || "", title: x.title, kind: CAL_KINDS[x.kind] ? x.kind : "other", url: x.url && okUrl(x.url) ? x.url : ""});
  }
  return items.sort((a, b) => a.date.localeCompare(b.date) || (a.time || "").localeCompare(b.time || ""));
}
const calOn = (it, d) => it.end ? d >= it.date && d <= it.end : d === it.date;
const calLocalTime = it => it.time ? new Date(`${it.date}T${it.time}:00Z`).toLocaleTimeString([], {hour: "2-digit", minute: "2-digit"}) : "";

// Horizontal row: hidden scrollbar, round arrows on the sides (hidden at each end).
function scrollArrows(row) {
  if (!row || row.parentNode.classList.contains("sc-wrap")) return;
  const wrap = document.createElement("div"); wrap.className = "sc-wrap";
  row.parentNode.insertBefore(wrap, row); wrap.appendChild(row);
  const mk = (dir, label) => { const b = document.createElement("button"); b.type = "button"; b.className = "sc-arrow " + dir; b.setAttribute("aria-label", label); b.innerHTML = dir === "prev" ? "&#8249;" : "&#8250;"; wrap.appendChild(b); return b; };
  const prev = mk("prev", "Scroll left"), next = mk("next", "Scroll right");
  const step = () => Math.max(200, row.clientWidth * 0.8);
  prev.onclick = () => row.scrollBy({left: -step(), behavior: "smooth"});
  next.onclick = () => row.scrollBy({left: step(), behavior: "smooth"});
  const upd = () => { const max = row.scrollWidth - row.clientWidth - 2; prev.hidden = row.scrollLeft <= 2; next.hidden = row.scrollLeft >= max; wrap.classList.toggle("at-start", prev.hidden); wrap.classList.toggle("at-end", next.hidden); };
  row.addEventListener("scroll", upd, {passive: true}); addEventListener("resize", upd); upd();
}

if (page === "calendar.html") (async () => {
  const get = u => fetch(u + "?v=" + Date.now()).then(r => r.ok ? r.json() : null).catch(() => null);
  const [events, loved, extra] = await Promise.all([loadEvents().catch(() => []), get("data/loved/current.json"), get("data/calendar-extra.json")]);
  const all = calItems(events, loved, extra);
  let off = new Set(); try { off = new Set(JSON.parse(localStorage.getItem("calOff") || "[]")); } catch (e) {}
  const today = calDay(Date.now());
  let cur = new Date(today + "T12:00:00Z"); cur.setUTCDate(1);
  const vis = () => all.filter(i => !off.has(i.kind));
  const chip = it => `<a class="cal-it cal-${it.kind}" href="${esc(it.url || "#")}" style="--k:${CAL_KINDS[it.kind][1]}" title="${esc(it.title)}">${it.time ? `<b>${calLocalTime(it)}</b> ` : ""}${esc(it.title)}</a>`;
  const $f = $id("cal-filters");
  $f.innerHTML = Object.entries(CAL_KINDS).filter(([k]) => all.some(i => i.kind === k)).map(([k, [l, c]]) => `<button type="button" class="chip cal-f" data-k="${k}" aria-pressed="${!off.has(k)}" style="--k:${c}"><span class="cal-dot"></span>${l}</button>`).join("");
  $f.onclick = ev => { const b = ev.target.closest(".cal-f"); if (!b) return; const k = b.dataset.k; off.has(k) ? off.delete(k) : off.add(k); b.setAttribute("aria-pressed", !off.has(k)); try { localStorage.setItem("calOff", JSON.stringify([...off])); } catch (e) {} draw(); };
  function draw() {
    const y = cur.getUTCFullYear(), m = cur.getUTCMonth(), items = vis();
    $id("cal-month").textContent = cur.toLocaleDateString("en-GB", {month: "long", year: "numeric", timeZone: "UTC"});
    const startDow = (new Date(Date.UTC(y, m, 1)).getUTCDay() + 6) % 7, days = new Date(Date.UTC(y, m + 1, 0)).getUTCDate();
    let h = ["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"].map(d => `<div class="cal-h">${d}</div>`).join("");
    for (let i = 0; i < startDow; i++) h += '<div class="cal-d cal-x"></div>';
    for (let d = 1; d <= days; d++) {
      const ds = calDay(Date.UTC(y, m, d)), its = items.filter(it => calOn(it, ds));
      h += `<div class="cal-d${ds === today ? " cal-today" : ""}${ds < today ? " cal-past" : ""}"><span class="cal-n">${d}</span>${its.slice(0, 3).map(chip).join("")}${its.length > 3 ? `<span class="cal-more">+${its.length - 3} more</span>` : ""}</div>`;
    }
    $id("cal-grid").innerHTML = h;
    // agenda: the rest of this month (from today) or the whole month when browsing another one
    const from = ds => ds >= (y === new Date().getUTCFullYear() && m === new Date().getUTCMonth() ? today : calDay(Date.UTC(y, m, 1)));
    const mEnd = calDay(Date.UTC(y, m, days)), ag = items.filter(it => (it.end || it.date) >= calDay(Date.UTC(y, m, 1)) && it.date <= mEnd && from(it.end || it.date));
    const byDay = {}; ag.forEach(it => { const k = it.date < calDay(Date.UTC(y, m, 1)) ? calDay(Date.UTC(y, m, 1)) : it.date; (byDay[k] = byDay[k] || []).push(it); });
    $id("cal-agenda").innerHTML = Object.keys(byDay).sort().map(k => `<div class="cal-ag"><div class="cal-ag-d"><b>${+k.slice(8)}</b><span>${new Date(k + "T12:00:00Z").toLocaleDateString("en-GB", {weekday: "short", timeZone: "UTC"})}</span></div><ul>${byDay[k].map(it => `<li style="--k:${CAL_KINDS[it.kind][1]}"><span class="cal-dot"></span><a href="${esc(it.url || "#")}">${esc(it.title)}</a>${it.time ? ` <small>${calLocalTime(it)} your time</small>` : it.end ? ` <small>until ${fmt(it.end)}</small>` : ""}</li>`).join("")}</ul></div>`).join("") || empty("Nothing planned this month yet.");
  }
  $id("cal-prev").onclick = () => { cur.setUTCMonth(cur.getUTCMonth() - 1); draw(); };
  $id("cal-next").onclick = () => { cur.setUTCMonth(cur.getUTCMonth() + 1); draw(); };
  $id("cal-now").onclick = () => { cur = new Date(today + "T12:00:00Z"); cur.setUTCDate(1); draw(); };
  draw();
  const feed = location.host ? `webcal://${location.host}/calendar.ics` : "calendar.ics";
  $id("cal-sub").href = feed;
  $id("cal-gcal").href = "https://calendar.google.com/calendar/render?cid=" + encodeURIComponent(feed);
  $id("cal-copy").onclick = () => { const u = `https://${location.host || "osu-news.com"}/calendar.ics`; (navigator.clipboard ? navigator.clipboard.writeText(u) : Promise.reject()).then(() => { $id("cal-copy").textContent = "Link copied"; }, () => prompt("Calendar link:", u)); };
})();

/* ---------- Guess the map (guess.html): one popular map a day, its cover starts as a few big pixels and gets sharper
   after each wrong guess or skip. Answers: data/guess/pool.json ("start", "maps", "schedule"), kept by tools/guess_pool.py ---------- */
if (page === "guess.html") (async () => {
  const MAX = 6, PIX = [7, 12, 20, 34, 60, 110], el = $id("gm");
  const pool = await fetch("data/guess/pool.json?v=" + Date.now()).then(r => r.ok ? r.json() : null).catch(() => null);
  if (!pool || !pool.schedule || !pool.schedule.length) { el.innerHTML = empty("The game starts very soon: come back tomorrow!"); return; }
  const dayMs = 864e5, start = Date.parse(pool.start + "T00:00:00Z"), dayN = Math.floor((Date.now() - start) / dayMs);
  if (dayN < 0 || dayN >= pool.schedule.length) { el.innerHTML = empty("No map today. Come back tomorrow!"); return; }
  const ansId = String(pool.schedule[dayN]), ans = pool.maps[ansId] || ["", "", "", ""], no = dayN + 1;
  const norm = s => String(s).toLowerCase().normalize("NFKD").replace(/[\u0300-\u036f]/g, "").replace(/\(.*?\)|\[.*?\]/g, " ").replace(/[^a-z0-9]+/g, " ").trim();
  const all = Object.entries(pool.maps).map(([id, m]) => ({id, artist: m[0], title: m[1], label: `${m[0]} - ${m[1]}`, n: norm(`${m[0]} ${m[1]}`), nt: norm(m[1])}));
  const KEY = "guess:" + pool.start + ":" + no;
  let st = {guesses: [], done: false, win: false};
  try { st = JSON.parse(localStorage.getItem(KEY)) || st; } catch (e) {}
  let stats = {played: 0, wins: 0, streak: 0, best: 0, dist: [0, 0, 0, 0, 0, 0], last: 0};
  try { stats = {...stats, ...JSON.parse(localStorage.getItem("guess:stats") || "{}")}; } catch (e) {}
  const save = () => { try { localStorage.setItem(KEY, JSON.stringify(st)); localStorage.setItem("guess:stats", JSON.stringify(stats)); } catch (e) {} };
  const cover = `https://assets.ppy.sh/beatmaps/${ansId}/covers/cover.jpg`;
  el.innerHTML = `<div class="gm-top"><span class="gm-no">Guess the map #${no}</span><span class="gm-tries" id="gm-tries"></span></div>
    <div class="gm-art"><canvas id="gm-cv" width="900" height="250" aria-label="Pixelated cover of today's map"></canvas><img id="gm-full" alt="" hidden></div>
    <div class="gm-hints" id="gm-hints"></div>
    <form class="gm-form" id="gm-form" autocomplete="off"><div class="gm-box"><input id="gm-in" type="text" placeholder="Type the song or artist…" aria-label="Your guess" aria-autocomplete="list" aria-controls="gm-sug" autocapitalize="off" spellcheck="false"><ul class="gm-sug" id="gm-sug" role="listbox" hidden></ul></div>
    <button class="btn" type="submit">Guess</button><button class="btn ghost" type="button" id="gm-skip">Skip</button></form>
    <ol class="gm-list" id="gm-list"></ol><div class="gm-end" id="gm-end" hidden></div>`;
  const cv = $id("gm-cv"), ctx = cv.getContext("2d"), img = new Image();
  img.referrerPolicy = "no-referrer";
  img.onerror = () => { cv.hidden = true; $id("gm-hints").insertAdjacentHTML("afterbegin", '<p class="gm-hint">The cover could not load: try with the hints!</p>'); };
  const draw = () => {
    if (!img.complete || !img.naturalWidth) return;
    if (st.done) { cv.hidden = true; const f = $id("gm-full"); f.src = cover; f.hidden = false; return; }
    const w = PIX[Math.min(st.guesses.length, MAX - 1)], h = Math.max(2, Math.round(w * 250 / 900)), t = document.createElement("canvas");
    t.width = w; t.height = h; t.getContext("2d").drawImage(img, 0, 0, w, h);
    ctx.imageSmoothingEnabled = false; ctx.clearRect(0, 0, 900, 250); ctx.drawImage(t, 0, 0, 900, 250);
  };
  img.onload = draw; img.src = cover;
  const hints = () => {
    const n = st.guesses.length, H = [];
    if (n >= 2 || st.done) H.push(["Ranked", ans[3] || "?"]);
    if (n >= 3 || st.done) H.push(["Mapped by", ans[2]]);
    if (n >= 4 || st.done) H.push(["Artist", st.done || n >= 5 ? ans[0] : ans[0].split(" ").map(w => w.charAt(0) + "•".repeat(Math.max(0, w.length - 1))).join(" ")]);
    $id("gm-hints").innerHTML = H.map(([k, v]) => `<span class="gm-hint"><small>${k}</small>${esc(v)}</span>`).join("") || '<span class="gm-hint gm-dim">Hints appear after your 2nd guess</span>';
  };
  const render = () => {
    $id("gm-tries").textContent = st.done ? "" : `${MAX - st.guesses.length} ${MAX - st.guesses.length > 1 ? "tries" : "try"} left`;
    $id("gm-list").innerHTML = st.guesses.map(g => `<li class="${g.ok ? "ok" : g.skip ? "skip" : "ko"}">${g.ok ? "✓" : g.skip ? "–" : "✗"} ${esc(g.skip ? "Skipped" : g.label)}</li>`).join("");
    hints(); draw();
    $id("gm-form").hidden = st.done;
    if (st.done) {
      const sq = st.guesses.map(g => g.ok ? "🟩" : g.skip ? "⬛" : "🟥").join("") + "⬜".repeat(MAX - st.guesses.length);
      const share = `Osu_News Guess the map #${no} ${st.win ? st.guesses.length : "X"}/${MAX}\n${sq}\nosu-news.com/guess`;
      const nextIn = () => { const ms = start + (dayN + 1) * dayMs - Date.now(), s = Math.max(0, Math.floor(ms / 1000)); return `${String(Math.floor(s / 3600)).padStart(2, "0")}:${String(Math.floor(s / 60) % 60).padStart(2, "0")}:${String(s % 60).padStart(2, "0")}`; };
      const e = $id("gm-end"); e.hidden = false;
      e.innerHTML = `<h2>${st.win ? ["Incredible!", "Amazing!", "Great!", "Nice!", "Good job!", "Phew!"][st.guesses.length - 1] : "Not this time!"}</h2>
        <p class="gm-ans"><a href="https://osu.ppy.sh/beatmapsets/${ansId}" target="_blank" rel="noopener"><strong>${esc(ans[0])} - ${esc(ans[1])}</strong></a><br><small>mapped by ${esc(ans[2])} · ranked ${esc(ans[3])}</small></p>
        <p class="gm-sq">${sq}</p>
        <div class="cta"><button type="button" class="btn" id="gm-share">Share my result</button><a class="btn ghost" href="https://osu.ppy.sh/beatmapsets/${ansId}" target="_blank" rel="noopener">Open the map</a></div>
        <div class="gm-stats"><div><b>${stats.played}</b><small>Played</small></div><div><b>${stats.played ? Math.round(stats.wins / stats.played * 100) : 0}%</b><small>Won</small></div><div><b>${stats.streak}</b><small>Streak</small></div><div><b>${stats.best}</b><small>Best streak</small></div></div>
        <div class="gm-dist">${stats.dist.map((v, i) => `<div><span>${i + 1}</span><i style="width:${Math.max(6, v / Math.max(1, ...stats.dist) * 100)}%"${st.win && st.guesses.length === i + 1 ? ' class="me"' : ""}>${v}</i></div>`).join("")}</div>
        <p class="gm-next">Next map in <b class="mono" id="gm-next">${nextIn()}</b></p>`;
      setInterval(() => { const n = $id("gm-next"); if (n) n.textContent = nextIn(); }, 1000);
      $id("gm-share").onclick = () => {
        const b = $id("gm-share");
        if (navigator.share && matchMedia("(pointer:coarse)").matches) navigator.share({text: share}).catch(() => {});
        else (navigator.clipboard ? navigator.clipboard.writeText(share) : Promise.reject()).then(() => { b.textContent = "Copied! Paste it on Discord"; }, () => prompt("Copy your result:", share));
      };
    }
  };
  const finish = win => {
    st.done = true; st.win = win;
    if (stats.last !== no) {
      stats.played++; if (win) { stats.wins++; stats.dist[st.guesses.length - 1]++; stats.streak = stats.last === no - 1 || stats.played === 1 ? stats.streak + 1 : 1; stats.best = Math.max(stats.best, stats.streak); } else stats.streak = 0;
      stats.last = no;
    }
  };
  const guess = (g) => {
    if (st.done) return;
    st.guesses.push(g);
    if (g.ok) finish(true); else if (st.guesses.length >= MAX) finish(false);
    save(); render();
  };
  // suggestions
  const inp = $id("gm-in"), sug = $id("gm-sug");
  let list = [], sel = -1;
  const showSug = () => {
    const q = norm(inp.value);
    list = q.length < 2 ? [] : all.filter(m => m.n.includes(q)).sort((a, b) => (b.nt.startsWith(q) - a.nt.startsWith(q)) || a.label.length - b.label.length).slice(0, 8);
    sel = -1; sug.hidden = !list.length;
    sug.innerHTML = list.map((m, i) => `<li role="option" data-i="${i}">${esc(m.label)}</li>`).join("");
  };
  const pick = i => { const m = list[i]; if (!m) return; inp.value = m.label; sug.hidden = true; inp.dataset.id = m.id; };
  inp.oninput = () => { delete inp.dataset.id; showSug(); };
  inp.onkeydown = e => {
    if (sug.hidden) return;
    if (e.key === "ArrowDown" || e.key === "ArrowUp") { e.preventDefault(); sel = (sel + (e.key === "ArrowDown" ? 1 : -1) + list.length) % list.length; [...sug.children].forEach((li, i) => li.setAttribute("aria-selected", i === sel)); }
    else if (e.key === "Enter" && sel >= 0) { e.preventDefault(); pick(sel); }
    else if (e.key === "Escape") sug.hidden = true;
  };
  sug.onmousedown = e => { const li = e.target.closest("li"); if (li) { e.preventDefault(); pick(+li.dataset.i); } };
  inp.onblur = () => setTimeout(() => { sug.hidden = true; }, 150);
  $id("gm-form").onsubmit = e => {
    e.preventDefault();
    const v = inp.value.trim(); if (!v) return;
    let m = inp.dataset.id ? all.find(x => x.id === inp.dataset.id) : null;
    if (!m) { const q = norm(v); m = all.find(x => x.nt === q || x.n === q || norm(x.label) === q); }
    if (!m) { inp.classList.add("gm-bad"); setTimeout(() => inp.classList.remove("gm-bad"), 600); list = []; showSug(); return; }
    if (st.guesses.some(g => g.id === m.id)) { inp.value = ""; return; }
    const ok = m.id === ansId || norm(m.title) === norm(ans[1]) && norm(m.artist) === norm(ans[0]);
    guess({id: m.id, label: m.label, ok}); inp.value = ""; delete inp.dataset.id; sug.hidden = true;
  };
  $id("gm-skip").onclick = () => guess({skip: true, ok: false});
  render();
})();

/* ---------- Project Loved page (loved.html): the current round (data/loved/current.json) and past rounds (data/loved/history.json),
   both kept by tools/project_loved.py ---------- */
if (page === "loved.html") (async () => {
  const get = u => fetch(u + "?v=" + Date.now()).then(r => r.ok ? r.json() : null).catch(() => null);
  const [cur, hist] = await Promise.all([get("data/loved/current.json"), get("data/loved/history.json")]);
  const box = $id("lv-round");
  if (!cur || !cur.modes) { box.innerHTML = empty("No Project Loved round yet."); return; }
  const ends = Date.parse(cur.ends), open = ends > Date.now();
  const left = () => { const s = Math.max(0, Math.floor((ends - Date.now()) / 1000)), d = Math.floor(s / 86400), h = Math.floor(s / 3600) % 24, m = Math.floor(s / 60) % 60; return d ? `${d} day${d > 1 ? "s" : ""} ${h} h` : `${h} h ${m} min`; };
  $id("lv-title").textContent = cur.title;
  $id("lv-status").innerHTML = open
    ? `<span class="lv-live">Voting open</span> closes in <b id="lv-left">${left()}</b> · around ${new Date(ends).toLocaleString([], {weekday: "long", day: "numeric", month: "long", hour: "2-digit", minute: "2-digit"})} your time`
    : `<span class="lv-closed">Voting closed</span> on ${fmt(cur.ends)}. The maps that passed join the Loved category soon after.`;
  if (open) setInterval(() => { const x = $id("lv-left"); if (x) x.textContent = left(); }, 30000);
  $id("lv-news").href = cur.url;
  const total = cur.modes.reduce((n, m) => n + m.maps.length, 0);
  $id("lv-count").textContent = `${total} maps nominated in ${cur.modes.length} modes`;
  const tabs = $id("lv-tabs");
  tabs.innerHTML = cur.modes.map((m, i) => `<button type="button" class="chip" data-i="${i}" aria-pressed="${i === 0}">${esc(m.mode)} <small>${m.maps.length}</small></button>`).join("");
  const show = i => {
    const m = cur.modes[i];
    [...tabs.children].forEach((b, j) => b.setAttribute("aria-pressed", j === i));
    box.innerHTML = `<p class="xp-note">Picked by ${esc(m.captains || "the captains")}.${m.pack && okUrl(m.pack) ? ` <a href="${esc(m.pack)}" target="_blank" rel="noopener">Download all ${esc(m.mode)} picks (pack)</a>` : ""}</p>
      <div class="lv-grid">${m.maps.map(x => `<article class="lv-card">
        <a class="lv-img" href="https://osu.ppy.sh/beatmapsets/${+x.set}" target="_blank" rel="noopener"><img src="${esc(okUrl(x.image) && x.image ? x.image : `https://assets.ppy.sh/beatmaps/${+x.set}/covers/cover.jpg`)}" alt="" loading="lazy" decoding="async" onerror="this.src='https://assets.ppy.sh/beatmaps/${+x.set}/covers/cover.jpg'"></a>
        <div class="lv-body"><h3><a href="https://osu.ppy.sh/beatmapsets/${+x.set}" target="_blank" rel="noopener">${esc(x.title)}</a></h3>
        <p class="lv-by">by ${esc(x.mappers)}</p><p class="lv-info mono">${esc(x.info)}</p>
        ${x.note ? `<p class="lv-note">${esc(x.note)}</p>` : ""}
        ${x.desc ? `<p class="lv-desc">${esc(x.desc)}${x.by ? ` <small>— ${esc(x.by)}</small>` : ""}</p>` : ""}
        <div class="lv-act">${x.poll && okUrl(x.poll) && open ? `<a class="btn small" href="${esc(x.poll)}" target="_blank" rel="noopener">Vote</a>` : x.poll && okUrl(x.poll) ? `<a class="btn ghost small" href="${esc(x.poll)}" target="_blank" rel="noopener">See the poll</a>` : ""}<a class="btn ghost small" href="https://osu.ppy.sh/beatmapsets/${+x.set}" target="_blank" rel="noopener">Map page</a></div></div></article>`).join("")}</div>`;
  };
  tabs.onclick = e => { const b = e.target.closest("[data-i]"); if (b) show(+b.dataset.i); };
  show(0);
  const past = ((hist && hist.rounds) || []).filter(r => r.url !== cur.url);
  $id("lv-past").innerHTML = past.length ? past.slice(0, 24).map(r => `<a class="lv-past" href="${esc(r.url)}" target="_blank" rel="noopener"><b>${esc(r.title.replace(/^Project Loved:\s*/, ""))}</b><small>${fmt(r.published)}${r.count ? ` · ${r.count} maps` : ""}</small></a>`).join("") : empty("Past rounds will appear here.");
})();

/* ---------- Mapping hub (mapping.html): maps ranked this week (data/mapping/week.json, tools/mapping_week.py),
   Map of the Week archive (data/maps), mappers featured in our episodes (data/mapping/featured.json, edit by hand),
   mapping contests (events with a "Mapping" category) and the current Project Loved round ---------- */
if (page === "mapping.html") (async () => {
  const get = u => fetch(u + "?v=" + Date.now()).then(r => r.ok ? r.json() : null).catch(() => null);
  const released = d => Date.now() >= Date.parse(`${d}T${String(CONFIG.releaseHourGMT).padStart(2, "0")}:00:00Z`);
  const [week, feat, loved, mapNames, events] = await Promise.all([get("data/mapping/week.json"), get("data/mapping/featured.json"), get("data/loved/current.json"), get("data/maps/index.json"), loadEvents().catch(() => [])]);
  const MODE = {osu: "osu!", taiko: "osu!taiko", fruits: "osu!catch", mania: "osu!mania"};
  const len = s => `${Math.floor(s / 60)}:${String(s % 60).padStart(2, "0")}`;
  const cover = id => `https://assets.ppy.sh/beatmaps/${+id}/covers/cover.jpg`;
  // ranked this week
  const maps = (week && week.maps) || [];
  let mode = "", sort = "new";
  const draw = () => {
    let L = maps.filter(m => !mode || (m.modes || []).includes(mode));
    if (sort === "fav") L = [...L].sort((a, b) => b.favourites - a.favourites); else if (sort === "plays") L = [...L].sort((a, b) => b.plays - a.plays);
    $id("mh-week").innerHTML = L.length ? L.map(m => `<a class="mh-card" href="https://osu.ppy.sh/beatmapsets/${+m.id}" target="_blank" rel="noopener">
      <span class="mh-img"><img src="${cover(m.id)}" alt="" loading="lazy" decoding="async"><span class="mh-st">${m.stars[0] === m.stars[1] ? m.stars[1].toFixed(2) : `${m.stars[0].toFixed(1)}–${m.stars[1].toFixed(1)}`}★</span>${m.status && m.status !== "ranked" ? `<span class="mh-status">${esc(m.status)}</span>` : ""}</span>
      <span class="mh-b"><strong>${esc(m.title)}</strong><span class="mh-a">${esc(m.artist)}</span><span class="mh-m">mapped by <b>${esc(m.creator)}</b></span>
      <span class="mh-meta">${(m.modes || []).map(x => `<span>${MODE[x] || esc(x)}</span>`).join("")}<span>${m.diffs} diff${m.diffs > 1 ? "s" : ""}</span><span>${m.bpm} BPM</span><span>${len(m.length)}</span>${m.fa ? "<span>FA</span>" : ""}${m.storyboard ? "<span>Storyboard</span>" : ""}</span>
      <span class="mh-n"><span>♥ ${num(m.favourites)}</span><span>▶ ${num(m.plays)}</span><span>${fmt(m.ranked)}</span></span></span></a>`).join("") : empty("No map in this mode this week.");
    $id("mh-count").textContent = `${L.length} map${L.length > 1 ? "s" : ""}` + (week && week.updated ? ` · updated ${fmt(week.updated)}` : "");
  };
  const modes = [...new Set(maps.flatMap(m => m.modes || []))].sort((a, b) => Object.keys(MODE).indexOf(a) - Object.keys(MODE).indexOf(b));
  $id("mh-modes").innerHTML = [["", "All modes"], ...modes.map(m => [m, MODE[m] || m])].map(([k, l]) => `<button type="button" class="chip" data-m="${k}" aria-pressed="${k === ""}">${esc(l)}</button>`).join("");
  $id("mh-modes").onclick = e => { const b = e.target.closest("[data-m]"); if (!b) return; mode = b.dataset.m; [...$id("mh-modes").children].forEach(x => x.setAttribute("aria-pressed", x === b)); draw(); };
  $id("mh-sort").onchange = e => { sort = e.target.value; draw(); };
  draw();
  // featured in our episodes
  const F = (feat || []).filter(f => f && f.date && released(f.date)).sort((a, b) => b.date.localeCompare(a.date));
  $id("mh-feat").innerHTML = F.length ? F.map(f => `<a class="mh-f" href="https://osu.ppy.sh/beatmapsets/${+f.set}" target="_blank" rel="noopener"><img src="${cover(f.set)}" alt="" loading="lazy"><span><small>${esc(f.episode)}</small><strong>${esc(f.who)}</strong><em>${esc(f.what)}</em><span>${esc(f.why || "")}</span></span></a>`).join("") : empty("Coming with the next episode.");
  // map of the week archive (only once released)
  const mw = ((await Promise.all((mapNames || []).map(n => get(`data/maps/${n}`)))) || []).filter(m => m && m.date && m.title && released(m.date)).sort((a, b) => b.date.localeCompare(a.date));
  $id("mh-motw").innerHTML = mw.length ? mw.map(m => `<a class="mh-w" href="${esc(okUrl(m.link) ? m.link : "maps")}" target="_blank" rel="noopener"><small>${fmt(m.date)}</small><strong>${esc(m.artist)} - ${esc(m.title)}</strong><span>${esc(m.mapper || "")}${m.difficulty ? ` · [${esc(m.difficulty)}]` : ""}${m.stars ? ` · ${m.stars}★` : ""}</span></a>`).join("") : empty("The first Map of the Week is on its way.");
  // contests + loved
  const C = events.filter(e => evCats(e).some(c => /mapping|beatmapping|bwc|contest/i.test(c)) || /beatmapping|mapping/i.test(e.title || "")).slice(-4).reverse();
  $id("mh-contests").innerHTML = `<a class="mh-w" href="article?id=obwc-2026-results"><small>16 December 2026</small><strong>China win the o!bwc 2026</strong><span>Results, podium and the winning maps</span></a>` + C.map(e => `<a class="mh-w" href="event?id=${encodeURIComponent(e._id)}"><small>${esc(evRange(e))}</small><strong>${esc(e.title)}</strong><span>${esc(evStatus(e))}</span></a>`).join("");
  if (loved && loved.modes) {
    const n = loved.modes.reduce((s, m) => s + m.maps.length, 0), open = Date.parse(loved.ends) > Date.now();
    $id("mh-loved").innerHTML = `<a class="mh-loved" href="loved"><strong>${esc(loved.title)}</strong><span>${n} maps nominated · ${open ? `voting closes ${fmt(loved.ends)}` : "voting closed"}</span><span class="btn small">See the maps</span></a>`;
  }
})();
