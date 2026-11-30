// Profile links with their 24×24 SVG icons
import type { Attachment } from 'svelte/attachments';
import { on } from 'svelte/events';

export interface Link {
	label: string;
	hint: string; // shown at the bottom of the screen while the link is hovered or focused
	href: string;
	icon: string; // SVG markup inside a 0 0 24 24 viewBox
	me?: boolean; // rel="me" profile link
	feed?: string; // the public feed of the account: the blog page lists its newest entries
	attach?: Attachment<HTMLAnchorElement>;
}

// The address is built from char codes at click time, so it never shows as a harvestable string in the HTML
const email: Attachment<HTMLAnchorElement> = (a) =>
	on(a, 'click', (e) => {
		e.preventDefault();
		location.href =
			'mailto:' + String.fromCharCode(115, 105, 116, 101, 64, 109, 117, 114, 102, 97, 108, 111, 46, 99, 111, 109);
	});

// Clean link previews: the browser status bar shows the short href on hover,
// and the real URL goes in only when the link is pressed (any click or Enter)
const revealOnPress =
	(url: string): Attachment<HTMLAnchorElement> =>
	(a) => {
		const short = a.href;
		const go = () => (a.href = url);
		const offs = [
			on(a, 'pointerdown', go),
			on(a, 'keydown', (e) => e.key === 'Enter' && go()),
			on(a, 'mouseleave', () => (a.href = short))
		];
		return () => offs.forEach((off) => off());
	};

// My Google Scholar profile
const SCHOLAR = 'https://scholar.google.com/citations?user=zC_z7igAAAAJ';

// PDB entries credited to me as author, or as co-author with Aoki on the primary citation
const term = (attribute: string, value: string) => ({
	type: 'terminal',
	service: 'text',
	parameters: { attribute, operator: 'exact_match', value }
});
export const pdbQuery = {
	type: 'group',
	logical_operator: 'or',
	nodes: [
		term('audit_author.name', 'Angelo, M.C.'),
		{
			type: 'group',
			logical_operator: 'and',
			nodes: [
				term('rcsb_primary_citation.rcsb_authors', 'Angelo, M.'),
				term('rcsb_primary_citation.rcsb_authors', 'Aoki, S.T.')
			]
		}
	]
};
const pdbSearch =
	'https://www.rcsb.org/search?request=' +
	encodeURIComponent(JSON.stringify({ query: pdbQuery, return_type: 'entry' }));

// Murphy land feed: at build time, /rss.xml syncs <ourspace:following> and <ourspace:taste> from here.
export const murphyLandFeed = 'https://ml.murfalo.com/rss.xml';

// Fallback feeds that I follow if murphyLandFeed cannot be reached when the site builds.
export const follows: string[] = [
	'https://karpathy.bearblog.dev/feed/',
	'https://www.youtube.com/feeds/videos.xml?channel_id=UCXUPKJO5MZQN11PqgIvyuvQ',
	'https://scholar.google.com/citations?user=l8WuQJgAAAAJ',
	'https://bsky.app/profile/karpathy.bsky.social/rss',
	'https://www.oreilly.com/radar/feed/',
	'https://bsky.app/profile/timoreilly.bsky.social/rss',
	'https://simonwillison.net/atom/entries/',
	'https://bsky.app/profile/simonwillison.net/rss',
	'https://gwern.net/blog/index.md',
	'https://thoughtforms.life/feed/',
	'https://www.youtube.com/feeds/videos.xml?channel_id=UCNvsIonJdJ5E4EXMa65VYpA',
	'https://bsky.app/profile/contrapoints.bsky.social/rss',
	'https://scholar.google.com/citations?user=spPztUEAAAAJ',
	'https://api.openalex.org/works?filter=author.id:A5022191527,type:article|preprint&sort=publication_date:desc&per-page=15',
	'https://www.youtube.com/feeds/videos.xml?channel_id=UC2PA-AKmVpU6NKCGtZq_rKQ',
	'https://hunterharris.substack.com/feed',
	'https://audacity.substack.com/feed',
	'https://bsky.app/profile/roxanegay.bsky.social/rss',
	'https://www.youtube.com/feeds/videos.xml?channel_id=UC0biFgrMdkv1hFAFLVePODQ',
	'https://bsky.app/profile/trixiemattel.bsky.social/rss',
	'https://news.ycombinator.com/rss',
	'https://www.omnycontent.com/d/playlist/e73c998e-6e60-432f-8610-ae210140c5b1/96c5c41e-0bc8-4661-b184-ae32006cd726/d623ef0b-3fee-4c26-b815-ae32006cd739/podcast.rss',
	'https://bsky.app/profile/asapdiscovery.bsky.social/rss',
	'https://bsky.app/profile/tressiemcphd.bsky.social/rss'
];

