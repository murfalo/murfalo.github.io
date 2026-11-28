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
			inlineStyleThreshold: Infinity
		})
	],
	// Posts are prose: the formatter does not check them, so the style of a post cannot stop a deploy
	fmt: {
		useTabs: true,
		singleQuote: true,
		trailingComma: 'none',
		printWidth: 120,
		ignorePatterns: ['src/posts', 'src/lib/snapshot.json']
	}
});
