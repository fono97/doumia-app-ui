// Every icon of the app, drawn exactly like the web preview (24 × 24 line icons), plus <Sym> for text symbols and <Fade> for gradients.
import React from 'react';
import { StyleSheet, View } from 'react-native';
import Svg, { Circle, ClipPath, Defs, G, LinearGradient, Path, Rect, Stop, Text as SvgText } from 'react-native-svg';
import { GLYPHS } from './glyphs';

const SHIELD = 'M12 3l8 3v5.5c0 4.5-3.2 8-8 9.5-4.8-1.5-8-5-8-9.5V6z';
const PIN_SOLID = 'M12 2a7 7 0 0 0-7 7c0 5 7 13 7 13s7-8 7-13a7 7 0 0 0-7-7zm0 9.5A2.5 2.5 0 1 1 12 6.5a2.5 2.5 0 0 1 0 5z';

// Line icons. A string is a path, { c: [cx, cy, r] } a circle, { r: [x, y, w, h, radius], rot } a rectangle.
const LINE = {
  grid: [{ r: [4, 4, 7, 7, 1.5] }, { r: [13, 4, 7, 7, 1.5] }, { r: [4, 13, 7, 7, 1.5] }, { r: [13, 13, 7, 7, 1.5] }],
  building: ['M4 21V5a1 1 0 0 1 1-1h8a1 1 0 0 1 1 1v16M14 9h5a1 1 0 0 1 1 1v11M3 21h18M8 8h2M8 12h2M8 16h2'],
  home: ['M3 11l9-8 9 8M5 10v10h14V10M10 20v-6h4v6'],
  bed: ['M3 19V6M3 14h18v5M21 14v-2.5A2.5 2.5 0 0 0 18.5 9H11v5', { c: [7, 11, 1.6] }],
  bath: ['M4 12h16v2.5A4.5 4.5 0 0 1 15.5 19h-7A4.5 4.5 0 0 1 4 14.5zM6 12V6.5a2 2 0 0 1 3.7-1M7.5 19.5 7 21M16.5 19.5 17 21'],
  area: [{ r: [2.5, 8, 19, 8, 1.5], rot: 'rotate(-45 12 12)' }, 'M9 11l1.5 1.5M12 8l1.5 1.5M6 14l1.5 1.5'],
  pin: ['M12 21s7-6.2 7-12a7 7 0 0 0-14 0c0 5.8 7 12 7 12z', { c: [12, 9, 2.5] }],
  mapPin: ['M12 22s7-6.2 7-12a7 7 0 0 0-14 0c0 5.8 7 12 7 12z', { c: [12, 10, 2.5] }],
  video: [{ r: [3, 6, 13, 12, 2] }, 'm16 10 5-3v10l-5-3'],
  chat: ['M21 12a8 8 0 0 1-11.6 7.1L4 20l1-4.3A8 8 0 1 1 21 12z'],
  lock: [{ r: [5, 11, 14, 9, 2] }, 'M8 11V8a4 4 0 0 1 8 0v3'],
  calendar: [{ r: [3.5, 5, 17, 15, 2.5] }, 'M3.5 10h17M8 3v4M16 3v4'],
  calendarCheck: [{ r: [3.5, 5, 17, 15, 2.5] }, 'M3.5 10h17M8 3v4M16 3v4', 'm9 14.8 2.2 2.2 4-4.2'],
  wifi: ['M2 9a15 15 0 0 1 20 0M5 12.5a10.5 10.5 0 0 1 14 0M8.5 16a5.5 5.5 0 0 1 7 0', { c: [12, 19.5, 1] }],
  snow: ['M12 2v20M4.5 7l15 10M19.5 7l-15 10M9 4l3 2 3-2M9 20l3-2 3 2'],
  search: [{ c: [11, 11, 7] }, 'm20 20-4-4'],
  heart: ['M12 20s-7.5-4.6-7.5-10A4.3 4.3 0 0 1 12 7.5 4.3 4.3 0 0 1 19.5 10c0 5.4-7.5 10-7.5 10z'],
  user: [{ c: [12, 8, 4] }, 'M4 21c0-4.4 3.6-7 8-7s8 2.6 8 7'],
  people: [{ c: [9, 8, 3.5] }, 'M2.5 20a6.5 6.5 0 0 1 13 0M16 4.5a3.5 3.5 0 0 1 0 7M18 14.5a6 6 0 0 1 3.5 5.5'],
  filters: ['M4 7h10M18 7h2M4 17h2M10 17h10', { c: [16, 7, 2] }, { c: [8, 17, 2] }],
  chevDown: ['m6 9 6 6 6-6'],
  chevRight: ['m9 5 7 7-7 7'],
  back: ['M19 12H5M12 19l-7-7 7-7'],
  plus: ['M12 5v14M5 12h14'],
  globe: [{ c: [12, 12, 9] }, 'M3 12h18M12 3c3 3 3 15 0 18M12 3c-3 3-3 15 0 18'],
  shield: [SHIELD],
  shieldCheck: [SHIELD, 'M8.5 12l2.5 2.5 4.5-5'],
  help: ['M4 14v-2a8 8 0 0 1 16 0v2M4 14h3v5H5a1 1 0 0 1-1-1zM20 14h-3v5h2a1 1 0 0 0 1-1zM17 19c0 1.5-2 2-5 2'],
  headset: ['M4 14v-2a8 8 0 0 1 16 0v2', { r: [2.5, 13, 4, 6, 1.5] }, { r: [17.5, 13, 4, 6, 1.5] }, 'M19.5 19c0 1.5-2 2.5-5 2.5'],
  assist: ['M4 14v-2a8 8 0 0 1 16 0v2', { r: [2.5, 13, 4, 6, 1.5] }, { r: [17.5, 13, 4, 6, 1.5] }],
  bolt: ['M13 2 4 14h7l-1 8 9-12h-7z'],
  doc: ['M7 3h7l4 4v14H7z', 'M14 3v4h4M9.5 12h5M9.5 16h5'],
  terms: ['M6 3h9l4 4v14H6z', 'M15 3v4h4M8.5 11l1 1 2-2M8.5 15l1 1 2-2M13 11.5h3M13 15.5h3'],
  logout: ['M9 4H5v16h4M16 8l4 4-4 4M20 12H9'],
  recent: ['M3 12a9 9 0 1 0 3-6.7L3 8M3 3v5h5M12 7.5V12l3 2'],
  bell: ['M6 16v-5a6 6 0 0 1 12 0v5l1.5 2h-15zM10 21h4'],
  settings: [{ c: [12, 12, 3] }, 'M12 2.5v3M12 18.5v3M2.5 12h3M18.5 12h3M5.3 5.3l2.1 2.1M16.6 16.6l2.1 2.1M5.3 18.7l2.1-2.1M16.6 7.4l2.1-2.1'],
  phone: ['M5 4h4l2 5-2.5 1.5a11 11 0 0 0 5 5L15 13l5 2v4a2 2 0 0 1-2 2A16 16 0 0 1 3 6a2 2 0 0 1 2-2z'],
  info: [{ c: [12, 12, 9.5] }, 'M12 11v6M12 7.5v.1'],
  check: ['m5 12 5 5 9-10'],
  drop: ['M12 3s6.5 7 6.5 11.5a6.5 6.5 0 0 1-13 0C5.5 10 12 3 12 3z'],
  car: ['m4 12 1.9-5.3A1.8 1.8 0 0 1 7.6 5.5h8.8a1.8 1.8 0 0 1 1.7 1.2L20 12', { r: [3, 12, 18, 5.5, 1.5] }, 'M5.5 17.5v2M18.5 17.5v2M6.5 14.8H8M16 14.8h1.5'],
  pot: ['M5 10h14v7a2.5 2.5 0 0 1-2.5 2.5h-9A2.5 2.5 0 0 1 5 17z', 'M3.5 10h17M2.5 13H5M19 13h2.5M7.5 7h9M12 7V5'],
  tv: [{ r: [3, 5, 18, 12, 1.5] }, 'M8.5 20.5h7M12 17v3.5'],
  shower: ['M5 21V6a3 3 0 0 1 6 0v1.5', 'M7 10.5a4 4 0 0 1 8 0z', 'M8 14v1.5M11 14v1.5M14 14v1.5M8 18v1.5M11 18v1.5M14 18v1.5'],
  balcony: ['M6 12V5a1.5 1.5 0 0 1 1.5-1.5h9A1.5 1.5 0 0 1 18 5v7M12 3.5V12M3 12h18M4 12v8.5h16V12M8 12v8.5M12 12v8.5M16 12v8.5'],
  lift: [{ r: [4, 3, 16, 18, 2] }, 'm9 10.5 3-3 3 3M9 13.5l3 3 3-3'],
  shareNodes: [{ c: [18, 5, 2.6] }, { c: [6, 12, 2.6] }, { c: [18, 19, 2.6] }, 'M8.3 10.7 15.7 6.3M8.3 13.3l7.4 4.4'],
  image: [{ r: [2.5, 4, 19, 16, 2.5] }, { c: [8, 9.5, 1.6] }, 'm4 18 5.5-5.5 3.5 3.5 3-3 4.5 4.5'],
  stack: [{ r: [3, 8.5, 14.5, 12, 2] }, 'M6 5.5h13A2 2 0 0 1 21 7.5v9', 'm8.8 11.5 4.5 3-4.5 3z'],
  refresh: ['M20 12a8 8 0 1 1-2.4-5.7L20 8.5M20 4v4.5h-4.5'],
  wifiOff: ['M2 9a15 15 0 0 1 20 0M5 12.5a10.5 10.5 0 0 1 12.5-1M8.5 16a5.5 5.5 0 0 1 4.5-1.5', { c: [12, 19.5, 1] }, 'm16.5 15.5 5 5M21.5 15.5l-5 5'],
  clock: [{ c: [12, 12, 9] }, 'M12 7v5l3.5 2'],
  coins: ['M4 7c0 1.7 3.1 3 7 3s7-1.3 7-3-3.1-3-7-3-7 1.3-7 3zM4 7v5c0 1.7 3.1 3 7 3s7-1.3 7-3V7M4 12v5c0 1.7 3.1 3 7 3s7-1.3 7-3v-5'],
  deposit: [{ c: [12, 12, 9] }, 'M14.5 9.4c-.5-.8-1.4-1.3-2.5-1.3-1.4 0-2.5.8-2.5 2s1 1.6 2.5 1.9 2.5.8 2.5 2-1.1 2-2.5 2c-1.1 0-2-.5-2.5-1.3M12 6.5v11'],
  layers: ['m12 3 9 4.5-9 4.5-9-4.5z', 'm3 12 9 4.5 9-4.5M3 16.5 12 21l9-4.5'],
};

