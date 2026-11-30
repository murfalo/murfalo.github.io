# CLAUDE.md

Personal landing page and activity page for murfalo.com. SvelteKit, prerendered by the static adapter, hosted on GitHub Pages. Tools: pnpm and Vite+ (`vp`).

## Commands

- `pnpm install`, then `vp dev`
- `vp check` (format and lint), `vp run check:svelte` (types), `vp test`, `vp build`
- `vp run refresh` before a commit: it updates the stored entries from Google Scholar, StoryGraph and Beli (see Layout)

A push to `main` runs `.github/workflows/ci.yaml`: it checks, tests, reads the stored entries again, builds and deploys. The same workflow runs one time each day.

Each Monday, `.github/workflows/remind.yaml` looks at the stored entries. If nothing has read a site for 14 days, it writes to an issue, and GitHub sends that to me by email.

## Layout

- `src/routes/+layout.svelte`: the CSS and the head tags that the pages share. `src/app.html`: the head tags that do not change.
- `src/routes/+page.svelte`: the landing page, markup and CSS.
- `src/routes/activity/[[slug]]/`: the activity page, markup and CSS. One route lists the posts and what I post on other sites (`/activity/`), and shows a post (`/activity/<slug>/`).
- `src/lib/elsewhere.server.ts`: what I post on other sites. `/activity/` lists the newest entries of the accounts in `links.ts` that have a `feed`, and my structures in the PDB, with the icon of the account. The site reads these when it builds; an account that cannot be read is left out, with a warning in the build log.
- `src/lib/snapshot.json`: the entries from the sites that have no feed (Google Scholar, StoryGraph, AOTY, Beli). A build does not read these sites. `scripts/refresh.ts` (`vp run refresh`) updates Google Scholar, StoryGraph and Beli, and keeps the stored entries of a site that it cannot read. Google Scholar refuses the build servers, and StoryGraph does at times, so they need a run from this computer. Beli has no web pages: the script uses the API of the app, which is not public, with the login in `BELI_USER` and `BELI_PWD` (the file `.env` on this computer, the repository secrets in CI). AOTY refuses every program: its entries are from the text of the ratings page, pasted by hand. Each site in the file has a `checked` date, the day that it was last read: the script sets it, and for AOTY you set it when you update the entries.
- `src/routes/rss.xml/`: the feed (RSS 2.0). It has the same entries as the activity page, the `rel="me"` claims, the feeds I follow and my tastes (synced at build time from `murphyLandFeed` in `links.ts`, falling back to `follows` in `links.ts` and `src/taste.md`), and the reply thread of each post.
- `src/lib/Replies.svelte` and `replies.ts`: the replies under a post, read in the browser from a Bluesky thread. The thread is the `comments` URL of the post, or the Bluesky post by me that links to the page (the handle is `bluesky` in `links.ts`).
- `src/posts/`: the posts, in Markdown. `src/lib/posts.server.ts` parses them when the site builds.
- `src/lib/lava/`: the lava lamp. `sim.ts` is the physics, `gl.ts` the WebGL renderer, `index.ts` the wiring.
- `src/lib/links.ts`: the profile links and icons. `socials` is the icon row of the landing page. `media` and `walled` are only on the activity page.
- `static/`: served as is. Keep the paths; other sites link to `/img/murfalo.png`.

## Notes

- SvelteKit 3 config is in `vite.config.ts`. There is no `svelte.config.js`. There is no `$lib` alias (imports are relative), and `$app/environment` is now `$app/env`.
- Keep the versions in `pnpm-workspace.yaml` the same as the `vite-plus` version.
- Each typewriter phrase on the landing page is a link to the activity page, with the filter that fits the phrase (`phrases` in `+page.svelte`). The last icon of the landing page row is the feed icon (`activity` in `links.ts`); it opens the activity page. The activity page uses the lamp backdrop with no wax (`backdrop` in `gl.ts`).
- On the landing page, an icon opens the site. On the activity page, the header dropdown filters the list and a word opens a site: a line above the list ("GitHub ↗") opens my profile at the chosen place. The sites that have no entries (`walled` in `links.ts`) are one line of words below the list.
- The lamp renders at CSS resolution (`?scale=2` for full resolution, `?fps` for a readout). Do not add PixiJS: a test port was slower and added 155 KB.
