# ApexTracker

A cross-platform Formula 1 companion app built with React Native and Expo for tracking race results, championship standings, schedules, and historical Grand Prix data.

This is a hobby project — all five screens (Home, Latest, Standings, Calendar, and History) are working, and a standalone Android preview build has been built with EAS and smoke-tested on a real device, splash screen included. The iOS standalone build has not been device-tested yet, and no version has been tagged. See the status below for what's available now.

---

## Status

Working right now:
- Home dashboard with pressable preview cards for the upcoming race (plus off-season fallback), a podium preview of the last race, and top-3 driver standings that navigate directly to Calendar, Latest, and Standings
- Responsive tablet layout on the Home screen that places the Last Race and Championship cards side by side on screens `>= 768px`
- Latest race results screen showing the full classification with constructor, finishing time/lapped status, and points earned
- Standings screen with a sticky segmented toggle to switch between full Driver and Constructor standings
- Calendar screen defaulting to the current season schedule with a horizontal year selector (1950–present), per-season in-memory caching, automatic scrolling to and highlighting of the next race in the current season, dimmed past races, and expandable per-race session times in local time for seasons from 2007 onward
- History screen defaulting to the latest finished race (falling back to the previous season before the first race of the year), with season and finished-race pickers, a Race/Qualifying toggle, full race classifications, and qualifying times (best of Q1–Q3) with a graceful fallback when qualifying data is unavailable
- Shared F1 data state via `F1Context` and `useFetch` for next race, last race, and standings, plus `useCalendar` caching for season schedules and `useSessionResults` for historical race/qualifying results
- Pull-to-refresh (`RefreshScrollView`) across the Home, Latest, Standings, Calendar, and History screens to fetch updated data on demand
- Light and dark color palettes via `useTheme` and centralized color/spacing tokens; the native appearance follows the system setting (`userInterfaceStyle: "automatic"` in `app.json`, powered by `expo-system-ui`)
- Native splash screen (`expo-splash-screen`) showing the logo on light/dark backgrounds that match the system appearance
- Standalone Android `preview` APK built with EAS Build (`@himc29/ApexTracker`) and verified on a real Android device; iOS standalone build and store submission are still pending
- Live F1 data fetched from the [Jolpica F1 API](https://jolpi.ca)

---

## Running

This is an Expo Router project targeting iOS and Android. It is configured for portrait orientation with the `apextrackers` URL scheme, tablet support on iOS, and automatic light/dark appearance following the system setting in `app.json`.

```bash
git clone https://github.com/HimC29/apextracker
cd apextracker
npm install
npm start
```

Once the Expo dev server starts, you can launch the app on your target platform:

- **Mobile device:** Scan the QR code with the **Expo Go** app (iOS / Android)
- **Android emulator:** Press `a` in the terminal (or run `npm run android`)
- **iOS simulator:** Press `i` in the terminal (or run `npm run ios`)

Checks: `npm run lint` and `npx expo-doctor` (currently passing 20/20).

### Building with EAS

Standalone builds use the `preview` and `production` profiles in `eas.json`. The project is already linked to the Expo account `@himc29/ApexTracker` (`extra.eas.projectId` in `app.json`, created with `eas init`), so a fresh clone only needs to log in:

```bash
npx eas-cli@latest login
npx eas-cli@latest build --platform android --profile preview
npx eas-cli@latest build --profile production
```

`preview` produces an installable Android APK and an internal-distribution iOS build; the first Android preview APK has been built and tested on a real device. `production` produces store-ready builds and auto-increments the build number through EAS. The first preview build took ~46 minutes including free-plan queue time, so a long wait on a first build is normal.

### Dependencies

Installed via `npm install` from `package.json`:

- [Expo](https://expo.dev) (`~58.1.2`) & [Expo Router](https://docs.expo.dev/router/introduction/) (`~58.0.35`) — file-based tab navigation and native runtime
- [React Native](https://reactnative.dev) (`0.88.2`) & [React](https://react.dev) (`19.3.0`) — app UI runtime
- [@expo/vector-icons](https://icons.expo.fyi) (`^15.1.1`) — Ionicons used in the bottom tab bar and calendar session-time toggle
- [expo-font](https://docs.expo.dev/versions/latest/sdk/font/) (`~58.0.12`) — font loading required by `@expo/vector-icons`
- [expo-status-bar](https://docs.expo.dev/versions/latest/sdk/status-bar/) (`~58.0.6`) — status bar styling
- [expo-system-ui](https://docs.expo.dev/versions/latest/sdk/system-ui/) (`~58.0.7`) — applies automatic light/dark appearance and root view background on Android/iOS
- [expo-splash-screen](https://docs.expo.dev/versions/latest/sdk/splash-screen/) (`~58.0.15`) — native splash screen icon and background colors
- [expo-constants](https://docs.expo.dev/versions/latest/sdk/constants/) (`~58.0.16`), [expo-linking](https://docs.expo.dev/versions/latest/sdk/linking/) (`~58.0.17`), and [expo-linear-gradient](https://docs.expo.dev/versions/latest/sdk/linear-gradient/) (`~58.0.4`) — supporting Expo modules
- [react-native-safe-area-context](https://docs.expo.dev/versions/latest/sdk/safe-area-context/) (`~5.11.1`) — safe area handling for custom headers
- [react-native-screens](https://docs.swmansion.com/react-native-screens/) (`~4.31.0`) — native screen primitives used by Expo Router

---

## Disclaimer

This project is an independent, fan-made application and is not affiliated with, endorsed by, or connected to Formula 1, the FIA, or any Formula 1 team. All team names, driver names, and race statistics are presented strictly for informational purposes.

---

## License

MIT

---

Bug reports and suggestions welcome — open an issue.
