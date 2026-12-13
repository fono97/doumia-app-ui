import React, { useEffect, useRef } from 'react';
import { View, Pressable, StyleSheet, Image, Animated, Easing, useWindowDimensions } from 'react-native';
import { Text } from './Type';
import { House, Icon, Seal, Sym, TodayIcon } from './Icons';
import { useI18n } from './i18n';
import { FILL, Pic } from './Art';

export const C = {
  green: '#1B7F2A', greenDark: '#12631F', mint: '#E6F3E1', ink: '#111A12',
  muted: '#5B665D', line: '#E3E8E3', white: '#FFFFFF', chip: '#F0F4F0',
};

// Small white DOUMIA mark placed on top of videos/photos.
export function Watermark({ width = 64, pos = { top: 10, right: 10 } }) {
  return (
    <Image
      source={require('./assets/watermark.png')} resizeMode="contain" pointerEvents="none"
      style={[{ position: 'absolute', width, height: Math.round(width * 0.227), opacity: 0.85 }, pos]}
    />
  );
}

// House icon + logo + tagline. Each header of the design uses its own size.
export function BrandMark({ house = [50, 46], logoH = 30, tag = 14, tagWeight = '600', tagColor = C.green, gap = 8, tagGap = 2, align = 'flex-start' }) {
  const { t } = useI18n();
  return (
    <View style={{ flexDirection: 'row', alignItems: 'center', gap }}>
      <House width={house[0]} height={house[1]} />
      <View style={{ alignItems: align }}>
        <Image source={require('./assets/logo.jpg')} style={{ width: logoH * (600 / 136), height: logoH }} resizeMode="contain" />
        {/* the text box is 1.15 × the font size; the design uses 1 × */}
        <Text style={{ fontSize: tag, fontWeight: tagWeight, color: tagColor, marginTop: tagGap - tag * 0.075, marginBottom: -tag * 0.075 }}>{t('tagline')}</Text>
      </View>
    </View>
  );
}

// Set by App so any header avatar can jump to the Profile tab.
export const nav = { toProfile: null };

export function Avatar({ size = 36 }) {
  return (
    <Pressable onPress={() => nav.toProfile?.()} hitSlop={8}>
      <Image source={require('./assets/avatar.jpg')} style={{ width: size, height: size, borderRadius: size / 2, backgroundColor: C.mint }} />
    </Pressable>
  );
}

export function Header() {
  const small = useWindowDimensions().width < 375; // narrow phones: smaller logo so nothing touches
  return (
    <View style={s.header}>
      <BrandMark house={small ? [38, 35] : [44, 40]} logoH={small ? 24 : 27} tag={small ? 11.5 : 13} gap={small ? 6 : 7} />
      <View style={[s.actions, small && { gap: 11 }]}>
        <LangToggle />
        <Text style={{ fontSize: 20 }}>🔔</Text>
        <Avatar size={42} />
      </View>
    </View>
  );
}

export function LangToggle() {
  const { lang, setLang } = useI18n();
  return (
    <Pressable onPress={() => setLang(lang === 'fr' ? 'en' : 'fr')} style={s.lang} accessibilityLabel="Language">
      <Text style={[s.langTxt, lang === 'fr' && s.langOn]}>FR</Text>
      <Text style={s.langTxt}>|</Text>
      <Text style={[s.langTxt, lang === 'en' && s.langOn]}>EN</Text>
    </Pressable>
  );
}

// Back arrow used at the top of every page.
export const BackButton = ({ onPress, size = 36, style }) => (
  <Pressable onPress={onPress} hitSlop={12} style={[{ width: size, height: size, alignItems: 'center', justifyContent: 'center' }, style]} accessibilityLabel="Back">
    <Icon name="back" size={26} stroke={2.2} />
  </Pressable>
);

// Round heart on the photos (add / remove from favourites).
export const HeartButton = ({ on, onPress }) => (
  <Pressable onPress={onPress} hitSlop={8} style={s.heart} accessibilityLabel="Favourite">
    <Sym n={on ? 'heart' : 'heartO'} size={18} color={on ? '#FF4B5C' : C.white} />
  </Pressable>
);

// Round "play" mark in the middle of a photo.
export const PlayMark = ({ size = 34, font = 13, border = 'rgba(255,255,255,0.9)', bg = 'rgba(0,0,0,0.45)', style }) => (
  <View style={[{ width: size, height: size, borderRadius: size / 2, borderWidth: 1.5, borderColor: border, backgroundColor: bg, alignItems: 'center', justifyContent: 'center', paddingLeft: 2, pointerEvents: 'none' }, style]}>
    <Sym n="play" size={font} color={C.white} />
  </View>
);

// "▶ 1:30" on the photos.
export const Duration = ({ value, style }) => (
  <View style={[s.dur, style]}>
    <Sym n="play" size={12} color={C.white} bold /><Text style={s.durTxt}>{value}</Text>
  </View>
);

