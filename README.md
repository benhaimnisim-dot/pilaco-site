# pilaco-site
Public website of the Pilaco studio (static, no dependencies).

- Build: `node build.mjs` → `dist/`. Address: `siteUrl` and `base` in `src/config.json`.
- Articles: one file per article in `src/articles/<slug>.json` (`id,t,h,l,s,b,img,date,updated,approved`). Only `approved: true` is built. Optional: `seo` (title for search results), `desc` (search description), `tags` (2 to 5 search phrases, shown as hashtags). `t` is fit, food, train or health; `img` is a file name in `src/img` without `.jpg`. `"news": true` also shows it in the magazine corner "מה חדש בעולם הכושר".
- Timetable: `src/schedule.js`. Links and forum address: `src/config.json`. Page texts: `src/template.html`.
- Forum: Supabase tables `forum_posts` and `forum_replies`. Visitors can only add messages that wait for approval; set `approved = true` to show one. Pages refresh on the next build.
- Visit count: Supabase table `visits`. The site can only add rows; reading needs the project owner. `entry = true` marks the first page of a visit. Clicks on an element with `data-count="name"` (latin letters, digits, / _ -) are saved as path `/click/name`. Reloads, automated browsers and 404 pages are not counted.
