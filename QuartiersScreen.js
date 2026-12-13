import React, { useMemo, useState } from 'react';
import { View, FlatList, Pressable, StyleSheet, useWindowDimensions, Linking, Image } from 'react-native';
import { Text, TextInput } from './Type';
import { Fade, Icon, Solid, Sym } from './Icons';
import { useI18n } from './i18n';
import { QUARTIERS } from './data';
import { FILL, FULL } from './Art';
import { C, BackButton, QuartierCard } from './ui';
import { Empty } from './ReservationsScreen';
import { MapButton } from './QuartierScreen';

// "Voir tout" on Home: every neighbourhood of Douala in a 2-column grid, with a map button (Google Maps),
// a search field and a drop-down to pick one neighbourhood. Tap a card = neighbourhood page.
export default function QuartiersScreen({ onBack, onPick }) {
  const { t } = useI18n();
  const { width } = useWindowDimensions();
  const [query, setQuery] = useState('');
  const [sel, setSel] = useState(''); // '' = all
  const [open, setOpen] = useState(false);
  const gap = 12;
  const cardW = (width - 28 - gap) / 2;
  const total = QUARTIERS.reduce((a, q) => a + q.count, 0);
  const list = useMemo(() => {
    const k = query.trim().toLowerCase();
    return QUARTIERS.filter((q) => (!sel || q.name === sel) && (!k || q.name.toLowerCase().includes(k)));
  }, [query, sel]);
  const openMap = () => Linking.openURL(`https://www.google.com/maps/search/?api=1&query=${encodeURIComponent((sel ? sel + ', ' : '') + 'Douala, Cameroun')}`).catch(() => {});

  return (
    <View style={{ flex: 1, backgroundColor: C.white }}>
      {/* city photo on top (Douala today; other cities later), neighbourhoods below */}
      <View style={s.hero}>
        <View style={FILL}><Image source={require('./assets/hero/avenue.jpg')} style={FULL} /></View>
        <Fade stops={[[0, '#000', 0.18], [0.4, '#000', 0], [1, '#000', 0.62]]} />
        <BackButton onPress={onBack} size={42} style={s.backBtn} />
        <MapButton onPress={openMap} style={{ position: 'absolute', right: 12, top: 12 }} />
        <View style={s.heroTxt}>
          <Solid name="pin" size={30} height={34} />
          <View>
            <Text style={s.heroCity}>Douala</Text>
            <Text style={s.heroSub}>{t('qaCountry')} · {QUARTIERS.length}{t('qaCount')} · {t('listings', { n: total })}</Text>
          </View>
        </View>
      </View>

      <View style={s.searchRow}>
        <View style={s.search}>
          <Icon name="search" size={22} stroke={2} />
          <TextInput value={query} onChangeText={setQuery} placeholder={t('qaSearch')} placeholderTextColor="#757575" style={s.input} returnKeyType="search" />
        </View>
        <Pressable onPress={() => setOpen((o) => !o)} style={s.drop}>
          <Text style={s.dropTxt} numberOfLines={1}>{sel || t('qaAll')}</Text>
          <Icon name="chevDown" size={16} stroke={2.5} />
        </Pressable>
      </View>

      {open && (
        <View style={s.menu}>
          {[['', t('qaAll')], ...QUARTIERS.map((q) => [q.name, q.name])].map(([v, label]) => (
            <Pressable key={v || 'all'} onPress={() => { setSel(v); setOpen(false); }} style={s.menuItem}>
              <Text style={[s.menuTxt, sel === v && { color: C.green, fontWeight: '800' }]}>{label}</Text>
              {sel === v && <Sym n="check" size={15} color={C.green} />}
            </Pressable>
          ))}
        </View>
      )}

      <Text style={s.secTitle}>{t('qaHead')}</Text>
      <FlatList
        data={list} numColumns={2} keyExtractor={(q) => q.id} keyboardShouldPersistTaps="handled"
        columnWrapperStyle={{ gap }} contentContainerStyle={{ paddingHorizontal: 14, paddingBottom: 12, gap }}
        showsVerticalScrollIndicator={false}
        ListEmptyComponent={<Empty emoji="📍" title={t('qaNone')} />}
        renderItem={({ item }) => <QuartierCard q={item} onPress={onPick} width={cardW} height={150} />}
      />
    </View>
  );
}

const s = StyleSheet.create({
  hero: { height: 210, borderBottomLeftRadius: 22, borderBottomRightRadius: 22, overflow: 'hidden', backgroundColor: '#C9DCC4' },
  backBtn: { position: 'absolute', left: 12, top: 12, borderRadius: 21, backgroundColor: 'rgba(255,255,255,0.94)' },
  heroTxt: { position: 'absolute', left: 16, right: 16, bottom: 14, flexDirection: 'row', alignItems: 'center', gap: 10 },
  heroCity: { color: C.white, fontSize: 26, lineHeight: 29, fontWeight: '800' },
  heroSub: { color: C.white, fontSize: 13.5 },
  secTitle: { fontSize: 18, fontWeight: '800', color: C.ink, paddingHorizontal: 14, marginTop: 16, marginBottom: 10 },
  top: { flexDirection: 'row', alignItems: 'center', gap: 10, paddingHorizontal: 14, paddingVertical: 10 },
  back: { padding: 2 },
  h1: { fontSize: 22, fontWeight: '800', color: C.ink },
  count: { fontSize: 13, color: C.muted, marginTop: 1 },
  mapBtn: { position: 'absolute', right: 12, top: 12, flexDirection: 'row', alignItems: 'center', gap: 6, height: 42, paddingHorizontal: 14, borderRadius: 14, borderWidth: 1.5, borderColor: C.green, backgroundColor: C.white },
  mapTxt: { color: C.greenDark, fontWeight: '700', fontSize: 15 },
  searchRow: { flexDirection: 'row', gap: 10, paddingHorizontal: 14, marginTop: 12 },
  search: { flex: 1, flexDirection: 'row', alignItems: 'center', gap: 10, height: 46, borderRadius: 14, backgroundColor: '#F1F3F1', paddingHorizontal: 14 },
  input: { flex: 1, fontSize: 14, color: C.ink, padding: 0 },
  drop: { width: 96, height: 46, borderRadius: 14, borderWidth: 1.5, borderColor: C.green, flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', gap: 4, paddingLeft: 14, paddingRight: 10, backgroundColor: C.white },
  dropTxt: { fontSize: 15, fontWeight: '700', color: C.greenDark, flexShrink: 1 },
  menu: { position: 'absolute', zIndex: 20, right: 16, top: 280, width: 190, backgroundColor: C.white, borderRadius: 14, borderWidth: 1, borderColor: C.line, paddingVertical: 4, elevation: 8, shadowColor: '#000', shadowOpacity: 0.15, shadowRadius: 10, shadowOffset: { width: 0, height: 4 } },
  menuItem: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', paddingHorizontal: 14, height: 42 },
  menuTxt: { fontSize: 15, color: C.ink },
  empty: { alignItems: 'center', paddingTop: 40, gap: 8 },
  emptyT: { fontSize: 16, fontWeight: '700', color: C.ink },
});
