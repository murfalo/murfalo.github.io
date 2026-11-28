<script lang="ts">
	// Types a random phrase, holds it, erases it, and repeats. Each phrase shows once per round.
	// links gives the phrases and where each one goes. A phrase stays while the pointer or the focus is on it.
	let { links }: { links: Record<string, string> } = $props();
	let text = $state('');
	let href = $state<string>();
	let held = $state(false);

	const sleep = (ms: number) => new Promise((resolve) => setTimeout(resolve, ms));

	$effect(() => {
		let running = true;
		(async () => {
			let queue: string[] = [];
			while (running) {
				if (!queue.length) queue = Object.keys(links).map((w) => [Math.random(), w] as const).sort((a, b) => a[0] - b[0]).map((p) => p[1]);
				const word = queue.pop()!;
				href = links[word];
				for (let i = 1; i <= word.length; i++) {
					text = word.slice(0, i);
					await sleep(55);
				}
				await sleep(1500);
				while (held && running) await sleep(100);
				for (let i = word.length - 1; i >= 0; i--) {
					text = word.slice(0, i);
					await sleep(35);
				}
				await sleep(300);
			}
		})();
		return () => (running = false);
	});
</script>

{#if href}
	<a
		{href}
		onpointerenter={() => (held = true)}
		onpointerleave={() => (held = false)}
		onfocus={() => (held = true)}
		onblur={() => (held = false)}>{text}</a
	>
{:else}
	<span>{text}</span>
{/if}<span class="cursor"></span>

<style>
	/* The phrase is a link: bright white with a soft purple light behind it, like the name above it. Hover makes
	   it purple. */
	a {
		color: #fff;
		text-decoration: none;
		text-shadow: 0 0 14px var(--color-primary);
		transition:
			color 0.2s ease,
			text-shadow 0.2s ease;
	}
	a:hover,
	a:focus-visible {
		color: hsl(258deg 90% 76%);
		text-shadow: 0 0 18px var(--color-primary);
		outline: none;
	}

	.cursor {
		display: inline-block;
		width: 2px;
		height: 1.1em;
		background: var(--color-primary);
		margin-left: 1px;
		vertical-align: text-bottom;
		animation: blink 0.6s step-end infinite;
	}
	@keyframes blink {
		50% {
			opacity: 0;
		}
	}
</style>
