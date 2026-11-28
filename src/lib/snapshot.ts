// Entries from sites that have no feed: AOTY, StoryGraph and Google Scholar. A build does not read these sites,
// because they refuse the build servers. The entries are in snapshot.json. `vp run refresh` updates them from this
// computer (scripts/refresh.ts), and the AOTY entries come from a copy of the page.
import type { Entry } from './elsewhere.server';
import stored from './snapshot.json';

export const snapshot: Entry[] = Object.values(stored).flat();