// My Bluesky account. It has no icon on the landing page. The blog reads the replies to a post from the Bluesky post
// that shares it, the blog page lists what I post there, and the feed claims the account.
export const bluesky: Link = {
	label: 'Bluesky',
	hint: 'follow me on Bluesky',
	href: 'https://bsky.app/profile/murfalo.bsky.social',
	me: true,
	feed: 'https://bsky.app/profile/murfalo.bsky.social/rss',
	icon: '<path d="M12 10.8c-1.087-2.114-4.046-6.053-6.798-7.995C2.566.944 1.561 1.266.902 1.565.139 1.908 0 3.08 0 3.768c0 .69.378 5.65.624 6.479.815 2.736 3.713 3.66 6.383 3.364.136-.02.275-.039.415-.056-.138.022-.276.04-.415.056-3.912.58-7.387 2.005-2.83 7.078 5.013 5.19 6.87-1.113 7.823-4.308.953 3.195 2.05 9.271 7.733 4.308 4.267-4.308 1.172-6.498-2.74-7.078a8.741 8.741 0 0 1-.415-.056c.14.017.279.036.415.056 2.67.297 5.568-.628 6.383-3.364.246-.828.624-5.79.624-6.478 0-.69-.139-1.861-.902-2.206-.659-.298-1.664-.62-4.3 1.24C16.046 4.748 13.087 8.687 12 10.8Z"/>'
};

// The icon row of the landing page
export const socials: Link[] = [
	{
		label: 'Email',
		hint: 'send me an email',
		href: 'mailto:',
		attach: email,
		icon: '<path d="M20 4H4a2 2 0 0 0-2 2v12a2 2 0 0 0 2 2h16a2 2 0 0 0 2-2V6a2 2 0 0 0-2-2zm0 2-8 5-8-5h16zm0 12H4V8l8 5 8-5v10z"/>'
	},
	{
		label: 'GitHub',
		hint: 'explore my GitHub',
		href: 'https://github.com/murfalo',
		me: true,
		feed: 'https://github.com/murfalo.atom',
		icon: '<path d="M12 2C6.477 2 2 6.477 2 12c0 4.42 2.865 8.166 6.839 9.489.5.092.682-.217.682-.482 0-.237-.009-.866-.013-1.7-2.782.604-3.369-1.341-3.369-1.341-.454-1.155-1.11-1.462-1.11-1.462-.908-.62.069-.608.069-.608 1.003.07 1.531 1.03 1.531 1.03.892 1.529 2.341 1.087 2.91.831.092-.646.35-1.086.636-1.337-2.22-.253-4.555-1.11-4.555-4.943 0-1.091.39-1.984 1.029-2.683-.103-.253-.446-1.27.098-2.647 0 0 .84-.269 2.75 1.025A9.578 9.578 0 0 1 12 6.836a9.59 9.59 0 0 1 2.504.337c1.909-1.294 2.747-1.025 2.747-1.025.546 1.377.203 2.394.1 2.647.64.699 1.028 1.592 1.028 2.683 0 3.842-2.339 4.687-4.566 4.935.359.309.678.919.678 1.852 0 1.336-.012 2.415-.012 2.743 0 .267.18.578.688.48C19.138 20.163 22 16.418 22 12c0-5.523-4.477-10-10-10z"/>'
	},
	{
		label: 'Google Scholar',
		hint: 'read my research',
		href: 'https://scholar.google.com',
		attach: revealOnPress(SCHOLAR),
		icon: '<path d="M12 24a7 7 0 1 1 0-14 7 7 0 0 1 0 14zm0-2a5 5 0 1 0 0-10 5 5 0 0 0 0 10z"/><path d="m21.5 10-9.5-8-9.5 8h5.5v4h2v-4z"/>'
	},
	{
		label: 'PDB',
		hint: 'inspect my structures',
		href: 'https://www.rcsb.org',
		attach: revealOnPress(pdbSearch),
		icon: '<path d="M6 6.5 18 6.5 12 17.5Z" fill="none" stroke="currentColor" stroke-width="2"/><circle cx="6" cy="6.5" r="3.5"/><circle cx="18" cy="6.5" r="3.5"/><circle cx="12" cy="17.5" r="3.5"/>'
	}
];