export function Icon({ name, size = 15, color = '#111A12', stroke = 1.8, style }) {
  return (
    <Svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke={color} strokeWidth={stroke} strokeLinecap="round" strokeLinejoin="round" style={style}>
      {LINE[name].map((x, i) => {
        if (typeof x === 'string') return <Path key={i} d={x} />;
        if (x.c) return <Circle key={i} cx={x.c[0]} cy={x.c[1]} r={x.c[2]} />;
        const rect = <Rect key={i} x={x.r[0]} y={x.r[1]} width={x.r[2]} height={x.r[3]} rx={x.r[4]} />;
        return x.rot ? <G key={i} transform={x.rot}>{rect}</G> : rect;
      })}
    </Svg>
  );
}

// Filled icons.
const SOLID = {
  pin: PIN_SOLID,
  heart: 'M12 21s-7.5-4.6-9.2-9.3C1.6 8.4 3.6 5 7 5c2 0 3.4 1.1 5 3 1.6-1.9 3-3 5-3 3.4 0 5.4 3.4 4.2 6.7C19.5 16.4 12 21 12 21z',
  bookmark: 'M6.5 3h11A1.5 1.5 0 0 1 19 4.5V21l-7-4.6L5 21V4.5A1.5 1.5 0 0 1 6.5 3z',
  share: 'M14 4.5v4.2C7.8 9 4 12.6 3 19.5c2.6-3.4 6-5 11-5v4.3L21.5 11.4z',
  whatsapp: 'M12 2a10 10 0 0 0-8.6 15.1L2 22l5-1.3A10 10 0 1 0 12 2zm5.2 14.2c-.2.6-1.3 1.2-1.8 1.2-.5.1-1 .2-3.2-.7-2.7-1.1-4.4-3.8-4.5-4-.1-.2-1.1-1.4-1.1-2.7s.7-1.9.9-2.2c.2-.2.5-.3.7-.3h.5c.2 0 .4 0 .6.5.2.6.8 1.9.9 2 .1.1.1.3 0 .5-.1.2-.2.3-.3.5l-.5.5c-.1.1-.3.3-.1.6.2.3.7 1.2 1.5 1.9 1 .9 1.9 1.2 2.2 1.3.3.1.4.1.6-.1.2-.2.7-.8.9-1.1.2-.3.4-.2.6-.1l1.8.9c.3.1.5.2.5.3.1.2.1.8-.1 1.4z',
  apple: 'M12.152 6.896c-.948 0-2.415-1.078-3.96-1.04-2.04.027-3.91 1.183-4.961 3.014-2.117 3.675-.546 9.103 1.519 12.09 1.013 1.454 2.208 3.09 3.792 3.039 1.52-.065 2.09-.987 3.935-.987 1.831 0 2.35.987 3.96.948 1.637-.026 2.676-1.48 3.676-2.948 1.156-1.688 1.636-3.325 1.662-3.415-.039-.013-3.182-1.221-3.22-4.857-.026-3.04 2.48-4.494 2.597-4.559-1.429-2.09-3.623-2.324-4.39-2.376-2-.156-3.675 1.09-4.61 1.09zM15.53 3.83c.843-1.012 1.4-2.427 1.245-3.83-1.207.052-2.662.805-3.532 1.818-.78.896-1.454 2.338-1.273 3.714 1.338.104 2.715-.688 3.559-1.701',
};
// outline = only the edge is drawn (heart not liked yet).
export const Solid = ({ name, size = 24, height = size, color = '#fff', outline, style }) => (
  <Svg width={size} height={height} viewBox="0 0 24 24" style={style}>
    <Path d={SOLID[name]} {...(outline ? { fill: 'none', stroke: color, strokeWidth: 2.1, strokeLinejoin: 'round' } : { fill: color })} />
  </Svg>
);

