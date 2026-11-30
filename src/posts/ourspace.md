---
title: There's never been a better time to bring back MySpace
date: 2026-11-30T12:17:00-05:00
description: Let's take back control over our digital lives and expression.
keywords: social media, RSS, MySpace, OurSpace, manifesto
comments: https://bsky.app/profile/murfalo.bsky.social/post/3n3kc5xqyps2f
---

The slopocalypse and its consequences have been a disaster for the human race.

MySpace launched in 2003, and your profile there was your own page. You picked the layout, the song, and your top 8 friends. Then everyone traded that for feeds that all look the same and that prioritize the interests of corporations and politicians over our own.

Do things really need to stay this way?

For a long time, centralization made sense. Making websites was hard. Hosting was hard. Keeping up with everyone you follow was hard. None of this is true anymore.

Making and hosting websites is dirt easy. With an agent, I made [this activity feed](/activity/) in about an hour, and I host it for free on GitHub Pages.

Keeping up with everyone you follow is easy.  Domains are proof of identity, and perfect ways to share activity.  Behind [murfalo.com](/) is a [standard RSS feed](/rss.xml) of my activity and posts. Any reader can subscribe to it today. Relative to a normal RSS feed, it adds just two pieces of metadata (call it OurSpace): 1) a list of feeds I follow (`ourspace:following`), and 2) my personal tastes and recommendation preferences (`ourspace:taste`).

Those two tags let you, and/or your agent, run a discovery algorithm built for you.

To see how this feels in practice, I built [Murphy land](https://ml.murfalo.com) <a class="icon-link" href="https://github.com/murfalo/MurphyLand" aria-label="Murphy land on GitHub" title="Murphy land on GitHub"><svg viewBox="0 0 24 24" width="16" height="16" fill="currentColor" aria-hidden="true"><path d="M12 2C6.477 2 2 6.477 2 12c0 4.42 2.865 8.166 6.839 9.489.5.092.682-.217.682-.482 0-.237-.009-.866-.013-1.7-2.782.604-3.369-1.341-3.369-1.341-.454-1.155-1.11-1.462-1.11-1.462-.908-.62.069-.608.069-.608 1.003.07 1.531 1.03 1.531 1.03.892 1.529 2.341 1.087 2.91.831.092-.646.35-1.086.636-1.337-2.22-.253-4.555-1.11-4.555-4.943 0-1.091.39-1.984 1.029-2.683-.103-.253-.446-1.27.098-2.647 0 0 .84-.269 2.75 1.025A9.578 9.578 0 0 1 12 6.836a9.59 9.59 0 0 1 2.504.337c1.909-1.294 2.747-1.025 2.747-1.025.546 1.377.203 2.394.1 2.647.64.699 1.028 1.592 1.028 2.683 0 3.842-2.339 4.687-4.566 4.935.359.309.678.919.678 1.852 0 1.336-.012 2.415-.012 2.743 0 .267.18.578.688.48C19.138 20.163 22 16.418 22 12c0-5.523-4.477-10-10-10z"/></svg></a>. It pulls my first-degree follows across RSS, Atom, YouTube, podcasts, Bluesky, and research publications, and discovers second-degree connections through `ourspace:following`, OPML blogrolls, and Bluesky follow lists. From there it builds a feed ranked by my plain-English tastes and thumbs-up/down votes, with a breakdown on every item showing why it landed where it landed. Feel free to browse, tweak the follows and taste locally in your browser, or fork it and customize your own edition on GitHub Pages for free.

None of this means leaving the platforms. My snobby reviews can still live on [Letterboxd](https://letterboxd.com/murfalo), my obnoxious music taste on [AOTY](https://www.albumoftheyear.org/user/murfalo), my AI slop on [GitHub](https://github.com/murfalo), my ramblings on [Bluesky](https://bsky.app/profile/murfalo.bsky.social), and the comments stay there too. I can still participate anywhere I want to. The feed just puts it all in one place that I own, with recommendations built for me.

Time is a circle. Let's take back control over our digital lives and expression. There's never been an easier time to do it.

MCA
