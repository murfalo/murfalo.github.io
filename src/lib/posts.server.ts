// Blog posts: the Markdown files in src/posts, parsed when the site builds. The .server name keeps this module,
// and the Markdown parser, out of the browser.
import { marked } from 'marked';

export interface Post {
	slug: string; // the file name without .md
	title: string;
	date: string; // YYYY-MM-DD
	description: string; // one line for the post list, the link previews and the feed
	keywords: string[]; // what the post is about, from a comma-separated line
	comments?: string; // the URL of the thread where people reply to the post
	html: string;
}

const FIELDS = ['title', 'date', 'description', 'keywords', 'comments'];

// A post starts with front matter: `key: value` lines between two `---` lines. This is not YAML: a value is the
// plain text after the colon. A mistake stops the build.
function parse(path: string, source: string): Post {
	function check(ok: unknown, problem: string): asserts ok {
		if (!ok) throw new Error(`${path}: ${problem}`);
	}
	const slug = path.slice(path.lastIndexOf('/') + 1, -'.md'.length);
	check(/^[a-z0-9-]+$/.test(slug), 'use only lowercase letters, digits and hyphens in the file name');
	const match = /^---\n(.+?)\n---\n(.*)$/s.exec(source);
	check(match, 'no front matter');
	const meta: Partial<Record<string, string>> = {};
	for (const line of match[1].split('\n')) {
		const [key, value] = line.split(/:\s*(.*)/s);
		check(FIELDS.includes(key) && value, `bad front matter line: ${line}`);
		meta[key] = value.trim();
	}
	const { title, date = '', description, comments } = meta;
	const keywords = (meta.keywords ?? '')
		.split(',')
		.map((word) => word.trim())
		.filter(Boolean);
	check(title && description, 'the front matter needs a title and a description');
	check(
		/^\d{4}-\d{2}-\d{2}(?:T\d{2}:\d{2}(?::\d{2})?(?:Z|[+-]\d{2}:\d{2}))?$/.test(date) &&
			!Number.isNaN(Date.parse(date)),
		'the front matter needs a date like 2026-01-31 or 2026-01-31T12:00:00-05:00'
	);
	check(!comments || /^https?:\/\/\S+$/.test(comments), 'comments is an http(s) URL');
	const html = marked.parse(match[2], { async: false });
	return { slug, title, date, description, keywords, comments, html };
}

const sources = import.meta.glob<string>('/src/posts/*.md', { query: '?raw', import: 'default', eager: true });

/** The posts, newest first. */
export const posts = Object.entries(sources)
	.map(([path, source]) => parse(path, source))
	.sort((a, b) => Date.parse(b.date) - Date.parse(a.date));
