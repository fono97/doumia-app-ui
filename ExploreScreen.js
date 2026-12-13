import React, { useState, useRef, useEffect } from 'react';
import { View, ScrollView, Pressable, StyleSheet, FlatList, ActivityIndicator } from 'react-native';
import { Text, TextInput } from './Type';
import { Icon, Sym } from './Icons';
import { useI18n } from './i18n';
import { FILL, Pic } from './Art';
import { QUARTIERS, fmt, listingTitle, areaTxt, extraList } from './data';
import { useListings } from './listings';
import { API_BASE, API_CITY } from './config';
import { C, Duration, Header, HeartButton, PlayMark, SectionTitle, QuartierCard, TypeTiles, TYPE_ITEMS, TripRow, VerifiedBadge } from './ui';
import { useStore } from './store';
import { useFilters, FilterSheet, matchListing, sortListings, activeCount, catActive } from './Filters';

const Chip = ({ label, filled, active, badge, onPress }) => (
  <Pressable onPress={onPress} style={[s.chip, filled && s.chipOn, active && s.chipActive]}>
    {filled && <Icon name="filters" size={20} color={C.white} stroke={2} />}
    <Text style={[s.chipTxt, filled && { color: C.white, fontWeight: '700' }, active && { color: C.greenDark, fontWeight: '700' }]}>{label}</Text>
    {!!badge && <View style={s.chipBadge}><Text style={s.chipBadgeTxt}>{badge}</Text></View>}
    {!filled && <Icon name="chevDown" size={14} color={active ? C.greenDark : C.ink} stroke={2.5} />}
  </Pressable>
);

const Pill = ({ icon, label }) => (
  <View style={s.pill}><Icon name={icon} size={15} /><Text style={s.pillTxt}>{label}</Text></View>
);

export function ListingRow({ l, onOpen }) {
  const { t } = useI18n();
  const { isFav, toggleFav } = useStore();
  return (
    <Pressable style={({ pressed }) => [s.card, pressed && { transform: [{ scale: 0.985 }] }]} onPress={() => onOpen?.(l)}>
      <View style={s.img}>
        <Pic image={l.image} room={l.room} style={FILL} />
        <PlayMark />
        <HeartButton on={isFav(l)} onPress={() => toggleFav(l)} />
        {!!l.duration && <Duration value={l.duration} />}
      </View>
      <View style={{ flex: 1 }}>
        <VerifiedBadge />
        <Text style={s.title}>{listingTitle(l, t)}</Text>
        <View style={s.place}><Icon name="pin" size={14} /><Text style={s.placeTxt}>{l.city || 'Douala'}</Text></View>
        <View style={s.pills}>
          <Pill icon="bed" label={t('bd', { n: l.bed })} />
          <Pill icon="bath" label={t('ba', { n: l.bath })} />
          <Pill icon="area" label={areaTxt(l)} />
          {extraList(l).map((k) => <Pill key={k} icon={k === 'ac' ? 'snow' : 'wifi'} label={t(k)} />)}
        </View>
        <Text style={s.price}>{fmt(l.price)} / {t('night')}</Text>
      </View>
      <View style={s.go}><Sym n="right" size={20} color={C.green} bold /></View>
    </Pressable>
  );
}

