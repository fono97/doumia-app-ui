import React, { useState, useMemo } from 'react';
import { View, ScrollView, Pressable, StyleSheet, Linking } from 'react-native';
import { Text, TextInput } from './Type';
import { Fade, Icon, Solid, Sym } from './Icons';
import { useI18n } from './i18n';
import { FILL, Pic } from './Art';
import { listingsOfQuartier, quartierCounts } from './data';
import { C, BackButton } from './ui';
import { ListingRow } from './ExploreScreen';
import { useFilters, FilterSheet, matchListing, sortListings, activeCount, catActive } from './Filters';

export const MapButton = ({ onPress, style }) => {
  const { t } = useI18n();
  return <Pressable onPress={onPress} style={[s.mapBtn, style]}><Icon name="mapPin" size={20} color={C.green} stroke={2} /><Text style={s.mapTxt}>{t('qzMap')}</Text></Pressable>;
};

// Neighbourhood page: every furnished home of one zone (Bonapriso, Bali, ...).
export default function QuartierScreen({ quartier: q, onBack, onOpen }) {
  const { t } = useI18n();
  const [type, setType] = useState('all');
  const [text, setText] = useState('');
  const { f, reset } = useFilters();
  const [sheet, setSheet] = useState(null);
  const counts = quartierCounts(q.name);
  const all = useMemo(() => listingsOfQuartier(q.name), [q.name]);
  const label = (l) => (l.sx != null && l.sx >= 0
  ? `${t(l.type === 'apartment' ? 'titleApt' : l.type === 'studio' ? 'titleStudio' : 'titleRoom')} ${t('sx' + l.sx)}`
  : t(l.type === 'apartment' ? 'aptIn' : l.type === 'studio' ? 'studioIn' : 'roomIn', { q: l.quartier }));
  const typeOk = (l) => type === 'all' || l.type === type;
  const list = sortListings(f, all.filter((l) => typeOk(l) && matchListing(f, l) && (!text || label(l).toLowerCase().includes(text.toLowerCase()))));
  const nActive = activeCount(f, false);
  const chips = [['all', t('typeAll')], ['apartment', t('typeApartment')], ['studio', t('typeStudio')], ['room', t('typeRoom')]];

  return (
    <ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={{ paddingBottom: 12 }} keyboardShouldPersistTaps="handled">
      <View style={s.top}>
        <BackButton onPress={onBack} />
        <View style={{ flex: 1 }}>
          <Text style={s.h1} numberOfLines={1}>{q.name}</Text>
          <Text style={s.count}>{t('qzCount', { n: counts.all })}</Text>
        </View>
        <MapButton onPress={() => Linking.openURL(`https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(q.name + ', Douala, Cameroun')}`).catch(() => {})} />
      </View>

      <View style={{ paddingHorizontal: 14 }}>
        {/* hero banner */}
        <View style={s.hero}>
          <Pic image={q.image} art={q.art} style={FILL} />
          <Fade from={[0, 0]} to={[1, 0]} stops={[[0, '#000', 0.55], [0.7, '#000', 0.05], [1, '#000', 0.05]]} />
          <View style={s.heroRow}>
            <Solid name="pin" size={30} height={34} />
            <View>
              <Text style={s.heroName}>{q.name}</Text>
              <Text style={s.heroSub}>Douala, Cameroun</Text>
            </View>
          </View>
        </View>

        {/* search + filters */}
        <View style={s.searchRow}>
          <View style={s.search}>
            <Icon name="search" size={22} stroke={2} />
            <TextInput
              value={text} onChangeText={setText} placeholder={t('qzSearch', { q: q.name })} placeholderTextColor="#757575"
              cursorColor={C.green} selectionColor={C.green} style={s.input} returnKeyType="search"
            />
          </View>
          <Pressable style={s.filterBtn} onPress={() => setSheet('all')}>
            <Icon name="filters" size={20} color={C.greenDark} stroke={2} />
            <Text style={s.filterTxt}>{t('filters')}</Text>
            {nActive > 0 && <View style={s.badge}><Text style={s.badgeTxt}>{nActive}</Text></View>}
          </Pressable>
        </View>

        {/* type chips with counts (they filter) */}
        <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={{ gap: 8, paddingTop: 12, paddingBottom: 6 }}>
          {chips.map(([k, lab]) => (
            <Pressable key={k} onPress={() => setType(k)} style={[s.chip, type === k && s.chipOn]}>
              <Text style={[s.chipTxt, type === k && s.chipTxtOn]}>{lab} ({k === 'all' ? counts.all : counts[k]})</Text>
            </Pressable>
          ))}
        </ScrollView>
        {/* price / amenities / more / sort open the filter sheet */}
        <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={{ gap: 8, paddingTop: 2, paddingBottom: 20 }}>
          {[['price', 'price', t('price')], ['eq', 'eq', t('amenities')], ['more', 'more', t('moreFilters')], ['sort', 'sort', t('flSort')]].map(([k, cat, lab]) => (
            <Pressable key={k} onPress={() => setSheet(k)} style={[s.chip, catActive(f, cat) && s.chipActive]}>
              {k === 'sort' && <Sym n="sort" size={13} color={catActive(f, cat) ? C.greenDark : C.ink} />}
              <Text style={[s.chipTxt, { fontSize: 13 }, catActive(f, cat) && { color: C.greenDark, fontWeight: '700' }]}>{lab}</Text>
              <Icon name="chevDown" size={14} color={catActive(f, cat) ? C.greenDark : C.ink} stroke={2.5} />
            </Pressable>
          ))}
        </ScrollView>

        <View style={{ gap: 12 }}>
          {list.map((l) => <ListingRow key={l.id} l={l} onOpen={(x) => onOpen?.(x, list)} />)}
          {!list.length && (
            <View style={{ alignItems: 'center', paddingVertical: 24, gap: 12 }}>
              <Text style={s.none}>{nActive ? t('flNone') : t('noneFound')}</Text>
              {nActive > 0 && <Pressable onPress={reset} style={s.noneBtn}><Text style={{ color: C.white, fontWeight: '700' }}>{t('flClearAll')}</Text></Pressable>}
            </View>
          )}
        </View>
      </View>
      <FilterSheet visible={!!sheet} onClose={() => setSheet(null)} mode="quartier" section={sheet} count={(ff) => all.filter((l) => typeOk(l) && matchListing(ff, l)).length} />
    </ScrollView>
  );
}

