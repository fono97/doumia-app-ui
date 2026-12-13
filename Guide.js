// Full-screen swipe guide of the video feed. Shown only once: the phone remembers that it was seen.
import React, { useEffect, useRef, useState } from 'react';
import { Animated, Easing, Image, Pressable, StyleSheet, View } from 'react-native';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { Text } from './Type';
import { Icon } from './Icons';
import { useI18n } from './i18n';
import { C } from './ui';

const KEY = 'doumia.guideSeen';

// visible: null while the phone's memory is being read, then true / false.
export function useGuide() {
  const [visible, setVisible] = useState(null);
  useEffect(() => {
    let on = true;
    AsyncStorage.getItem(KEY).then((v) => on && setVisible(!v), () => on && setVisible(false));
    return () => { on = false; };
  }, []);
  const close = () => { setVisible(false); AsyncStorage.setItem(KEY, '1').catch(() => {}); };
  return [visible, close];
}

const TURN = { left: '0deg', up: '90deg', right: '180deg', down: '270deg' };
const Arrow = ({ to }) => <Icon name="back" size={34} color={C.white} stroke={2} style={{ transform: [{ rotate: TURN[to] }] }} />;

export default function Guide({ onClose }) {
  const { t } = useI18n();
  const insets = useSafeAreaInsets();
  return (
    <View style={[s.wrap, { paddingTop: insets.top + 14, paddingBottom: insets.bottom + 26 }]} accessibilityViewIsModal>
      <Pressable onPress={onClose} hitSlop={14} style={s.skip}><Text style={s.skipTxt}>{t('gdSkip')}</Text></Pressable>
      <View style={s.mid}>
        <Image source={require('./assets/watermark.png')} resizeMode="contain" style={{ width: 124, height: 28 }} />
        <Text style={s.title}>{t('gdTitle')}</Text>
        <View style={s.box}>
          <View style={s.row}><Arrow to="left" /><Icon name="image" size={62} color={C.white} stroke={1.5} /><Arrow to="right" /></View>
          <Text style={s.txt}>{t('gdLr')}</Text>
        </View>
        <View style={s.box}>
          <Arrow to="up" /><Icon name="stack" size={62} color={C.white} stroke={1.5} /><Arrow to="down" />
          <Text style={s.txt}>{t('gdUd')}</Text>
        </View>
      </View>
      <Pressable onPress={onClose} style={s.ok}><Text style={s.okTxt}>{t('gdOk')}</Text></Pressable>
    </View>
  );
}

// Short reminder: "swipe left or right" (photo viewer), plus "up or down" when upDown is set (video feed). Fades in, stays 3 seconds, fades out.
// done: true as soon as the person has swiped, so it leaves right away. It never blocks a touch.
export function SwipeHint({ done, upDown, style }) {
  const { t } = useI18n();
  const show = useRef(new Animated.Value(0)).current;
  const move = useRef(new Animated.Value(0)).current;
  const [gone, setGone] = useState(false);
  useEffect(() => {
    const step = (toValue) => Animated.timing(move, { toValue, duration: 500, easing: Easing.inOut(Easing.ease), useNativeDriver: true });
    const loop = Animated.loop(Animated.sequence([step(1), step(0)]));
    loop.start();
    Animated.timing(show, { toValue: 1, duration: 250, useNativeDriver: true }).start();
    return () => loop.stop();
  }, []);
  useEffect(() => {
    let fade;
    const id = setTimeout(() => {
      fade = Animated.timing(show, { toValue: 0, duration: 350, useNativeDriver: true });
      fade.start(({ finished }) => finished && setGone(true));
    }, done ? 0 : upDown ? 4000 : 3250); // two sentences need a little longer
    return () => { clearTimeout(id); fade?.stop(); };
  }, [done]);
  if (gone) return null;
  const slide = (to, axis = 'translateX') => ({ transform: [{ [axis]: move.interpolate({ inputRange: [0, 1], outputRange: [0, to] }) }] });
  return (
    <Animated.View style={[s.hint, style, { opacity: show, pointerEvents: 'none' }]}>
      <View style={s.hintBox}>
        <View style={s.row}>
          <Animated.View style={slide(-9)}><Arrow to="left" /></Animated.View>
          <Icon name="image" size={46} color={C.white} stroke={1.6} />
          <Animated.View style={slide(9)}><Arrow to="right" /></Animated.View>
        </View>
        <Text style={s.txt}>{t('gdLr')}</Text>
        {upDown && (
          <>
            <View style={s.hintLine} />
            <View style={s.row}>
              <Animated.View style={slide(-7, 'translateY')}><Arrow to="up" /></Animated.View>
              <Icon name="stack" size={46} color={C.white} stroke={1.6} />
              <Animated.View style={slide(7, 'translateY')}><Arrow to="down" /></Animated.View>
            </View>
            <Text style={s.txt}>{t('gdUd')}</Text>
          </>
        )}
      </View>
    </Animated.View>
  );
}

const s = StyleSheet.create({
  hint: { ...StyleSheet.absoluteFill, alignItems: 'center', justifyContent: 'center', zIndex: 5 },
  hintBox: { alignItems: 'center', backgroundColor: 'rgba(20,18,16,0.82)', borderRadius: 20, paddingHorizontal: 22, paddingVertical: 16 },
  hintLine: { alignSelf: 'stretch', height: 1, backgroundColor: 'rgba(255,255,255,0.3)', marginVertical: 12 },
  wrap: { ...StyleSheet.absoluteFill, zIndex: 30, backgroundColor: 'rgba(38,32,28,0.93)', paddingHorizontal: 20 },
  skip: { alignSelf: 'flex-end', paddingVertical: 4, paddingHorizontal: 4 },
  skipTxt: { color: C.white, fontSize: 14 },
  mid: { flex: 1, alignItems: 'center', justifyContent: 'center', gap: 14 },
  title: { color: C.white, fontSize: 20, lineHeight: 26, fontWeight: '700', textAlign: 'center', marginBottom: 4 },
  box: { alignSelf: 'stretch', alignItems: 'center', gap: 2, paddingVertical: 14, paddingHorizontal: 12, borderWidth: 1.2, borderColor: 'rgba(255,255,255,0.75)', borderRadius: 18 },
  row: { flexDirection: 'row', alignItems: 'center', gap: 26 },
  txt: { color: C.white, fontSize: 15, lineHeight: 20, textAlign: 'center', marginTop: 6 },
  ok: { height: 50, borderRadius: 14, backgroundColor: C.green, alignItems: 'center', justifyContent: 'center', marginTop: 14 },
  okTxt: { color: C.white, fontSize: 17, fontWeight: '700' },
});
