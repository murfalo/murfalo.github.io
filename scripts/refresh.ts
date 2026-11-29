// Updates src/lib/snapshot.json. Run it before a commit: `vp run refresh`. CI also runs it before each build.
// It reads the sites that have no feed: Google Scholar and StoryGraph, which refuse the build servers, and Beli,
// which needs a login. A site that it cannot read keeps the entries and the date that are in the file. AOTY is not
// here: it refuses every program, so its entries come from a copy of the page text, and its date is set by hand.
import { readFileSync, writeFileSync } from 'node:fs';

const FILE = new URL('../src/lib/snapshot.json', import.meta.url);
const SCHOLAR = 'https://scholar.google.com/citations?user=zC_z7igAAAAJ';
const STORYGRAPH = 'https://app.thestorygraph.com/books-read/murfalo';

interface Entry {
	source: string;
	title: string;
	text: string;
	url: string;
	date: string; // a year, a year and a month, or empty
}

const ENTITIES: Record<string, string> = { amp: '&', lt: '<', gt: '>', quot: '"', apos: "'" };

// The text of an HTML fragment: no tags, entities as characters
function plain(markup = '') {
	const text = markup
		.replace(/<[^>]*>/g, ' ')
		.replace(/&(?:#(\d+)|#x([0-9a-f]+)|(\w+));/gi, (all, dec, hex, name) =>
			dec ? String.fromCodePoint(Number(dec)) : hex ? String.fromCodePoint(parseInt(hex, 16)) : (ENTITIES[name] ?? all)
		);
	return text.replace(/\s+/g, ' ').trim();
}

async function get(url: string) {
	const response = await fetch(url, { headers: { 'User-Agent': 'Mozilla/5.0' }, signal: AbortSignal.timeout(20_000) });
	if (!response.ok) throw new Error(`HTTP ${response.status} from ${url}`);
	return response.text();
}

// The table of papers on the profile page. A paper has only a year.
async function scholar(): Promise<Entry[]> {
	const rows = (await get(`${SCHOLAR}&hl=en&sortby=pubdate&pagesize=100`)).match(
		/<tr class="gsc_a_tr">[\s\S]*?<\/tr>/g
	);
	if (!rows) throw new Error('no papers on the page');
	return rows.flatMap((row) => {
		const paper = /<a href="([^"]+)" class="gsc_a_at">([\s\S]*?)<\/a>/.exec(row);
		const year = /class="gsc_a_h[^"]*">(\d{4})</.exec(row)?.[1];
		if (!paper || !year) return [];
		// The two grey lines under the title: the authors, then the journal
		const journal = plain(row.match(/<div class="gs_gray">[\s\S]*?<\/div>/g)?.[1]).replace(/ ,/g, ',');
		return [
			{
				source: 'Google Scholar',
				title: plain(paper[2]),
				text: journal,
				url: new URL(plain(paper[1]), SCHOLAR).href,
				date: year
			}
		];
	});
}

// The books on one page of the "books read" list: the address, the title and the author of each
function books(page: string) {
	const found = new Map<string, { title: string; author: string }>();
	for (const pane of page.split(/<div[^>]*class="[^"]*book-pane[^"]*"/).slice(1)) {
		const book = /<a[^>]*href="(\/books\/[^"]+)"[^>]*>([^<]{2,200})<\/a>/.exec(pane);
		const author = /<a[^>]*href="\/authors\/[^"]+"[^>]*>([^<]+)<\/a>/.exec(pane);
		if (book) found.set(new URL(book[1], STORYGRAPH).href, { title: plain(book[2]), author: plain(author?.[1]) });
	}
	return found;
}

// The list has no read dates, but its month filter says which month of this year a book is in. A book that is
// in more than one month keeps the date that is in the file: for a year with no books, the filter shows them all.
async function storygraph(stored: Entry[]): Promise<Entry[]> {
	const all = books(await get(STORYGRAPH));
	if (!all.size) throw new Error('no books on the page');
	const year = new Date().getFullYear();
	const months = new Map<string, string[]>();
	for (let month = 1; month <= 12; month++) {
		await new Promise((resolve) => setTimeout(resolve, 500));
		for (const url of books(await get(`${STORYGRAPH}?year=${year}&month=${month}`)).keys()) {
			months.set(url, [...(months.get(url) ?? []), `${year}-${String(month).padStart(2, '0')}`]);
		}
	}
	const before = new Map(stored.map((entry) => [entry.url, entry.date]));
	return [...all].map(([url, { title, author }]) => ({
		source: 'StoryGraph',
		title,
		text: author,
		url,
		date: months.get(url)?.length === 1 ? months.get(url)![0] : (before.get(url) ?? '')
	}));
}

