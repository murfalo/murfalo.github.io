# CLAUDE.md

Personal landing page and activity page for murfalo.com. SvelteKit, prerendered by the static adapter, hosted on GitHub Pages. Tools: pnpm and Vite+ (`vp`).

## Commands

- `pnpm install`, then `vp dev`
- `vp check` (format and lint), `vp run check:svelte` (types), `vp test`, `vp build`

A push to `main` runs `.github/workflows/ci.yaml`: it checks, tests, builds and deploys.

## Layout

- `src/routes/+layout.svelte`: the CSS and the head tags that the pages share. `src/app.html`: the head tags that do not change.
- `src/routes/+page.svelte`: the landing page, markup and CSS.
- `src/routes/activity/[[slug]]/`: the activity page, markup and CSS. One route lists the posts and what I post on other sites (`/activity/`), and shows a post (`/activity/<slug>/`).
- `src/lib/elsewhere.server.ts`: what I post on other sites. `/activity/` lists the newest entries of the accounts in `links.ts` that have a `feed`, the papers on my Google Scholar profile and my structures in the PDB, with the icon of the account. `src/lib/snapshot.ts` has the entries from sites that a build cannot read (AOTY and StoryGraph): they were copied once, by hand, and they change only when that file changes. The site reads the feeds when it builds; an account that cannot be read is left out, with a warning in the build log.
- `src/routes/rss.xml/`: the feed. It has the same entries as the activity page, the `rel="me"` claims, and the reply thread of each post.
- `src/lib/Replies.svelte` and `replies.ts`: the replies under a post, read in the browser from a Bluesky thread. The thread is the `comments` URL of the post, or the Bluesky post by me that links to the page (the handle is `bluesky` in `links.ts`).
- `src/posts/`: the posts, in Markdown. `src/lib/posts.server.ts` parses them when the site builds.
- `src/lib/lava/`: the lava lamp. `sim.ts` is the physics, `gl.ts` the WebGL renderer, `index.ts` the wiring.
- `src/lib/links.ts`: the profile links and icons.
- `static/`: served as is. Keep the paths; other sites link to `/img/murfalo.png`.

## Notes

- SvelteKit 3 config is in `vite.config.ts`. There is no `svelte.config.js`. There is no `$lib` alias (imports are relative), and `$app/environment` is now `$app/env`.
- Keep the versions in `pnpm-workspace.yaml` the same as the `vite-plus` version.
- Each typewriter phrase on the landing page is a link to the activity page, with the filter that fits the phrase (`phrases` in `+page.svelte`). When there is a post, the landing page shows the pencil icon in the bottom row; it opens the list with the posts chosen (`/activity/#blog`). The activity page uses the lamp backdrop with no wax (`backdrop` in `gl.ts`).
- The lamp renders at CSS resolution (`?scale=2` for full resolution, `?fps` for a readout). Do not add PixiJS: a test port was slower and added 155 KB.
