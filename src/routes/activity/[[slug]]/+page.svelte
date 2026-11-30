<script lang="ts">
	import { onMount } from 'svelte';
	import { on } from 'svelte/events';
	import { afterNavigate } from '$app/navigation';
	import { page } from '$app/state';
	import { backdrop } from '../../../lib/lava/gl';
	import { activity, bluesky, media, socials, walled } from '../../../lib/links';
	import Replies from '../../../lib/Replies.svelte';

	let { data } = $props();

	// The filter in the header: one place, or all of them. The address keeps the choice after #, so a link can
	// open the list with one place chosen (/activity/#blog). Filter icons intentionally omit matching id attributes
	// so navigating to a filter hash does not scroll the viewport down to the header icon.
	const name = (label: string) => label.toLowerCase().replace(/\s+/g, '-');
	let only = $state<string>();
	let filtersOpen = $state(false);
	let pickEl = $state<HTMLElement>();
	const read = () => {
		let wanted = '';
		try {
			wanted = decodeURIComponent(location.hash.slice(1));
		} catch {
			wanted = '';
		}
		only = data.sources.find((source) => name(source.label) === wanted)?.label;
	};
	// The address can change in two ways: a move from a different page (a post, the landing page), or only the # part
	afterNavigate(() => {
		read();
		filtersOpen = false;
	});
	onMount(() => {
		const offs = [
			on(window, 'hashchange', read),
			on(document, 'pointerdown', (event) => {
				if (filtersOpen && pickEl && !pickEl.contains(event.target as Node)) filtersOpen = false;
			}),
			on(document, 'keydown', (event) => {
				if (filtersOpen && event.key === 'Escape') filtersOpen = false;
			})
		];
		return () => offs.forEach((off) => off());
	});
	// On the list, an icon turns its place on or off, with no move. On a post, the link goes to the list.
	function choose(event: MouseEvent, label?: string) {
		filtersOpen = false;
		if (data.post) return;
		event.preventDefault();
		only = !label || only === label ? undefined : label;
		history.replaceState(history.state, '', only ? `#${name(only)}` : location.pathname);
	}
	// On this page an icon filters and a word opens a site. A line above the list has the name of the chosen
	// place, and the name opens my profile there. The posts are from here, so they have no profile.
	const profile = $derived([...socials, ...media, bluesky].find((link) => link.label === only));
	const icons = $derived(new Map(data.sources.map((source) => [source.label, source.icon])));
	const shown = $derived(data.list.filter((entry) => !only || entry.source === only));

	// The day in UTC: slice the YYYY-MM-DD prefix when present so an evening offset timestamp keeps its calendar day.
	// An entry with only a year shows the year, and one with a year and a month shows those.
	const day = (date: string) =>
		/^\d{4}$/.test(date)
			? date
			: new Date(/^\d{4}-\d{2}-\d{2}/.test(date) ? date.slice(0, 10) : date).toLocaleDateString(
					'en-US',
					/^\d{4}-\d{2}$/.test(date)
						? { month: 'short', year: 'numeric', timeZone: 'UTC' }
						: { dateStyle: 'medium', timeZone: 'UTC' }
				);
</script>

<canvas class="backdrop" {@attach backdrop}></canvas>

