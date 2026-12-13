import React, { createContext, useContext, useState, useRef } from 'react';
import { View, ScrollView, Pressable, StyleSheet, Modal } from 'react-native';
import { Text, TextInput } from './Type';
import { Sym } from './Icons';
import { useI18n } from './i18n';
import { C } from './ui';

// Shared filter state (Explore + neighbourhood pages) and the filter bottom sheet.
const EMPTY = { types: [], pmin: '', pmax: '', eq: [], beds: 0, baths: 0, area: 0, sort: 'rec' };
const Ctx = createContext(null);
export function FilterProvider({ children }) {
  const [f, setF] = useState(EMPTY);
  return <Ctx.Provider value={{ f, setF, reset: () => setF(EMPTY) }}>{children}</Ctx.Provider>;
}
export const useFilters = () => useContext(Ctx);

export const EQ = [
  ['wifi', '📶', 'Wi-Fi', 'Wi-Fi', 1], ['ac', '❄️', 'Climatisation', 'Air conditioning', 1],
  ['gen', '⚡', 'Groupe électrogène', 'Generator', 1], ['water', '💧', 'Réservoir d’eau', 'Water tank', 1],
  ['hot', '🚿', 'Eau chaude', 'Hot water', 0], ['park', '🚗', 'Parking', 'Parking', 0],
  ['sec', '🛡️', 'Sécurité 24h/24', '24/7 security', 0], ['kit', '🍳', 'Cuisine équipée', 'Equipped kitchen', 0],
  ['tv', '📺', 'TV', 'TV', 0], ['bal', '🌇', 'Balcon', 'Balcony', 0], ['lift', '🛗', 'Ascenseur', 'Lift', 0],
]; // [id, emoji, fr, en, popular]

// Line icon of each equipment on the page of a home.
export const EQ_ICON = { wifi: 'wifi', ac: 'snow', gen: 'bolt', water: 'drop', hot: 'shower', park: 'car', sec: 'shieldCheck', kit: 'pot', tv: 'tv', bal: 'balcony', lift: 'lift' };

// DEMO: equipment per listing is generated from the id. Replace with the real field from your backend.
const hash = (id) => String(id).split('').reduce((a, ch) => (a * 31 + ch.charCodeAt(0)) % 997, 7);
export function eqOf(l) {
  if (l.fromApi) return [l.hasWifi && 'wifi', l.hasAc && 'ac'].filter(Boolean); // real flags from the API
  if (l.eq) return l.eq;
  const i = hash(l.id);
  const e = ['wifi'];
  if (l.extra === 'ac' || i % 2 === 0) e.push('ac');
  if ((i + 1) % 3 !== 0) e.push('gen');
  if (i % 3 !== 1) e.push('water');
  if (l.type !== 'room') e.push('hot', 'kit');
  if (i % 4 < 2) e.push('park');
  if (l.type === 'apartment' || i % 3 === 0) e.push('sec');
  if (i % 2 === 1) e.push('tv');
  if (l.type === 'apartment') e.push('bal');
  if (l.type === 'apartment' && i % 3 === 0) e.push('lift');
  return e;
}
export function matchListing(f, l) { // type is handled by the screen (it has its own type chips)
  if (f.pmin !== '' && l.price < +f.pmin) return false;
  if (f.pmax !== '' && l.price > +f.pmax) return false;
  const have = eqOf(l);
  if (f.eq.some((k) => !have.includes(k))) return false;
  if (f.beds && l.bed < f.beds) return false;
  if (f.baths && l.bath < f.baths) return false;
  if (f.area && l.area < f.area) return false;
  return true;
}
export function sortListings(f, list) {
  const a = [...list];
  if (f.sort === 'p1') a.sort((x, y) => x.price - y.price);
  else if (f.sort === 'p2') a.sort((x, y) => y.price - x.price);
  else if (f.sort === 'ar') a.sort((x, y) => y.area - x.area);
  return a;
}
export const activeCount = (f, withTypes) => (withTypes && f.types.length ? 1 : 0) + (f.pmin !== '' || f.pmax !== '' ? 1 : 0) + f.eq.length + (f.beds ? 1 : 0) + (f.baths ? 1 : 0) + (f.area ? 1 : 0);
export const catActive = (f, k) => (k === 'type' ? f.types.length > 0 : k === 'price' ? f.pmin !== '' || f.pmax !== '' : k === 'eq' ? f.eq.length > 0 : k === 'more' ? !!(f.beds || f.baths || f.area) : k === 'sort' ? f.sort !== 'rec' : false);