// The sites that do not let a program read what I post. They have no entries on the activity page, so that page
// names them in one line below the list.
export const walled: Link[] = [
	{
		label: 'LinkedIn',
		hint: 'endorse me on LinkedIn',
		href: 'https://www.linkedin.com/in/murfalo',
		me: true,
		icon: '<path d="M20.447 20.452h-3.554v-5.569c0-1.328-.027-3.037-1.852-3.037-1.853 0-2.136 1.445-2.136 2.939v5.667H9.351V9h3.414v1.561h.046c.477-.9 1.637-1.85 3.37-1.85 3.601 0 4.267 2.37 4.267 5.455v6.286zM5.337 7.433a2.062 2.062 0 0 1-2.063-2.065 2.064 2.064 0 1 1 2.063 2.065zm1.782 13.019H3.555V9h3.564v11.452zM22.225 0H1.771C.792 0 0 .774 0 1.729v20.542C0 23.227.792 24 1.771 24h20.451C23.2 24 24 23.227 24 22.271V1.729C24 .774 23.2 0 22.222 0h.003z"/>'
	},
	{
		label: 'Twitter',
		hint: 'follow me on X',
		href: 'https://twitter.com/mvrfalo',
		me: true,
		icon: '<path d="M18.244 2.25h3.308l-7.227 8.26 8.502 11.24H16.17l-5.214-6.817L4.99 21.75H1.68l7.73-8.835L1.254 2.25H8.08l4.713 6.231zm-1.161 17.52h1.833L7.084 4.126H5.117z"/>'
	},
	{
		label: 'Instagram',
		hint: 'peek at my Instagram',
		href: 'https://instagram.com/mvrfalo',
		me: true,
		icon: '<path d="M12 2.163c3.204 0 3.584.012 4.85.07 3.252.148 4.771 1.691 4.919 4.919.058 1.265.069 1.645.069 4.849 0 3.205-.012 3.584-.069 4.849-.149 3.225-1.664 4.771-4.919 4.919-1.266.058-1.644.07-4.85.07-3.204 0-3.584-.012-4.849-.07-3.26-.149-4.771-1.699-4.919-4.92-.058-1.265-.07-1.644-.07-4.849 0-3.204.013-3.583.07-4.849.149-3.227 1.664-4.771 4.919-4.919 1.266-.057 1.645-.069 4.849-.069zM12 0C8.741 0 8.333.014 7.053.072 2.695.272.273 2.69.073 7.052.014 8.333 0 8.741 0 12c0 3.259.014 3.668.072 4.948.2 4.358 2.618 6.78 6.98 6.98C8.333 23.986 8.741 24 12 24c3.259 0 3.668-.014 4.948-.072 4.354-.2 6.782-2.618 6.979-6.98.059-1.28.073-1.689.073-4.948 0-3.259-.014-3.667-.072-4.947-.196-4.354-2.617-6.78-6.979-6.98C15.668.014 15.259 0 12 0zm0 5.838a6.162 6.162 0 1 0 0 12.324 6.162 6.162 0 0 0 0-12.324zM12 16a4 4 0 1 1 0-8 4 4 0 0 1 0 8zm6.406-11.845a1.44 1.44 0 1 0 0 2.881 1.44 1.44 0 0 0 0-2.881z"/>'
	}
];