// "✔ Vérifié par Doumia"
export function VerifiedBadge({ style }) {
  const { t } = useI18n();
  return <View style={[s.badge, style]}><Sym n="check" size={11} color={C.greenDark} bold /><Text style={s.badgeTxt}>{t('verified')}</Text></View>;
}

// Green "Vérifié par Doumia" with the round seal: video feed and page of a home.
export function SealBadge() {
  const { t } = useI18n();
  return (
    <View style={s.seal}>
      <View style={s.sealPill}><Text style={s.sealTxt}>{t('verified')}</Text></View>
      <View style={{ position: 'absolute', left: 0, top: 0 }}><Seal size={27} /></View>
    </View>
  );
}

// One stacked row: Ville / Dates de séjour / Voyageurs
export function TripRow({ icon, label, value, placeholder, onPress }) {
  return (
    <Pressable onPress={onPress} style={s.tripRow}>
      {icon === 'calendar' ? <Text style={s.tripCal}>📅</Text> : <Icon name={icon} size={22} stroke={2} />}
      <View style={{ flex: 1 }}>
        <Text style={s.tripLabel}>{label}</Text>
        <Text style={value ? s.tripValue : s.tripPh} numberOfLines={1}>{value || placeholder}</Text>
      </View>
      <Sym n="right" size={16} />
    </Pressable>
  );
}

export const SectionTitle = ({ title, action, onAction, green, muted }) => (
  <View style={s.secRow}>
    <Text style={[s.secTitle, green && { color: C.greenDark }]}>{title}</Text>
    {action && (
      <Pressable onPress={onAction} disabled={!onAction} hitSlop={8}>
        <Text style={[s.seeAll, muted && { color: C.muted }]} numberOfLines={1}>{action}{muted ? '' : ' ›'}</Text>
      </Pressable>
    )}
  </View>
);

export const TYPE_ITEMS = [
  { k: 'all', label: 'typeAll', icon: 'grid' },
  { k: 'apartment', label: 'typeApartment', icon: 'building' },
  { k: 'studio', label: 'typeStudio', icon: 'home' },
  { k: 'room', label: 'typeRoom', icon: 'bed' },
];
export function TypeTiles({ items, value, onChange }) {
  const { t } = useI18n();
  return (
    <View style={s.types}>
      {items.map((x) => {
        const on = value === x.k;
        const label = t(x.label);
        return (
          <Pressable key={x.k} onPress={() => onChange(x.k)} style={[s.type, on && s.typeOn, label.length > 11 && { minWidth: 87 }]}>
            <Icon name={x.icon} size={26} color={on ? C.white : C.ink} />
            <Text style={[s.typeTxt, on && { color: C.white }]} numberOfLines={1}>{label}</Text>
          </Pressable>
        );
      })}
    </View>
  );
}

export function QuartierCard({ q, onPress, width = 140, height = 108 }) {
  const { t } = useI18n();
  return (
    <Pressable onPress={() => onPress?.(q)} style={[s.qCard, { width, height }]}>
      <Pic image={q.image} art={q.art} style={FILL} />
      <View style={s.qShade} />
      <Text style={s.qName}>{q.name}</Text>
      <View style={s.qPill}><Text style={s.qPillTxt}>{t('listings', { n: q.count })}</Text></View>
    </Pressable>
  );
}

const TABS = [
  { key: 'home', label: 'tabHome', icon: 'home' },
  { key: 'explore', label: 'tabExplore', icon: 'search' },
  { key: 'add', label: 'tabFavs', plus: true },
  { key: 'bookings', label: 'tabBookings' },
  { key: 'profile', label: 'tabProfile', icon: 'user' },
];
export function TabBar({ active, onChange }) {
  const { t } = useI18n();
  return (
    <View style={s.tabBar}>
      {TABS.map((x) => {
        const on = x.key === active;
        if (x.plus) return (
          <Pressable key={x.key} onPress={() => onChange(x.key)} style={s.tab} accessibilityLabel={t(x.label)}>
            <View style={s.plusBtn}><Icon name="plus" size={24} color={C.white} stroke={2.4} /></View>
          </Pressable>
        );
        return (
          <Pressable key={x.key} onPress={() => onChange(x.key)} style={[s.tab, on && s.tabOn]}>
            <View style={{ height: x.icon ? 26 : 30 }}>
              {x.icon ? <Icon name={x.icon} size={24} color={on ? C.green : C.ink} /> : <TodayIcon size={28} />}
            </View>
            <Text style={[s.tabTxt, on && { color: C.green, fontWeight: '700' }]} numberOfLines={1}>{t(x.label)}</Text>
          </Pressable>
        );
      })}
    </View>
  );
}

