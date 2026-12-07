// What I post on other sites: the newest entries of the accounts in links.ts that have a public feed, and my
// structures in the PDB. The site reads them when it builds (and in `vp dev`), so a new build brings in the new
// entries. The sites that a build cannot read (AOTY, StoryGraph, Google Scholar) come from the stored copy in
// snapshot.json.
import { bluesky, media, murphyLandFeed, pdbQuery, socials, type Link } from './links';
import { snapshot } from './snapshot';

export interface Entry {
	id?: string; // unique feed identifier (<id> or <guid>), when distinct from url
	source: string; // the name of the account, for example "GitHub"
	title: string;
	text: string; // plain text
	url: string;
	date: string; // ISO 8601. Only the year or the year and month (2026-09) when that is all that the site gives; empty for none.
}

/** Returns a function that turns each entry id into a unique string, adding #1, #2, … on collisions. */
export function uniqueIds() {
	const seen = new Set<string>();
	return (base: string) => {
		let key = base;
		for (let n = 1; seen.has(key); n++) key = `${base}#${n}`;
		seen.add(key);
		return key;
	};
}

const PER_SOURCE = 30;
const TIMEOUT_MS = 8000;
const FRESH_MS = 10 * 60 * 1000; // `vp dev` reads the feeds again after this time

const ENTITIES: Record<string, string> = { amp: '&', lt: '<', gt: '>', quot: '"', apos: "'" };

// The text of an XML or HTML fragment: no CDATA marks, no tags, entities as characters
function plain(markup = '') {
	const text = markup
		.replace(/<!\[CDATA\[([\s\S]*?)\]\]>/g, '$1')
		.replace(/<[^>]*>/g, ' ')
		.replace(/&(?:#(\d+)|#x([0-9a-f]+)|(\w+));/gi, (all, dec, hex, name) =>
			dec ? String.fromCodePoint(Number(dec)) : hex ? String.fromCodePoint(parseInt(hex, 16)) : (ENTITIES[name] ?? all)
		);
	return text.replace(/\s+/g, ' ').trim();
}

// The content of the first <name> element. This reads the few fields that the page needs from RSS and Atom
// feeds that a machine wrote; it is not a general XML parser.
const field = (xml: string, name: string) => new RegExp(`<${name}(?:\\s[^>]*)?>([\\s\\S]*?)</${name}>`).exec(xml)?.[1];

export function parseFeed(xml: string, source: string): Entry[] {
	const blocks = xml.match(/<(item|entry)[\s>][\s\S]*?<\/\1>/g) ?? [];
	return blocks.slice(0, PER_SOURCE).flatMap((block) => {
		// RSS has the link as text. Atom has it in an href.
		const url = plain(field(block, 'link')) || plain(/<link\s[^>]*href="([^"]*)"/.exec(block)?.[1]);
		const date = Date.parse(plain(field(block, 'pubDate') ?? field(block, 'published') ?? field(block, 'updated')));
		if (!/^https?:\/\//.test(url) || Number.isNaN(date)) return [];
		const id = plain(field(block, 'id')) || plain(field(block, 'guid'));
		const title = plain(plain(field(block, 'title')));
		const text = plain(plain(field(block, 'description') ?? field(block, 'summary')));
		return [
			{
				...(id && id !== url ? { id } : {}),
				source,
				title,
				text,
				url,
				date: new Date(date).toISOString()
			}
		];
	});
}

async function read(link: Link): Promise<Entry[]> {
	try {
		const response = await fetch(link.feed!, { signal: AbortSignal.timeout(TIMEOUT_MS) });
		if (!response.ok) throw new Error(`HTTP ${response.status}`);
		return parseFeed(await response.text(), link.label);
	} catch (error) {
		// The page builds without this account, and the build log says why
		console.warn(`Could not read ${link.feed}: ${error}`);
		return [];
	}
}

// The PDB has no feed, but its search service is open: this asks for the same structures as the PDB link on the
// landing page, then for the title and the release date of each one.
async function pdb(): Promise<Entry[]> {
	const get = async (url: string) => {
		const response = await fetch(url, { signal: AbortSignal.timeout(TIMEOUT_MS) });
		if (!response.ok) throw new Error(`HTTP ${response.status}`);
		return response.json();
	};
	try {
		const search = { query: pdbQuery, return_type: 'entry', request_options: { paginate: { start: 0, rows: 100 } } };
		const found = await get(
			`https://search.rcsb.org/rcsbsearch/v2/query?json=${encodeURIComponent(JSON.stringify(search))}`
		);
		const ids: string[] = found.result_set.map((result: { identifier: string }) => result.identifier);
		const fields = `{entries(entry_ids:${JSON.stringify(ids)}){rcsb_id struct{title} rcsb_accession_info{initial_release_date}}}`;
		const { data } = await get(`https://data.rcsb.org/graphql?query=${encodeURIComponent(fields)}`);
		type Structure = {
			rcsb_id: string;
			struct: { title: string };
			rcsb_accession_info: { initial_release_date: string };
		};
		return data.entries.map((entry: Structure) => ({
			source: 'PDB',
			title: entry.struct.title,
			text: `PDB ${entry.rcsb_id}`,
			url: `https://www.rcsb.org/structure/${entry.rcsb_id}`,
			date: entry.rcsb_accession_info.initial_release_date
		}));
	} catch (error) {
		console.warn(`Could not read the PDB: ${error}`);
		return [];
	}
}

let cache: { at: number; entries: Promise<Entry[]> } | undefined;

/** The newest entries of all the accounts that have a feed. An account that cannot be read gives none. */
export function elsewhere() {
	if (!cache || Date.now() - cache.at > FRESH_MS) {
		const sources = [...socials, ...media, bluesky].filter((link) => link.feed);
		const lists = Promise.all([...sources.map(read), pdb()]);
		cache = { at: Date.now(), entries: lists.then((all) => [...all.flat(), ...snapshot]) };
	}
	return cache.entries;
}

export interface OurSpaceMeta {
	following: string[];
	taste: string;
}

let ourspaceCache: { at: number; meta: Promise<OurSpaceMeta | null> } | undefined;

/** Reads <ourspace:following> and <ourspace:taste> from Murphy land's feed. Returns null if unreachable. */
export function ourspace(): Promise<OurSpaceMeta | null> {
	if (!ourspaceCache || Date.now() - ourspaceCache.at > FRESH_MS) {
		const meta = (async () => {
			try {
				const response = await fetch(murphyLandFeed, { signal: AbortSignal.timeout(TIMEOUT_MS) });
				if (!response.ok) throw new Error(`HTTP ${response.status}`);
				const xml = await response.text();
				const matches = [...xml.matchAll(/<ourspace:following(?:\s[^>]*)?>([\s\S]*?)<\/ourspace:following>/g)];
				const following = [
					...new Set(matches.map((match) => plain(match[1])).filter((url) => /^https?:\/\//.test(url)))
				];
				const taste = plain(field(xml, 'ourspace:taste'));
				return { following, taste };
			} catch (error) {
				console.warn(`Could not read ${murphyLandFeed}: ${error}`);
				return null;
			}
		})();
		ourspaceCache = { at: Date.now(), meta };
	}
	return ourspaceCache.meta;
}