export default function ExploreScreen({ type, setType, onOpen, onQuartier, focusKey, onSeeQuartiers }) {
  const { t } = useI18n();
  const searchRef = useRef(null);
  useEffect(() => {
    if (!focusKey) return;
    const id = setTimeout(() => searchRef.current?.focus(), 350); // opened from the Home search bar
    return () => clearTimeout(id);
  }, [focusKey]);
  const { items: LISTINGS, total, loading, more, last, source, error, status, reload, loadMore } = useListings();
  const { f, setF, reset } = useFilters();
  const [sheet, setSheet] = useState(null); // section name when the filter sheet is open
  const typeOk = (l, ff = f) => (ff.types.length ? ff.types.includes(l.type) : type === 'all' || l.type === type);
  const list = sortListings(f, LISTINGS.filter((l) => typeOk(l) && matchListing(f, l)));
  const nActive = activeCount(f, true);
  const found = nActive === 0 && type === 'all' ? total : list.length; // total returned by the API
  const tileValue = f.types.length === 1 ? f.types[0] : f.types.length > 1 ? '' : type;
  const openSheet = (sec) => { if (!f.types.length && type !== 'all') setF((p) => ({ ...p, types: [type] })); setSheet(sec); };
  const closeSheet = () => { setType(f.types.length === 1 ? f.types[0] : 'all'); setSheet(null); };
  const sortLabel = t({ rec: 'flS0', p1: 'flS1', p2: 'flS2', ar: 'flS3' }[f.sort]);

  return (
    <ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={{ paddingBottom: 12 }}>
      <Header />
      <View style={{ paddingHorizontal: 14 }}>
        <Text style={s.h1}>{t('exploreTitle')}</Text>
        <Text style={s.sub}>{t('exploreSub')}</Text>

        <Pressable style={s.search} onPress={() => searchRef.current?.focus()}>
          <Icon name="search" size={27} stroke={2} />
          <TextInput
            ref={searchRef} multiline blurOnSubmit submitBehavior="blurAndSubmit" returnKeyType="search"
            placeholder={t('searchHome')} placeholderTextColor={C.muted}
            cursorColor={C.green} selectionColor={C.green} style={s.searchInput}
          />
        </Pressable>

        {/* Only the city here. Dates & guests are set on the reservation page of the chosen home. */}
        <View style={{ marginTop: 12 }}>
          <TripRow icon="pin" label={t('cityLabel')} value={t('city')} />
        </View>

        <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={{ gap: 8, paddingVertical: 12 }}>
          <Chip filled label={t('filters')} badge={nActive} onPress={() => openSheet('all')} />
          <Chip label={t('typeFilter')} active={catActive(f, 'type')} onPress={() => openSheet('type')} />
          <Chip label={t('price')} active={catActive(f, 'price')} onPress={() => openSheet('price')} />
          <Chip label={t('amenities')} active={catActive(f, 'eq')} onPress={() => openSheet('eq')} />
          <Chip label={t('moreFilters')} active={catActive(f, 'more')} onPress={() => openSheet('more')} />
        </ScrollView>

        <View style={{ marginTop: -12 }}><SectionTitle title={t('types')} green /></View>
        <TypeTiles items={TYPE_ITEMS} value={tileValue} onChange={(k) => { setF((p) => ({ ...p, types: [] })); setType(k); }} />

        <SectionTitle title={t('popular')} action={t('seeAll')} onAction={onSeeQuartiers} green />
        <FlatList
          horizontal data={QUARTIERS} keyExtractor={(q) => q.id} showsHorizontalScrollIndicator={false}
          contentContainerStyle={{ gap: 12, paddingRight: 16 }} snapToInterval={152} decelerationRate="fast"
          renderItem={({ item }) => <QuartierCard q={item} onPress={onQuartier} />}
        />

        <View style={s.foundRow}>
          <Text style={s.found}>{t('found', { n: found })}</Text>
          <Pressable onPress={() => openSheet('sort')} hitSlop={8} style={s.sort}>
            <Sym n="sort" size={13} color={C.greenDark} bold /><Text style={s.sortTxt}>{t('flSort')} : {sortLabel}</Text>
          </Pressable>
        </View>
        {!!error && (
          <Pressable onPress={reload} style={s.demoBanner}>
            <Icon name="info" size={22} />
            <View style={{ flex: 1 }}>
              <Text style={{ color: C.ink, fontSize: 13, fontWeight: '700' }}>{t('apiDemo')}</Text>
              <Text style={{ color: C.ink, fontSize: 12 }} selectable>{error}</Text>
              <Text style={{ color: C.muted, fontSize: 11 }} selectable>{`${API_BASE}/listings?page=0&size=10&city=${API_CITY}`}</Text>
            </View>
            <Text style={{ color: C.greenDark, fontWeight: '800' }}>{t('apiRetry')}</Text>
          </Pressable>
        )}
        {__DEV__ && source === 'api' && !error && !loading && (
          <Text style={s.dbg} selectable>{`API ${status ?? '?'} · ${LISTINGS.length}/${total} · ${API_BASE}/listings?page=0&size=10&city=${API_CITY}`}</Text>
        )}
        {loading && !list.length && <View style={s.loadRow}><ActivityIndicator color={C.green} /><Text style={{ color: C.muted }}>{t('apiLoading')}</Text></View>}
        <View style={{ gap: 12 }}>{list.map((l) => <ListingRow key={l.id} l={l} onOpen={(x) => onOpen?.(x, list)} />)}</View>
        {source === 'api' && !last && (
          <Pressable onPress={loadMore} style={s.moreBtn} disabled={more}>
            {more ? <ActivityIndicator color={C.green} /> : <Text style={s.moreTxt}>{t('apiMore')}</Text>}
          </Pressable>
        )}
        {!list.length && !loading && !error && (
          <View style={s.none}>
            <Text style={{ color: C.muted, textAlign: 'center' }}>{t('flNone')}</Text>
            <Pressable onPress={() => { reset(); setType('all'); }} style={s.noneBtn}><Text style={{ color: C.white, fontWeight: '700' }}>{t('flClearAll')}</Text></Pressable>
          </View>
        )}
      </View>
      <FilterSheet visible={!!sheet} onClose={closeSheet} mode="explore" section={sheet} count={(ff) => LISTINGS.filter((l) => typeOk(l, ff) && matchListing(ff, l)).length} />
    </ScrollView>
  );
}

