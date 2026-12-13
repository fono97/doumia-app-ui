import React, { useState } from 'react';
import { View, ScrollView, Pressable, StyleSheet } from 'react-native';
import { Text } from './Type';
import { Sym } from './Icons';
import { useI18n } from './i18n';
import { FILL, Pic } from './Art';
import { fmt } from './data';
import { C, BackButton } from './ui';
import { useStore } from './store';
import { rangeLabel } from './trip';

export const listingTitle = (l, t) => (l.sx != null && l.sx >= 0
  ? `${t(l.type === 'apartment' ? 'titleApt' : l.type === 'studio' ? 'titleStudio' : 'titleRoom')} ${t('sx' + l.sx)}`
  : t(l.type === 'apartment' ? 'aptIn' : l.type === 'studio' ? 'studioIn' : 'roomIn', { q: l.quartier }));

export function PageTop({ title, onBack }) {
  return (
    <View style={s.top}>
      <BackButton onPress={onBack} />
      <Text style={s.h1}>{title}</Text>
    </View>
  );
}

// Row with a photo, used by "Mes réservations", "Mes favoris" and "Récemment consultés".
export const PhotoRow = ({ l, onPress, right, children }) => (
  <Pressable onPress={onPress} style={s.card}>
    <View style={s.thumb}><Pic image={l.image} room={l.room} style={FILL} /></View>
    <View style={{ flex: 1, gap: 3 }}>{children}</View>
    {right || <Sym n="right" size={22} bold />}
  </Pressable>
);
// Title, "📍 Quartier, Douala" and price of a home.
export function HomeLines({ l }) {
  const { t } = useI18n();
  return (
    <>
      <Text style={s.title}>{listingTitle(l, t)}</Text>
      <Text style={s.small}>📍 {l.quartier}, Douala</Text>
      <Text style={s.price}>{fmt(l.price)} / {t('night')}</Text>
    </>
  );
}
export const Empty = ({ emoji, title, sub }) => (
  <View style={s.empty}>
    <Text style={{ fontSize: 42 }}>{emoji}</Text>
    <Text style={s.emptyT}>{title}</Text>
    {!!sub && <Text style={s.emptyS}>{sub}</Text>}
  </View>
);

const STATUS = {
  pending: { bg: '#FFF1D6', fg: '#8A5A00', key: 'mzPending' },
  confirmed: { bg: '#E6F3E1', fg: '#12631F', key: 'mzConfirmed' },
  cancelled: { bg: '#FDE3E1', fg: '#C0392B', key: 'mzCancelled' },
};

// "Mes réservations": the requests the customer sent, with their status.
export default function ReservationsScreen({ onBack, onOpen }) {
  const { t, lang } = useI18n();
  const { reservations } = useStore();
  const [f, setF] = useState('all');
  const chips = [['all', 'mzAll'], ['pending', 'mzPending'], ['confirmed', 'mzConfirmedPl'], ['cancelled', 'mzCancelledPl']];
  const list = reservations.filter((r) => f === 'all' || r.status === f);
  return (
    <View style={{ flex: 1, backgroundColor: C.white }}>
      <PageTop title={t('mzBookings')} onBack={onBack} />
      <View>
        <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={{ gap: 8, paddingHorizontal: 14, paddingTop: 12, paddingBottom: 6 }}>
          {chips.map(([k, lab]) => (
            <Pressable key={k} onPress={() => setF(k)} style={[s.chip, f === k && s.chipOn]}>
              <Text style={[s.chipTxt, f === k && { color: C.white, fontWeight: '700' }]}>{t(lab)}</Text>
            </Pressable>
          ))}
        </ScrollView>
      </View>
      <ScrollView contentContainerStyle={{ paddingHorizontal: 14, paddingBottom: 12, gap: 10 }} showsVerticalScrollIndicator={false}>
        {list.map((r) => {
          const st = STATUS[r.status] || STATUS.pending;
          return (
            <PhotoRow key={r.id} l={r.listing} onPress={() => onOpen?.(r.listing)}>
              <Text style={s.title}>{listingTitle(r.listing, t)}</Text>
              <Text style={s.small}>📅 {rangeLabel(r.checkIn, r.checkOut, lang)}</Text>
              <Text style={s.small}>👤 {t(r.guests === 1 ? 'guestOne' : 'guestsValue', { n: r.guests })}</Text>
              <View style={[s.status, { backgroundColor: st.bg }]}><Text style={[s.statusTxt, { color: st.fg }]}>{t(st.key)}</Text></View>
            </PhotoRow>
          );
        })}
        {!list.length && <Empty emoji="📅" title={t('mzNoBookings')} />}
      </ScrollView>
    </View>
  );
}

const s = StyleSheet.create({
  top: { flexDirection: 'row', alignItems: 'center', gap: 10, paddingHorizontal: 14, paddingTop: 12, paddingBottom: 6 },
  h1: { fontSize: 22, fontWeight: '800', color: C.ink },
  chip: { height: 38, paddingHorizontal: 14, borderRadius: 19, borderWidth: 1, borderColor: C.line, backgroundColor: C.white, alignItems: 'center', justifyContent: 'center' },
  chipOn: { backgroundColor: C.green, borderColor: C.green },
  chipTxt: { fontSize: 13.5, color: C.ink },
  card: { flexDirection: 'row', alignItems: 'center', gap: 12, padding: 10, borderWidth: 1, borderColor: C.line, borderRadius: 16 },
  thumb: { width: 84, height: 84, borderRadius: 12, overflow: 'hidden', backgroundColor: '#C9DCC4' },
  title: { fontSize: 15, lineHeight: 18, fontWeight: '700', color: C.ink },
  price: { fontSize: 14, fontWeight: '700', color: C.greenDark, marginTop: 2 },
  small: { fontSize: 12.5, color: C.muted },
  status: { alignSelf: 'flex-start', borderRadius: 10, paddingHorizontal: 10, paddingVertical: 3, marginTop: 3 },
  statusTxt: { fontSize: 12, fontWeight: '700' },
  empty: { alignItems: 'center', paddingVertical: 50, paddingHorizontal: 20 },
  emptyT: { fontSize: 17, fontWeight: '700', color: C.ink, textAlign: 'center', marginTop: 8 },
  emptyS: { fontSize: 14, color: C.muted, textAlign: 'center', marginTop: 6 },
});
