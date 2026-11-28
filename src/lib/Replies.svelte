<script lang="ts">
	// The replies to a post, from its Bluesky thread. thread is the `comments` URL of the post. With no thread, this
	// looks for a Bluesky post by actor that links to page, so a post gets its replies when it is shared there.
	// A thread on a different host shows as a link. Reply text stays text.
	import { findThread, readReplies, type Reply } from './replies';

	let { thread, page, actor }: { thread?: string; page: string; actor?: string } = $props();
	let found = $state<{ thread: string; replies: Reply[] }>();

	$effect(() => {
		let current = true;
		found = undefined;
		(async () => {
			const url = thread ?? (actor && (await findThread(actor, page)));
			if (!url) return;
			const replies = await readReplies(url);
			if (current) found = { thread: url, replies };
		})().catch((error) => console.warn('Could not read the replies', error));
		return () => (current = false);
	});
</script>

{#if found}
	<section>
		<a class="thread" href={found.thread}>{found.thread.startsWith('https://bsky.app/') ? 'reply on Bluesky' : 'replies'}</a>
		{#each found.replies as reply (reply.url)}
			<div style:margin-left="{Math.min(reply.depth, 4) * 1.25}rem">
				<a href={reply.url}>{reply.author}</a>
				<p>{reply.text}</p>
			</div>
		{/each}
	</section>
{/if}

<style>
	section {
		display: grid;
		gap: 1.25rem;
		margin-top: 3rem;
	}
	a {
		color: var(--color-muted);
		font-size: 0.9rem;
		text-decoration: none;
		transition: color 0.2s ease;
	}
	a:hover,
	a:focus-visible {
		color: var(--color-primary);
		outline: none;
	}
	p {
		line-height: 1.6;
		white-space: pre-wrap;
		overflow-wrap: anywhere;
	}
</style>