const Chip = ({ on, label, onPress, tag, icon }) => (
  <Pressable onPress={onPress} style={[s.chip, on && s.chipOn]}>
    <Text style={[s.chipTxt, on && { color: C.white, fontWeight: '700' }]}>{icon ? `${icon} ${label}` : label}</Text>
    {!!tag && <View style={[s.tag, on && { backgroundColor: 'rgba(255,255,255,0.25)' }]}><Text style={[s.tagTxt, on && { color: C.white }]}>{tag}</Text></View>}
  </Pressable>
);

// mode: 'explore' (shows the type section) | 'quartier'. `count(f)` = number of results with the current filters.
export function FilterSheet({ visible, onClose, mode, section, count }) {
  const { t, lang } = useI18n();
  const { f, setF, reset } = useFilters();
  const scroll = useRef(null);
  const ys = useRef({});
  const n = count(f);
  const cnt = activeCount(f, mode === 'explore');
  const set = (patch) => setF((p) => ({ ...p, ...patch }));
  const toggle = (key, v) => setF((p) => ({ ...p, [key]: p[key].includes(v) ? p[key].filter((x) => x !== v) : [...p[key], v] }));
  const nums = (k, arr, suf) => (
    <View style={s.row}>{arr.map((v) => <Chip key={v} on={f[k] === v} label={v ? `${v}${suf}` : t('flAny')} onPress={() => set({ [k]: v })} />)}</View>
  );
  const presets = [['', '', t('flAny')], ['', '25000', t('hmB0')], ['25000', '50000', t('hmB1')], ['50000', '', t('hmB2')]];
  const Sec = ({ id, title, first, children }) => (
    <View style={[s.sec, first && { borderTopWidth: 0 }]} onLayout={(e) => { ys.current[id] = e.nativeEvent.layout.y; }}>
      <Text style={s.h3}>{title}</Text>{children}
    </View>
  );
  return (
    <Modal visible={visible} transparent animationType="slide" onRequestClose={onClose} onShow={() => { const y = ys.current[section]; if (y != null) scroll.current?.scrollTo({ y: y - 4, animated: false }); }}>
      <View style={s.backdrop}>
        <Pressable style={{ flex: 1 }} onPress={onClose} />
        <View style={s.panel}>
          <View style={s.head}>
            <Text style={s.title}>{t('flTitle')}</Text>
            <Pressable onPress={onClose} style={s.x} hitSlop={10}><Sym n="close" size={15} /></Pressable>
          </View>
          <ScrollView ref={scroll} contentContainerStyle={{ paddingHorizontal: 18, paddingBottom: 12 }} keyboardShouldPersistTaps="handled">
            {mode === 'explore' && (
              <Sec first id="type" title={t('typeFilter')}>
                <View style={s.row}>
                  {[['apartment', '🏢', t('typeApartment')], ['studio', '🏠', t('typeStudio')], ['room', '🛏️', t('typeRoom')]].map(([k, ic, lb]) => (
                    <Chip key={k} on={f.types.includes(k)} icon={ic} label={lb} onPress={() => toggle('types', k)} />
                  ))}
                </View>
              </Sec>
            )}
            <Sec first={mode !== 'explore'} id="price" title={t('flPrice')}>
              <View style={{ flexDirection: 'row', gap: 10, marginBottom: 10 }}>
                {[['pmin', t('flMin'), '0'], ['pmax', t('flMax'), '∞']].map(([k, lb, ph]) => (
                  <View key={k} style={{ flex: 1 }}>
                    <Text style={s.small}>{lb}</Text>
                    <TextInput style={s.input} keyboardType="number-pad" value={f[k]} placeholder={ph} placeholderTextColor={C.muted}
                      onChangeText={(v) => set({ [k]: v.replace(/\D/g, '') })} cursorColor={C.green} />
                  </View>
                ))}
              </View>
              <View style={s.row}>{presets.map(([a, b, lb]) => <Chip key={lb} on={f.pmin === a && f.pmax === b} label={lb} onPress={() => set({ pmin: a, pmax: b })} />)}</View>
            </Sec>
            <Sec id="eq" title={t('amenities')}>
              <View style={s.row}>
                {EQ.map((e) => <Chip key={e[0]} on={f.eq.includes(e[0])} icon={e[1]} label={lang === 'fr' ? e[2] : e[3]} tag={e[4] ? t('flPop') : ''} onPress={() => toggle('eq', e[0])} />)}
              </View>
              <View style={s.tip}><Text style={s.tipTxt}>💡 {t('flTip')}</Text></View>
            </Sec>
            <Sec id="more" title={t('moreFilters')}>
              <Text style={[s.lbl, { marginTop: 0 }]}>{t('flBeds')}</Text>{nums('beds', [0, 1, 2, 3], '+')}
              <Text style={s.lbl}>{t('flBaths')}</Text>{nums('baths', [0, 1, 2], '+')}
              <Text style={s.lbl}>{t('flArea')}</Text>{nums('area', [0, 30, 60, 90], ' m²+')}
            </Sec>
            <Sec id="sort" title={t('flSortBy')}>
              <View style={s.row}>{[['rec', 'flS0'], ['p1', 'flS1'], ['p2', 'flS2'], ['ar', 'flS3']].map(([k, key]) => <Chip key={k} on={f.sort === k} label={t(key)} onPress={() => set({ sort: k })} />)}</View>
            </Sec>
          </ScrollView>
          <View style={s.foot}>
            <Pressable onPress={reset} style={s.clear}><Text style={s.clearTxt}>{t('flClear')}{cnt ? ` (${cnt})` : ''}</Text></Pressable>
            <Pressable onPress={onClose} disabled={!n} style={[s.go, !n && { backgroundColor: '#B7C2B9' }]}>
              <Text style={s.goTxt}>{n === 0 ? t('flGo0') : n === 1 ? t('flGo1') : t('flGo', { n })}</Text>
            </Pressable>
          </View>
        </View>
      </View>
    </Modal>
  );
}

