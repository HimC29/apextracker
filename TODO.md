BUGS CAUGHT BY AI:

Worth fixing

Nothing outstanding. The previously listed standings guard, useFetch late
responses, stuck refresh spinner, local-date handling, and useCalendar
stale-year issues are all fixed in the code now.

Optional

Invisible row separators (Leaderboard.jsx, LeaderboardCard.jsx): the line color equals the card color, so it's invisible. If you want dividers, use theme.border. If you like it without them, leave it.
LeaderboardCard with no errorMessage shows an empty line. Give it a default like "Something went wrong". Home always passes one today, so it's latent.
Calendar handleRefresh without try/finally: this can't fail today, so skip it unless you touch that code.

Ignore

Numbers kept as strings, toUtcIso with numeric offsets, the cache that never expires, onRefresh returning early (you pass refreshing, so it's by design), and lastRace?.results.map (the service always returns results).
SegmentedToggle crashing without onChange: you always pass it, so it's low priority. Accessibility roles are nice to add someday.
