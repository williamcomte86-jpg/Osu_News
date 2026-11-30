<div align="center">

# Osu_News

**Weekly osu! news: game updates, tournaments, records and the community.**

[Website](https://osu-news.com/) ·
[YouTube](https://www.youtube.com/@Osu_News) ·
[TikTok](https://www.tiktok.com/@osu_news) ·
[Instagram](https://www.instagram.com/osu__news)

</div>

---

## About

Osu_News is a fan channel that publishes a recap of the osu! news **every Monday at 16:00 GMT**.
This repository contains the source of the official website, hosted on GitHub Pages.

## Features

- Weekly **countdown** to the next episode, with the release time converted for every visitor and a table of the main time zones
- **News** page, with a "Load more" button
- **Articles** with search, tags, table of contents, reading time and previous / next links
- **Videos** page with the latest YouTube uploads
- All our **social links** and Discord in one place
- Light and dark themes, responsive layout, custom 404 page
- No framework, no build step, no tracking: plain HTML, CSS and JavaScript

## Pages

| Page | Description |
|------|-------------|
| `index.html` | Home: countdown, release times, latest news |
| `news.html` | All news |
| `articles.html` / `article.html` | Article list and reader |
| `videos.html` | YouTube, TikTok and Instagram videos |
| `socials.html` | All our links |
| `about.html` | About the channel |

## Project structure

```
├── index.html, news.html, ...      pages (stay at the root: their addresses do not change)
├── assets/
│   ├── css/style.css               styles
│   ├── js/site.js                  settings (CONFIG), menu, pages
│   ├── js/admin.js                 admin panel
│   └── images/                     logo, app icons, flags, team photos, events, uploads...
├── data/                           content, edited from the admin panel
│   ├── news/  articles/  events/  maps/  votes/  drafts/
│   └── partners.json
├── p/ e/ n/                        share pages (link previews), generated automatically
├── feed.xml  sitemap.xml  robots.txt  manifest.webmanifest  sw.js
└── .github/                        automations (Discord, osu! API, RSS, images, reminders...)
```

## Run it locally

News and articles are loaded with `fetch`, so the site must be served over HTTP
(opening the HTML files directly does not work). From the project folder:

```bash
python -m http.server 8000
```

Then open <http://localhost:8000>.

## Get in touch

- **Support** (problem with the website, general issues): support@osu-news.com
- **Contact** (join the team, improvement ideas): contact@osu-news.com
- Or join our **Discord** (link on the website), or open an [issue](../../issues) on this repository.

## Disclaimer

Osu_News is a fan-made project and is **not affiliated with or endorsed by ppy or osu!**.
osu! is a trademark of its respective owners.

&copy; Osu_News. All rights reserved.
