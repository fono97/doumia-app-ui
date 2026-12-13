import React, { useState } from 'react';
import { View, ScrollView, Pressable, StyleSheet, Linking } from 'react-native';
import { Text } from './Type';
import { CardIcon, Icon, Solid, Sym } from './Icons';
import { useI18n } from './i18n';
import { fmt } from './data';
import { C, BackButton, BrandMark } from './ui';
import { rangeLabel } from './trip';
import { WHATSAPP_NUMBER } from './config';
import { useAuth } from './auth';

const openWhatsApp = (text) => Linking.openURL(`https://wa.me/${WHATSAPP_NUMBER}?text=${encodeURIComponent(text)}`).catch(() => {});

// Payment methods: all "coming soon" for now. The WhatsApp button lets the customer finish with support.
export default function PaymentScreen({ listing: l, payload, onBack, onSubmit, onNeedAuth }) {
  const { t, lang } = useI18n();
  const { user } = useAuth();
  const [toast, setToast] = useState(false);
  const soon = () => { setToast(true); setTimeout(() => setToast(false), 1800); };
  const titleKey = l.type === 'apartment' ? 'aptIn' : l.type === 'studio' ? 'studioIn' : 'roomIn';
  const title = l.sx != null && l.sx >= 0
    ? `${t(l.type === 'apartment' ? 'titleApt' : l.type === 'studio' ? 'titleStudio' : 'titleRoom')} ${t('sx' + l.sx)}`
    : t(titleKey, { q: l.quartier });
  const dates = rangeLabel(payload.checkIn, payload.checkOut, lang);
  const people = t(payload.guests === 1 ? 'payPeopleOne' : 'payPeople', { n: payload.guests });

  // deposit = 20 % of the total, at least one night (never more than the total)
  const deposit = Math.min(payload.total, Math.max(Math.round(payload.total * 0.2), l.price));
  const balance = payload.total - deposit;

  const send = () => {
    onSubmit?.({ ...payload, status: 'pending_payment', method: 'whatsapp_support' }); // <- save to your backend here
    openWhatsApp(t('payMsg', { t: title, d: dates, n: payload.nights, g: people, p: fmt(payload.total), a: fmt(deposit) }));
  };
  // No account yet → create one first, then the same action runs (reservation saved + WhatsApp opens).
  const finish = () => { if (!user) onNeedAuth?.(send); else send(); };

  const methods = [
    { k: 'om', name: t('payOM'), sub: t('payS0'), tile: <View style={[s.tile, { backgroundColor: '#FF7900' }]}><Sym n="om1" size={15} color={C.white} bold /><Sym n="om2" size={15} color={C.white} bold /></View> },
    { k: 'mtn', name: t('payMTN'), sub: t('payS1'), tile: <View style={[s.tile, { backgroundColor: '#FFCC00' }]}><Text style={{ fontWeight: '800', color: '#111', fontSize: 13 }}>MTN</Text></View> },
    { k: 'pp', name: t('payPP'), sub: t('payS2'), tile: <View style={[s.tile, { backgroundColor: '#003087' }]}><Text style={{ fontWeight: '800', color: C.white, fontSize: 13 }}>P</Text></View> },
    { k: 'cc', name: t('payCC'), sub: t('payS3'), tile: <View style={[s.tile, { backgroundColor: C.mint }]}><CardIcon color={C.green} /></View> },
  ];

  return (
    <View style={{ flex: 1, backgroundColor: C.white }}>
      <View style={s.top}>
        <BackButton onPress={onBack} size={34} />
        <View style={{ flex: 1 }}><BrandMark house={[30, 27]} logoH={19} tag={9.5} tagWeight="700" gap={6} tagGap={1} /></View>
        <Pressable onPress={() => openWhatsApp(t('paySupportMsg'))} style={s.support}>
          <Icon name="headset" size={20} color={C.greenDark} /><Text style={s.supportTxt}>{t('paySupport')}</Text>
        </Pressable>
      </View>

      <ScrollView contentContainerStyle={{ paddingHorizontal: 14, paddingTop: 2, paddingBottom: 18 }} showsVerticalScrollIndicator={false}>
        {/* summary */}
        <View style={s.card}>
          <Text style={s.recap}>{t('payRecap')}</Text>
          <View style={s.line2}><Text style={s.lTxt}>{t('payPerNight')}</Text><Text style={s.lVal}>{fmt(l.price)}</Text></View>
          <View style={s.line2}><Text style={s.lTxt}>{t('payNights')}</Text><Text style={s.lVal}>{payload.nights}</Text></View>
          <View style={s.total}><Text style={s.totalL}>{t('payTotalStay')}</Text><Text style={s.totalV}>{fmt(payload.total)}</Text></View>

          <View style={s.dep}>
            <View style={s.depIc}><Icon name="shieldCheck" size={30} color={C.greenDark} /></View>
            <View style={{ flex: 1 }}>
              <Text style={s.depT}>{t('payDeposit')}</Text>
              <Text style={s.depV}>{fmt(deposit)}</Text>
              <Text style={s.depN}>{t('payDepositNote')}</Text>
            </View>
          </View>
          <View style={[s.line2, { paddingTop: 10, paddingBottom: 2 }]}><Text style={[s.lTxt, { fontSize: 15 }]}>{t('payBalance')}</Text><Text style={[s.lVal, { fontSize: 16 }]}>{fmt(balance)}</Text></View>
        </View>

        <View style={s.guar}>
          <View style={{ marginTop: 2 }}><Icon name="calendar" size={30} color={C.greenDark} /></View>
          <View style={{ flex: 1 }}>
            <Text style={[s.noteT, { fontSize: 16 }]}>{t('payGuaranteeT')}</Text>
            <Text style={s.noteB}>{t('payGuaranteeB')}</Text>
          </View>
        </View>

        <Text style={s.h2}>{t('payChoose')}</Text>
        {methods.map((m) => (
          <Pressable key={m.k} onPress={soon} style={s.method}>
            <View style={s.radio} />
            {m.tile}
            <View style={{ flex: 1 }}><Text style={s.mName}>{m.name}</Text><Text style={s.mSub}>{m.sub}</Text></View>
            <View style={s.soonPill}><Text style={s.soonTxt}>{t('paySoon')}</Text></View>
          </Pressable>
        ))}

        <View style={s.note}>
          <Icon name="info" size={26} color={C.greenDark} />
          <View style={{ flex: 1 }}>
            <Text style={s.noteT}>{t('payNoteTitle')}</Text>
            <Text style={s.noteB}>{t('payNote')}</Text>
          </View>
        </View>

        <Pressable onPress={finish} style={s.wa}>
          <Solid name="whatsapp" size={24} />
          <View style={{ flexShrink: 1 }}><Text style={s.waTxt}>{t('payWA')}</Text><Text style={s.waSub}>{t('payWB')}</Text></View>
          <Sym n="arrow" size={20} color={C.white} bold />
        </Pressable>

        <View style={s.trust}>
          {[['shieldCheck', 'payT1'], ['assist', 'payT2'], ['bolt', 'payT3']].map(([ic, k], i) => (
            <View key={k} style={[s.trustCell, i > 0 && { borderLeftWidth: 1, borderLeftColor: C.line }]}>
              <Icon name={ic} size={24} color={C.green} /><Text style={s.trustTxt}>{t(k)}</Text>
            </View>
          ))}
        </View>
      </ScrollView>

      {toast && <View style={s.toast} pointerEvents="none"><Text style={{ color: C.white, fontSize: 13 }}>{t('paySoon')}</Text></View>}
    </View>
  );
}

