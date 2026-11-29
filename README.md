# murfalo.com

![CI](https://github.com/murfalo/murfalo.github.io/actions/workflows/ci.yaml/badge.svg)

Personal landing page with an interactive WebGL lava lamp background, and an activity page: my posts, and what I post on other sites. Built with SvelteKit, Vite+ and pnpm. Prerendered to static HTML and deployed to GitHub Pages on push to `main`.

```sh
pnpm install
pnpm dev
```

## Posts

A post is a Markdown file in `src/posts`. The file name is the address: `my-post.md` is `/activity/my-post/`. The file starts with the front matter:

```md
---
title: My post
date: 2026-11-28
description: One line for the post list, the link previews and the feed.
keywords: first keyword, second keyword
comments: https://bsky.app/profile/murfalo.bsky.social/post/abc123
---

The post, in Markdown.
```

A post is live when it is pushed. `src/posts/hello.md` has each kind of content. The `keywords` line is optional: the words show on the post and under it in the list. The `comments` line is optional: it is the URL of the thread where people reply. The replies of a Bluesky thread show below the post; a thread on a different site shows as a link. Without the line, the post shows the replies to my Bluesky post that links to it (the handle is `bluesky` in `src/lib/links.ts`). The landing page shows the pencil icon when there is a post. The feed is `/rss.xml`.

## Activity

`/activity/` lists the posts and what I post on other sites. The site reads the public feeds (GitHub, MyAnimeList, Letterboxd, Bluesky) and the PDB when it builds, so a new deploy brings in the new entries. Google Scholar, StoryGraph and AOTY refuse the build servers: their entries are in `src/lib/snapshot.json`. Run `pnpm refresh` before a commit to update Google Scholar and StoryGraph from your computer. The AOTY entries are pasted by hand.

## Feed

`/rss.xml` is an RSS 2.0 feed with everything on the activity page. It also says who I am (`atom:link rel="me"`), who I follow (`ourspace:following`, from `follows` in `src/lib/links.ts`) and what I like to see (`ourspace:taste`, the text of `src/taste.md`).
