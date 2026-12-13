import React, { useState } from 'react';
import { View, ScrollView, Pressable, StyleSheet } from 'react-native';
import { Text } from './Type';
import { Icon, Sym } from './Icons';
import { useI18n, WEEKDAYS, MONTHS } from './i18n';
import { C } from './ui';
import { key, toDate, nightsBetween, TODAY, dateLabel } from './trip';

function TopBar({ title, onClose, onClear }) {
  const { t } = useI18n();
  return (
    <View style={s.top}>
      <Pressable onPress={onClose} hitSlop={12} style={s.topSide} accessibilityLabel={t('close')}>
        <Sym n="close" size={24} />
      </Pressable>
      <Text style={s.topTitle}>{title}</Text>
      <Pressable onPress={onClear} hitSlop={12} style={[s.topSide, { alignItems: 'flex-end' }]}>
        <Text style={s.clear}>{t('clear')}</Text>
      </Pressable>
    </View>
  );
}

const DateBox = ({ label, value, placeholder, active, onPress }) => (
  <Pressable onPress={onPress} style={[s.box, !!value && s.boxFilled, active && s.boxActive]}>
    <Text style={s.cal}>📅</Text>
    <View>
      <Text style={s.boxLabel}>{label}</Text>
      <Text style={[s.boxValue, !value && { fontWeight: '400' }]}>{value || placeholder}</Text>
    </View>
  </Pressable>
);

// ---- Step 1: arrival / departure -------------------------------------------
export function DatesScreen({ start: s0, end: e0, blocked, onApply, onClose }) {
  const { t, lang } = useI18n();
  const [start, setStart] = useState(s0 || null);
  const [end, setEnd] = useState(e0 || null);
  const [focus, setFocus] = useState(s0 && !e0 ? 'end' : 'start');
  const seed = start ? toDate(start) : new Date();
  const [view, setView] = useState({ y: seed.getFullYear(), m: seed.getMonth() });

  const first = (new Date(view.y, view.m, 1).getDay() + 6) % 7; // Monday first
  const days = new Date(view.y, view.m + 1, 0).getDate();
  const prevDays = new Date(view.y, view.m, 0).getDate();
  const cells = [...Array.from({ length: first }, (_, i) => -(prevDays - first + 1 + i)), ...Array.from({ length: days }, (_, i) => i + 1)];
  while (cells.length % 7) cells.push(0);
  const rows = Array.from({ length: cells.length / 7 }, (_, r) => cells.slice(r * 7, r * 7 + 7));
  const move = (n) => setView(({ y, m }) => { const d = new Date(y, m + n, 1); return { y: d.getFullYear(), m: d.getMonth() }; });

  const pick = (k) => {
    if (!start || focus === 'start' || end) { setStart(k); setEnd(null); setFocus('end'); return; }
    if (k > start) {
      const clash = [...blocked].some((b) => b > start && b < k);
      if (clash) { setStart(k); setEnd(null); } else setEnd(k);
    } else { setStart(k); setEnd(null); }
  };
  const clear = () => { setStart(null); setEnd(null); setFocus('start'); };
  const nights = start && end ? nightsBetween(start, end) : 0;
  const complete = nights > 0;

  return (
    <View style={s.screen}>
      <TopBar title={t('dates')} onClose={onClose} onClear={clear} />
      <ScrollView contentContainerStyle={{ paddingHorizontal: 14, paddingBottom: 12 }} showsVerticalScrollIndicator={false}>
        <Text style={s.hint}>{t('datesHint')}</Text>

        <View style={s.boxes}>
          <DateBox label={t('arrival')} value={start && dateLabel(start, lang)} placeholder={t('choose')}
            active={!complete && focus === 'start'} onPress={() => setFocus('start')} />
          <DateBox label={t('departure')} value={end && dateLabel(end, lang)} placeholder={t('choose')}
            active={!!start && !end} onPress={() => { if (start) { setEnd(null); setFocus('end'); } }} />
        </View>

        <View style={s.monthRow}>
          <Pressable onPress={() => move(-1)} hitSlop={10}><Sym n="left" size={22} /></Pressable>
          <Text style={s.month}>{MONTHS[lang][view.m]} {view.y}</Text>
          <Pressable onPress={() => move(1)} hitSlop={10}><Sym n="right" size={22} /></Pressable>
        </View>
        <View style={s.week}>{WEEKDAYS[lang].map((w) => <Text key={w} style={s.wd}>{w}</Text>)}</View>

        {rows.map((row, r) => (
          <View key={r} style={s.week}>
            {row.map((d, c) => {
              if (!d) return <View key={c} style={s.cell} />;
              if (d < 0) return <View key={c} style={s.cell}><Text style={[s.day, s.dayDis]}>{-d}</Text></View>;
              const k = key(view.y, view.m, d);
              const dis = k < TODAY || blocked.has(k);
              const isS = k === start, isE = k === end;
              const inR = !!start && !!end && k > start && k < end;
              const band = inR || (isS && !!end) || (isE && !!start);
              const dark = isE || (isS && !end);
              return (
                <Pressable key={c} disabled={dis} onPress={() => pick(k)} style={s.cell}>
                  {band && (
                    <View style={[s.band, {
                      borderTopLeftRadius: isS || c === 0 ? 17 : 0, borderBottomLeftRadius: isS || c === 0 ? 17 : 0,
                      borderTopRightRadius: isE || c === 6 ? 17 : 0, borderBottomRightRadius: isE || c === 6 ? 17 : 0,
                    }]} />
                  )}
                  {dark && <View style={s.dark} />}
                  <Text style={[s.day, dis && s.dayDis, (isS || isE || inR) && !dis && s.dayStrong, dark && s.dayDark]}>{d}</Text>
                </Pressable>
              );
            })}
          </View>
        ))}
      </ScrollView>

      <View style={s.bottom}>
        <View style={s.infoBar}>
          {complete ? (
            <>
              <Text style={s.infoEmoji}>🛏️</Text>
              <View style={{ flex: 1 }}>
                <Text style={s.nightsTxt}>{t('nightsSel', { n: nights })}</Text>
                <Text style={s.fromTo}>{t('fromTo', { a: dateLabel(start, lang), b: dateLabel(end, lang) })}</Text>
              </View>
            </>
          ) : (
            <>
              <Text style={s.infoEmoji}>📅</Text>
              <Text style={s.infoTxt}>{start ? t('hintDepart') : t('hintPick')}</Text>
            </>
          )}
        </View>
        <Pressable disabled={!complete} onPress={() => onApply(start, end)} style={[s.apply, !complete && s.applyOff]}>
          <Text style={s.applyTxt}>{t('applyDates')}</Text>
        </Pressable>
      </View>
    </View>
  );
}