// Beli has no pages on the web: the rankings are only in the app. The API of the app answers a login, so this needs
// BELI_USER (the email of the account) and BELI_PWD, from the environment or from .env. The API is not public, and
// Beli can change it at any time.
const BELI_LOGIN = 'https://backoffice-service-onboarding-t57o3dxfca-nn.a.run.app/api/token/';
const BELI_API = 'https://backoffice-service-t57o3dxfca-nn.a.run.app/api';
// The API refuses a request that does not look like the app: it wants this origin and a browser user agent
const BELI_APP = {
	Origin: 'capacitor://localhost',
	Accept: 'application/json',
	'User-Agent':
		'Mozilla/5.0 (iPhone; CPU iPhone OS 18_7 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) Mobile/15E148'
};

interface Ranking {
	business: {
		name: string;
		place_id: string | null;
		city: string | null;
		neighborhood: string | null;
		cuisines: string[];
	};
	score: number;
	latest_visit_date: string | null;
	created_dt: string;
}

async function beli(): Promise<Entry[]> {
	const { BELI_USER: email, BELI_PWD: password } = process.env;
	if (!email || !password) throw new Error('BELI_USER and BELI_PWD are not set');
	const ask = async (url: string, init: { method?: string; headers?: Record<string, string>; body?: string } = {}) => {
		// The API slows down a client that sends requests with no time between them
		await new Promise((resolve) => setTimeout(resolve, 500));
		const response = await fetch(url, {
			...init,
			headers: { ...BELI_APP, ...init.headers },
			signal: AbortSignal.timeout(30_000)
		});
		if (!response.ok) throw new Error(`HTTP ${response.status} from ${new URL(url).pathname}`);
		return response.json();
	};
	const { access }: { access: string } = await ask(BELI_LOGIN, {
		method: 'POST',
		headers: { 'Content-Type': 'application/json' },
		body: JSON.stringify({ email, password })
	});
	const headers = { Authorization: `Bearer ${access}` };
	// The token holds the id of the account
	const user: string = JSON.parse(Buffer.from(access.split('.')[1], 'base64url').toString()).user_id;
	// One ranked list for each kind of place: restaurants, coffee, bakeries and so on
	const scores: { category: string }[] = await ask(`${BELI_API}/user-scores/${user}/`, { headers });
	const entries = new Map<string, Entry>();
	for (const kind of new Set(scores.map((score) => score.category))) {
		const { results }: { results: Ranking[] } = await ask(`${BELI_API}/get-ranking/?user=${user}&category=${kind}`, {
			headers
		});
		for (const { business, score, latest_visit_date, created_dt } of results) {
			// The link goes to the place on Google Maps, because a Beli link opens only in the app
			const place = new URLSearchParams({ api: '1', query: business.name, query_place_id: business.place_id ?? '' });
			const url = `https://www.google.com/maps/search/?${place}`;
			const where = [business.neighborhood, business.city].filter(Boolean).join(', ');
			entries.set(url, {
				source: 'Beli',
				title: business.name,
				text: [`Rated ${score.toFixed(1)}`, business.cuisines[0], where].filter(Boolean).join(' · '),
				url,
				date: latest_visit_date ?? created_dt.slice(0, 10)
			});
		}
	}
	if (!entries.size) throw new Error('no rankings');
	return [...entries.values()];
}

// The file has, for each site, the entries and the day that the site was last read. A site that nothing reads for
// two weeks gets a reminder (.github/workflows/remind.yaml).
const stored: Record<string, { checked: string; entries: Entry[] }> = JSON.parse(readFileSync(FILE, 'utf8'));
const today = new Date().toISOString().slice(0, 10);
const pulls = {
	scholar: () => scholar(),
	storygraph: () => storygraph(stored.storygraph?.entries ?? []),
	beli: () => beli()
};
for (const [site, pull] of Object.entries(pulls)) {
	try {
		stored[site] = { checked: today, entries: await pull() };
		console.log(`${site}: ${stored[site].entries.length} entries`);
	} catch (error) {
		console.warn(`${site}: could not read it, so the stored entries stay. ${error}`);
	}
}
writeFileSync(FILE, JSON.stringify(stored, null, '\t') + '\n');
