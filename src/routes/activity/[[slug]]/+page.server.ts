import { error } from '@sveltejs/kit';
import { elsewhere, uniqueIds } from '../../../lib/elsewhere.server';
import { blog, bluesky, media, socials } from '../../../lib/links';
import { posts } from '../../../lib/posts.server';

// One route: /activity/ lists the posts and what I post on other sites, and /activity/<slug>/ shows one post
export async function load({ params }) {
	const post = posts.find((post) => post.slug === params.slug);
	if (params.slug && !post) error(404, 'No such post');
	// The list: the posts and the entries from other sites, in one order by date. A post is local. An entry from
	// a different site goes to that site.
	const local = posts.map(({ slug, title, date, description, keywords }) => {
		const url = `/activity/${slug}/`;
		return {
			id: url,
			source: blog.label,
			title,
			text: description,
			url,
			date,
			keywords,
			local: true
		};
	});
	const remote = (await elsewhere())
		.map((entry) => ({ ...entry, keywords: [] as string[], local: false }))
		// An entry with no date goes last
		.sort((a, b) => (Date.parse(b.date) || 0) - (Date.parse(a.date) || 0));
	// The newest day is first. In a day, the posts are first, then the other entries by time.
	// Multiple feed events (for example, GitHub actions on the same issue) can share a URL, so every entry gets a unique id.
	const day = (entry: { date: string }) => Date.parse(entry.date.slice(0, 10)) || 0;
	const nextId = uniqueIds();
	const all = [...local, ...remote]
		.sort((a, b) => day(b) - day(a))
		.map((entry) => ({ ...entry, id: nextId(entry.id || entry.url) }));
	return {
		title: post?.title ?? 'activity',
		description: post?.description,
		post,
		bluesky: bluesky.href.split('/').pop(),
		// A post page does not show the list
		list: post ? [] : all,
		// The places that have an entry in the list, each with its icon: the filter at the top of each page
		sources: [blog, ...socials, ...media, bluesky]
			.filter((link) => all.some((entry) => entry.source === link.label))
			.map(({ label, icon }) => ({ label, icon }))
	};
}