const s = StyleSheet.create({
  dbg: { fontSize: 11, color: C.muted, backgroundColor: '#F1F3F1', borderRadius: 8, padding: 8, marginBottom: 10 },
  demoBanner: { flexDirection: 'row', alignItems: 'center', gap: 8, padding: 12, borderRadius: 12, backgroundColor: '#FFF4D6', marginBottom: 10 },
  loadRow: { flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 10, paddingVertical: 24 },
  moreBtn: { height: 48, borderRadius: 12, borderWidth: 1.5, borderColor: C.green, alignItems: 'center', justifyContent: 'center', marginTop: 12 },
  moreTxt: { color: C.greenDark, fontWeight: '800', fontSize: 15 },
  h1: { fontSize: 28, fontWeight: '800', color: C.ink, marginTop: 4 },
  sub: { fontSize: 14, color: C.muted, marginTop: 4, lineHeight: 19 },
  search: { flexDirection: 'row', alignItems: 'center', gap: 12, minHeight: 60, marginTop: 12, paddingHorizontal: 14, paddingVertical: 8, borderRadius: 16, borderWidth: 1, borderColor: C.line },
  searchInput: { flex: 1, fontSize: 15, lineHeight: 20, color: C.ink, height: 42, paddingVertical: 0, paddingTop: 0, textAlignVertical: 'center' },
  chip: { flexDirection: 'row', alignItems: 'center', gap: 6, height: 38, paddingHorizontal: 14, borderRadius: 19, borderWidth: 1, borderColor: C.line },
  chipOn: { backgroundColor: C.greenDark, borderColor: C.greenDark },
  chipActive: { borderColor: C.green, backgroundColor: '#F1F9EE' },
  chipTxt: { fontSize: 13, color: C.ink },
  chipBadge: { width: 18, height: 18, borderRadius: 9, backgroundColor: C.white, alignItems: 'center', justifyContent: 'center' },
  chipBadgeTxt: { fontSize: 11, fontWeight: '800', color: C.greenDark },
  none: { alignItems: 'center', paddingVertical: 26, gap: 12 },
  noneBtn: { height: 42, paddingHorizontal: 18, borderRadius: 21, backgroundColor: C.green, alignItems: 'center', justifyContent: 'center' },
  go: { width: 30, height: 30, borderRadius: 15, backgroundColor: C.mint, alignItems: 'center', justifyContent: 'center' },
  foundRow: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginTop: 20, marginBottom: 10 },
  found: { fontSize: 16, fontWeight: '800', color: C.ink, flexShrink: 1, paddingRight: 6 },
  sort: { flexDirection: 'row', alignItems: 'center', gap: 4, flexShrink: 1 },
  sortTxt: { fontSize: 13, color: C.greenDark, fontWeight: '700', flexShrink: 1 },
  card: { flexDirection: 'row', alignItems: 'center', gap: 10, padding: 10, borderRadius: 18, borderWidth: 1, borderColor: C.line },
  img: { width: 124, height: 124, borderRadius: 14, overflow: 'hidden', alignItems: 'center', justifyContent: 'center' },
  title: { fontSize: 15, fontWeight: '800', color: C.ink, marginTop: 5 },
  place: { flexDirection: 'row', alignItems: 'center', gap: 3, marginTop: 2 },
  placeTxt: { fontSize: 12, color: C.ink },
  pills: { flexDirection: 'row', flexWrap: 'wrap', gap: 5, marginTop: 6 },
  pill: { flexDirection: 'row', alignItems: 'center', gap: 4, backgroundColor: C.chip, borderRadius: 9, paddingHorizontal: 7, paddingVertical: 3 },
  pillTxt: { fontSize: 11, color: C.ink },
  price: { fontSize: 16, fontWeight: '800', color: C.green, marginTop: 6 },
});
