// What the results area shows when there is no list: loading, no connection, nothing found.
import React, { useEffect, useRef } from 'react';
import { Animated, Pressable, StyleSheet, View } from 'react-native';
import Svg, { Circle, Path } from 'react-native-svg';
import { Text } from './Type';
import { Icon } from './Icons';
import { useI18n } from './i18n';
import { C } from './ui';

const Btn = ({ icon, label, onPress, light }) => (
  <Pressable onPress={onPress} style={[s.btn, light && s.btnLight]}>
    {!!icon && <Icon name={icon} size={22} color={C.white} stroke={2} />}
    <Text style={[s.btnTxt, light && { color: C.green }]}>{label}</Text>
  </Pressable>
);

// Grey cards in the shape of the real ones, gently blinking.
export function Loading({ rows = 3 }) {
  const { t } = useI18n();
  const v = useRef(new Animated.Value(1)).current;
  useEffect(() => {
    const loop = Animated.loop(Animated.sequence([
      Animated.timing(v, { toValue: 0.45, duration: 700, useNativeDriver: true }),
      Animated.timing(v, { toValue: 1, duration: 700, useNativeDriver: true }),
    ]));
    loop.start();
    return () => loop.stop();
  }, []);
  return (
    <View style={{ paddingTop: 16 }} accessibilityRole="progressbar">
      <Text style={s.load}>{t('stLoad')}</Text>
      <Animated.View style={{ opacity: v, gap: 16 }}>
        {Array.from({ length: rows }, (_, i) => (
          <View key={i} style={s.sk}>
            <View style={s.skImg} />
            <View style={{ flex: 1, gap: 12, paddingTop: 6 }}>
              <View style={s.bar} /><View style={[s.bar, { width: '84%' }]} /><View style={[s.bar, { width: '55%' }]} />
            </View>
          </View>
        ))}
      </Animated.View>
    </View>
  );
}

// error: the message of listings.js. "HTTP 500" = the server answered with an error; anything else = it could not be reached.
export function Offline({ error, onRetry }) {
  const { t } = useI18n();
  const server = /^HTTP/.test(error || '');
  return (
    <View style={s.wrap}>
      <Icon name={server ? 'info' : 'wifiOff'} size={76} color="#5E625F" stroke={1.8} />
      <Text style={s.title}>{t(server ? 'stSrvT' : 'stOffT')}</Text>
      <Text style={s.sub}>{t(server ? 'stSrvB' : 'stOffB')}</Text>
      <Btn icon="refresh" label={t('stRetry')} onPress={onRetry} />
      {__DEV__ && <Text style={s.dev} selectable>{error}</Text>}
    </View>
  );
}

// Nothing matches the search. onEdit opens the filters, onAll removes them.
export function NoResults({ onEdit, onAll }) {
  const { t } = useI18n();
  return (
    <View style={s.wrap}>
      <Svg width={210} height={130} viewBox="0 0 210 130">
        <Path d="M40 124a34 34 0 0 1-6-67 26 26 0 0 1 40-24 46 46 0 0 1 84 12 40 40 0 0 1 12 79z" fill="#E3F3E1" />
        <Circle cx="100" cy="62" r="33" fill="#F4FBF3" stroke={C.green} strokeWidth="7" />
        <Path d="m125 87 20 20" stroke={C.green} strokeWidth="11" strokeLinecap="round" />
        <Path d="m30 34 13 6M50 8l6 13" stroke={C.green} strokeWidth="4.5" strokeLinecap="round" />
      </Svg>
      <Text style={s.title}>{t('stNoT')}</Text>
      <Text style={s.sub}>{t('stNoB')}</Text>
      <Btn icon="filters" label={t('stEdit')} onPress={onEdit} />
      <Btn light label={t('stAll')} onPress={onAll} />
    </View>
  );
}

const s = StyleSheet.create({
  wrap: { alignItems: 'center', paddingTop: 30, paddingBottom: 24, paddingHorizontal: 10 },
  title: { fontSize: 21, fontWeight: '800', color: C.ink, textAlign: 'center', marginTop: 14 },
  sub: { fontSize: 15, lineHeight: 21, color: C.muted, textAlign: 'center', marginTop: 8, marginBottom: 12 },
  btn: { alignSelf: 'stretch', flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 10, minHeight: 50, borderRadius: 14, backgroundColor: C.green, marginTop: 12 },
  btnLight: { backgroundColor: C.white, borderWidth: 1.5, borderColor: C.green },
  btnTxt: { color: C.white, fontSize: 16, fontWeight: '700' },
  dev: { fontSize: 11, color: C.muted, marginTop: 12, textAlign: 'center' },
  load: { fontSize: 18, fontWeight: '800', color: C.ink, marginBottom: 14 },
  sk: { flexDirection: 'row', gap: 14 },
  skImg: { width: 124, height: 96, borderRadius: 14, backgroundColor: '#D9DCDA' },
  bar: { height: 13, borderRadius: 7, backgroundColor: '#D9DCDA' },
});