// Round green seal with a wavy edge and a check mark ("Vérifié par Doumia").
export const Seal = ({ size = 27, color = '#1B7F2A', edge = '#fff' }) => (
  <Svg width={size} height={size} viewBox="0 0 24 24">
    <Path d="M12.00 1.90A2.93 2.93 0 0 1 17.05 3.25A2.93 2.93 0 0 1 20.75 6.95A2.93 2.93 0 0 1 22.10 12.00A2.93 2.93 0 0 1 20.75 17.05A2.93 2.93 0 0 1 17.05 20.75A2.93 2.93 0 0 1 12.00 22.10A2.93 2.93 0 0 1 6.95 20.75A2.93 2.93 0 0 1 3.25 17.05A2.93 2.93 0 0 1 1.90 12.00A2.93 2.93 0 0 1 3.25 6.95A2.93 2.93 0 0 1 6.95 3.25A2.93 2.93 0 0 1 12.00 1.90z" fill={color} stroke={edge} strokeWidth="1.5" strokeLinejoin="round" />
    <Path d="m7.9 12.3 2.8 2.8 5.5-5.8" fill="none" stroke="#fff" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" />
  </Svg>
);

// Google Maps icon (location line of the video feed; a tap opens Google Maps).
export const GoogleMaps = ({ size = 22 }) => (
  <Svg width={size} height={size} viewBox="35 40 513 516">
    <Defs><ClipPath id="gmaps"><Rect x="40" y="55" width="474" height="497" rx="50" /></ClipPath></Defs>
    <G clipPath="url(#gmaps)">
      <Rect x="40" y="55" width="474" height="497" fill="#0F9D4E" />
      <Path d="M276 340 350 265 514 200V552H470z" fill="#CFCBCB" />
      <Path d="M276 350 80 552H480z" fill="#2A75D3" />
      <Path d="M276 350 305 322 530 535 495 575z" fill="#fff" />
      <Path d="M30 512 340 215 365 265 70 575z" fill="#FBE02F" />
    </G>
    <Path d="M190 122A61 61 0 1 0 204 176H150" fill="none" stroke="#fff" strokeWidth="28" />
    <Path d="M426 43C361 43 309 95 309 160C309 238 400 290 407 380Q409 394 421 394Q433 394 435 380C442 290 543 238 543 160C543 95 491 43 426 43z" fill="#EE3029" />
    <Circle cx="425" cy="165" r="48" fill="#6B1A20" />
  </Svg>
);

