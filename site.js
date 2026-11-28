/* ====== EDIT HERE: every link on the site comes from this file ====== */
const CONFIG = {
  youtube: "https://www.youtube.com/@osu_News",
  tiktok: "https://www.tiktok.com/@osu_news",
  instagram: "https://www.instagram.com/osu__news/",
  discord: "https://discord.gg/7Cp25stnEK",
  email: "contact@example.com",
  // Your YouTube channel ID (starts with UC...). YouTube Studio > Settings > Channel > Advanced settings
  youtubeChannelId: ""
};
/* =========================================================================== */
const PAGES = [["index.html","Home"],["videos.html","Videos"],["socials.html","Socials"],["about.html","About"]];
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
