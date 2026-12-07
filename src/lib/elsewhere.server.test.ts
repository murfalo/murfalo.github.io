import { expect, test } from 'vite-plus/test';
import { parseFeed, uniqueIds } from './elsewhere.server';

test('parseFeed keeps distinct Atom ids when multiple events share a link', () => {
	const xml = `<?xml version="1.0" encoding="UTF-8"?>
<feed xmlns="http://www.w3.org/2005/Atom">
  <entry>
    <id>tag:github.com,2008:issue_labeled/22470533569</id>
    <published>2026-12-06 12:46:41 -0800</published>
    <link type="text/html" rel="alternate" href="https://github.com/MarksLab-DasLab/RNAGym/issues/49"/>
    <title type="html">murfalo labeled an issue in RNAGym</title>
  </entry>
  <entry>
    <id>tag:github.com,2008:issue_assign/22470499232</id>
    <published>2026-12-06 12:46:06 -0800</published>
    <link type="text/html" rel="alternate" href="https://github.com/MarksLab-DasLab/RNAGym/issues/49"/>
    <title type="html">murfalo assigned an issue in RNAGym</title>
  </entry>
</feed>`;
	const entries = parseFeed(xml, 'GitHub');
	expect(entries).toHaveLength(2);
	expect(entries[0].url).toBe(entries[1].url);
	expect(entries[0].id).toBe('tag:github.com,2008:issue_labeled/22470533569');
	expect(entries[1].id).toBe('tag:github.com,2008:issue_assign/22470499232');
});

test('parseFeed reads RSS guid when distinct from link', () => {
	const xml = `<rss version="2.0"><channel>
  <item>
    <guid isPermaLink="false">letterboxd-review-1606725588</guid>
    <link>https://letterboxd.com/murfalo/film/club-kid/</link>
    <title>Club Kid</title>
    <pubDate>Sun, 06 Dec 2026 20:00:00 GMT</pubDate>
  </item>
  <item>
    <guid>https://example.com/same</guid>
    <link>https://example.com/same</link>
    <title>Same</title>
    <pubDate>Sun, 06 Dec 2026 19:00:00 GMT</pubDate>
  </item>
</channel></rss>`;
	const entries = parseFeed(xml, 'Letterboxd');
	expect(entries).toHaveLength(2);
	expect(entries[0].id).toBe('letterboxd-review-1606725588');
	expect(entries[1].id).toBeUndefined();
});

test('uniqueIds guarantees collision-free keys even without upstream ids', () => {
	const nextId = uniqueIds();
	const keys = [
		nextId('https://example.com/a'),
		nextId('https://example.com/a#1'),
		nextId('https://example.com/a'),
		nextId('https://example.com/a')
	];
	expect(keys).toEqual([
		'https://example.com/a',
		'https://example.com/a#1',
		'https://example.com/a#2',
		'https://example.com/a#3'
	]);
	expect(new Set(keys).size).toBe(keys.length);
});
