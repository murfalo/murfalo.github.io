<script lang="ts">
	import { onNavigate } from '$app/navigation';
	import { page } from '$app/state';

	let { children } = $props();

	// A short cross-fade between pages, in the browsers that have view transitions. In the others, the page changes
	// at once, as before.
	onNavigate((navigation) => {
		if (!document.startViewTransition) return;
		return new Promise((resolve) => {
			document.startViewTransition(async () => {
				resolve();
				await navigation.complete;
			});
		});
	});

	// A page gives its own title and description in its load data
	const title = $derived<string | undefined>(page.data.title);
	const description = $derived<string>(page.data.description ?? 'check out my cool stuff');
</script>

<svelte:head>
	<title>{title ? `murfalo · ${title}` : 'welcome to my crib'}</title>
	<meta name="description" content={description} />
	<meta property="og:type" content={page.data.post ? 'article' : 'website'} />
	<meta property="og:title" content={title ?? 'murfalo'} />
	<meta property="og:description" content={description} />
	<meta property="og:url" content={page.url.href} />
	<meta name="twitter:title" content={title ?? 'murfalo'} />
	<meta name="twitter:description" content={description} />
</svelte:head>

{@render children()}

<style>
	:global {
		*,
		*::before,
		*::after {
			margin: 0;
			padding: 0;
			box-sizing: border-box;
		}

		:root {
			--color-bg: #0e0c14;
			--color-text: #e4e4e7;
			--color-muted: #a1a1aa;
			--color-primary: hsl(258deg 90% 66%);
			--color-primary-glow: hsl(258deg 90% 66% / 0.4);
			--color-neon: hsl(275deg 100% 70% / 0.8);
			--color-neon-deep: hsl(268deg 68% 53%);
			--color-pink: hsl(325deg 85% 72%);
			--color-indigo: hsl(235deg 85% 72%);
			color-scheme: dark;
		}

		::selection {
			background: var(--color-primary-glow);
			color: var(--color-text);
		}

		body {
			font-family: system-ui, sans-serif;
			background: var(--color-bg);
			color: var(--color-text);
		}

		/* The cross-fade between pages is quick, and it is off for people who ask for less motion */
		::view-transition-old(root),
		::view-transition-new(root) {
			animation-duration: 0.18s;
		}
		@media (prefers-reduced-motion: reduce) {
			::view-transition-old(root),
			::view-transition-new(root) {
				animation: none;
			}
		}
	}
</style>
