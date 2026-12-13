// Drawn illustrations used until you add real photos. Needs: npx expo install react-native-svg
import React from 'react';
import { Image, StyleSheet, View } from 'react-native';
import Svg, { Rect, Circle, Ellipse, Path, G, Defs, LinearGradient, Stop } from 'react-native-svg';

const Sky = ({ id, a, b }) => (
  <>
    <Defs>
      <LinearGradient id={id} x1="0" y1="0" x2="0" y2="1">
        <Stop offset="0" stopColor={a} /><Stop offset="1" stopColor={b} />
      </LinearGradient>
    </Defs>
    <Rect width="200" height="140" fill={`url(#${id})`} />
  </>
);
const Palm = ({ x, y, s = 1 }) => (
  <G transform={`translate(${x} ${y}) scale(${s})`}>
    <Rect x="-1.5" y="-26" width="3" height="26" fill="#7a5a3a" />
    <Path d="M0 -26 C-14 -30 -22 -22 -26 -16 C-14 -22 -8 -22 0 -26 M0 -26 C14 -30 22 -22 26 -16 C14 -22 8 -22 0 -26 M0 -26 C-6 -38 -16 -38 -20 -34 C-10 -36 -4 -32 0 -26 M0 -26 C6 -38 16 -38 20 -34 C10 -36 4 -32 0 -26" fill="#2f8f3e" />
  </G>
);
const Block = ({ x, y, w, h, fill = '#fff', cols = 3, rows = 5, win = '#7fb2d6' }) => (
  <G>
    <Rect x={x} y={y} width={w} height={h} fill={fill} />
    {Array.from({ length: cols * rows }, (_, i) => {
      const c = i % cols, r = Math.floor(i / cols);
      return (
        <Rect key={i} x={x + 4 + c * ((w - 8) / cols)} y={y + 5 + r * ((h - 10) / rows)}
          width={(w - 8) / cols - 3} height={(h - 10) / rows - 3} fill={win} />
      );
    })}
  </G>
);
const House = ({ x, y, w = 34, fill = '#f3d9b8', roof = '#c8553d' }) => (
  <G>
    <Rect x={x} y={y} width={w} height={20} fill={fill} />
    <Path d={`M${x - 3} ${y} L${x + w / 2} ${y - 14} L${x + w + 3} ${y} Z`} fill={roof} />
    <Rect x={x + w / 2 - 4} y={y + 8} width="8" height="12" fill="#8a5a3c" />
  </G>
);
const Tree = ({ x, y, s = 1 }) => (
  <G transform={`translate(${x} ${y}) scale(${s})`}>
    <Rect x="-2" y="-8" width="4" height="14" fill="#6a4a2a" />
    <Circle cx="0" cy="-16" r="12" fill="#3f9a4a" />
  </G>
);

export function CityArt({ variant = 'bonapriso', style }) {
  return (
    <Svg style={style} viewBox="0 0 200 140" preserveAspectRatio="xMidYMid slice">
      {variant === 'bonapriso' && (<>
        <Sky id="bp" a="#bfe3f7" b="#eaf6ee" />
        <Block x={18} y={28} w={62} h={84} cols={4} rows={6} />
        <Block x={90} y={46} w={50} h={66} fill="#f1ece2" cols={3} rows={4} />
        <Rect y="110" width="200" height="30" fill="#6b6f73" />
        <Rect y="108" width="200" height="5" fill="#8fc27a" />
        <Palm x={160} y={112} s={1.2} /><Palm x={8} y={114} />
      </>)}
      {variant === 'akwa' && (<>
        <Sky id="ak" a="#9cc9ee" b="#dff0fa" />
        <Block x={12} y={30} w={34} h={90} fill="#3d7fb0" cols={3} rows={8} win="#cfe8f7" />
        <Block x={52} y={10} w={38} h={110} fill="#2e6a99" cols={3} rows={10} win="#cfe8f7" />
        <Block x={98} y={42} w={30} h={78} fill="#5b93bd" cols={2} rows={7} win="#e3f2fb" />
        <Block x={134} y={22} w={38} h={98} fill="#3d7fb0" cols={3} rows={9} win="#cfe8f7" />
        <Rect y="118" width="200" height="22" fill="#555b61" />
        {[10, 50, 90, 130, 170].map((x) => <Rect key={x} x={x} y="128" width="20" height="3" fill="#f2f2f2" />)}
        <Tree x={185} y={118} s={0.8} />
      </>)}
      {variant === 'bali' && (<>
        <Sky id="bl" a="#cfe8f7" b="#f5f0df" />
        <Rect y="100" width="200" height="40" fill="#7fbf6a" />
        <House x={18} y={82} /><House x={68} y={76} w={42} fill="#f7e3c9" /><House x={128} y={84} roof="#a84a35" />
        <Palm x={55} y={112} s={1.1} /><Palm x={185} y={116} /><Palm x={118} y={112} s={0.9} />
      </>)}
      {variant === 'yassa' && (<>
        <Sky id="ys" a="#c6e3f3" b="#eef6ee" />
        <Rect y="68" width="200" height="72" fill="#8fc27a" />
        <House x={28} y={52} w={24} fill="#f4e7d3" /><House x={140} y={50} w={28} roof="#a84a35" />
        <Path d="M64 140 L136 140 L108 68 L92 68 Z" fill="#575d63" />
        {[130, 112, 98, 88].map((y, i) => <Rect key={y} x={99 - i * 0.2} y={y} width={2 + (3 - i) * 0.8} height={5 - i} fill="#f2f2f2" />)}
        <Tree x={30} y={116} s={1.2} /><Tree x={170} y={118} s={1.3} /><Tree x={50} y={92} /><Tree x={152} y={90} />
      </>)}
    </Svg>
  );
}

