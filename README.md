# ApexTracker

![Expo SDK](https://img.shields.io/badge/Expo%20SDK-58-blueviolet)
![Platform](https://img.shields.io/badge/Platform-Android%20%7C%20iOS-lightgrey)
![License](https://img.shields.io/badge/License-MIT-green)

A small Formula 1 companion app — race results, championship standings, schedules, and history, fetched live from the [Jolpica F1 API](https://jolpi.ca).

<p align="center">
  <img src="docs/home.jpg" alt="Home screen" width="19%" />
  <img src="docs/latest.jpg" alt="Latest race results" width="19%" />
  <img src="docs/standings.jpg" alt="Championship standings" width="19%" />
  <img src="docs/calendar.jpg" alt="Season calendar" width="19%" />
  <img src="docs/history.jpg" alt="Race history" width="19%" />
</p>

## Download (Android)

Grab the latest APK from [GitHub Releases](https://github.com/HimC29/apextracker/releases), open it on your phone, and tap **Install**. If Android blocks it, allow installs from your browser or Files app in Settings, then try again.

This is a sideloaded preview build, not a Play Store release — yet. An internet connection is needed for live race data. There is no iOS build yet.

## Features

- **Home** — upcoming race, a podium preview of the last race, and the top 3 in the drivers' standings. Tap a card to jump to the full screen. The footer shows the current app version.
- **Latest** — the full classification from the most recent race: constructor, positions gained/lost, a fastest-lap marker, finishing time or laps down, and points. Retired drivers are greyed out.
- **Standings** — Driver and Constructor championship standings after any selected round (1950–today) with wins and the gap to the leader, switchable with one tap. Constructors are available from 1958 onward.
- **Calendar** — pick any season from 1950 to today from the year dropdown, with the next race highlighted and auto-scrolled into view (current season). Expand a race to see session times in your local timezone (2007 onward).
- **History** — browse finished races by season using searchable dropdown selectors for year and Grand Prix, and view race, sprint (sprint weekends only), or qualifying results (best of Q1–Q3). Race/sprint classifications show positions gained/lost, a fastest-lap marker, laps down for lapped finishers, and retired drivers greyed out, under a round/circuit/date header. Results are cached per season/round/session, so revisiting a race or toggling sessions is instant. Before the first race of a season, it defaults to last season.

The app follows your phone's light/dark setting, every screen supports pull-to-refresh, and load errors show a Retry button.

## Tech stack

- **React Native + Expo** (SDK 58) with **Expo Router** tab navigation
- **Data:** `F1Context` + hooks (`useFetch`, `useCalendar`, `useSessionResults` with in-memory per-session result caching) over a small Jolpica (Ergast-compatible) API client in `services/f1Api.js`
- **Theming:** centralized light/dark palettes in `constants/Theme.js`, applied via `useTheme`

| Folder                | What's in it                                                                                                        |
| --------------------- | ------------------------------------------------------------------------------------------------------------------- |
| `app/`                | Screens, layouts, and the tab navigation                                                                            |
| `components/`         | Shared UI: cards, leaderboards, dropdown selectors, toggles, session times, sprint/fastest-lap badges, retry button |
| `hooks/` + `context/` | Data fetching, season caching, theme, and global F1 state                                                           |
| `services/`           | The Jolpica API client and response mapping                                                                         |
| `constants/`          | Color palettes and spacing tokens                                                                                   |

## Run locally

```bash
git clone https://github.com/HimC29/apextracker
cd apextracker
npm install
npm start
```

Then scan the QR code with **Expo Go**, press `a` for the Android emulator, or `i` for the iOS simulator.

Checks: `npm run lint`, `npm run format` (Prettier), and `npx expo-doctor`.

## Building with EAS

The project is linked to the Expo account `@himc29/ApexTracker`. To build the installable Android APK yourself:

```bash
npx eas-cli@latest login
npx eas-cli@latest build --platform android --profile preview
```

`preview` produces an installable APK; `production` produces store-ready builds and auto-increments the build number. A build typically takes around 15 minutes (queue plus compile) — that's normal.

## Changelog

### v1.4.0

Historical standings by year and round.

- Standings can now be browsed after any finished race using searchable year/GP dropdowns, cached per round with the other championship prefetched; the Constructors tab is hidden before 1958
- History results headers now show round, circuit, and date, matching Latest
- Developer: extracted a shared dropdown button component for History/Standings; no behavior changes

### v1.3.0

Standings details, Calendar dropdown, and retry buttons.

- Standings now show wins and the gap to the leader (`Leader` for the points leader) in both Driver and Constructor championships
- Calendar season selection now uses the same searchable anchored dropdown as History, replacing the year pill row; circuit/location spacing tightened
- Load errors on Home, Latest, Standings, Calendar, and History now show a Retry button that refetches in place
- Home footer displays the current app version
- Developer: internal refactors extracting shared subcomponents and API/session helpers; no behavior changes

### v1.2.0

History dropdown selectors and Sprint results.

- Year and Grand Prix selection replaced the scrolling pill rows with searchable anchored dropdowns below the toolbar — the selected item opens centred in the list, races show round and date (and are findable by circuit/location), pressing the same button again closes the panel and pressing the other switches to it
- Sprint results added as a third session in History for sprint weekends, marked with the `SPRINT` badge in the GP dropdown; the Sprint option is hidden for races without a sprint
- Sprint classifications get the same positions gained/lost, fastest-lap marker, laps-down, and greyed-out retiree treatments as race results

### v1.1.0

New race-results details and faster History browsing.

- Positions gained/lost shown next to the constructor in Latest and History race results, with the fastest-lap holder marked by a purple stopwatch icon
- Lapped finishers now show how many laps down they are (`+1 LAP` / `+2 LAPS`) instead of a generic “Lapped”
- Retired drivers are greyed out in race classifications, with their points and retirement status kept readable
- History results are cached per season/round/session (and the other session is prefetched), so revisiting a race or toggling Race/Qualifying is instant with no blank loading screen; pull-to-refresh also refreshes the calendar
- Developer: codebase formatted with Prettier (`npm run format`); no behavior changes from formatting

### v1.0.1

Bug-fix release for the app icon.

- Fixed the home-screen icon artwork touching the edges on Android: shrank the adaptive foreground/monochrome artwork so it sits inside the safe zone with padding after the launcher's viewport zoom
- Regenerated the iOS/legacy icon and splash screen, centered on the `#1C1C22` background
- Built with EAS (`preview`) and verified on a real Android device

### v1.0.0

First release of ApexTracker.

- Home, Latest, Standings, Calendar, and History tabs with live data from the Jolpica F1 API
- Full race classifications, Driver/Constructor standings, and qualifying results
- Season calendar (1950–present) with expandable local session times from 2007 onward
- History browsing with season/race pickers and a Race/Qualifying toggle
- Light/dark mode following the system setting, pull-to-refresh, and a native splash screen
- Standalone Android APK (`preview` EAS build), smoke-tested on a real device

## Disclaimer

This project is an independent, fan-made application and is not affiliated with, endorsed by, or connected to Formula 1, the FIA, or any Formula 1 team. All team names, driver names, and race statistics are presented strictly for informational purposes.

## License

MIT

Bug reports and suggestions welcome — open an issue.
