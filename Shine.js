// Band of light that sweeps across a button from left to right, again and again (same values as the web preview).
// Put it last inside a button that has overflow: 'hidden'.
import React, { useEffect, useRef, useState } from 'react';
import { Animated, Easing, StyleSheet, View } from 'react-native';
import Svg, { Defs, LinearGradient, Polygon, Stop } from 'react-native-svg';

const TAN = Math.tan((20 * Math.PI) / 180); // the band leans 20°
let gid = 0;

// width: part of the button's width. every: one full turn in ms. move: part of that time spent crossing (the rest is a pause).
export default function Shine({ color = '#fff', opacity = 0.35, width = 0.36, every = 3000, move = 0.55 }) {
  const [id] = useState(() => `shine${(gid += 1)}`);
  const [box, setBox] = useState(null);
  const v = useRef(new Animated.Value(0)).current;

  useEffect(() => {
    if (!box) return undefined;
    v.setValue(0);
    const loop = Animated.loop(Animated.sequence([
      Animated.timing(v, { toValue: 1, duration: every * move, easing: Easing.bezier(0.42, 0, 0.58, 1), useNativeDriver: true }),
      Animated.delay(every * (1 - move)),
    ]));
    loop.start();
    return () => loop.stop();
  }, [box, every, move]);

  let band = null;
  if (box) {
    const { w, h } = box;
    const b = w * width, lean = h * TAN, full = b + lean; // band, and the extra width its slant needs
    // Light fades in and out across the band, tilted like the preview's 100° gradient.
    const nx = 0.985, ny = 0.174 + 0.985 * TAN;
    const half = (b * 0.985 + h * 0.174) / 2 / (nx * nx + ny * ny);
    const cx = full / 2, cy = h / 2;
    band = (
      <Animated.View style={{ position: 'absolute', top: 0, left: -lean / 2, width: full, height: h, transform: [{ translateX: v.interpolate({ inputRange: [0, 1], outputRange: [-0.6 * w, 1.3 * w] }) }] }}>
        <Svg width={full} height={h}>
          <Defs>
            <LinearGradient id={id} gradientUnits="userSpaceOnUse" x1={cx - nx * half} y1={cy - ny * half} x2={cx + nx * half} y2={cy + ny * half}>
              <Stop offset="0" stopColor={color} stopOpacity={0} />
              <Stop offset="0.5" stopColor={color} stopOpacity={opacity} />
              <Stop offset="1" stopColor={color} stopOpacity={0} />
            </LinearGradient>
          </Defs>
          <Polygon points={`${lean},0 ${full},0 ${b},${h} 0,${h}`} fill={`url(#${id})`} />
        </Svg>
      </Animated.View>
    );
  }
  return (
    <View
      style={[StyleSheet.absoluteFill, { overflow: 'hidden', pointerEvents: 'none' }]}
      onLayout={(e) => { const { width: w, height: h } = e.nativeEvent.layout; if (w && h) setBox((p) => (p && p.w === w && p.h === h ? p : { w, h })); }}
    >
      {band}
    </View>
  );
}
