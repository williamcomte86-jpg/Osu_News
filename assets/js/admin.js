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
    await putFile("assets/images/uploads/" + name, data, "Upload " + name, null, true); return "assets/images/uploads/" + name;
  };
  const clean = o => Object.fromEntries(Object.entries(o).filter(([, v]) => v));

  // [name, type, label, required, options]
  const FORMS = {
    news: {label: "News", dir: "data/news", draftable: true, fields: [["date", "date", "Date", 1], ["title", "text", "Title", 1], ["text", "textarea", "Text", 1], ["link", "url", "Source link (optional)"], ["event", "eventsel", "Related event (optional)"], ["image", "file", "Image (optional)"]],
      build: v => ({name: `${v.date}-${slug(v.title)}.json`, body: JSON.stringify(clean({date: v.date, title: one(v.title), text: one(v.text), link: v.link, event: v.event, image: v.image}), null, 2)})},
    article: {label: "Article", dir: "data/articles", draftable: true, fields: [["date", "date", "Date", 1], ["title", "text", "Title", 1], ["summary", "text", "Summary", 1], ["tags", "text", "Tags (comma separated)"], ["cover", "file", "Cover image (optional)"], ["body", "textarea", "Article (Markdown)", 1]],
      build: v => ({name: `${slug(v.title)}.md`, body: `---\ntitle: ${one(v.title)}\ndate: ${v.date}\nsummary: ${one(v.summary)}\ntags: ${one(v.tags)}\n${v.cover ? "cover: " + v.cover + "\n" : ""}---\n${v.body}\n`})},
    event: {label: "Event", dir: "data/events", fields: [["start", "date", "Start date", 1], ["end", "date", "End date (same as start for one day)"], ["time", "time", "Start time in GMT (optional)"], ["title", "text", "Title", 1], ["categories", "textarea", "Categories (one per line: Name | short description)"], ["description", "textarea", "Short description (shown in the calendar)", 1], ["details", "textarea", "Full page text (Markdown, optional)"], ["bracket", "url", "Bracket link (optional)"], ["bracketEmbed", "url", "Bracket embed link, https (optional)"], ["links", "textarea", "Useful links (one per line: Label | URL)"], ["streams", "textarea", "Where to watch the matches (one per line: Label | URL), e.g. osulive (Twitch) | https://www.twitch.tv/osulive"], ["image", "file", "Cover image (optional)"], ["logo", "file", "Logo, square (optional, shown in the events list)"], ["format", "select", "Format (events list)", 0, ["", "Online", "LAN", "International LAN"]], ["location", "text", "Location for a LAN, e.g. Banten, Indonesia (optional)"], ["locationCC", "text", "Country code of the location, e.g. ID (optional)"], ["mode", "select", "Game mode (optional)", 0, ["", "osu!", "osu!taiko", "osu!catch", "osu!mania", "All modes"]], ["teams", "text", "Teams or players, e.g. 64 or 8+ (optional)"], ["prize", "text", "Prize, e.g. $10,000 or Profile badges (optional)"], ["featured", "select", "Show in the Featured tab of the events page", 0, ["No", "Yes"]]],
      build: v => {
        if (v.end && v.end < v.start) throw new Error("The end date is before the start date.");
        const lines = t => t.split("\n").map(x => x.trim()).filter(Boolean);
        const categories = lines(v.categories).map(l => { const [name, ...r] = l.split("|"); return clean({name: name.trim(), description: r.join("|").trim()}); });
        const links = lines(v.links).map(l => { const [label, ...r] = l.split("|"); return r.length ? {label: label.trim(), url: r.join("|").trim()} : {label: l, url: l}; });
        const streams = lines(v.streams).map(l => { const [label, ...r] = l.split("|"); return r.length ? {label: label.trim(), url: r.join("|").trim()} : {label: l, url: l}; }).filter(l => /^https:\/\//.test(l.url));
        return {name: `${v.start}-${slug(v.title)}.json`, body: JSON.stringify(clean({start: v.start, end: v.end && v.end !== v.start ? v.end : "", time: v.time, title: one(v.title), categories: categories.length ? categories : "", description: one(v.description), details: v.details, bracket: v.bracket, bracketEmbed: v.bracketEmbed, links: links.length ? links : "", streams: streams.length ? streams : "", image: v.image, logo: v.logo, format: v.format, location: one(v.location || ""), locationCC: (v.locationCC || "").toUpperCase().slice(0, 2), mode: v.mode, teams: one(v.teams || ""), prize: one(v.prize || ""), featured: v.featured === "Yes" ? true : ""}), null, 2)};
      }},
    map: {label: "Map of the week", dir: "data/maps", fields: [["date", "date", "Episode date (any day of that week: it is moved to its Monday)", 1], ["link", "url", "osu! beatmap link", 1], ["note", "textarea", "Why we picked it (optional)"], ["hints", "text", "Spoiler-free hints shown before Monday (optional, comma separated, e.g. Electronic, Collab)"], ["custom", "file", "Custom image instead of the osu! banner (optional)"]],
      build: v => {
        if (!/^https:\/\/osu\.ppy\.sh\/(beatmapsets|beatmaps|b|s)\/\d+/.test(v.link)) throw new Error("Paste an osu! beatmap link, for example https://osu.ppy.sh/beatmapsets/123456#osu/654321");
        const d = new Date(v.date + "T12:00:00Z"); d.setUTCDate(d.getUTCDate() - (d.getUTCDay() + 6) % 7); // Monday of that week = episode day
        const monday = d.toISOString().slice(0, 10);
        return {name: `${monday}.json`, body: JSON.stringify(clean({date: monday, link: v.link, note: one(v.note), hints: one(v.hints), custom: v.custom, pending: true}), null, 2), after: `Week of ${monday}: title, artist, mapper, difficulty, stars and cover are added from osu! in 1-2 minutes. The map appears on the site and on Discord when that episode is released (Monday 16:00 GMT).`};
      }},
    vote: {label: "Community vote", dir: "data/votes", fields: [["week", "date", "Episode where the winner is presented (moved to its Monday)", 1], ["candidates", "textarea", "Candidate maps: one osu! link per line (2 to 10, ideally 3 to 5)", 1], ["days", "select", "Vote duration (days)", 1, ["1", "2", "3", "4", "5", "6", "7"]], ["note", "textarea", "Message under the poll (optional)"]],
      build: v => {
        const links = v.candidates.split("\n").map(l => l.trim()).filter(Boolean);
        if (links.length < 2 || links.length > 10) throw new Error("Give between 2 and 10 osu! links, one per line.");
        const bad = links.find(l => !/^https:\/\/osu\.ppy\.sh\/(beatmapsets|beatmaps|b|s)\/\d+/.test(l)); if (bad) throw new Error("Not an osu! beatmap link: " + bad);
        const d = new Date(v.week + "T12:00:00Z"); d.setUTCDate(d.getUTCDate() - (d.getUTCDay() + 6) % 7);
        const monday = d.toISOString().slice(0, 10);
        return {name: `${monday}.json`, body: JSON.stringify(clean({week: monday, candidates: links.map(link => ({link})), days: +v.days || 3, note: one(v.note), pending: true}), null, 2), after: "In 1-2 minutes the maps are filled from osu! and the poll is posted in the map-of-the-week channel. The counts on the site are updated every 2 hours."};
      }},
    announce: {label: "Discord announcement", dir: "data/announcements", noIndex: true, fields: [["platform", "select", "Platform", 1, ["YouTube", "TikTok", "Instagram"]], ["title", "text", "Title", 1], ["url", "url", "Post link", 1], ["message", "textarea", "Message (optional)"]],
      build: v => ({name: `${Date.now()}-${slug(v.platform)}.json`, body: JSON.stringify(clean({platform: v.platform, title: one(v.title), url: v.url, message: one(v.message)}), null, 2)})}
  };

  const field = ([n, t, l, req, opt]) => `<label for="f_${n}">${esc(l)}${req ? " *" : ""}</label>` + (t === "textarea" ? `<textarea id="f_${n}" ${req ? "required" : ""} ${n === "body" ? 'style="min-height:18rem"' : ""}></textarea>` : t === "eventsel" ? `<select id="f_${n}"><option value="">None</option></select>` : t === "select" ? `<select id="f_${n}">${opt.map(o => `<option>${esc(o)}</option>`).join("")}</select>` : `<input id="f_${n}" type="${t}" ${req ? "required" : ""}>`);
  const say = (m, ok) => { const s = app.querySelector(".status"); if (s) { s.className = "status " + (ok ? "ok" : "err"); s.textContent = m; } };

  /* Press kit numbers: import a dashboard backup (08_Dashboard, "Sauvegarder (.json)") and save data/stats.json.
     Only public numbers are kept: followers, subscribers, views, members. Nothing else from the file is sent. */
  const presskitPane = pane => {
    pane.innerHTML = `<p>Import the dashboard backup (<b>osu-news-dashboard_….json</b>, made with « Sauvegarder (.json) » in 08_Dashboard). The press kit page shows the latest week.</p>
      <label for="pk_file">Dashboard backup (.json)</label><input id="pk_file" type="file" accept=".json,application/json">
      <div id="pk_prev"></div><button class="btn" type="button" id="pk_save" hidden>Save to the site</button>`;
    let out = null;
    pane.querySelector("#pk_file").onchange = async e => {
      out = null; pane.querySelector("#pk_save").hidden = true;
      const f = e.target.files[0]; if (!f) return;
      let d; try { d = JSON.parse(await f.text()); } catch (er) { say("This file is not valid JSON.", false); return; }
      const weeks = (d.weekly || []).filter(w => w && w.date).sort((a, b) => a.date.localeCompare(b.date));
      if (!weeks.length) { say("No weekly numbers in this file: is it a dashboard backup?", false); return; }
      const w = weeks[weeks.length - 1], n = x => Number.isFinite(+x) ? +x : 0;
      const posts = (d.posts || []).filter(x => x && Number.isFinite(+x.views));
      out = {updated: w.date, source: "dashboard", youtube_subscribers: n(w.yt_subs), youtube_views: n(w.yt_views), instagram_followers: n(w.ig_followers), instagram_views: n(w.ig_views),
        tiktok_followers: n(w.tt_followers), tiktok_views: n(w.tt_views), discord_members: n(w.discord_members), site_visitors_week: n(w.site_visitors),
        total_video_views: posts.reduce((s, x) => s + n(x.views), 0), episodes: posts.filter(x => /pisode/i.test(x.kind || "") && x.platform === "YouTube").length,
        shorts: posts.filter(x => /short/i.test(x.kind || "") && x.platform === "YouTube").length};
      pane.querySelector("#pk_prev").innerHTML = `<p class="hint">Week of ${esc(w.date)}. Check the numbers, then save.</p>` + Object.entries(out).filter(([k]) => !["updated", "source"].includes(k))
        .map(([k, v]) => `<div class="item"><span>${esc(k.replace(/_/g, " "))}</span><strong>${esc(String(v))}</strong></div>`).join("");
      pane.querySelector("#pk_save").hidden = false; say("", true);
    };
    pane.querySelector("#pk_save").onclick = async () => {
      if (!out) return;
      try { say("Saving…", true); const cur = await getFile("data/stats.json");
        await putFile("data/stats.json", JSON.stringify(out, null, 1) + "\n", "Update press kit numbers", cur && cur.sha);
        say("Saved. The press kit page shows the new numbers in about a minute.", true); }
      catch (er) { say("Could not save: " + er.message, false); }
    };
  };
  const tabs = (cur, user) => `<p>Signed in as <strong>${esc(user)}</strong> · <button class="chip" id="out">Sign out</button></p><div class="row">${[...Object.entries(FORMS).map(([k, f]) => [k, f.label]), ["results", "Event results & schedule"], ["glossary", "Glossary"], ["tips", "News tips"], ["drafts", "Drafts"], ["manage", "Manage / delete"], ["stats", "Statistics"], ["presskit", "Press kit numbers"]].map(([k, l]) => `<button class="chip" data-t="${k}" aria-pressed="${k === cur}">${esc(l)}</button>`).join("")}</div>`;

  /* publishes a built file: file + index (one place, used by Publish and by "Publish now" on a draft) */
  async function publishBuilt(F, built) {
    const {name, body} = built;
    if (await getFile(`${F.dir}/${name}`)) throw new Error("A file with this name already exists (for a map: there is already a map for this week, delete it first in Manage / delete). Change the title or date.");
    await putFile(`${F.dir}/${name}`, body, `Add ${F.dir}/${name}`);
    if (!F.noIndex) { const ix = await readIndex(F.dir); if (!ix.list.includes(name)) ix.list.push(name); await writeIndex(F.dir, ix, `Add ${name} to ${F.dir}`); }
  }
  const delFile = async (p, msg) => { const f = await getFile(p); if (f) await api(`repos/${REPO}/contents/${p}`, {method: "DELETE", body: JSON.stringify({message: msg, sha: f.sha, branch: BRANCH})}); };

  async function show(cur, user, draft) {
    app.innerHTML = tabs(cur, user) + `<div id="pane"></div><p class="status" role="status"></p><div id="preview"></div>`;
    app.querySelector("#out").onclick = () => { try { sessionStorage.removeItem("gh"); } catch (e) {} token = ""; login(); };
    app.querySelectorAll("[data-t]").forEach(b => b.onclick = () => show(b.dataset.t, user));
    const pane = app.querySelector("#pane");
    if (cur === "manage") return manage(pane);
    if (cur === "stats") return stats(pane);
    if (cur === "presskit") return presskitPane(pane);
    if (cur === "results") return results(pane);
    if (cur === "glossary") return glossary(pane);
    if (cur === "tips") return tipsPane(pane);
    if (cur === "drafts") return drafts(pane, user);
    const F = FORMS[cur];
    const extra = F.draftable ? `<label for="f__when">Publish later (optional: date and time in your time zone)</label><input id="f__when" type="datetime-local">
      <p class="hint">Leave empty to publish now. With a date, the post is saved and published automatically at that time (within the hour).</p>` : "";
    const buttons = F.draftable ? `<button class="btn ghost" type="button" id="b_prev">Preview</button><button class="btn ghost" type="button" id="b_draft">Save as draft</button>` : "";
    pane.innerHTML = `${draft ? `<p class="note">Editing the draft <strong>${esc(draft.path)}</strong>. Images already uploaded are kept unless you choose a new one.</p>` : ""}<form>${F.fields.map(field).join("")}${extra}<div class="row">${buttons}<button class="btn" type="submit">${draft ? "Publish this draft" : "Publish"}</button></div></form>`;
    const form = pane.querySelector("form");
    const evSel = pane.querySelector("#f_event");
    const setToday = () => form.querySelectorAll("input[type=date]").forEach(i => { if (!i.value) i.value = new Date().toLocaleDateString("en-CA"); });
    const fill = () => { if (!draft) return; for (const [k, val] of Object.entries(draft.values)) { const el = form.querySelector("#f_" + k); if (el && el.type !== "file") el.value = val; } };
    if (evSel) fetch("data/events/index.json?v=" + Date.now()).then(r => r.json()).then(l => { l.forEach(n => evSel.insertAdjacentHTML("beforeend", `<option value="${esc(n.replace(".json", ""))}">${esc(n.replace(".json", ""))}</option>`)); fill(); }).catch(() => {});
    fill(); setToday();
    ["f_body", "f_details"].forEach(id => { const ta = form.querySelector("#" + id); if (ta) mdToolbar(ta); });
    if (cur === "vote") { form.querySelector("#f_days").value = "3"; voteStatus(pane); }
    if (draft && draft.publish_at) { const d = new Date(draft.publish_at); form.querySelector("#f__when").value = new Date(+d - d.getTimezoneOffset() * 6e4).toISOString().slice(0, 16); }

    /* reads the form. doUpload=false (preview): local images are shown without being uploaded */
    const collect = async doUpload => {
      const v = {};
      for (const f of F.fields) {
        const el = form.querySelector("#f_" + f[0]);
        if (f[1] !== "file") { v[f[0]] = el.value.trim(); continue; }
        v[f[0]] = draft && draft.values[f[0]] || "";
        if (el.files[0]) { if (doUpload) { say("Uploading image…", true); v[f[0]] = await upload(el.files[0]); } else v[f[0]] = URL.createObjectURL(el.files[0]); }
      }
      return v;
    };
    const when = () => { const w = form.querySelector("#f__when"); return w && w.value ? new Date(w.value) : null; };
    const done = msg => { say(msg, true); form.reset(); setToday(); app.querySelector("#preview").innerHTML = ""; draft = null; };

    if (F.draftable) {
      form.querySelector("#b_prev").onclick = async () => {
        if (!form.reportValidity()) return;
        const v = await collect(false), box = app.querySelector("#preview");
        if (cur === "news") box.innerHTML = `<h2>Preview</h2><p class="hint">This is how the news card will look.</p><div class="stack">${newsCard({...v, _id: "preview"})}</div>`;
        else box.innerHTML = `<h2>Preview</h2><div class="card preview-box"><div id="article"><time>${fmt(v.date)}</time><h1>${esc(v.title)}</h1>${tags(one(v.tags).split(",").map(t => t.trim()).filter(Boolean))}${v.cover ? `<img class="cover" src="${esc(v.cover)}" alt="">` : ""}${md(v.body)}</div></div>`;
        box.scrollIntoView({behavior: "smooth"});
      };
      form.querySelector("#b_draft").onclick = async () => {
        if (!form.reportValidity()) return;
        try { const r = await saveDraft(cur, F, await collect(true), when()); if (draft && saveDraft.last !== draft.path) await delFile(draft.path, `Rename draft ${draft.path}`); done(r); } catch (er) { say("Error: " + er.message, false); }
      };
    }
    form.onsubmit = async e => {
      e.preventDefault(); const btn = form.querySelector("button[type=submit]"); btn.disabled = true;
      try {
        const v = await collect(true), w = when();
        if (w && +w > Date.now() + 6e4) { const r = await saveDraft(cur, F, v, w); if (draft && saveDraft.last !== draft.path) await delFile(draft.path, `Rename draft ${draft.path}`); done(r); btn.disabled = false; return; }
        say("Publishing…", true);
        const built = F.build(v);
        await publishBuilt(F, built);
        if (draft) await delFile(draft.path, `Publish draft ${draft.path}`);
        done(`Published ${built.name}. The site updates in 1-2 minutes.${F.noIndex ? " The Discord message is sent shortly after." : ""} ${built.after || ""}`);
      } catch (er) { say("Error: " + er.message, false); }
      btn.disabled = false;
    };
  }

  /* Markdown toolbar + writing guide ("dictionary" of everything the site understands) above a textarea */
  const MD = [
    ["H2", "Section title", "line", "## ", "Section title"],
    ["H3", "Sub-section title", "line", "### ", "Sub-section"],
    ["B", "Bold", "wrap", "**", "bold text"],
    ["I", "Italic", "wrap", "*", "italic text"],
    ["Code", "Code in a sentence", "wrap", "`", "code"],
    ["Link", "Link", "tpl", "[{s}](https://)", "link text"],
    ["Image", "Image with caption (put the image in assets/images/)", "block", "![{s}](assets/images/my-image.jpg)", "Caption"],
    ["List", "Bullet list", "line", "- ", "item"],
    ["1.", "Numbered list", "line", "1. ", "step"],
    ["Quote", "Quote", "line", "> ", "quoted text"],
    ["Table", "Table", "block", "| Column 1 | Column 2 |\n|----------|----------|\n| Cell     | Cell     |", ""],
    ["Code block", "Code block", "block", "```\n{s}\n```", "code"],
    ["YouTube", "YouTube video (11-character video ID)", "block", "youtube: {s}", "dQw4w9WgXcQ"],
    ["Divider", "Divider", "block", "---", ""]
  ];
  const GUIDE = [
    ["## Title / ### Sub-title", "Section and sub-section titles (the main title comes from the Title field)", "## Results\n\n### Group A"],
    ["**bold** *italic* `code`", "Text styles inside a sentence", "This is **bold**, *italic* and `code`."],
    ["[text](https://...)", "Link, opens in a new tab", "[osu! website](https://osu.ppy.sh)"],
    ["![caption](assets/images/file.jpg)", "Image on its own line, the caption is shown under it", ""],
    ["- item / 1. step", "Bullet and numbered lists (one item per line)", "- First\n- Second\n\n1. One\n2. Two"],
    ["> text", "Quote", "> Hit the circles in time with the music."],
    ["| a | b |", "Table: the 2nd line with dashes is required", "| Mode | Players |\n|------|---------|\n| osu! | Many |"],
    ["``` ... ```", "Code block (text shown as is)", "```\n{\"date\": \"2026-12-05\"}\n```"],
    ["youtube: VIDEO_ID", "YouTube video player (the 11 characters after watch?v=)", ""],
    ["---", "Divider line (alone, with an empty line before and after)", "Before\n\n---\n\nAfter"],
    ["empty line", "New paragraph. A single line break stays in the same paragraph", "Paragraph one.\n\nParagraph two."]
  ];
  function mdToolbar(ta) {
    const bar = document.createElement("div"); bar.className = "mdbar";
    bar.innerHTML = MD.map(([l, t], i) => `<button type="button" class="chip" title="${esc(t)}" data-md="${i}">${esc(l)}</button>`).join("") +
      `<details class="mdguide"><summary>Writing guide</summary><div class="scroll"><table><thead><tr><th>Write</th><th>What it does</th><th>Result</th></tr></thead><tbody>${GUIDE.map(([w, d, ex]) => `<tr><td><code>${esc(w)}</code></td><td>${esc(d)}</td><td>${ex ? `<div class="mdex">${md(ex)}</div>` : ""}</td></tr>`).join("")}</tbody></table></div><p class="hint">Click a button to insert it where the cursor is, or select text first to apply it to the selection. Use "Preview" to check the result.</p></details>`;
    ta.before(bar);
    bar.addEventListener("click", e => {
      const b = e.target.closest("[data-md]"); if (!b) return;
      const [, , kind, code, sample] = MD[+b.dataset.md];
      const a = ta.selectionStart, z = ta.selectionEnd, sel = ta.value.slice(a, z) || sample, before = ta.value.slice(0, a), after = ta.value.slice(z);
      let ins;
      if (kind === "wrap") ins = code + sel + code;
      else if (kind === "line") ins = (sel.split("\n").map((l, k) => (code === "1. " ? `${k + 1}. ` : code) + l).join("\n"));
      else ins = code.replace("{s}", sel);
      if (kind === "line" && before && !before.endsWith("\n")) ins = "\n" + ins;
      if (kind === "block") ins = (before && !before.endsWith("\n\n") ? (before.endsWith("\n") ? "\n" : "\n\n") : "") + ins + "\n\n";
      ta.value = before + ins + after; ta.focus();
      const at = ta.value.indexOf(sel, before.length);
      if (a === z && sample && at >= 0 && at < before.length + ins.length) ta.setSelectionRange(at, at + sel.length); // sample selected: just type to replace it
      else { const p = before.length + ins.length; ta.setSelectionRange(p, p); }
    });
  }

  /* a draft = data/drafts/<type>-<name>.json with the form values and the file ready to publish */
  async function saveDraft(cur, F, v, w) {
    if (w && F.fields.some(f => f[0] === "date")) v.date = new Date(+w - w.getTimezoneOffset() * 6e4).toISOString().slice(0, 10); // the post is dated on its publication day
    const built = F.build(v), path = `data/drafts/${cur}-${built.name.replace(/\.(json|md)$/, "")}.json`;
    const old = await getFile(path);
    const data = {type: cur, dir: F.dir, values: v, file: {name: built.name, body: built.body}, publish_at: w ? w.toISOString() : "", saved: new Date().toISOString()};
    await putFile(path, JSON.stringify(data, null, 2) + "\n", `${old ? "Update" : "Save"} draft ${path}`, old && old.sha);
    saveDraft.last = path;
    return w ? `Scheduled: ${built.name} will be published on ${w.toLocaleString("en-GB", {dateStyle: "long", timeStyle: "short"})} (within the hour). See the Drafts tab.` : `Draft saved (${path}). Find it in the Drafts tab.`;
  }

  async function drafts(pane, user) {
    pane.innerHTML = "<p>Loading drafts…</p>";
    let list = [];
    try { list = (await api(`repos/${REPO}/contents/data/drafts?ref=${BRANCH}`)).filter(f => f.name.endsWith(".json")); } catch (e) { list = []; }
    if (!list.length) { pane.innerHTML = `<p class="note">No draft. Use "Save as draft" or "Publish later" in the News or Article tab.</p>`; return; }
    const items = (await Promise.all(list.map(async f => { const g = await getFile(f.path); return g && {path: f.path, ...JSON.parse(g.text)}; }))).filter(Boolean);
    items.sort((a, b) => (a.publish_at || "9") < (b.publish_at || "9") ? -1 : 1);
    pane.innerHTML = `<p class="hint">Drafts are not on the site. Scheduled drafts are published automatically (checked every hour). Note: the repository is public, so a draft can be read on GitHub.</p>` + items.map((d, i) => `<div class="item"><span><strong>${esc(d.values.title || d.file.name)}</strong> <small>(${esc(d.type)})</small><br><small>${d.publish_at ? "Scheduled: " + new Date(d.publish_at).toLocaleString("en-GB", {dateStyle: "medium", timeStyle: "short"}) : "Draft, not scheduled"}</small></span>
      <span class="row" style="margin:0"><button class="chip" data-a="edit" data-i="${i}">Edit</button><button class="chip" data-a="pub" data-i="${i}">Publish now</button><button class="chip" data-a="del" data-i="${i}">Delete</button></span></div>`).join("");
    pane.querySelectorAll("[data-a]").forEach(b => b.onclick = async () => {
      const d = items[+b.dataset.i], F = FORMS[d.type];
      if (b.dataset.a === "edit") return show(d.type, user, d);
      try {
        if (b.dataset.a === "pub") { if (!confirm(`Publish "${d.values.title}" now?`)) return; say("Publishing…", true); await publishBuilt(F, d.file); await delFile(d.path, `Publish draft ${d.path}`); say(`Published ${d.file.name}. The site updates in 1-2 minutes.`, true); }
        else { if (!confirm(`Delete the draft "${d.values.title}"?`)) return; await delFile(d.path, `Delete draft ${d.path}`); say("Draft deleted.", true); }
        drafts(pane, user);
      } catch (er) { say("Error: " + er.message, false); }
    });
  }

  /* latest votes, with a button to turn the winner into the map of the week */
  async function voteStatus(pane) {
    const box = document.createElement("div"); box.innerHTML = "<h2>Latest votes</h2><p>Loading…</p>"; pane.append(box);
    try {
      const ix = await readIndex("data/votes"), names = ix.list.slice(-4).reverse();
      if (!names.length) { box.innerHTML = "<h2>Latest votes</h2><p class=\"hint\">No vote yet.</p>"; return; }
      const votes = (await Promise.all(names.map(async n => { const f = await getFile("data/votes/" + n); return f && {n, ...JSON.parse(f.text)}; }))).filter(Boolean);
      box.innerHTML = "<h2>Latest votes</h2>" + votes.map((v, i) => {
        const state = v.error ? `Error: ${esc(v.error)}` : v.pending ? "Waiting for the osu! details…" : !v.discord ? "Waiting to be posted on Discord…" : v.closed ? "Closed" : "Open";
        const list = (v.candidates || []).map((c, k) => `${k === v.winner ? "🏆 " : ""}${esc(c.title ? `${c.artist} - ${c.title} [${c.difficulty}]` : c.link)}${c.votes != null ? ` · <strong>${c.votes}</strong> vote(s)` : ""}`).join("<br>");
        const btn = v.closed && v.winner != null ? `<button class="chip" data-w="${i}">Use the winner as map of the week (${esc(v.week)})</button>` : "";
        return `<div class="item"><span><strong>Episode of ${esc(v.week)}</strong> · ${state}<br><small>${list}</small></span>${btn}</div>`;
      }).join("");
      box.querySelectorAll("[data-w]").forEach(b => b.onclick = async () => {
        const v = votes[+b.dataset.w], c = v.candidates[v.winner];
        if (!confirm(`Make "${c.artist} - ${c.title}" the map of the week for the episode of ${v.week}?`)) return;
        try { const built = FORMS.map.build({date: v.week, link: c.link, note: `Chosen by the community vote (${c.votes} of ${v.total_votes} votes).`, custom: ""}); await publishBuilt(FORMS.map, built); say(built.after, true); }
        catch (er) { say("Error: " + er.message, false); }
      });
    } catch (er) { box.innerHTML = `<h2>Latest votes</h2><p class="status err">${esc(er.message)}</p>`; }
  }

  /* results and gallery of an event */
  async function results(pane) {
    const ix = await readIndex("data/events");
    pane.innerHTML = `<label for="rev">Event</label><select id="rev">${ix.list.slice().reverse().map(n => `<option value="${esc(n)}">${esc(n.replace(".json", ""))}</option>`).join("")}</select>
      <label for="rres">Results (one per line: Place | Name | Link (optional) | Image (optional))</label><textarea id="rres" style="min-height:9rem" placeholder="1 | PlayerName | https://osu.ppy.sh/users/123"></textarea>
      <label for="rresimg">Images for the results (optional, one per line, in the same order)</label><input id="rresimg" type="file" accept="image/*" multiple>
      <label for="rmat">Match schedule (one per line: YYYY-MM-DD HH:MM in GMT | Round | Team A | Team B | Score (optional) | Stream link (optional))</label><textarea id="rmat" style="min-height:8rem" placeholder="2026-12-05 16:00 | Grand Final | France | Japan | 4-3 | https://twitch.tv/osulive"></textarea>
      <label for="rgal">Gallery (one per line: Image | Title | Author | Link)</label><textarea id="rgal" style="min-height:7rem"></textarea>
      <label for="rgalimg">Add images to the gallery (optional)</label><input id="rgalimg" type="file" accept="image/*" multiple>
      <div class="row"><button class="btn" id="rsave">Save results</button></div>`;
    const sel = pane.querySelector("#rev"), cell = s => (s || "").trim();
    let cur = null;
    const load = async () => {
      cur = sel.value ? await getFile("data/events/" + sel.value) : null; if (!cur) { say("No event found.", false); return; } const e = JSON.parse(cur.text);
      pane.querySelector("#rres").value = (e.results || []).map(r => [r.place, r.name, r.link, r.image].map(x => x || "").join(" | ").replace(/( \| )+$/, "")).join("\n");
      pane.querySelector("#rmat").value = (e.matches || []).map(m => [m.time ? m.time.replace("T", " ").replace(/(:\d\d)(:\d\d)?(\.\d+)?Z$/, "$1") : "", m.round, m.team1, m.team2, m.score, m.stream].map(x => x || "").join(" | ").replace(/( \| )+$/, "")).join("\n");
      pane.querySelector("#rgal").value = (e.gallery || []).map(g => [g.image, g.title, g.author, g.link].map(x => x || "").join(" | ").replace(/( \| )+$/, "")).join("\n");
    };
    sel.onchange = () => load().catch(er => say("Error: " + er.message, false)); await load();
    pane.querySelector("#rsave").onclick = async () => {
      try {
        say("Saving…", true);
        const lines = id => pane.querySelector(id).value.split("\n").map(l => l.trim()).filter(Boolean).map(l => l.split("|").map(cell));
        const res = lines("#rres").map(([place, name, link, image]) => clean({place, name, link, image}));
        const rf = [...pane.querySelector("#rresimg").files];
        for (let k = 0; k < rf.length && k < res.length; k++) res[k].image = await upload(rf[k]);
        const gal = lines("#rgal").map(([image, title, author, link]) => clean({image, title, author, link}));
        for (const f of pane.querySelector("#rgalimg").files) gal.push({image: await upload(f), title: f.name.replace(/\.[^.]+$/, "")});
        const mat = lines("#rmat").map(([t, round, team1, team2, score, stream]) => {
          const m = /^(\d{4}-\d{2}-\d{2})[ T](\d{1,2}):(\d{2})$/.exec(t || "");
          if (!m) throw new Error(`Match date not understood: "${t}". Use YYYY-MM-DD HH:MM (GMT), for example 2026-12-05 16:00`);
          return clean({time: `${m[1]}T${m[2].padStart(2, "0")}:${m[3]}Z`, round, team1, team2, score, stream});
        });
        const fresh = await getFile("data/events/" + sel.value), e = JSON.parse(fresh.text);
        if (res.length) e.results = res; else delete e.results;
        if (gal.length) e.gallery = gal; else delete e.gallery;
        if (mat.length) e.matches = mat; else delete e.matches;
        await putFile("data/events/" + sel.value, JSON.stringify(e, null, 2) + "\n", `Results for ${sel.value}`, fresh.sha);
        say(`Saved ${res.length} result(s), ${gal.length} gallery image(s) and ${mat.length} match(es). The event page updates in 1-2 minutes.`, true); await load();
        pane.querySelector("#rresimg").value = ""; pane.querySelector("#rgalimg").value = "";
      } catch (er) { say("Error: " + er.message, false); }
    };
  }

  /* osu! glossary (data/glossary.json): one term per line "Term | other names | definition" */
  /* News tips sent from osu-news.com/submit (Cloudflare Worker, code kept in Bureau\Osu_news\09_Worker).
     The admin key is the ADMIN_KEY secret of the worker: it is only kept in this tab (sessionStorage), never in the site. */
  async function tipsPane(pane) {
    const API = (typeof CONFIG !== "undefined" && CONFIG.tipsApi || "").replace(/\/$/, "");
    if (!/^https:\/\//.test(API)) { pane.innerHTML = `<p class="note">Direct sending is not set up yet: add the address of your worker in <code>tipsApi</code> at the top of <code>assets/js/site.js</code> (see the guide in Bureau\\Osu_news\\09_Worker). Until then, tips arrive by email at ${esc(CONFIG.emailSubmit || "")}.</p>`; return; }
    let key = ""; try { key = sessionStorage.getItem("tipsKey") || ""; } catch (e) {}
    const LBL = {received: "Received", checking: "Being checked", used: "Used", not_used: "Not used"};
    const call = (path, body) => fetch(API + path, {method: body ? "POST" : "GET", headers: {Authorization: "Bearer " + key, ...(body ? {"Content-Type": "application/json"} : {})}, ...(body ? {body: JSON.stringify(body)} : {})}).then(async r => { const j = await r.json().catch(() => ({})); if (!r.ok) throw new Error(j.error || "HTTP " + r.status); return j; });
    const ask = msg => {
      pane.innerHTML = `<form id="tk"><label for="tk_key">Admin key of the tips service</label><input id="tk_key" type="password" autocomplete="off" required><p class="hint">The ADMIN_KEY you set in Cloudflare. Kept only in this tab until you close it.</p><div class="row"><button class="btn">Open</button></div>${msg ? `<p class="status err">${esc(msg)}</p>` : ""}</form>`;
      pane.querySelector("#tk").onsubmit = e => { e.preventDefault(); key = pane.querySelector("#tk_key").value.trim(); try { sessionStorage.setItem("tipsKey", key); } catch (er) {} load(); };
    };
    let filter = "open";
    const load = async () => {
      if (!key) return ask();
      pane.innerHTML = "<p>Loading tips…</p>";
      let tips; try { tips = (await call("/admin/tips")).tips; } catch (e) { try { sessionStorage.removeItem("tipsKey"); } catch (er) {} key = ""; return ask(e.message); }
      const shown = tips.filter(t => filter === "all" || (filter === "open" ? ["received", "checking"].includes(t.status) : t.status === filter));
      const monday = (() => { const d = new Date(); d.setUTCDate(d.getUTCDate() + (8 - d.getUTCDay()) % 7); return d.toISOString().slice(0, 10); })();
      pane.innerHTML = `<p class="hint">Every tip is also posted in your private Discord channel with all its details (contact, sources, screenshot). Here you only change its status: the sender sees it with their tracking code, and "Used" tips with credit go on the scouts wall.</p>
        <div class="row">${[["open", "To do"], ["used", "Used"], ["not_used", "Not used"], ["all", "All"]].map(([k, l]) => `<button class="chip" data-f="${k}" aria-pressed="${k === filter}">${l}</button>`).join("")}<button class="chip" id="tk_out">Forget the key</button></div>
        ${shown.length ? shown.map(t => `<div class="item tk-item" data-code="${esc(t.code)}"><div><strong>${esc(t.title)}</strong><br><small>${esc(t.code)} · ${esc(t.created.slice(0, 10))} · ${esc(t.category)}${t.credit ? ` · credit: ${esc(t.name)}` : " · no credit"}</small></div>
          <div class="tk-ctl"><select aria-label="Status">${Object.entries(LBL).map(([k, l]) => `<option value="${k}"${k === t.status ? " selected" : ""}>${l}</option>`).join("")}</select><input type="date" aria-label="Episode date" value="${esc(t.episode || monday)}" ${t.status === "used" ? "" : "hidden"}><button class="chip tk-save">Save</button><button class="chip tk-del" title="Delete this tip for good">Delete</button></div></div>`).join("") : '<p class="note">Nothing here.</p>'}
        <p class="status" role="status"></p>`;
      pane.querySelectorAll("[data-f]").forEach(b => b.onclick = () => { filter = b.dataset.f; load(); });
      pane.querySelector("#tk_out").onclick = () => { try { sessionStorage.removeItem("tipsKey"); } catch (e) {} key = ""; ask(); };
      pane.querySelectorAll(".tk-item").forEach(row => {
        const sel = row.querySelector("select"), date = row.querySelector("input[type=date]");
        sel.onchange = () => { date.hidden = sel.value !== "used"; };
        row.querySelector(".tk-save").onclick = async () => {
          const st = pane.querySelector(".status");
          try { const r = await call("/admin/status", {code: row.dataset.code, status: sel.value, episode: sel.value === "used" ? date.value : ""}); st.className = "status ok"; st.textContent = `${row.dataset.code}: ${LBL[sel.value]}${r.reached ? ` · ${r.tip.name} is now ${r.reached}! A reminder to give the Discord role was posted in your channel.` : ""}`; }
          catch (e) { st.className = "status err"; st.textContent = e.message; }
        };
        row.querySelector(".tk-del").onclick = async () => {
          if (!confirm(`Delete ${row.dataset.code} for good? Its tracking code stops working and, if it was used, the name leaves the scouts wall. The Discord message stays: delete it in Discord.`)) return;
          const st = pane.querySelector(".status");
          try { await call("/admin/delete", {code: row.dataset.code}); row.remove(); st.className = "status ok"; st.textContent = `${row.dataset.code} deleted.`; }
          catch (e) { st.className = "status err"; st.textContent = e.message.includes("Not found") ? "Paste the new version of the worker code in Cloudflare first (Edit code > Deploy)." : e.message; }
        };
      });
    };
    load();
  }

  async function glossary(pane) {
    const f = await getFile("data/glossary.json"), list = f ? JSON.parse(f.text) : [];
    pane.innerHTML = `<p class="hint">One term per line: <code>Term | other names, comma separated (optional) | definition</code>. In articles and event pages, the first time a term appears it gets a dotted underline: hovering or tapping it shows the definition. Short abbreviations in capitals (HR, DT, TB…) only match in capitals.</p>
      <label for="gl">Terms (${list.length})</label><textarea id="gl" rows="22" spellcheck="true"></textarea>
      <div class="row"><button class="btn" id="glsave">Save the glossary</button><a class="btn ghost" href="glossary" target="_blank" rel="noopener">See the glossary page</a></div>`;
    pane.querySelector("#gl").value = list.map(g => [g.term, (g.aliases || []).join(", "), g.def].join(" | ")).join("\n");
    pane.querySelector("#glsave").onclick = async () => {
      try {
        const out = [], seen = new Set();
        pane.querySelector("#gl").value.split("\n").map(l => l.trim()).filter(Boolean).forEach((l, i) => {
          const parts = l.split("|").map(x => x.trim());
          if (parts.length < 2) throw new Error(`Line ${i + 1}: use "Term | other names | definition" (other names can be empty: "Term | | definition").`);
          const [term, aliases, def] = parts.length === 2 ? [parts[0], "", parts[1]] : [parts[0], parts[1], parts.slice(2).join(" | ")];
          if (!term || !def) throw new Error(`Line ${i + 1}: the term and the definition are required.`);
          if (seen.has(term.toLowerCase())) throw new Error(`"${term}" is listed twice.`); seen.add(term.toLowerCase());
          const al = aliases.split(",").map(x => x.trim()).filter(Boolean);
          out.push({term, ...(al.length ? {aliases: al} : {}), def});
        });
        const fresh = await getFile("data/glossary.json");
        await putFile("data/glossary.json", JSON.stringify(out, null, 2) + "\n", "Update the glossary", fresh && fresh.sha);
        say(`Glossary saved (${out.length} terms). Live in 1-2 minutes.`, true);
      } catch (er) { say("Error: " + er.message, false); }
    };
  }

  async function manage(pane) {
    pane.innerHTML = `<label for="dirsel">Section</label><select id="dirsel">${["news", "articles", "events", "maps", "votes"].map(d => `<option value="data/${d}">${d}</option>`).join("")}</select><div id="items"></div>`;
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