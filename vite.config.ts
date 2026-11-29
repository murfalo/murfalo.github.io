import adapter from '@sveltejs/adapter-static';
import { sveltekit } from '@sveltejs/kit/vite';
import { defineConfig } from 'vite-plus';

export default defineConfig({
	plugins: [
		sveltekit({
			adapter: adapter(),
			// The feed and the link previews need absolute URLs: this is url.origin when the site builds
			paths: { origin: 'https://murfalo.com' },
			// Inline all CSS, so the first paint does not wait for a stylesheet; the JS loads in parallel
			inlineStyleThreshold: Infinity,
			// /activity/#<source> hashes are client-side filter state, not anchor IDs on elements (an id on a
			// header icon makes the browser and SvelteKit scroll the page down to that icon on load)
			prerender: {
				handleMissingId: ({ path, message }) => {
					if (path === '/activity/') return;
					throw new Error(message);
				}
			}
		})
	],
	// Posts are prose: the formatter does not check them, so the style of a post cannot stop a deploy
	fmt: {
		useTabs: true,
		singleQuote: true,
		trailingComma: 'none',
		printWidth: 120,
		ignorePatterns: ['src/posts', 'src/taste.md', 'src/lib/snapshot.json']
	}
});