// ---- Step 2: number of guests (opens automatically after the dates) ---------
export function GuestsScreen({ value, max, onApply, onClose }) {
  const { t } = useI18n();
  const [n, setN] = useState(Math.min(value || 2, max));
  return (
    <View style={s.screen}>
      <TopBar title={t('guests')} onClose={onClose} onClear={() => setN(1)} />
      <View style={{ flex: 1, paddingHorizontal: 14 }}>
        <Text style={s.hint}>{t('guestsHint')}</Text>
        <View style={s.gRow}>
          <Icon name="people" size={22} stroke={2} />
          <View style={{ flex: 1 }}>
            <Text style={s.gLabel}>{t('guests')}</Text>
            <Text style={s.gValue}>{t(n === 1 ? 'guestOne' : 'guestsValue', { n })}</Text>
          </View>
          <View style={{ flexDirection: 'row', gap: 8 }}>
          <Pressable onPress={() => setN((v) => Math.max(1, v - 1))} style={[s.stepBtn, n <= 1 && { opacity: 0.4 }]}>
            <Sym n="minus" size={20} color={C.greenDark} />
          </Pressable>
          <Pressable onPress={() => setN((v) => Math.min(max, v + 1))} style={[s.stepBtn, n >= max && { opacity: 0.4 }]}>
            <Sym n="plus" size={20} color={C.greenDark} />
          </Pressable>
          </View>
        </View>
        <Text style={s.gMax}>{t('maxGuests', { n: max })}</Text>
        <Text style={s.gNote}>{t('bookInfo')}</Text>
      </View>
      <View style={s.bottom}>
        <Pressable onPress={() => onApply(n)} style={s.apply}><Text style={s.applyTxt}>{t('confirm')}</Text></Pressable>
      </View>
    </View>
  );
}