const s = StyleSheet.create({
  top: { flexDirection: 'row', alignItems: 'center', gap: 12, paddingHorizontal: 14, paddingTop: 12, paddingBottom: 10 },
  h1: { fontSize: 26, lineHeight: 29, fontWeight: '800', color: C.ink },
  count: { fontSize: 15, color: C.muted, marginTop: 2 },
  mapBtn: { flexDirection: 'row', alignItems: 'center', gap: 6, height: 42, paddingHorizontal: 14, borderRadius: 14, borderWidth: 1.5, borderColor: C.green, backgroundColor: C.white, elevation: 2, shadowColor: '#000', shadowOpacity: 0.08, shadowRadius: 3, shadowOffset: { width: 0, height: 2 } },
  mapTxt: { color: C.greenDark, fontWeight: '700', fontSize: 15 },
  hero: { height: 172, borderRadius: 18, overflow: 'hidden', backgroundColor: '#C9DCC4' },
  heroRow: { position: 'absolute', left: 14, bottom: 12, flexDirection: 'row', alignItems: 'center', gap: 10 },
  heroName: { color: C.white, fontSize: 22, lineHeight: 24, fontWeight: '800' },
  heroSub: { color: C.white, fontSize: 14 },
  searchRow: { flexDirection: 'row', gap: 10, marginTop: 12 },
  search: { flex: 1, flexDirection: 'row', alignItems: 'center', gap: 10, height: 46, paddingHorizontal: 14, borderRadius: 14, backgroundColor: '#F1F3F1' },
  input: { flex: 1, fontSize: 14, color: C.ink, padding: 0 },
  filterBtn: { flexDirection: 'row', alignItems: 'center', gap: 6, height: 46, paddingHorizontal: 14, borderRadius: 14, borderWidth: 1.5, borderColor: C.green, backgroundColor: C.white },
  filterTxt: { color: C.greenDark, fontWeight: '700', fontSize: 15 },
  badge: { position: 'absolute', top: -8, right: -4, width: 20, height: 20, borderRadius: 10, backgroundColor: C.green, alignItems: 'center', justifyContent: 'center' },
  badgeTxt: { color: C.white, fontSize: 12, fontWeight: '800' },
  chip: { flexDirection: 'row', alignItems: 'center', gap: 6, height: 38, paddingHorizontal: 14, borderRadius: 19, borderWidth: 1, borderColor: C.line, backgroundColor: C.white },
  chipOn: { backgroundColor: C.green, borderColor: C.green },
  chipActive: { borderColor: C.green, backgroundColor: '#F1F9EE' },
  noneBtn: { height: 42, paddingHorizontal: 18, borderRadius: 21, backgroundColor: C.green, alignItems: 'center', justifyContent: 'center' },
  chipTxt: { fontSize: 13.5, color: C.ink },
  chipTxtOn: { color: C.white, fontWeight: '700' },
  none: { textAlign: 'center', color: C.muted, paddingVertical: 30 },
});
