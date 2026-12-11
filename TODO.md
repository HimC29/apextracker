BUGS CAUGHT BY AI:

Worth fixing

Empty standings crash (services/f1Api.js): StandingsLists[0] throws before a season's first race. This will really happen at the start of 2027. Fix: in both standings functions, add const lists = data.StandingsTable.StandingsLists; if (!lists.length) return [];.
useFetch late responses (hooks/useFetch.js): an old response can overwrite a newer one. This matters for Standings and History. The useRef counter version I gave earlier fixes it.
Stuck refresh spinner (RefreshScrollView.jsx): if refreshAll() fails, localRefreshing stays true. Fix: wrap it as try { await refreshAll(); } finally { setLocalRefreshing(false); }.
today uses UTC (calendar.jsx): race dates are plain dates, but toISOString() is UTC. In Malaysia, between midnight and 8am, today is still yesterday, so the highlight can lag. Add this to utils/time.js:
js
export const localDateString = (d = new Date()) =>
    `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`;

Then use const today = localDateString();.

useCalendar stale year: I gave you a fixed version. Confirm it's in your file.

Optional

Invisible row separators (Leaderboard.jsx, LeaderboardCard.jsx): the line color equals the card color, so it's invisible. If you want dividers, use theme.border. If you like it without them, leave it.
LeaderboardCard with no errorMessage shows an empty line. Give it a default like "Something went wrong".
Calendar handleRefresh without try/finally: this can't fail today, so skip it unless you touch that code.

Ignore

Numbers kept as strings, toUtcIso with numeric offsets, the cache that never expires, onRefresh returning early (you pass refreshing, so it's by design), and lastRace?.results.map (the service always returns results).
SegmentedToggle crashing without onChange: you always pass it, so it's low priority. Accessibility roles are nice to add someday.
History being a placeholder isn't a bug. It's your next task.