export const House = ({ width, height, color = '#1B7F2A' }) => (
  <Svg width={width} height={height} viewBox="0 0 26 24"><Path d="M13 0 0 12h4v12h7v-8h4v8h7V12h4z" fill={color} /></Svg>
);
export const RedPin = ({ size = 20 }) => (
  <Svg width={size} height={size} viewBox="0 0 24 24">
    <Path fill="#E8453C" d="M12 2C8.13 2 5 5.13 5 9c0 5.25 7 13 7 13s7-7.75 7-13c0-3.87-3.13-7-7-7z" /><Circle cx="12" cy="9" r="2.8" fill="#fff" />
  </Svg>
);
export const CardIcon = ({ color }) => (
  <Svg width={26} height={22} viewBox="0 0 26 22" fill="none" stroke={color} strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
    <Rect x="2" y="3" width="22" height="16" rx="3" /><Path d="M2 8h22M6 14h5" />
  </Svg>
);
// Tab "Réservations": small calendar showing today's date.
export const TodayIcon = ({ size = 28 }) => (
  <Svg width={size} height={size} viewBox="0 0 24 24">
    <Rect x="2.5" y="3.5" width="19" height="18" rx="3.5" fill="#fff" stroke="#C9CEC9" strokeWidth="1" />
    <Path d="M2.5 7a3.5 3.5 0 0 1 3.5-3.5h12A3.5 3.5 0 0 1 21.5 7v2.5h-19z" fill="#E8453C" />
    <Circle cx="7.5" cy="3.8" r="1.1" fill="#fff" stroke="#9AA29B" strokeWidth="0.6" /><Circle cx="16.5" cy="3.8" r="1.1" fill="#fff" stroke="#9AA29B" strokeWidth="0.6" />
    <SvgText x="12" y="18.6" textAnchor="middle" fontSize="9.5" fontWeight="800" fill="#111A12" fontFamily="Arial">{String(new Date().getDate())}</SvgText>
  </Svg>
);
export const GoogleIcon = ({ size = 20 }) => (
  <Svg width={size} height={size} viewBox="0 0 24 24">
    <Path fill="#4285F4" d="M23.5 12.3c0-.8-.1-1.6-.2-2.3H12v4.5h6.5a5.6 5.6 0 0 1-2.4 3.7v3h3.9c2.3-2.1 3.5-5.2 3.5-8.9z" />
    <Path fill="#34A853" d="M12 24c3.2 0 6-1.1 8-2.9l-3.9-3c-1.1.7-2.5 1.2-4.1 1.2-3.1 0-5.8-2.1-6.7-5H1.3v3.1A12 12 0 0 0 12 24z" />
    <Path fill="#FBBC05" d="M5.3 14.3a7.2 7.2 0 0 1 0-4.6V6.6H1.3a12 12 0 0 0 0 10.8z" />
    <Path fill="#EA4335" d="M12 4.8c1.8 0 3.3.6 4.6 1.8l3.4-3.4A12 12 0 0 0 1.3 6.6l4 3.1c.9-2.9 3.6-4.9 6.7-4.9z" />
  </Svg>
);
export const FacebookIcon = ({ size = 20 }) => (
  <Svg width={size} height={size} viewBox="0 0 24 24">
    <Circle cx="12" cy="12" r="12" fill="#1877F2" />
    <Path fill="#fff" d="M13.4 19.5v-6.7h2.2l.4-2.6h-2.6V8.5c0-.8.3-1.3 1.4-1.3H16V4.9c-.2 0-1.1-.1-2-.1-2 0-3.4 1.2-3.4 3.5v1.9H8.4v2.6h2.2v6.7z" />
  </Svg>
);

