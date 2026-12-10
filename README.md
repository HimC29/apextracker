# ApexTracker

A cross-platform Formula 1 companion app built with React Native and Expo for tracking race results, championship standings, schedules, and historical Grand Prix data.

This is an early-stage hobby project — the Home dashboard, Latest race results, Championship standings, and Season calendar screens are working, while the History tab is still being built out. See the roadmap below for what's done and what's planned.

---

## Status

Working right now:
- Home dashboard with pressable preview cards for the upcoming race (plus off-season fallback), podium preview of the last race, and top-3 driver standings that navigate directly to Calendar, Latest, and Standings
- Responsive tablet layout on the Home screen that places the Last Race and Championship cards side by side on screens `>= 768px`
- Latest race results screen showing full classification with constructor, finishing time/lapped status, and points earned
- Standings screen with a sticky segmented toggle to switch between full Driver and Constructor standings
- Calendar screen defaulting to the current season schedule with a sticky horizontal year selector, in-memory season caching, and Completed/Upcoming badges
- Shared client-side caching via `F1Context` and `useFetch` so tab switches happen instantaneously without duplicate API calls
- Pull-to-refresh (`RefreshScrollView`) across all active screens to fetch updated results on demand
- Automatic light and dark theme support via `useTheme` and centralized color/spacing tokens
- Live F1 data fetched from the [Jolpica F1 API](https://jolpi.ca)

Not built yet:
- History screen with a season and Grand Prix picker to view both Qualifying and Race results

---

## Running

This is an Expo Router project targeting iOS, Android, and Web.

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
- **Web browser:** Press `w` in the terminal (or run `npm run web`)

### Dependencies

Installed via `npm install` from `package.json`:

- [Expo](https://expo.dev) (`~58.1.1`) & [Expo Router](https://expo.dev) (`~58.0.34`) — file-based tab navigation and native runtime
- [React Native](https://reactnative.dev) (`0.88.1`) & React (`19.3.0`)
- [@expo/vector-icons](https://expo.fyi) — Ionicons used across the bottom tab bar
- [react-native-safe-area-context](https://github.com) — safe area handling for custom headers

---

## Disclaimer

This project is an independent, fan-made application and is not affiliated with, endorsed by, or connected to Formula 1, the FIA, or any Formula 1 team. All team names, driver names, and race statistics are presented strictly for informational purposes.

---

## License

MIT

---

Bug reports and suggestions welcome — open an issue.