const s = StyleSheet.create({
  screen: { flex: 1, backgroundColor: C.white },
  top: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', paddingHorizontal: 16, paddingTop: 8, paddingBottom: 8 },
  topSide: { width: 80 },
  topTitle: { fontSize: 18, fontWeight: '800', color: C.ink },
  clear: { color: C.green, fontSize: 14, fontWeight: '800' },
  hint: { fontSize: 13, color: C.muted, lineHeight: 18, marginTop: 2 },

  boxes: { flexDirection: 'row', gap: 8, marginTop: 12 },
  box: { flex: 1, flexDirection: 'row', alignItems: 'center', gap: 8, minHeight: 44, paddingHorizontal: 10, borderRadius: 12, backgroundColor: '#F3F4F3', borderWidth: 1.5, borderColor: 'transparent' },
  boxFilled: { backgroundColor: '#E4F2E0' },
  boxActive: { backgroundColor: '#E4F2E0', borderColor: C.green },
  cal: { fontSize: 21, width: 24, textAlign: 'center' },
  boxLabel: { fontSize: 10, color: C.ink },
  boxValue: { fontSize: 13.5, lineHeight: 17, fontWeight: '800', color: C.ink },

  monthRow: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', marginTop: 14, paddingHorizontal: 10 },
  month: { fontSize: 15, fontWeight: '700', color: C.ink },
  week: { flexDirection: 'row', marginTop: 2 },
  wd: { width: '14.285%', textAlign: 'center', fontSize: 12, color: C.muted, marginTop: 9, marginBottom: 2 },
  cell: { width: '14.285%', height: 34, alignItems: 'center', justifyContent: 'center' },
  band: { position: 'absolute', top: 0, bottom: 0, left: 0, right: 0, backgroundColor: '#CDEDC8' },
  dark: { position: 'absolute', width: 32, height: 32, borderRadius: 16, backgroundColor: C.greenDark },
  day: { fontSize: 14, color: C.ink },
  dayDis: { color: '#B5BCB7' },
  dayStrong: { fontWeight: '800', color: C.greenDark },
  dayDark: { color: C.white, fontWeight: '800' },

  bottom: { paddingHorizontal: 14, paddingTop: 10, paddingBottom: 24, gap: 10, borderTopWidth: 1, borderTopColor: C.line },
  infoBar: { flexDirection: 'row', alignItems: 'center', gap: 10, minHeight: 50, backgroundColor: '#EAF5E6', borderRadius: 14, paddingVertical: 10, paddingHorizontal: 12 },
  infoEmoji: { fontSize: 12.5, width: 16 },
  infoTxt: { flex: 1, fontSize: 12.5, color: C.ink },
  nightsTxt: { fontSize: 14, fontWeight: '700', color: C.greenDark },
  fromTo: { fontSize: 12.5, color: C.ink },
  apply: { height: 44, borderRadius: 12, backgroundColor: C.green, alignItems: 'center', justifyContent: 'center' },
  applyOff: { backgroundColor: '#B7B7B7' },
  applyTxt: { color: C.white, fontSize: 15, fontWeight: '800' },

  gRow: { flexDirection: 'row', alignItems: 'center', gap: 12, minHeight: 50, paddingHorizontal: 12, paddingVertical: 8, borderRadius: 14, borderWidth: 1, borderColor: C.line, marginTop: 14 },
  gLabel: { fontSize: 12, fontWeight: '700', color: C.ink },
  gValue: { fontSize: 14, fontWeight: '800', color: C.ink },
  stepBtn: { width: 32, height: 32, borderRadius: 16, backgroundColor: '#E4F2E0', alignItems: 'center', justifyContent: 'center' },
  gMax: { fontSize: 12.5, color: C.muted, marginTop: 8, marginBottom: 14, marginHorizontal: 2 },
  gNote: { fontSize: 12.5, lineHeight: 17, color: C.muted, marginHorizontal: 2 },
});
