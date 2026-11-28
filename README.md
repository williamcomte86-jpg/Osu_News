# Osu_News
Website for Osu_News, weekly osu! news on YouTube, TikTok and Instagram.

## Add a news item
1. Create `news/newsN.json` (one file per news):
```json
{ "date": "2026-12-05", "title": "Title", "text": "Short text", "link": "https://optional-link" }
```
2. Add its name to `news/index.json`: `["news1.json","news2.json","news4.json"]`

## Add an article
1. Create `articles/my-article.md` starting with this header, then write with Markdown:
```
---
title: My title
date: 2026-12-05
summary: Short summary for the list
tags: update, tournament
cover: images/my-cover.png
---
Your text here...
```
2. Add `"my-article.md"` to `articles/index.json`. Put images in `images/`.
See `articles/test-article.md` for every supported format
(titles, lists, quotes, images, tables, code, YouTube video).

If something does not show, press F12 > Console: it names the file that is broken.
Links (Discord, YouTube...) are in `site.js`.

## Test on your computer
News and articles do not load if you double-click the HTML files (browsers block it).
Open a terminal in the site folder and run `python -m http.server 8000`,
then go to http://localhost:8000. Or use the "Live Server" extension in VS Code.