const s = StyleSheet.create({
  header: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', paddingHorizontal: 16, paddingTop: 12, paddingBottom: 6 },
  actions: { flexDirection: 'row', alignItems: 'center', gap: 14 },
  lang: { flexDirection: 'row', alignItems: 'center', gap: 5, borderWidth: 1, borderColor: C.line, borderRadius: 16, paddingHorizontal: 9, paddingVertical: 5 },
  langTxt: { fontSize: 13.5, color: C.muted },
  langOn: { color: C.green, fontWeight: '800' },
  heart: { position: 'absolute', top: 6, right: 6, width: 30, height: 30, borderRadius: 15, backgroundColor: 'rgba(0,0,0,0.35)', alignItems: 'center', justifyContent: 'center', zIndex: 2 },
  dur: { position: 'absolute', left: 6, bottom: 6, flexDirection: 'row', alignItems: 'center', gap: 3, backgroundColor: 'rgba(0,0,0,0.65)', borderRadius: 8, paddingHorizontal: 7, paddingVertical: 2 },
  durTxt: { color: C.white, fontSize: 12, fontWeight: '600' },
  badge: { alignSelf: 'flex-start', flexDirection: 'row', alignItems: 'center', gap: 4, backgroundColor: C.mint, borderRadius: 10, paddingHorizontal: 8, paddingVertical: 3 },
  badgeTxt: { color: C.greenDark, fontWeight: '700', fontSize: 11 },
  seal: { alignSelf: 'flex-start', height: 27, justifyContent: 'center' },
  sealPill: { height: 23, marginLeft: 13, paddingLeft: 19, paddingRight: 11, borderTopRightRadius: 12, borderBottomRightRadius: 12, backgroundColor: C.green, justifyContent: 'center' },
  sealTxt: { color: C.white, fontSize: 13, fontWeight: '700' },
  secRow: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', marginTop: 18, marginBottom: 10 },
  secTitle: { fontSize: 18, fontWeight: '800', color: C.ink, flexShrink: 1, paddingRight: 6 },
  seeAll: { color: C.green, fontSize: 14, fontWeight: '600' },
  qCard: { borderRadius: 14, overflow: 'hidden', justifyContent: 'flex-end', padding: 8, backgroundColor: '#C9DCC4' },
  qShade: { ...StyleSheet.absoluteFill, backgroundColor: 'rgba(0,0,0,0.22)' },
  qName: { color: C.white, fontSize: 16, fontWeight: '800', marginBottom: 4 },
  qPill: { alignSelf: 'flex-start', backgroundColor: 'rgba(255,255,255,0.92)', borderRadius: 10, paddingHorizontal: 8, paddingVertical: 3 },
  qPillTxt: { fontSize: 12, color: C.ink },
  types: { flexDirection: 'row', gap: 8 },
  type: { flex: 1, alignItems: 'center', gap: 4, paddingVertical: 10, paddingHorizontal: 2, borderRadius: 14, borderWidth: 1, borderColor: C.line, backgroundColor: C.white },
  typeOn: { backgroundColor: C.green, borderColor: C.green },
  typeTxt: { fontSize: 12, fontWeight: '700', color: C.ink },
  tripRow: { flexDirection: 'row', alignItems: 'center', gap: 12, minHeight: 50, paddingHorizontal: 12, paddingVertical: 8, borderRadius: 14, borderWidth: 1, borderColor: C.line, backgroundColor: C.white },
  tripCal: { fontSize: 21, width: 24, textAlign: 'center' },
  tripLabel: { fontSize: 12, fontWeight: '700', color: C.ink },
  tripValue: { fontSize: 14, fontWeight: '800', color: C.ink, marginTop: 1 },
  tripPh: { fontSize: 13.5, color: C.muted, marginTop: 1 },
  tabBar: { flexDirection: 'row', borderTopWidth: 1, borderTopColor: C.line, backgroundColor: C.white, paddingTop: 6, paddingBottom: 8, paddingHorizontal: 4 },
  tab: { flex: 1, alignItems: 'center', gap: 1, paddingVertical: 4, borderRadius: 14 },
  tabOn: { backgroundColor: C.mint },
  tabTxt: { fontSize: 10, color: C.ink },
  plusBtn: { width: 50, height: 38, borderRadius: 13, backgroundColor: C.green, alignItems: 'center', justifyContent: 'center', shadowColor: '#0B7A2E', shadowOpacity: 0.35, shadowRadius: 5, shadowOffset: { width: 0, height: 4 }, elevation: 5 },
});

// Gentle "breathing" pulse that draws the eye to the main booking button.
export function Pulse({ children, style }) {
  const v = useRef(new Animated.Value(0)).current;
  useEffect(() => {
    const loop = Animated.loop(Animated.sequence([
      Animated.timing(v, { toValue: 1, duration: 1100, easing: Easing.inOut(Easing.ease), useNativeDriver: true }),
      Animated.timing(v, { toValue: 0, duration: 1100, easing: Easing.inOut(Easing.ease), useNativeDriver: true }),
    ]));
    loop.start();
    return () => loop.stop();
  }, []);
  return <Animated.View style={[{ transform: [{ scale: v.interpolate({ inputRange: [0, 1], outputRange: [1, 1.025] }) }] }, style]}>{children}</Animated.View>;
}