export function RoomArt({ kind = 'living', style }) {
  const living = kind === 'living';
  return (
    <Svg style={style} viewBox="0 0 160 200" preserveAspectRatio="xMidYMid slice">
      <Rect width="160" height="200" fill={living ? '#efe3d0' : '#f1e6d6'} />
      <Rect y="140" width="160" height="60" fill="#b99a76" />
      <Rect x="95" y="30" width="45" height="70" fill="#a9d4f0" />
      <Rect x="88" y="26" width="10" height="100" fill="#8a7a68" />
      {living ? (<G>
        <Rect x="20" y="40" width="50" height="30" fill="#1f2a3a" /><Rect x="23" y="43" width="44" height="24" fill="#3a7bd5" />
        <Rect x="10" y="105" width="95" height="40" rx="8" fill="#a89279" /><Rect x="22" y="98" width="20" height="18" rx="4" fill="#e8b830" />
        <Rect x="60" y="150" width="50" height="10" fill="#8a6a45" />
        <Circle cx="140" cy="125" r="14" fill="#3f8f4a" /><Rect x="136" y="135" width="8" height="25" fill="#6a4a2a" />
      </G>) : (<G>
        <Rect x="20" y="55" width="80" height="45" fill="#5b5048" /><Rect x="12" y="98" width="100" height="45" rx="6" fill="#fff" />
        <Rect x="24" y="90" width="26" height="14" rx="5" fill="#f2a62c" /><Rect x="62" y="90" width="26" height="14" rx="5" fill="#f2a62c" />
        <Rect x="12" y="126" width="100" height="17" fill="#d8d2c8" />
      </G>)}
    </Svg>
  );
}

// Pins a box to the 4 edges of its parent.
// Never use width/height '100%' for this: on a phone, '100%' leaves out the parent's padding, so the photo would not reach the edges.
export const FILL = { position: 'absolute', left: 0, top: 0, right: 0, bottom: 0 };
// For a photo, video or drawing inside such a box (the box has no padding, so 100% is right here).
export const FULL = { width: '100%', height: '100%' };

// Real photo if `image` is given, otherwise the illustration.
export function Pic({ image, art, room, style }) {
  let media;
  if (image) media = <Image source={image} style={FULL} resizeMode="cover" />;
  else if (['kitchen', 'bath', 'balcony', 'dining', 'hall', 'bedroom2', 'terrace'].includes(room)) media = <ExtraArt kind={room} style={FULL} />;
  else media = room ? <RoomArt kind={room} style={FULL} /> : <CityArt variant={art} style={FULL} />;
  return <View style={style}>{media}</View>;
}