// The activity page lists what I post on these. The landing page does not show them.
export const media: Link[] = [
	{
		label: 'MyAnimeList',
		hint: 'お前はもう見ている',
		href: 'https://myanimelist.net/profile/murfalo',
		me: true,
		feed: 'https://myanimelist.net/rss.php?type=rw&u=murfalo',
		icon: '<path d="M14.921 6.479c-.82 0-3.683 0-4.947 3.156-.662 1.652-.986 4.812.876 7.886l1.934-1.41s-.767-1.095-1.083-3.191h2.897l.022 3.19h2.604V8.835h-2.581v2.043l-2.46-.023s.413-2.408 2.877-2.336h2.454l-.572-2.04ZM0 6.528v9.624h2.348v-5.84l2.031 2.664 2.047-2.652v5.828h2.336V6.528H6.437L4.368 9.474 2.31 6.528Zm18.447.022v9.583h5.022L24 14.09h-3.232V6.55Z"/>'
	},
	{
		label: 'AOTY',
		hint: "what I'm listening to",
		href: 'https://www.albumoftheyear.org/user/murfalo',
		me: true,
		icon: '<path d="M2.598 7.849a.4.4 0 0 0-.182.188c-.034.074-.593 1.852-1.237 3.96L0 15.827l.142.142c.149.154.576.233.718.142.04-.028.194-.45.342-.929l.262-.877h3.009l.25.855c.143.467.297.888.348.923.245.193.81-.023.81-.308 0-.142-2.086-7.026-2.308-7.63-.057-.142-.143-.256-.234-.302-.17-.08-.575-.074-.74.006m1.009 3.539.61 2.062-1.231.017c-.673.006-1.237.006-1.248-.005-.029-.029 1.196-4.143 1.236-4.143.017 0 .302.929.633 2.069m4.826-3.442c-.7.182-1.19.621-1.447 1.288-.103.262-.109.467-.109 2.792s.006 2.53.109 2.792c.342.9 1.15 1.396 2.273 1.396 1.34 0 2.217-.638 2.433-1.767.074-.393.074-4.45 0-4.843-.216-1.145-1.105-1.772-2.473-1.76-.222 0-.575.045-.786.102m1.584.906c.32.165.57.467.678.82.126.433.126 4.274 0 4.707-.228.77-1.054 1.151-1.926.9-.427-.125-.69-.359-.837-.752-.109-.296-.114-.433-.114-2.501 0-2.052.005-2.211.114-2.496.142-.382.364-.593.752-.735.393-.137 1.003-.114 1.333.057m2.57-.912c-.131.148-.125.536.006.655.09.08.256.097 1.082.097h.98v7.288l.126.086c.216.153.666.096.797-.103.023-.034.046-1.687.046-3.67v-3.6h.991c.963 0 .998-.006 1.083-.126a.6.6 0 0 0 .091-.302.6.6 0 0 0-.091-.302l-.085-.125h-2.468c-2.319 0-2.473.005-2.558.102m5.829-.028a.7.7 0 0 0-.222.216c-.08.143-.04.222 1.15 2.45l1.237 2.302v1.51c0 .832.023 1.539.046 1.573.142.21.627.262.809.08.108-.108.114-.188.114-1.641V12.88l1.225-2.279C23.447 9.348 24 8.288 24 8.248c0-.046-.074-.154-.165-.245-.211-.21-.502-.228-.673-.04-.062.074-.547.974-1.07 2.011-.525 1.032-.975 1.904-.998 1.926-.023.029-.484-.82-1.026-1.88-.54-1.06-1.037-1.983-1.1-2.057-.13-.137-.336-.16-.552-.051"/>'
	},
	{
		label: 'Letterboxd',
		hint: "what I'm watching",
		href: 'https://letterboxd.com/murfalo',
		me: true,
		feed: 'https://letterboxd.com/murfalo/rss/',
		icon: '<path d="M8.224 14.352a4.447 4.447 0 0 1-3.775 2.092C1.992 16.444 0 14.454 0 12s1.992-4.444 4.45-4.444c1.592 0 2.988.836 3.774 2.092-.427.682-.673 1.488-.673 2.352s.246 1.67.673 2.352zM15.101 12c0-.864.247-1.67.674-2.352-.786-1.256-2.183-2.092-3.775-2.092s-2.989.836-3.775 2.092c.427.682.674 1.488.674 2.352s-.247 1.67-.674 2.352c.786 1.256 2.183 2.092 3.775 2.092s2.989-.836 3.775-2.092A4.42 4.42 0 0 1 15.1 12zm4.45-4.444a4.447 4.447 0 0 0-3.775 2.092c.427.682.673 1.488.673 2.352s-.246 1.67-.673 2.352a4.447 4.447 0 0 0 3.775 2.092C22.008 16.444 24 14.454 24 12s-1.992-4.444-4.45-4.444z"/>'
	},
	{
		label: 'StoryGraph',
		hint: "what I'm reading",
		href: 'https://app.thestorygraph.com/profile/murfalo',
		me: true,
		icon: '<path d="M18.1722.6246a.6788.6788 0 0 0-.1314.0252L14.095 1.818c-.3504.1039-.545.4673-.4413.8178l5.1137 17.3544c.104.3505.4673.5452.8178.4414l3.9455-1.1553c.3504-.1038.5451-.4673.4413-.8178L18.8584 1.0911a.6522.6522 0 0 0-.6862-.4665zM.662 1.0522c-.3634 0-.6619.2986-.6619.662v18.0944c0 .3634.2985.6619.662.6619h4.1143c.3634 0 .6619-.2985.6619-.662V1.7143c0-.3634-.2985-.662-.6619-.662zm6.9438 0c-.3634 0-.662.2986-.662.662v18.0944c0 .3634.2986.6619.662.6619H11.72c.3634 0 .649-.2985.662-.662V1.7143c0-.3634-.2986-.662-.662-.662zM.3634 21.431c-.1947 0-.3634.1558-.3634.3634v1.2202c0 .1948.1558.3635.3634.3635h23.2712c.1947 0 .3635-.1558.3635-.3635v-1.2202c0-.1947-.1557-.3634-.3635-.3634z"/>'
	},
	{
		// The link opens the Beli app: Beli has no pages on the web. The icon is the word "beli".
		label: 'Beli',
		hint: "what I'm eating",
		href: 'https://beliapp.co/app/murfalo',
		me: true,
		icon: '<g fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><path d="M2 6.5V17"/><circle cx="4.75" cy="14.25" r="2.75"/><path d="M10.5 14.25H16a2.75 2.75 0 1 0-.81 1.94"/><path d="M19 6.5V17M22 11.5V17"/></g><circle cx="22" cy="7.6" r="1.2"/>'
	}
];

// The posts. The activity page uses the name and the icon for their filter.
export const blog: Link = {
	label: 'Blog',
	hint: "what I'm writing",
	href: '/activity/#blog',
	icon: '<path d="M3 17.25V21h3.75L17.81 9.94l-3.75-3.75L3 17.25zM20.71 7.04a.996.996 0 0 0 0-1.41l-2.34-2.34a.996.996 0 0 0-1.41 0l-1.83 1.83 3.75 3.75 1.83-1.83z"/>'
};

// The activity page: the last icon of the landing page row. The icon is the feed icon, and the activity page
// uses the same icon for the link to the feed.
export const activity: Link = {
	label: 'Activity',
	hint: "see what I'm up to",
	href: '/activity/',
	icon: '<circle cx="6.18" cy="17.82" r="2.18"/><path d="M4 4.44v2.83c7.03 0 12.73 5.7 12.73 12.73h2.83c0-8.59-6.97-15.56-15.56-15.56zm0 5.66v2.83c3.9 0 7.07 3.17 7.07 7.07h2.83c0-5.47-4.43-9.9-9.9-9.9z"/>'
};
