// The comments on a post, read from a public Bluesky thread. Bluesky gives a thread to any page, with no login.
const API = 'https://public.api.bsky.app/xrpc/';

export interface Reply {
	author: string; // the handle of the person who wrote it (a domain)
	name: string; // the display name, or empty
	avatar?: string;
	text: string;
	url: string; // the comment on bsky.app
	date: string; // ISO 8601
	likes: number;
	reposts: number;
	replies: Reply[]; // the comments on this comment
}

export interface Comments {
	likes: number; // likes of the post that starts the thread
	reposts: number; // reposts of that post
	count: number; // all the comments, at every level
	replies: Reply[];
}

// The parts of the Bluesky answers that this module reads
interface Post {
	uri: string; // at://<did>/app.bsky.feed.post/<key>
	author: { handle: string; displayName?: string; avatar?: string };
	record: { text: string; createdAt: string; facets?: { features: { uri?: string }[] }[] };
	embed?: { external?: { uri: string } };
	likeCount?: number;
	repostCount?: number;
}
interface Thread {
	post?: Post; // absent for a comment that is deleted or blocked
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

const count = (replies: Reply[]): number => replies.reduce((sum, reply) => sum + 1 + count(reply.replies), 0);

/** The comments in the thread at a bsky.app post URL. Not a Bluesky URL: undefined. */
export async function readComments(thread: string): Promise<Comments | undefined> {
	const match = /^https:\/\/bsky\.app\/profile\/([^/]+)\/post\/([^/?#]+)/.exec(thread);
	if (!match) return undefined;
	const { thread: root }: { thread: Thread } = await call('app.bsky.feed.getPostThread', {
		uri: `at://${match[1]}/app.bsky.feed.post/${match[2]}`,
		depth: '6'
	});
	const read = (nodes: Thread[] = []): Reply[] =>
		nodes.flatMap(({ post, replies }) =>
			post
				? [
						{
							author: post.author.handle,
							name: post.author.displayName ?? '',
							avatar: post.author.avatar,
							text: post.record.text,
							url: postUrl(post),
							date: post.record.createdAt,
							likes: post.likeCount ?? 0,
							reposts: post.repostCount ?? 0,
							replies: read(replies)
						}
					]
				: []
		);
	const replies = read(root.replies);
	const { likeCount = 0, repostCount = 0 } = root.post ?? {};
	return { likes: likeCount, reposts: repostCount, count: count(replies), replies };
}
