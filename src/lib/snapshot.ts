// Entries from sites that have no feed: AOTY, StoryGraph, Google Scholar and Beli. A build does not read these
// sites. snapshot.json has the entries of each site and the day that the site was last read (`checked`).
// `vp run refresh` updates them (scripts/refresh.ts). The AOTY entries come from a copy of the page, so the person
// who updates them also sets the date.
import type { Entry } from './elsewhere.server';
import stored from './snapshot.json';

export const snapshot: Entry[] = Object.values(stored).flatMap((site) => site.entries);
