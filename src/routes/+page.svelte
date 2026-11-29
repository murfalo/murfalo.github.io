<script lang="ts">
	import { lavaLamp } from '../lib/lava';
	import { blog, media, socials } from '../lib/links';
	import Typewriter from '../lib/Typewriter.svelte';

	// The typewriter phrases, by the part of the activity page that each one opens. all is the full list.
	const phrases = {
		all: ['search history', 'cool stuff', 'sludge', 'AI slop', 'drip'],
		blog: ['Boston accent', 'lore'],
		github: ['Terraria mods', 'spaghetti code', 'commits'],
		'google-scholar': ['Debbie Marks impression', 'evolutionary couplings', 'MSAs', 'unread papers'],
		pdb: ['crystal structures'],
		myanimelist: [
			'domain expansion',
			'equivalent exchange',
			'final form',
			'stone world',
			'Gear 5',
			'Hunter license',
			'isekai arc'
		],
		letterboxd: ['snobby reviews'],
		bluesky: ['socials']
	};
	const links = Object.fromEntries(
		Object.entries(phrases).flatMap(([part, list]) =>
			list.map((phrase) => [phrase, part === 'all' ? '/activity/' : `/activity/#${part}`])
		)
	);

	// When there is a post, the pencil icon in the bottom row opens the activity page with the posts chosen
	let { data } = $props();

	const navs = $derived([
		{ label: 'Social links', links: socials },
		{ label: 'Media links', links: data.blog ? [...media, blog] : media }
	]);

	// Link hover hint at the bottom of the screen. A hint that is still showing fades out before the next one fades in.
	const HINT_FADE_MS = 250;
	let hint = $state('');
	let hintVisible = $state(false);
	let hintEl: HTMLElement;
	let hintTimer: ReturnType<typeof setTimeout>;
	function showHint(text: string) {
		clearTimeout(hintTimer);
		const showing = parseFloat(getComputedStyle(hintEl).opacity) > 0.01;
		hintVisible = false;
		hintTimer = setTimeout(
			() => {
				hint = text;
				hintVisible = true;
			},
			showing ? HINT_FADE_MS : 0
		);
	}
	function hideHint() {
		clearTimeout(hintTimer);
		hintVisible = false;
	}
</script>

<canvas class="lava" {@attach lavaLamp}></canvas>

<main>
	<a
		class="avatar-link"
		href="https://ml.murfalo.com"
		aria-label="Murphy land"
		draggable="false"
		onmouseenter={() => showHint('enter Murphy land')}
		onfocus={() => showHint('enter Murphy land')}
		onmouseleave={hideHint}
		onblur={hideHint}
	>
		<img
			class="avatar"
			src="/img/murfalo.png"
			alt="murfalo — dog in purple hoodie and sunglasses"
			width="160"
			height="160"
			draggable="false"
		/>
	</a>
	<h1>murfalo</h1>
	<p class="bio">check out my <Typewriter {links} /></p>

	{#each navs as nav (nav.label)}
		<nav aria-label={nav.label}>
			{#each nav.links as link (link.label)}
				<a
					href={link.href}
					rel={link.me ? 'me' : undefined}
					aria-label={link.label}
					onmouseenter={() => showHint(link.hint)}
					onfocus={() => showHint(link.hint)}
					onmouseleave={hideHint}
					onblur={hideHint}
					{@attach link.attach}
				>
					<svg viewBox="0 0 24 24" xmlns="http://www.w3.org/2000/svg">{@html link.icon}</svg>
				</a>
			{/each}
		</nav>
	{/each}
</main>

<p class="hint" class:visible={hintVisible} bind:this={hintEl}>{hint}</p>

<style>
	/* This page is one fixed screen. SvelteKit keeps the CSS of a page after the user goes to a different page,
	   so :has() limits these rules to the time that the lamp is on the screen. */
	:global(body:has(.lava)) {
		min-height: 100dvh;
		display: flex;
		align-items: center;
		justify-content: center;
		overflow: hidden;
		user-select: none;
		touch-action: none;
	}

	.lava {
		position: fixed;
		inset: 0;
		width: 100%;
		height: 100%;
		cursor: grab;
		/* The canvas renders at CSS resolution; scale it up without blur, so the backdrop weave stays crisp */
		image-rendering: pixelated;
	}
	.lava:active {
		cursor: grabbing;
	}

	main {
		text-align: center;
		padding: 2rem;
		animation: fadeIn 0.6s ease-out;
		position: relative;
	}

	@keyframes fadeIn {
		from {
			opacity: 0;
			transform: translateY(12px);
		}
	}

	.avatar-link {
		display: inline-block;
		border-radius: 50%;
	}
	.avatar-link:focus-visible {
		outline: none;
	}

	.avatar {
		display: block;
		width: 160px;
		height: 160px;
		border-radius: 50%;
		box-shadow:
			0 0 0 4px var(--color-bg),
			0 0 0 8px var(--color-primary-glow),
			0 0 24px var(--color-primary-glow);
		transition: box-shadow 0.3s ease;
	}
	.avatar-link:hover .avatar,
	.avatar-link:focus-visible .avatar {
		box-shadow:
			0 0 0 4px var(--color-bg),
			0 0 0 8px var(--color-primary),
			0 0 40px var(--color-primary-glow),
			0 0 80px var(--color-primary-glow);
	}

	h1 {
		margin-top: 1.25rem;
		font-size: 2.5rem;
		letter-spacing: -0.02em;
		text-shadow:
			-1px 0 var(--color-pink),
			1px 0 var(--color-indigo),
			0 0 18px var(--color-primary-glow);
	}

	.bio {
		margin-top: 0.4rem;
		font-size: 1.1rem;
		color: var(--color-muted);
	}

	nav {
		margin-top: 1.75rem;
		display: flex;
		gap: 1.25rem;
		justify-content: center;
		flex-wrap: wrap;
	}
	nav + nav {
		margin-top: 1rem;
	}

	nav a {
		display: inline-flex;
		color: var(--color-muted);
		transition:
			color 0.2s ease,
			transform 0.2s ease;
	}
	nav a:hover,
	nav a:focus-visible {
		color: var(--color-primary);
		transform: translateY(-2px);
	}
	nav a:focus-visible {
		outline: none;
	}

	nav svg {
		width: 26px;
		height: 26px;
		fill: currentColor;
	}

	.hint {
		font-style: italic;
		font-size: 1.14rem;
		position: fixed;
		bottom: 1.25rem;
		inset-inline: 0;
		text-align: center;
		color: #f0e6ff;
		text-shadow:
			0 0 20px var(--color-neon),
			0 0 40px var(--color-neon-deep),
			0 0 80px var(--color-primary-glow);
		pointer-events: none;
		opacity: 0;
		transition: opacity 0.25s ease;
		will-change: opacity;
	}
	.hint.visible {
		opacity: 0.85;
	}
</style>
