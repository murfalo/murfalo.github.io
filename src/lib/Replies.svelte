<script lang="ts">
	// The comments at the bottom of a post, from its Bluesky thread. thread is the `comments` URL of the post. With
	// no thread, this looks for a Bluesky post by actor that links to page, so a post gets its comments when it is
	// shared there. The page reads the thread each time it loads. To like, to repost or to reply, a person goes to
	// Bluesky: those links open the post or the comment there. A thread on a different host shows as a link. Comment text stays text.
	import { findThread, readComments, type Comments, type Reply } from './replies';

	let { thread, page, actor }: { thread?: string; page: string; actor?: string } = $props();
	let url = $state<string>();
	let comments = $state<Comments>();
	let closed = $state<string[]>([]); // the comments whose replies are folded away

	$effect(() => {
		let current = true;
		// The bar shows at once when the post names its thread. The comments come in when Bluesky answers.
		url = thread;
		comments = undefined;
		(async () => {
			const found = thread ?? (actor && (await findThread(actor, page)));
			if (!found || !current) return;
			url = found;
			const read = await readComments(found);
			if (current) comments = read;
		})().catch((error) => console.warn('Could not read the comments', error));
		return () => (current = false);
	});

	const toggle = (reply: Reply) =>
		(closed = closed.includes(reply.url) ? closed.filter((other) => other !== reply.url) : [...closed, reply.url]);
	const under = (replies: Reply[]): number => replies.reduce((sum, reply) => sum + 1 + under(reply.replies), 0);
	const day = (date: string) => new Date(date).toLocaleDateString('en-US', { dateStyle: 'medium' });
</script>

<!-- The repost sign: two arrows in a loop -->
{#snippet loop()}
	<svg viewBox="0 0 24 24" aria-hidden="true">
		<path d="m17 2 4 4-4 4M3 11v-1a4 4 0 0 1 4-4h14M7 22l-4-4 4-4M21 13v1a4 4 0 0 1-4 4H3" />
	</svg>
{/snippet}

{#snippet list(replies: Reply[])}
	{#each replies as reply (reply.url)}
		<div class="comment">
			<p class="who">
				{#if reply.avatar}
					<img src={reply.avatar} alt="" width="22" height="22" loading="lazy" />
				{/if}
				<a href="https://bsky.app/profile/{reply.author}">{reply.name || reply.author}</a>
				<time datetime={reply.date}>{day(reply.date)}</time>
			</p>
			<p class="text">{reply.text}</p>
			<p class="acts">
				<a href={reply.url} aria-label="{reply.likes} likes. Like on Bluesky">♡ {reply.likes}</a>
				<a href={reply.url} aria-label="{reply.reposts} reposts. Repost on Bluesky">
					{@render loop()}
					{reply.reposts}
				</a>
				<a href={reply.url}>reply</a>
			</p>
			{#if reply.replies.length}
				<!-- The bar at the left folds the replies away, and brings them back -->
				<div class="thread">
					<button
						class="bar"
						aria-label={closed.includes(reply.url) ? 'Show the replies' : 'Hide the replies'}
						aria-expanded={!closed.includes(reply.url)}
						onclick={() => toggle(reply)}
					></button>
					{#if closed.includes(reply.url)}
						<button class="more" onclick={() => toggle(reply)}>
							{under(reply.replies)}
							{under(reply.replies) === 1 ? 'reply' : 'replies'}
						</button>
					{:else}
						{@render list(reply.replies)}
					{/if}
				</div>
			{/if}
		</div>
	{/each}
{/snippet}

{#if url}
	<section>
		<header>
			{#if comments}
				<a href={url} aria-label="{comments.likes} likes. Like on Bluesky">♡ {comments.likes}</a>
				<a href={url} aria-label="{comments.reposts} reposts. Repost on Bluesky">
					{@render loop()}
					{comments.reposts}
				</a>
				<span>{comments.count} {comments.count === 1 ? 'comment' : 'comments'}</span>
				<a class="go" href={url}>comment on Bluesky</a>
			{:else}
				<a class="go" href={url}>comments</a>
			{/if}
		</header>
		{#if comments}
			{@render list(comments.replies)}
			{#if !comments.count}
				<p class="none">no comments yet</p>
			{/if}
		{/if}
	</section>
{/if}

<style>
	/* A bar across the bottom of the post, then the comments under it */
	section,
	.thread {
		display: grid;
		gap: 1.4rem;
	}
	section {
		margin-top: 3.5rem;
		color: var(--color-muted);
		font-size: 0.9rem;
	}
	header {
		display: flex;
		gap: 1.25rem;
		padding-top: 1rem;
		border-top: 1px solid hsl(258deg 90% 66% / 0.25);
	}
	header .go {
		margin-left: auto;
	}
	/* The repost sign is a line drawing, the same weight as the heart */
	svg {
		width: 1em;
		height: 1em;
		vertical-align: -0.15em;
		fill: none;
		stroke: currentColor;
		stroke-width: 1.75;
		stroke-linecap: round;
		stroke-linejoin: round;
	}
	a,
	button {
		color: inherit;
		font: inherit;
		text-decoration: none;
		transition: color 0.2s ease;
	}
	a:hover,
	a:focus-visible,
	.more:hover,
	.more:focus-visible {
		color: var(--color-primary);
		outline: none;
	}

	.who,
	.acts {
		display: flex;
		align-items: center;
		gap: 0.6rem;
	}
	.who a {
		color: var(--color-text);
		font-weight: 600;
	}
	.who img {
		border-radius: 50%;
	}
	.text {
		margin: 0.3rem 0;
		color: var(--color-text);
		font-size: 1rem;
		line-height: 1.6;
		white-space: pre-wrap;
		overflow-wrap: anywhere;
	}
	.acts {
		gap: 1.1rem;
	}

	/* The replies to a comment, with a bar at the left that folds them away */
	.thread {
		position: relative;
		margin-top: 1.1rem;
		padding-left: 1.4rem;
	}
	button {
		padding: 0;
		border: 0;
		background: none;
		cursor: pointer;
	}
	.bar {
		position: absolute;
		inset: 0 auto 0 0;
		width: 0.9rem;
	}
	.bar::before {
		content: '';
		position: absolute;
		inset: 0 auto 0 0.3rem;
		width: 2px;
		background: var(--color-primary-glow);
		transition: background 0.2s ease;
	}
	.bar:hover::before,
	.bar:focus-visible::before {
		background: var(--color-primary);
	}
	.bar:focus-visible {
		outline: none;
	}
	.more {
		justify-self: start;
	}
</style>
