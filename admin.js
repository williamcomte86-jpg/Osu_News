/* Osu_News admin panel. Publishes through the GitHub API: only people with write access to the repository AND a valid token can use it. */
(() => {
  const REPO = "williamcomte86-jpg/Osu_News", BRANCH = "main";
  const app = document.getElementById("admin");
  let token = ""; try { token = sessionStorage.getItem("gh") || ""; } catch (e) {}
  const slug = s => s.toLowerCase().normalize("NFD").replace(/[\u0300-\u036f]/g, "").replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "").slice(0, 50);
  const b64 = s => btoa(unescape(encodeURIComponent(s))), unb64 = s => decodeURIComponent(escape(atob(s.replace(/\n/g, ""))));
  const one = s => String(s || "").replace(/\s*\n\s*/g, " ").trim();
  const api = async (path, opt = {}) => {
    const r = await fetch("https://api.github.com/" + path, {cache: "no-store", ...opt, headers: {Accept: "application/vnd.github+json", Authorization: "Bearer " + token, ...(opt.body ? {"Content-Type": "application/json"} : {})}});
    const j = await r.json().catch(() => ({})); if (!r.ok) throw new Error(j.message || "HTTP " + r.status); return j;
  };
  const getFile = p => api(`repos/${REPO}/contents/${p}?ref=${BRANCH}`).then(j => ({sha: j.sha, text: unb64(j.content)})).catch(() => null);
  const putFile = (p, content, msg, sha, raw) => api(`repos/${REPO}/contents/${p}`, {method: "PUT", body: JSON.stringify({message: msg, branch: BRANCH, content: raw ? content : b64(content), ...(sha ? {sha} : {})})});
  const readIndex = async dir => { const f = await getFile(dir + "/index.json"); return {sha: f && f.sha, list: f ? JSON.parse(f.text) : []}; };
  const writeIndex = (dir, ix, msg) => putFile(dir + "/index.json", JSON.stringify(ix.list, null, 2) + "\n", msg, ix.sha);
  const upload = async file => {
    const name = Date.now() + "-" + file.name.toLowerCase().replace(/[^a-z0-9.]+/g, "-");
    const data = await new Promise(res => { const r = new FileReader(); r.onload = () => res(r.result.split(",")[1]); r.readAsDataURL(file); });
    await putFile("images/uploads/" + name, data, "Upload " + name, null, true); return "images/uploads/" + name;
  };
  const clean = o => Object.fromEntries(Object.entries(o).filter(([, v]) => v));

  // [name, type, label, required, options]
  const FORMS = {
    news: {label: "News", dir: "news", fields: [["date", "date", "Date", 1], ["title", "text", "Title", 1], ["text", "textarea", "Text", 1], ["link", "url", "Source link (optional)"], ["event", "eventsel", "Related event (optional)"], ["image", "file", "Image (optional)"]],
      build: v => ({name: `${v.date}-${slug(v.title)}.json`, body: JSON.stringify(clean({date: v.date, title: one(v.title), text: one(v.text), link: v.link, event: v.event, image: v.image}), null, 2)})},
    article: {label: "Article", dir: "articles", fields: [["date", "date", "Date", 1], ["title", "text", "Title", 1], ["summary", "text", "Summary", 1], ["tags", "text", "Tags (comma separated)"], ["cover", "file", "Cover image (optional)"], ["body", "textarea", "Article (Markdown)", 1]],
      build: v => ({name: `${slug(v.title)}.md`, body: `---\ntitle: ${one(v.title)}\ndate: ${v.date}\nsummary: ${one(v.summary)}\ntags: ${one(v.tags)}\n${v.cover ? "cover: " + v.cover + "\n" : ""}---\n${v.body}\n`})},
    event: {label: "Event", dir: "events", fields: [["start", "date", "Start date", 1], ["end", "date", "End date (same as start for one day)"], ["time", "time", "Start time in GMT (optional)"], ["title", "text", "Title", 1], ["categories", "textarea", "Categories (one per line: Name | short description)"], ["description", "textarea", "Short description (shown in the calendar)", 1], ["details", "textarea", "Full page text (Markdown, optional)"], ["bracket", "url", "Bracket link (optional)"], ["bracketEmbed", "url", "Bracket embed link, https (optional)"], ["links", "textarea", "Useful links (one per line: Label | URL)"], ["image", "file", "Cover image (optional)"]],
      build: v => {
        if (v.end && v.end < v.start) throw new Error("The end date is before the start date.");
        const lines = t => t.split("\n").map(x => x.trim()).filter(Boolean);
        const categories = lines(v.categories).map(l => { const [name, ...r] = l.split("|"); return clean({name: name.trim(), description: r.join("|").trim()}); });
        const links = lines(v.links).map(l => { const [label, ...r] = l.split("|"); return r.length ? {label: label.trim(), url: r.join("|").trim()} : {label: l, url: l}; });
        return {name: `${v.start}-${slug(v.title)}.json`, body: JSON.stringify(clean({start: v.start, end: v.end && v.end !== v.start ? v.end : "", time: v.time, title: one(v.title), categories: categories.length ? categories : "", description: one(v.description), details: v.details, bracket: v.bracket, bracketEmbed: v.bracketEmbed, links: links.length ? links : "", image: v.image}), null, 2)};
      }},
    map: {label: "Map of the week", dir: "maps", fields: [["date", "date", "Episode date (any day of that week: it is moved to its Monday)", 1], ["link", "url", "osu! beatmap link", 1], ["note", "textarea", "Why we picked it (optional)"], ["focus", "select", "Image framing (keep the important part visible)", 0, ["center", "top", "bottom"]], ["custom", "file", "Custom image instead of the map background (optional)"]],
      build: v => {
        if (!/^https:\/\/osu\.ppy\.sh\/(beatmapsets|beatmaps|b|s)\/\d+/.test(v.link)) throw new Error("Paste an osu! beatmap link, for example https://osu.ppy.sh/beatmapsets/123456#osu/654321");
        const d = new Date(v.date + "T12:00:00Z"); d.setUTCDate(d.getUTCDate() - (d.getUTCDay() + 6) % 7); // Monday of that week = episode day
        const monday = d.toISOString().slice(0, 10);
        return {name: `${monday}.json`, body: JSON.stringify(clean({date: monday, link: v.link, note: one(v.note), focus: v.focus !== "center" ? v.focus : "", custom: v.custom, pending: true}), null, 2), after: `Week of ${monday}: title, artist, mapper, difficulty, stars and cover are added from osu! in 1-2 minutes. The map appears on the site and on Discord when that episode is released (Monday 16:00 GMT).`};
      }},
    announce: {label: "Discord announcement", dir: "announcements", noIndex: true, fields: [["platform", "select", "Platform", 1, ["YouTube", "TikTok", "Instagram"]], ["title", "text", "Title", 1], ["url", "url", "Post link", 1], ["message", "textarea", "Message (optional)"]],
      build: v => ({name: `${Date.now()}-${slug(v.platform)}.json`, body: JSON.stringify(clean({platform: v.platform, title: one(v.title), url: v.url, message: one(v.message)}), null, 2)})}
  };

  const field = ([n, t, l, req, opt]) => `<label for="f_${n}">${esc(l)}${req ? " *" : ""}</label>` + (t === "textarea" ? `<textarea id="f_${n}" ${req ? "required" : ""} ${n === "body" ? 'style="min-height:18rem"' : ""}></textarea>` : t === "eventsel" ? `<select id="f_${n}"><option value="">None</option></select>` : t === "select" ? `<select id="f_${n}">${opt.map(o => `<option>${esc(o)}</option>`).join("")}</select>` : `<input id="f_${n}" type="${t}" ${req ? "required" : ""}>`);
  const say = (m, ok) => { const s = app.querySelector(".status"); if (s) { s.className = "status " + (ok ? "ok" : "err"); s.textContent = m; } };

  const tabs = (cur, user) => `<p>Signed in as <strong>${esc(user)}</strong> · <button class="chip" id="out">Sign out</button></p><div class="row">${[...Object.entries(FORMS).map(([k, f]) => [k, f.label]), ["manage", "Manage / delete"], ["stats", "Statistics"]].map(([k, l]) => `<button class="chip" data-t="${k}" aria-pressed="${k === cur}">${esc(l)}</button>`).join("")}</div>`;

  async function show(cur, user) {
    app.innerHTML = tabs(cur, user) + `<div id="pane"></div><p class="status" role="status"></p>`;
    app.querySelector("#out").onclick = () => { try { sessionStorage.removeItem("gh"); } catch (e) {} token = ""; login(); };
    app.querySelectorAll("[data-t]").forEach(b => b.onclick = () => show(b.dataset.t, user));
    const pane = app.querySelector("#pane");
    if (cur === "manage") return manage(pane);
    if (cur === "stats") return stats(pane);
    const F = FORMS[cur];
    pane.innerHTML = `<form>${F.fields.map(field).join("")}<div class="row"><button class="btn" type="submit">Publish</button></div></form>`;
    const form = pane.querySelector("form");
    const evSel = pane.querySelector("#f_event");
    if (evSel) fetch("events/index.json?v=" + Date.now()).then(r => r.json()).then(l => l.forEach(n => evSel.insertAdjacentHTML("beforeend", `<option value="${esc(n.replace(".json", ""))}">${esc(n.replace(".json", ""))}</option>`))).catch(() => {}); form.querySelectorAll("input[type=date]").forEach(i => i.value = new Date().toLocaleDateString("en-CA"));
    form.onsubmit = async e => {
      e.preventDefault(); const btn = form.querySelector("button"); btn.disabled = true; say("Publishing…", true);
      try {
        const v = {}; for (const f of F.fields) { const el = form.querySelector("#f_" + f[0]); v[f[0]] = f[1] === "file" ? "" : el.value.trim(); if (f[1] === "file" && el.files[0]) { say("Uploading image…", true); v[f[0]] = await upload(el.files[0]); } }
        const built = F.build(v), {name, body} = built;
        if (await getFile(`${F.dir}/${name}`)) throw new Error("A file with this name already exists (for a map: there is already a map for this week, delete it first in Manage / delete). Change the title or date.");
        await putFile(`${F.dir}/${name}`, body, `Add ${F.dir}/${name}`);
        if (!F.noIndex) { const ix = await readIndex(F.dir); if (!ix.list.includes(name)) ix.list.push(name); await writeIndex(F.dir, ix, `Add ${name} to ${F.dir}`); }
        say(`Published ${name}. The site updates in 1-2 minutes.${F.noIndex ? " The Discord message is sent shortly after." : ""} ${built.after || ""}`, true); form.reset();
        form.querySelectorAll("input[type=date]").forEach(i => i.value = new Date().toLocaleDateString("en-CA"));
      } catch (er) { say("Error: " + er.message, false); }
      btn.disabled = false;
    };
  }

  async function manage(pane) {
    pane.innerHTML = `<label for="dirsel">Section</label><select id="dirsel">${["news", "articles", "events", "maps"].map(d => `<option>${d}</option>`).join("")}</select><div id="items"></div>`;
    const draw = async () => {
      const dir = pane.querySelector("#dirsel").value, box = pane.querySelector("#items"); box.textContent = "Loading…";
      try {
        const ix = await readIndex(dir);
        box.innerHTML = ix.list.length ? ix.list.map(n => `<div class="item"><span>${esc(n)}</span><button class="chip" data-del="${esc(n)}">Delete</button></div>`).join("") : "<p>Nothing here.</p>";
        box.querySelectorAll("[data-del]").forEach(b => b.onclick = async () => {
          const n = b.dataset.del; if (!confirm(`Delete ${dir}/${n}? The change goes live in 1-2 minutes.`)) return;
          try { const cur = await readIndex(dir); cur.list = cur.list.filter(x => x !== n); await writeIndex(dir, cur, `Remove ${n} from ${dir}`);
            const f = await getFile(`${dir}/${n}`); if (f) await api(`repos/${REPO}/contents/${dir}/${n}`, {method: "DELETE", body: JSON.stringify({message: `Delete ${dir}/${n}`, sha: f.sha, branch: BRANCH})});
            say("Deleted " + n, true); draw(); } catch (er) { say("Error: " + er.message, false); }
        });
      } catch (er) { box.textContent = "Error: " + er.message; }
    };
    pane.querySelector("#dirsel").onchange = draw; draw();
  }

  async function stats(pane) {
    const code = CONFIG.goatcounter;
    if (!code) { pane.innerHTML = "<p>Statistics are not set up yet. Create a free GoatCounter site, then put its code in <code>goatcounter</code> in the CONFIG of <code>site.js</code> (see the guide).</p>"; return; }
    let key = ""; try { key = sessionStorage.getItem("gc") || ""; } catch (e) {}
    if (!key) {
      pane.innerHTML = `<p>Paste your GoatCounter API key (permission: read statistics). It stays in this tab only.</p><label for="gck">GoatCounter API key</label><input id="gck" type="password" autocomplete="off"><div class="row"><button class="btn" id="gcgo">Show statistics</button></div>`;
      pane.querySelector("#gcgo").onclick = () => { try { sessionStorage.setItem("gc", pane.querySelector("#gck").value.trim()); } catch (e) {} stats(pane); };
      return;
    }
    const dash = `https://${code}.goatcounter.com`, iso = d => d.toISOString().replace(/\.\d{3}/, "");
    /* GoatCounter limits how fast the API can be called (HTTP 429): one request at a time, wait and retry when limited, and keep results for 5 minutes. */
    const wait = ms => new Promise(r => setTimeout(r, ms));
    const gc = async (path, q, tries = 4) => {
      const url = `${dash}/api/v0/${path}?${new URLSearchParams(q)}`;
      try { const c = JSON.parse(sessionStorage.getItem("gc:" + url) || "null"); if (c && Date.now() - c.t < 3e5) return c.d; } catch (e) {}
      const r = await fetch(url, {headers: {Authorization: "Bearer " + key, Accept: "application/json"}});
      if (r.status === 429 && tries > 0) {
        const reset = Number(r.headers.get("X-Rate-Limit-Reset") || r.headers.get("Retry-After")) || 2;
        pane.querySelector("#gcl").innerHTML = `<p>GoatCounter asks us to slow down, retrying in ${Math.ceil(reset)} s…</p>`;
        await wait(Math.min(reset, 15) * 1000 + 300);
        return gc(path, q, tries - 1);
      }
      if (!r.ok) throw new Error(path + ": HTTP " + r.status + (r.status === 404 ? " (no data for this period, or wrong GoatCounter code in CONFIG)" : "") + (r.status === 401 || r.status === 403 ? " (wrong key or missing permission)" : r.status === 429 ? " (too many requests, try again in a minute)" : ""));
      const d = await r.json();
      try { sessionStorage.setItem("gc:" + url, JSON.stringify({t: Date.now(), d})); } catch (e) {}
      await wait(400);
      return d;
    };
    const now = new Date(Math.ceil(Date.now() / 36e5) * 36e5), day0 = new Date(Date.UTC(now.getUTCFullYear(), now.getUTCMonth(), now.getUTCDate()));
    const R = [["Today", day0], ["Last 7 days", new Date(+day0 - 6 * 864e5)], ["Last 30 days", new Date(+day0 - 29 * 864e5)], ["All time", new Date((CONFIG.statsSince || "2026-11-28") + "T00:00:00Z")]];
    pane.innerHTML = `<p><span id="gcs">Loading statistics…</span> <a href="${dash}" target="_blank" rel="noopener">Open the full GoatCounter dashboard</a> · <button class="chip" id="gcout">Forget key</button></p><div class="stats" id="gct"></div><div id="gcl"></div>`;
    pane.querySelector("#gcout").onclick = () => { try { sessionStorage.removeItem("gc"); } catch (e) {} stats(pane); };
    try {
      const tot = [];
      for (const [, from] of R) tot.push(await gc("stats/total", {start: iso(from), end: iso(now)}).catch(er => { console.warn(er); return {total: "–", total_events: "–", err: er.message}; }));
      if (tot.every(t => t.err)) throw new Error(tot[0].err);
      pane.querySelector("#gct").innerHTML = R.map(([l], i) => `<div class="stat"><b>${(typeof tot[i].total === "number" ? tot[i].total.toLocaleString("en-GB") : tot[i].total ?? 0)}</b><span>${l}<br>page views</span><br><small>${(typeof tot[i].total_events === "number" ? tot[i].total_events.toLocaleString("en-GB") : tot[i].total_events ?? 0)} link clicks</small></div>`).join("");
      const h = await gc("stats/hits", {start: iso(R[1][1]), end: iso(now), limit: 50}).catch(er => { console.warn(er); return {hits: []}; });
      const rows = (h.hits || []).map(x => ({p: x.path, n: x.count ?? 0, ev: !!x.event}));
      const tab = (title, a) => `<h3>${title}</h3>${a.length ? a.slice(0, 12).map(x => `<div class="item"><span>${esc(x.p)}</span><strong>${x.n}</strong></div>`).join("") : "<p>No data yet.</p>"}`;
      pane.querySelector("#gcl").innerHTML = tab("Top pages (last 7 days)", rows.filter(x => !x.ev)) + tab("Most clicked links (last 7 days)", rows.filter(x => x.ev));
      const st = pane.querySelector("#gcs"); if (st) st.textContent = `Updated ${new Date().toLocaleTimeString("en-GB", {hour: "2-digit", minute: "2-digit"})}.`;
      say("", true);
    } catch (er) {
      pane.querySelector("#gcl").innerHTML = `<p class="status err">Could not load statistics: ${esc(er.message)}. If it says "Failed to fetch", your browser blocked the request: use the full GoatCounter dashboard instead.</p>`;
    }
  }

  async function start() {
    try {
      const repo = await api("repos/" + REPO);
      if (!repo.permissions || !repo.permissions.push) throw new Error("This token has no write access to the repository.");
      try { localStorage.setItem("skipgc", "t"); } catch (e) {}
      const me = await api("user"); show("news", me.login);
    } catch (er) { try { sessionStorage.removeItem("gh"); } catch (e) {} token = ""; login(er.message); }
  }
  function login(msg) {
    app.innerHTML = `<p>Restricted area. Sign in with a GitHub token that has write access to the Osu_News repository (see the admin guide).</p><label for="tk">GitHub token</label><input id="tk" type="password" autocomplete="off"><div class="row"><button class="btn" id="go">Sign in</button></div><p class="status err" role="status">${msg ? esc(msg) : ""}</p>`;
    app.querySelector("#go").onclick = () => { token = app.querySelector("#tk").value.trim(); try { sessionStorage.setItem("gh", token); } catch (e) {} start(); };
  }
  token ? start() : login();
})();