export function ExtraArt({ kind, style }) {
  return (
    <Svg style={style} viewBox="0 0 160 200" preserveAspectRatio="xMidYMid slice">
      {kind === 'kitchen' && (<G>
        <Rect width="160" height="200" fill="#f3f0ea" /><Rect y="150" width="160" height="50" fill="#c9b79c" />
        <Rect x="10" y="30" width="140" height="45" fill="#fff" stroke="#e2ded6" /><Rect x="44" y="76" width="106" height="30" fill="#e6e2da" />
        <Rect x="10" y="108" width="140" height="44" fill="#fafafa" stroke="#e2ded6" /><Rect x="10" y="104" width="140" height="6" fill="#cfcac0" />
        <Rect x="8" y="55" width="34" height="97" fill="#b8bec4" /><Rect x="24" y="55" width="1.5" height="97" fill="#8d949a" />
        <Rect x="96" y="118" width="38" height="28" fill="#2b2f33" />
      </G>)}
      {kind === 'bath' && (<G>
        <Rect width="160" height="200" fill="#dfe6e6" /><Rect y="150" width="160" height="50" fill="#cdd3d3" />
        <Rect x="12" y="22" width="76" height="128" fill="#bfe3ea" opacity="0.6" stroke="#7fa9b3" strokeWidth="3" />
        <Circle cx="50" cy="40" r="7" fill="#99aaaa" />
        <Rect x="100" y="112" width="34" height="38" rx="8" fill="#fff" /><Rect x="106" y="84" width="24" height="30" rx="4" fill="#fff" />
      </G>)}
      {kind === 'balcony' && (<G>
        <Rect width="160" height="200" fill="#9fd3f2" />
        <Rect x="14" y="70" width="14" height="40" fill="#7aa0c0" /><Rect x="34" y="55" width="16" height="55" fill="#6a90b0" /><Rect x="58" y="75" width="14" height="35" fill="#7aa0c0" />
        <Rect y="104" width="160" height="30" fill="#4a9a4f" /><Rect y="150" width="160" height="50" fill="#a98d68" />
        <Rect y="118" width="160" height="4" fill="#222" />
        {Array.from({ length: 13 }, (_, i) => <Rect key={i} x={6 + i * 12} y="118" width="2" height="32" fill="#222" />)}
        <Ellipse cx="110" cy="156" rx="22" ry="8" fill="#2a4a6a" /><Rect x="108" y="156" width="4" height="26" fill="#222" />
        <Rect x="40" y="150" width="24" height="26" rx="4" fill="#9a6a3a" />
      </G>)}
      {kind === 'dining' && (<G>
        <Rect width="160" height="200" fill="#f2e9dc" /><Rect y="150" width="160" height="50" fill="#b99a76" />
        <Rect x="100" y="30" width="45" height="70" fill="#a9d4f0" />
        <Rect x="79" y="14" width="2" height="40" fill="#555" /><Ellipse cx="80" cy="58" rx="22" ry="10" fill="#e8b830" />
        <Rect x="28" y="104" width="104" height="9" fill="#7a5a3a" /><Rect x="36" y="113" width="6" height="40" fill="#5b4330" /><Rect x="118" y="113" width="6" height="40" fill="#5b4330" />
        <Rect x="34" y="84" width="22" height="22" rx="4" fill="#3a3a3a" /><Rect x="104" y="84" width="22" height="22" rx="4" fill="#3a3a3a" />
      </G>)}
      {kind === 'hall' && (<G>
        <Rect width="160" height="200" fill="#efe8dc" /><Rect y="150" width="160" height="50" fill="#c9b79c" />
        <Rect x="55" y="28" width="52" height="124" fill="#8a5a3c" /><Circle cx="98" cy="92" r="3" fill="#e8b830" />
        <Rect x="8" y="96" width="38" height="56" fill="#fafafa" stroke="#ddd" /><Rect x="116" y="50" width="30" height="60" fill="#cfe3ea" stroke="#99aabb" />
      </G>)}
      {kind === 'bedroom2' && (<G>
        <Rect width="160" height="200" fill="#e7eef0" /><Rect y="150" width="160" height="50" fill="#b99a76" />
        <Rect x="22" y="52" width="86" height="46" fill="#3d5a66" /><Rect x="14" y="96" width="102" height="48" rx="6" fill="#fff" />
        <Rect x="26" y="88" width="28" height="14" rx="5" fill="#cfe3ea" /><Rect x="66" y="88" width="28" height="14" rx="5" fill="#cfe3ea" />
        <Rect x="14" y="124" width="102" height="20" fill="#7aa5b3" /><Rect x="124" y="30" width="26" height="70" fill="#a9d4f0" />
      </G>)}
      {kind === 'terrace' && (<G>
        <Rect width="160" height="200" fill="#bfe3f7" />
        <Path d="M0 96 C30 80 60 90 90 78 S140 84 160 74 V120 H0Z" fill="#4a9a4f" />
        <Rect y="120" width="160" height="80" fill="#c8b79c" /><Rect y="118" width="160" height="5" fill="#8a7a68" />
        <Ellipse cx="80" cy="162" rx="26" ry="9" fill="#2a4a6a" /><Rect x="78" y="162" width="4" height="22" fill="#222" />
        <Rect x="26" y="150" width="26" height="28" rx="5" fill="#9a6a3a" /><Rect x="108" y="150" width="26" height="28" rx="5" fill="#9a6a3a" />
      </G>)}
    </Svg>
  );
}