// A text symbol: <Sym n="play" size={13} color="#fff" />. `size` is the font size it stands for; the box is one line of text high.
export function Sym({ n, size = 14, color = '#111A12', bold, style }) {
  const g = GLYPHS[n];
  const w = (bold && g[2]) || g[0];
  return (
    <Svg width={(w * size) / 1000} height={size * 1.15} viewBox={`0 -920 ${w} 1150`} style={style}>
      <Path d={(bold && g[3]) || g[1]} fill={color} {...(bold && !g[3] ? { stroke: color, strokeWidth: 40 } : null)} />
    </Svg>
  );
}

// Gradient that fills its parent. stops: [[offset, color, opacity], ...]. `to` is the end point (default: top to bottom).
let gid = 0;
export function Fade({ stops, from = [0, 0], to = [0, 1], style }) {
  const [id] = React.useState(() => `fade${(gid += 1)}`);
  return (
    <View style={[StyleSheet.absoluteFill, { pointerEvents: 'none' }, style]}>
      <Svg width="100%" height="100%">
        <Defs>
          <LinearGradient id={id} x1={from[0]} y1={from[1]} x2={to[0]} y2={to[1]}>
            {stops.map(([o, c, a]) => <Stop key={o} offset={o} stopColor={c} stopOpacity={a} />)}
          </LinearGradient>
        </Defs>
        <Rect width="100%" height="100%" fill={`url(#${id})`} />
      </Svg>
    </View>
  );
}