const s = StyleSheet.create({
  top: { flexDirection: 'row', alignItems: 'center', gap: 8, paddingHorizontal: 14, paddingTop: 10, paddingBottom: 4 },
  support: { flexDirection: 'row', alignItems: 'center', gap: 6, height: 38, paddingHorizontal: 12, borderRadius: 19, borderWidth: 1.5, borderColor: C.line, backgroundColor: C.white, elevation: 2, shadowColor: '#000', shadowOpacity: 0.08, shadowRadius: 3, shadowOffset: { width: 0, height: 2 } },
  supportTxt: { color: C.greenDark, fontWeight: '700', fontSize: 14 },
  card: { borderWidth: 1, borderColor: C.line, borderRadius: 16, padding: 10 },
  line2: { flexDirection: 'row', justifyContent: 'space-between', paddingHorizontal: 4, paddingTop: 7 },
  lTxt: { fontSize: 14, color: C.ink },
  lVal: { fontSize: 14, fontWeight: '700', color: C.ink },
  total: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginTop: 10, paddingTop: 10, paddingHorizontal: 4, borderTopWidth: 1, borderTopColor: C.line },
  recap: { fontSize: 20, fontWeight: '800', color: C.ink, marginHorizontal: 4, marginVertical: 2 },
  dep: { flexDirection: 'row', alignItems: 'center', gap: 12, backgroundColor: '#E4F2DF', borderRadius: 14, padding: 12, marginTop: 12, marginBottom: 4 },
  depIc: { width: 50, height: 50, borderRadius: 25, backgroundColor: '#D3E8CC', alignItems: 'center', justifyContent: 'center' },
  depT: { fontSize: 15.5, fontWeight: '700', color: C.greenDark },
  depV: { fontSize: 28, fontWeight: '800', color: C.greenDark },
  depN: { fontSize: 12.5, color: C.ink, lineHeight: 17, marginTop: 2 },
  guar: { flexDirection: 'row', gap: 12, backgroundColor: '#FFF6E3', borderRadius: 14, padding: 12, marginTop: 10 },
  totalL: { fontSize: 15.5, fontWeight: '800', color: C.ink },
  totalV: { fontSize: 17, fontWeight: '800', color: C.greenDark },
  h2: { fontSize: 18, fontWeight: '800', color: C.ink, marginTop: 16, marginBottom: 8 },
  method: { flexDirection: 'row', alignItems: 'center', gap: 10, minHeight: 56, paddingHorizontal: 10, paddingVertical: 6, borderWidth: 1, borderColor: C.line, borderRadius: 14, marginBottom: 8 },
  radio: { width: 22, height: 22, borderRadius: 11, borderWidth: 1.5, borderColor: '#B8C0BA' },
  tile: { width: 46, height: 40, borderRadius: 10, flexDirection: 'row', alignItems: 'center', justifyContent: 'center' },
  mName: { fontSize: 15, fontWeight: '700', color: C.ink },
  mSub: { fontSize: 11.5, color: C.muted, lineHeight: 14.5 },
  soonPill: { backgroundColor: '#FFF1D6', borderRadius: 12, paddingHorizontal: 8, paddingVertical: 5, maxWidth: 78 },
  soonTxt: { fontSize: 11.5, fontWeight: '700', color: '#8A5A00', textAlign: 'center', lineHeight: 13.5 },
  note: { flexDirection: 'row', gap: 10, backgroundColor: '#F1F9EE', borderWidth: 1, borderColor: '#CFE4CA', borderRadius: 14, padding: 12, marginTop: 6 },
  noteT: { fontSize: 15.5, fontWeight: '700', color: C.greenDark },
  noteB: { fontSize: 13, lineHeight: 19, color: C.ink, marginTop: 3 },
  wa: { minHeight: 60, paddingVertical: 6, paddingHorizontal: 14, borderRadius: 14, backgroundColor: C.green, flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 8, marginTop: 14, elevation: 3, shadowColor: C.green, shadowOpacity: 0.3, shadowRadius: 4, shadowOffset: { width: 0, height: 3 } },
  waSub: { color: C.white, fontSize: 11.5, lineHeight: 14.5, fontWeight: '600', opacity: 0.92 },
  waTxt: { color: C.white, fontSize: 14.5, lineHeight: 18, fontWeight: '800' },
  trust: { flexDirection: 'row', marginTop: 14, paddingTop: 12, borderTopWidth: 1, borderTopColor: C.line },
  trustCell: { flex: 1, alignItems: 'center', gap: 4, paddingHorizontal: 4 },
  trustTxt: { fontSize: 11, color: C.ink, textAlign: 'center' },
  toast: { position: 'absolute', alignSelf: 'center', bottom: 90, backgroundColor: 'rgba(0,0,0,0.82)', paddingHorizontal: 14, paddingVertical: 8, borderRadius: 14 },
});
