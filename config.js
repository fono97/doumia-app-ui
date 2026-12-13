import { Platform } from 'react-native';
import Constants from 'expo-constants';
// Doumia settings. Replace with your real values.
// WhatsApp support number: country code + number, digits only (no "+", no spaces). Country codes: 1 = USA, 237 = Cameroon.
export const WHATSAPP_NUMBER = '15713763429';
// Base address used for the links people share from the video feed (replace with your real website / deep link).
export const SHARE_BASE = 'https://doumia.com/logement/';

// ---- Backend (listings API) ---------------------------------------------------------------
// false = the app shows the demo homes of data.js and never calls a server. Set to true once your backend is running.
export const USE_API = false;
// In development the backend runs on the same computer as Expo, so reuse the address the phone loaded the app from
// (e.g. 192.168.1.20). It follows your Wi-Fi automatically. Does not work with `expo start --tunnel`.
const expoHost = Constants.expoConfig?.hostUri?.split(':')[0];
const isLocal = !expoHost || expoHost === 'localhost' || expoHost === '127.0.0.1';
const DEV_HOST = !isLocal ? expoHost : Platform.OS === 'android' ? '10.0.2.2' : 'localhost'; // 10.0.2.2 = computer seen from the Android emulator
export const API_BASE = `http://${DEV_HOST}:8080/svc/doumia/api/v1`;
export const API_CITY = 'Douala';
export const API_PAGE_SIZE = 10;
export const API_TIMEOUT_MS = 8000;
export const MEDIA_URL_REFRESH_MS = 10 * 60 * 1000; // media links are signed for 15 min: reload before they expire