const s = StyleSheet.create({
  backdrop: { flex: 1, backgroundColor: 'rgba(0,0,0,0.5)', justifyContent: 'flex-end' },
  panel: { height: '88.8%', backgroundColor: C.white, borderTopLeftRadius: 22, borderTopRightRadius: 22 },
  head: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', paddingHorizontal: 18, paddingTop: 16, paddingBottom: 10 },
  title: { fontSize: 19, fontWeight: '800', color: C.ink },
  x: { width: 34, height: 34, borderRadius: 17, backgroundColor: '#F0F4F0', alignItems: 'center', justifyContent: 'center' },
  sec: { paddingVertical: 14, borderTopWidth: 1, borderTopColor: C.line },
  h3: { fontSize: 15, fontWeight: '800', color: C.ink, marginBottom: 10 },
  row: { flexDirection: 'row', flexWrap: 'wrap', gap: 8 },
  chip: { flexDirection: 'row', alignItems: 'center', gap: 6, height: 38, paddingHorizontal: 13, borderRadius: 19, borderWidth: 1, borderColor: C.line, backgroundColor: C.white },
  chipOn: { backgroundColor: C.green, borderColor: C.green },
  chipTxt: { fontSize: 13.5, color: C.ink },
  tag: { backgroundColor: '#FFF1D6', borderRadius: 8, paddingHorizontal: 6, paddingVertical: 2 },
  tagTxt: { fontSize: 10, fontWeight: '700', color: '#8A5A00' },
  small: { fontSize: 12, color: C.muted },
  input: { height: 44, marginTop: 4, borderWidth: 1, borderColor: C.line, borderRadius: 12, paddingHorizontal: 12, fontSize: 15, color: C.ink },
  lbl: { fontSize: 13, fontWeight: '700', color: C.ink, marginTop: 10, marginBottom: 6 },
  tip: { backgroundColor: '#F1F9EE', borderRadius: 12, paddingVertical: 10, paddingHorizontal: 12, marginTop: 10 },
  tipTxt: { fontSize: 12.5, color: C.ink, lineHeight: 17.5 },
  foot: { flexDirection: 'row', gap: 10, paddingHorizontal: 18, paddingTop: 10, paddingBottom: 16, borderTopWidth: 1, borderTopColor: C.line },
  clear: { height: 50, paddingHorizontal: 18, borderRadius: 12, borderWidth: 1, borderColor: C.line, alignItems: 'center', justifyContent: 'center' },
  clearTxt: { fontSize: 14, fontWeight: '700', color: C.ink },
  go: { flex: 1, height: 50, borderRadius: 12, backgroundColor: C.green, alignItems: 'center', justifyContent: 'center' },
  goTxt: { color: C.white, fontSize: 15.5, fontWeight: '800' },
});
