// The OurSpace feed: RSS 2.0, built to a static file. It has the posts and what I post on other sites (the same
// entries as the activity page), and it says who I am, who I follow and what I like:
// - atom:link rel="me": my accounts on other sites, the same claims as the rel="me" links on the pages
// - ourspace:following: the address of a feed that I follow, one element for each
// - ourspace:taste: what I like to see, in plain words, for an agent that sorts feeds for me (src/taste.md)
// - comments (RSS 2.0): the thread where people reply to a post
import { elsewhere, ourspace, uniqueIds } from '../../lib/elsewhere.server';
import { blog, bluesky, follows, media, socials, walled } from '../../lib/links';
import { posts } from '../../lib/posts.server';
import fallbackTaste from '../../taste.md?raw';

export const prerender = true;

const escape = (text: string) => text.replace(/[&<>"']/g, (c) => `&#${c.charCodeAt(0)};`);

export async function GET({ url }) {
	const nextId = uniqueIds();
	const local = posts.map((post) => {
		const link = nextId(`${url.origin}/activity/${post.slug}/`);
		// Feed readers show the post away from the site, so its links to the site must be absolute
		const html = post.html.replace(/(href|src)="\//g, `$1="${url.origin}/`);
		const item = `
		<item>
			<title>${escape(post.title)}</title>
			<link>${link}</link>
			<guid>${link}</guid>
			<pubDate>${new Date(post.date).toUTCString()}</pubDate>
			<category>${blog.label}</category>${post.keywords.map((word) => `\n\t\t\t<category>${escape(word)}</category>`).join('')}
			<description>${escape(post.description)}</description>${post.comments ? `\n\t\t\t<comments>${escape(post.comments)}</comments>` : ''}
			<content:encoded>${escape(html)}</content:encoded>
		</item>`;
		return { date: Date.parse(post.date), item };
	});
	const [entries, synced] = await Promise.all([elsewhere(), ourspace()]);
	// An entry from a different site: the link goes there, and the category says which site it is
	const remote = entries.map((entry) => {
		const guid = nextId(entry.id || entry.url);
		const permalink = guid === entry.url && /^https?:\/\//.test(guid);
		return {
			date: Date.parse(entry.date) || 0,
			item: `
		<item>${entry.title ? `\n\t\t\t<title>${escape(entry.title)}</title>` : ''}
			<link>${escape(entry.url)}</link>
			<guid${permalink ? '' : ' isPermaLink="false"'}>${escape(guid)}</guid>
			${entry.date ? `<pubDate>${new Date(entry.date).toUTCString()}</pubDate>` : '<!-- no date -->'}
			<category>${escape(entry.source)}</category>
			<description>${escape(entry.text || entry.title)}</description>
		</item>`
		};
	});
	const items = [...local, ...remote].sort((a, b) => b.date - a.date).map(({ item }) => item);
	const identities = [...socials, ...walled, ...media]
		.filter((link) => link.me)
		.map((link) => link.href)
		.concat(bluesky.href)
		.map((href) => `\n\t\t<atom:link rel="me" href="${escape(href)}" />`);
	const followList = synced?.following.length ? synced.following : follows;
	const tasteText = synced?.taste || fallbackTaste.trim();
	const following = followList.map((feed) => `\n\t\t<ourspace:following>${escape(feed)}</ourspace:following>`);
	const xml = `<?xml version="1.0" encoding="UTF-8"?>
<rss version="2.0" xmlns:atom="http://www.w3.org/2005/Atom" xmlns:content="http://purl.org/rss/1.0/modules/content/" xmlns:ourspace="https://github.com/murfalo/MurphyLand">
	<channel>
		<title>murfalo</title>
		<link>${url.origin}/</link>
		<description>check out my cool stuff</description>
		<language>en</language>
		<atom:link href="${url.origin}/rss.xml" rel="self" type="application/rss+xml" />${identities.join('')}${following.join('')}
		<ourspace:taste>${escape(tasteText)}</ourspace:taste>${items.join('')}
	</channel>
</rss>
`;
	// GitHub Pages serves a .xml file as application/xml, so do the same in `vp dev`
	return new Response(xml, { headers: { 'Content-Type': 'application/xml; charset=utf-8' } });
}
