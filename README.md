# Osu_News
Website for Osu_News, weekly osu! news on YouTube, TikTok and Instagram.

## Add a news item
Edit `news.json` on GitHub (pencil icon). Add an object at the top of the list, with a comma after it:
```json
{ "date": "2026-12-05", "title": "Title", "text": "Short text", "link": "https://optional-link" },
```
## Add an article
Edit `articles.json`. `id` must be unique, lowercase, with dashes. In `body`, use `\n\n` between paragraphs and start a title with `## `.
```json
{ "id": "my-article", "date": "2026-12-05", "title": "Title", "summary": "Short summary", "body": "Paragraph 1.\n\n## Title\n\nParagraph 2." },
```
Commit the change and the site updates in 1 to 2 minutes.
Links (Discord, YouTube...) are in `site.js`.