<div class="page">
	<header>
		<a class="home" href="/">
			<img src="/img/murfalo.png" alt="" width="32" height="32" />
			murfalo
		</a>
		/
		<!-- A link when it goes somewhere: back to the list from a post, or back to the full list from a filter -->
		{#if data.post || only}
			<a href="/activity/" onclick={() => (only = undefined)}>activity</a>
		{:else}
			<span>activity</span>
		{/if}
		<a class="feed" href="/rss.xml" aria-label="RSS feed">
			<svg viewBox="0 0 24 24" xmlns="http://www.w3.org/2000/svg">{@html activity.icon}</svg>
		</a>
		{#if data.sources.length}
			<div class="filter-pick" class:open={filtersOpen} bind:this={pickEl}>
				<button
					type="button"
					class="filter-trigger"
					class:active={Boolean(only)}
					aria-haspopup="menu"
					aria-expanded={filtersOpen}
					aria-controls="source-filter-menu"
					onclick={() => (filtersOpen = !filtersOpen)}
				>
					{#if only && icons.get(only)}
						<svg class="trigger-icon" viewBox="0 0 24 24" xmlns="http://www.w3.org/2000/svg" aria-hidden="true">
							{@html icons.get(only)}
						</svg>
					{:else}
						<svg
							class="trigger-icon stroke"
							viewBox="0 0 20 20"
							fill="none"
							stroke="currentColor"
							stroke-width="1.8"
							stroke-linecap="round"
							aria-hidden="true"
						>
							<path d="M3.5 5.5h13M6 10h8M8.5 14.5h3" />
						</svg>
					{/if}
					<span class="trigger-label">{only ?? 'All'}</span>
					<svg
						class="trigger-caret"
						viewBox="0 0 12 12"
						fill="none"
						stroke="currentColor"
						stroke-width="1.8"
						stroke-linecap="round"
						stroke-linejoin="round"
						aria-hidden="true"
					>
						<path d="M2.5 4.25 6 7.75l3.5-3.5" />
					</svg>
				</button>
				{#if filtersOpen}
					<div id="source-filter-menu" class="filter-menu" role="menu">
						<a
							href="/activity/"
							role="menuitem"
							aria-current={!data.post && !only ? 'true' : undefined}
							onclick={(event) => choose(event)}
						>
							<svg
								class="menu-icon stroke"
								viewBox="0 0 20 20"
								fill="none"
								stroke="currentColor"
								stroke-width="1.8"
								stroke-linecap="round"
								aria-hidden="true"
							>
								<path d="M3.5 5.5h13M6 10h8M8.5 14.5h3" />
							</svg>
							<span>All</span>
						</a>
						{#each data.sources as source (source.label)}
							<a
								href="/activity/#{name(source.label)}"
								role="menuitem"
								aria-current={only === source.label ? 'true' : undefined}
								onclick={(event) => choose(event, source.label)}
							>
								<svg class="menu-icon" viewBox="0 0 24 24" xmlns="http://www.w3.org/2000/svg" aria-hidden="true">
									{@html source.icon}
								</svg>
								<span>{source.label}</span>
							</a>
						{/each}
					</div>
				{/if}
			</div>
			<div class="filter">
				{#each data.sources as source (source.label)}
					<a
						href="/activity/#{name(source.label)}"
						aria-label={source.label}
						aria-current={only === source.label ? 'true' : undefined}
						onclick={(event) => choose(event, source.label)}
					>
						<svg viewBox="0 0 24 24" xmlns="http://www.w3.org/2000/svg">{@html source.icon}</svg>
					</a>
				{/each}
			</div>
		{/if}
	</header>

	{#if data.post}
		<article>
			<h1>{data.post.title}</h1>
			<time datetime={data.post.date}>{day(data.post.date)}</time>
			{#if data.post.keywords.length}
				<p class="keywords">Keywords: {data.post.keywords.join(', ')}</p>
			{/if}
			<div class="prose">{@html data.post.html}</div>
			<Replies thread={data.post.comments} page={page.url.href} actor={data.bluesky} />
		</article>
	{:else}
		<!-- A new element for each place, so the attachment of the link reads the address of that place -->
		{#key profile}
			{#if profile}
				<p class="out">
					<a href={profile.href} rel={profile.me ? 'me' : undefined} {@attach profile.attach}>
						{profile.label} ↗&#xFE0E;
					</a>
				</p>
			{/if}
		{/key}
		<ul class="posts">
			{#each shown as entry (entry.url)}
				<li>
					<svg viewBox="0 0 24 24" xmlns="http://www.w3.org/2000/svg" role="img" aria-label={entry.source}>
						{@html icons.get(entry.source)}
					</svg>
					<a href={entry.url}>{entry.title || entry.text}</a>
					<time datetime={entry.date || undefined}>{entry.date && day(entry.date)}</time>
					{#if entry.title && entry.text}
						<p>{entry.text}</p>
					{/if}
					{#if entry.keywords.length}
						<p class="keywords">Keywords: {entry.keywords.join(', ')}</p>
					{/if}
				</li>
			{:else}
				<li>nothing here yet</li>
			{/each}
		</ul>
		<!-- The sites that the list cannot show entries from -->
		<p class="also">
			also on
			{#each walled as link, index (link.label)}
				{#if index}·{/if}
				<a href={link.href} rel={link.me ? 'me' : undefined}>{link.label} ↗&#xFE0E;</a>
			{/each}
		</p>
	{/if}
</div>

<style>
	/* The lamp backdrop, with no wax and no motion */
	.backdrop {
		position: fixed;
		inset: 0;
		width: 100%;
		height: 100%;
		image-rendering: pixelated;
	}

	.page {
		position: relative;
		max-width: 42rem;
		margin: 0 auto;
		padding: 2rem 1.5rem 6rem;
	}

	header {
		display: flex;
		flex-wrap: wrap;
		align-items: center;
		gap: 1rem 0.6rem;
		margin-bottom: 3.5rem;
		color: var(--color-muted);
	}
	header a {
		display: inline-flex;
		align-items: center;
		gap: 0.6rem;
		color: inherit;
		text-decoration: none;
		transition: color 0.2s ease;
	}
	header a:hover,
	header a:focus-visible {
		color: var(--color-primary);
		outline: none;
	}
	/* The name keeps its color on hover: the light changes, like the avatar on the landing page. The color fringe
	   is half as wide as on the landing page, because the text is small: a full pixel fills the letters. */
	header a.home {
		font-weight: 700;
		color: var(--color-text);
		text-shadow:
			-0.5px 0 var(--color-pink),
			0.5px 0 var(--color-indigo),
			0 0 18px transparent;
		transition: text-shadow 0.3s ease;
	}
	.home img {
		border-radius: 50%;
		box-shadow:
			0 0 0 2px var(--color-primary-glow),
			0 0 12px transparent;
		transition: box-shadow 0.3s ease;
	}
	header a.home:hover,
	header a.home:focus-visible {
		text-shadow:
			-0.5px 0 var(--color-pink),
			0.5px 0 var(--color-indigo),
			0 0 18px var(--color-primary);
	}
	.home:hover img,
	.home:focus-visible img {
		box-shadow:
			0 0 0 2px var(--color-primary),
			0 0 12px var(--color-primary);
	}
	.feed svg {
		width: 20px;
		height: 20px;
		fill: currentColor;
	}

	h1 {
		font-size: 2rem;
		line-height: 1.2;
		letter-spacing: -0.02em;
		text-shadow:
			-1px 0 var(--color-pink),
			1px 0 var(--color-indigo),
			0 0 18px var(--color-primary-glow);
	}
	time {
		color: var(--color-muted);
		font-size: 0.9rem;
		font-variant-numeric: tabular-nums;
	}
	article > time {
		display: block;
		margin-top: 0.6rem;
	}
	/* The keywords of a post: one small line, on the post and under it in the list */
	.keywords,
	.posts .keywords {
		margin-top: 0.2rem;
		color: var(--color-muted);
		font-size: 0.8rem;
	}

	/* The filter, in the header: one icon for each place that has an entry. Hover and the chosen place are
	   purple. On phones it becomes a floating dropdown picker so the header stays full-size on one row. */
	.filter-pick {
		display: none;
		position: relative;
		margin-left: auto;
	}
	.filter-trigger {
		display: inline-flex;
		align-items: center;
		gap: 0.4rem;
		height: 32px;
		padding: 0 0.6rem;
		border: 1px solid hsl(258deg 90% 66% / 0.3);
		border-radius: 10px;
		background: rgb(14 12 20 / 0.78);
		backdrop-filter: blur(10px);
		color: var(--color-text);
		font: inherit;
		font-size: 0.85rem;
		font-weight: 500;
		line-height: 1.35;
		cursor: pointer;
		transition:
			color 0.15s ease,
			border-color 0.15s ease,
			box-shadow 0.15s ease,
			background-color 0.15s ease;
	}
	.filter-trigger:hover,
	.filter-trigger:focus-visible,
	.filter-pick.open .filter-trigger {
		border-color: var(--color-primary);
		box-shadow: 0 0 0 3px hsl(258deg 90% 66% / 0.2);
		outline: none;
	}
	.filter-trigger.active {
		color: hsl(258deg 90% 82%);
		border-color: hsl(258deg 90% 66% / 0.55);
	}
	.trigger-icon {
		width: 16px;
		height: 16px;
		fill: currentColor;
		color: var(--color-muted);
		flex: none;
	}
	.trigger-icon.stroke {
		fill: none;
	}
	.filter-trigger.active .trigger-icon {
		color: var(--color-primary);
	}
	.trigger-label {
		white-space: nowrap;
	}
	.trigger-caret {
		width: 11px;
		height: 11px;
		color: var(--color-muted);
		flex: none;
		transition: transform 0.15s ease;
	}
	.filter-pick.open .trigger-caret {
		transform: rotate(180deg);
		color: var(--color-primary);
	}
	@keyframes dropPop {
		from {
			opacity: 0;
			transform: translateY(-4px);
		}
	}
	.filter-menu {
		position: absolute;
		top: calc(100% + 6px);
		right: 0;
		z-index: 30;
		min-width: 11.5rem;
		padding: 5px;
		border: 1px solid hsl(258deg 90% 66% / 0.32);
		border-radius: 14px;
		background: rgb(18 15 26 / 0.96);
		backdrop-filter: blur(14px);
		box-shadow:
			0 14px 36px rgb(0 0 0 / 0.55),
			0 0 24px hsl(258deg 90% 66% / 0.14);
		display: flex;
		flex-direction: column;
		gap: 1px;
		animation: dropPop 0.14s ease-out;
	}
	.filter-menu a {
		display: flex;
		align-items: center;
		gap: 0.65rem;
		padding: 0.45rem 0.65rem;
		border-radius: 9px;
		font-size: 0.88rem;
		font-weight: 500;
		color: var(--color-text);
		text-decoration: none;
		white-space: nowrap;
		transition:
			background-color 0.12s ease,
			color 0.12s ease;
	}
	.filter-menu a:hover,
	.filter-menu a:focus-visible {
		background: hsl(258deg 90% 66% / 0.16);
		color: hsl(258deg 90% 84%);
		outline: none;
	}
	.filter-menu a[aria-current='true'] {
		background: hsl(258deg 90% 66% / 0.14);
		color: var(--color-primary);
		font-weight: 600;
	}
	.menu-icon {
		width: 17px;
		height: 17px;
		fill: currentColor;
		color: var(--color-muted);
		flex: none;
	}
	.menu-icon.stroke {
		fill: none;
	}
	.filter-menu a:hover .menu-icon,
	.filter-menu a[aria-current='true'] .menu-icon {
		color: currentColor;
	}
	.filter {
		display: flex;
		flex: 1;
		flex-wrap: nowrap;
		justify-content: space-between;
		align-items: center;
		max-width: 21.5rem;
		gap: 0.35rem;
		margin-left: auto;
	}
	.filter a {
		transition:
			color 0.2s ease,
			filter 0.2s ease;
	}
	.filter a[aria-current='true'] {
		color: var(--color-primary);
		filter: drop-shadow(0 0 6px var(--color-primary));
	}
	.filter svg {
		width: 20px;
		height: 20px;
		fill: currentColor;
	}

	.posts {
		list-style: none;
		display: grid;
		gap: 2rem;
		color: var(--color-muted);
	}
	/* The icon says where the entry is from. A post is from here. */
	.posts li {
		display: grid;
		grid-template-columns: 1.5rem 1fr auto;
		column-gap: 1rem;
		align-items: baseline;
	}
	.posts svg {
		grid-row: 1 / span 2;
		align-self: center;
		width: 1.5rem;
		height: 1.5rem;
		fill: currentColor;
	}
	.posts a {
		font-weight: 500;
		color: var(--color-text);
		text-decoration: none;
		transition: color 0.2s ease;
	}
	.posts a:hover,
	.posts a:focus-visible {
		color: var(--color-primary);
		outline: none;
	}
	.posts p {
		grid-column: 2 / -1;
		margin-top: 0.1rem;
		font-size: 0.9rem;
	}

	/* The lines of words above and below the list, in the column of the entry titles. A name opens a site. */
	.out,
	.also {
		padding-left: 2.5rem;
		color: var(--color-muted);
		font-size: 0.9rem;
	}
	.out a,
	.also a {
		color: inherit;
		text-decoration: none;
		transition: color 0.2s ease;
	}
	:is(.out, .also) a:is(:hover, :focus-visible) {
		color: var(--color-primary);
		outline: none;
	}
	/* Above the list: my profile at the chosen place. The line and its margins add up to no height, so the list
	   does not move when the line shows. */
	.out {
		margin: -2.3rem 0 1.1rem;
		line-height: 1.2rem;
		white-space: nowrap;
	}
	/* Below the list: the sites that have no entries */
	.also {
		display: flex;
		flex-wrap: wrap;
		gap: 0.2rem 0.5rem;
		margin-top: 3rem;
	}

	/* The post body is HTML from Markdown, so these rules are global below .prose */
	.prose {
		margin-top: 2.5rem;
		font-size: 1.05rem;
		line-height: 1.7;
		overflow-wrap: break-word;
	}
	.prose :global {
		p,
		ul,
		ol,
		pre,
		blockquote,
		table,
		img,
		hr {
			margin-top: 1.25em;
		}
		h2,
		h3 {
			line-height: 1.3;
			letter-spacing: -0.01em;
		}
		h2 {
			margin-top: 2.2em;
			font-size: 1.45rem;
		}
		h3 {
			margin-top: 1.8em;
			font-size: 1.15rem;
		}
		:first-child {
			margin-top: 0;
		}
		a {
			color: hsl(258deg 90% 80%);
			text-decoration-color: var(--color-primary);
			text-underline-offset: 0.2em;
		}
		a:hover {
			text-decoration-color: currentColor;
		}
		a.icon-link {
			display: inline-flex;
			align-items: center;
			vertical-align: -0.18em;
			text-decoration: none;
			transition:
				color 0.2s ease,
				transform 0.2s ease;
		}
		a.icon-link:hover,
		a.icon-link:focus-visible {
			color: var(--color-primary);
			transform: translateY(-1px);
			outline: none;
		}
		a.icon-link svg {
			width: 1.05em;
			height: 1.05em;
			fill: currentColor;
		}
		ul,
		ol {
			padding-left: 1.5em;
		}
		li + li {
			margin-top: 0.35em;
		}
		blockquote {
			padding-left: 1em;
			border-left: 2px solid var(--color-primary);
			color: var(--color-muted);
		}
		code {
			font-family: ui-monospace, 'SF Mono', Menlo, Consolas, monospace;
			font-size: 0.88em;
			padding: 0.15em 0.35em;
			border-radius: 4px;
			background: hsl(258deg 60% 70% / 0.14);
		}
		pre {
			padding: 1em 1.1em;
			border: 1px solid hsl(258deg 90% 66% / 0.25);
			border-radius: 8px;
			background: rgb(14 12 20 / 0.75);
			line-height: 1.5;
			overflow-x: auto;
		}
		pre code {
			padding: 0;
			background: none;
		}
		img {
			display: block;
			max-width: 100%;
			height: auto;
			border-radius: 8px;
		}
		hr {
			border: 0;
			border-top: 1px solid var(--color-primary-glow);
		}
		table {
			display: block;
			border-collapse: collapse;
			overflow-x: auto;
		}
		th,
		td {
			padding: 0.4em 0.9em;
			border-bottom: 1px solid var(--color-primary-glow);
			text-align: left;
		}
	}

	/* On phones and narrow windows, keep the header full-size on one row and swap the 10 icons for the picker */
	@media (max-width: 620px) {
		header {
			flex-wrap: nowrap;
		}
		.filter-pick {
			display: block;
			flex: none;
		}
		.filter {
			display: none;
		}
	}
</style>
