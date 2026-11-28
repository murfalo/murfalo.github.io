// Replies to a post, read from a public Bluesky thread. Bluesky gives a thread to any page, with no login.
const API = 'https://public.api.bsky.app/xrpc/';

export interface Reply {
	author: string; // the handle of the person who wrote it (a domain)
	text: string;
	url: string; // the reply on bsky.app
	depth: number; // 0 for a reply to the thread, 1 for a reply to that reply, and so on
}

// The parts of the Bluesky answers that this module reads
interface Post {
	uri: string; // at://<did>/app.bsky.feed.post/<key>
	author: { handle: string };
	record: { text: string; facets?: { features: { uri?: string }[] }[] };
	embed?: { external?: { uri: string } };
}
interface Thread {
	post?: Post; // absent for a reply that is deleted or blocked
	replies?: Thread[];
}

async function call(method: string, params: Record<string, string>) {
	const response = await fetch(`${API}${method}?${new URLSearchParams(params)}`);
	if (!response.ok) throw new Error(`${method}: HTTP ${response.status}`);
	return response.json();
}

const postUrl = (post: Post) => `https://bsky.app/profile/${post.author.handle}/post/${post.uri.split('/').pop()}`;
const same = (a: string | undefined, b: string) => a?.replace(/\/$/, '') === b.replace(/\/$/, '');

/** The thread for a page: the newest Bluesky post by actor that links to the page, as a bsky.app URL. */
export async function findThread(actor: string, page: string): Promise<string | undefined> {
	// An entry with a reason is a repost of a post by a different person: not the thread
	const { feed }: { feed: { post: Post; reason?: unknown }[] } = await call('app.bsky.feed.getAuthorFeed', {
		actor,
		limit: '100',
		filter: 'posts_no_replies'
	});
	const hit = feed.find(
		({ post, reason }) =>
			!reason &&
			(same(post.embed?.external?.uri, page) ||
				post.record.facets?.some((facet) => facet.features.some((feature) => same(feature.uri, page))))
	);
	return hit && postUrl(hit.post);
}

/** The replies in the thread at a bsky.app post URL, each reply before the replies to it. Not a Bluesky URL: none. */
export async function readReplies(thread: string): Promise<Reply[]> {
	const match = /^https:\/\/bsky\.app\/profile\/([^/]+)\/post\/([^/?#]+)/.exec(thread);
	if (!match) return [];
	const { thread: root }: { thread: Thread } = await call('app.bsky.feed.getPostThread', {
		uri: `at://${match[1]}/app.bsky.feed.post/${match[2]}`,
		depth: '6'
	});
	const flat = (node: Thread, depth: number): Reply[] =>
		(node.replies ?? []).flatMap(({ post, replies }) =>
			post
				? [
						{ author: post.author.handle, text: post.record.text, url: postUrl(post), depth },
						...flat({ replies }, depth + 1)
					]
				: []
		);
	return flat(root, 0);
}
