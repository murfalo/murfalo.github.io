// Entries from sites that have no feed and that a build cannot read. They were copied once from the public page,
// so they change only when this file changes. A date is empty when the site does not show one.
import type { Entry } from './elsewhere.server';

// AOTY, the "rated" page, on 2026-11-28: the album, my rating out of 100, the release, and the day I rated it.
// The page gives the day with no year: all of these are in 2026.
const AOTY = 'https://www.albumoftheyear.org/user/murfalo/ratings/';
const albums: [string, number, string, string][] = [
	['yeule - Evangelic Girl is a Gun', 90, '2025 LP', '2026-11-21'],
	['Charli xcx - BRAT', 100, '2024 LP', '2026-11-16'],
	[
		'平沢進 [Susumu Hirasawa] - Legend of the Way of the Sword: BERSERK Original Soundtrack',
		95,
		'1997 Soundtrack',
		'2026-11-11'
	],
	[
		'平沢進 [Susumu Hirasawa] - 「パプリカ」オリジナルサウンドトラック ["Paprika" Original Soundtrack]',
		100,
		'2006 Soundtrack',
		'2026-11-11'
	],
	['The Glitch Mob - Drink The Sea', 90, '2010 LP', '2026-11-11'],
	['iKeda - Bangs N Braces', 85, '2026 EP', '2026-11-08'],
	['Lucy Bedroque - c', 90, '2026 LP', '2026-11-05'],
	['Snow Strippers - April Mixtape 2', 90, '2022 Mixtape', '2026-11-02'],
	['Kara Jackson - Why Does the Earth Give Us People to Love?', 90, '2023 LP', '2026-10-21'],
	['Caroline Polachek - Desire, I Want to Turn Into You', 95, '2023 LP', '2026-10-21'],
	['horsegiirL - NATURE IS HEALING', 85, '2026 LP', '2026-10-19'],
	['Kordhell - A MILLION WAYS TO MURDER', 80, '2023 LP', '2026-10-19'],
	['Scarlxrd & Kordhell - PSYCHX', 80, '2022 LP', '2026-10-19'],
	['Miley Cyrus - Bass Persuades', 65, '2026 LP', '2026-10-17'],
	['Miley Cyrus - Endless Summer Vacation', 80, '2023 LP', '2026-10-17'],
	['Miley Cyrus - Plastic Hearts', 90, '2020 LP', '2026-10-17'],
	['Kim Petras - Detour', 80, '2026 LP', '2026-10-17'],
	['Brutalismus 3000 - Harmony', 85, '2026 LP', '2026-10-15'],
	['DROELOE - The Art of Change', 80, '2023 LP', '2026-10-15'],
	['Porter Robinson - SMILE! :D', 85, '2024 LP', '2026-10-14'],
	['Moses Sumney - græ', 95, '2020 LP', '2026-10-14'],
	['Two Door Cinema Club - Tourist History', 90, '2010 LP', '2026-10-13'],
	['Flume - Hi This Is Flume', 95, '2019 Mixtape', '2026-10-13'],
	['FKA twigs - EUSEXUA', 90, '2025 LP', '2026-10-07'],
	['Tinashe - Popstar', 90, '2026 LP', '2026-10-07'],
	['Phoebe Bridgers - Lost Weekend', 85, '2026 LP', '2026-10-04'],
	['AKRIILA - lucy miró al mundo y notó que está girando', 90, '2026 LP', '2026-10-04'],
	['Ethel Cain - Preacher’s Daughter', 85, '2022 LP', '2026-09-23'],
	["Ethel Cain - Willoughby Tucker, I'll Always Love You", 95, '2025 LP', '2026-09-23'],
	['Against Me! - Transgender Dysphoria Blues', 90, '2014 LP', '2026-09-23'],
	['Sufjan Stevens - Illinois', 100, '2005 LP', '2026-09-23'],
	['Kendrick Lamar - To Pimp a Butterfly', 100, '2015 LP', '2026-09-23'],
	['Emancipator - Soon It Will Be Cold Enough', 90, '2006 LP', '2026-09-23'],
	['Lana Del Rey - Norman Fucking Rockwell!', 95, '2019 LP', '2026-09-23'],
	['Nujabes - Metaphorical Music', 100, '2003 LP', '2026-09-23'],
	['Nujabes - Modal Soul', 100, '2005 LP', '2026-09-23'],
	['PinkPantheress - to hell with it', 90, '2021 Mixtape', '2026-09-23'],
	['Slayyyter - WOR$T GIRL IN AMERICA', 90, '2026 LP', '2026-09-23'],
	['Frank Ocean - Blonde', 100, '2016 LP', '2026-09-23'],
	['Frank Ocean - channel ORANGE', 100, '2012 LP', '2026-09-23'],
	['Moses Sumney - Aromanticism', 100, '2017 LP', '2026-09-23'],
	['yeule - softscars', 95, '2023 LP', '2026-09-23'],
	['The Field - From Here We Go Sublime', 90, '2007 LP', '2026-09-23'],
	['leroy - status update music', 95, '2026 LP', '2026-09-23'],
	['Rebecca Black - Age of the Exhibitionist', 80, '2026 LP', '2026-09-23']
];

export const snapshot: Entry[] = [
	// The address of each album is my ratings page. The part after # only makes each address different.
	...albums.map(([album, rating, release, date]) => ({
		source: 'AOTY',
		title: album,
		text: `Rated ${rating} · ${release}`,
		url: `${AOTY}#${encodeURIComponent(album)}`,
		date
	})),
	// StoryGraph, the "books read" page, on 2026-11-28. The page gives no read dates, but its month filter says
	// which month each book is in. The last book is in no month of 2026, and the filter does not work for the
	// years before that.
	{
		source: 'StoryGraph',
		title: "The Dungeon Anarchist's Cookbook",
		text: 'Matt Dinniman',
		url: 'https://app.thestorygraph.com/books/a5fdc9de-ac9b-4de2-8dec-86bceaeb1ec2',
		date: '2026-10'
	},
	{
		source: 'StoryGraph',
		title: "Carl's Doomsday Scenario: Dungeon Crawler Carl Book 2",
		text: 'Matt Dinniman',
		url: 'https://app.thestorygraph.com/books/94aea784-4584-4035-88a6-df00782f3c78',
		date: '2026-09'
	},
	{
		source: 'StoryGraph',
		title: 'Dungeon Crawler Carl',
		text: 'Matt Dinniman',
		url: 'https://app.thestorygraph.com/books/25876d4a-055a-4baf-947f-b2c480293555',
		date: '2026-09'
	},
	{
		source: 'StoryGraph',
		title: 'The Happiness Trap: How to Stop Struggling and Start Living: A Guide to ACT',
		text: 'Russ Harris',
		url: 'https://app.thestorygraph.com/books/072d9d0b-b193-4d9d-b05d-0525171d7ea1',
		date: ''
	}
];
