# Doumia – React Native (Expo SDK 58)

Matches Expo Go SDK 58.0.0 on your phone. Needs Node 22.13+ (or 24.3+).

    npm install
    npm run setup        # installs react, react-native, expo-video, svg, safe-area, clipboard at the EXACT versions SDK 58 expects
    npx expo start       # scan the QR with Expo Go (same Wi-Fi), or press a / i for emulators

Fonts and emoji: nothing to download.
- Text uses Helvetica on iPhone (built in) and Roboto on Android. Change it in `Type.js`.
- Emoji are drawn by the phone's own emoji font.
- Icons and symbols (✔ ▶ ♥ → ...) are vector drawings in `Icons.js` and `glyphs.js`, the same shapes as the web preview. Use `<Icon name="bed" />` or `<Sym n="check" />`.

If `npm install` or setup fails, use the fallback:

    npx create-expo-app@latest doumia --template blank@sdk-58
    (copy every file of this folder into it, replacing App.js, but keep ITS package.json)
    cd doumia
    npx expo install expo-video expo-status-bar react-native-svg react-native-safe-area-context expo-clipboard expo-constants

Check everything is aligned:  npx expo-doctor@latest

Backend: OFF for now. The app uses the demo listings in `data.js`. To connect it later, set `USE_API = true` in `config.js`.

Backend address: `config.js` (API_BASE). In development it uses the computer running Expo automatically;
the server must run on port 8080 and listen on 0.0.0.0, and phone and computer must be on the same Wi-Fi.
Android emulator = 10.0.2.2. The listing API is used only on the Explore tab for now.
