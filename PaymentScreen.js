import React, { useEffect, useRef, useState } from 'react';
import { View, ScrollView, Pressable, StyleSheet, Linking, Animated, Easing } from 'react-native';
import { Text } from './Type';
import { CardIcon, Icon, Solid, Sym } from './Icons';
import { useI18n } from './i18n';
import { fmt } from './data';
import { C, BackButton, BrandMark, Pulse } from './ui';
import Shine from './Shine';
import { depositOf } from './trip';
import { WHATSAPP_NUMBER } from './config';
import { useAuth } from './auth';

const openWhatsApp = (text) => Linking.openURL(`https://wa.me/${WHATSAPP_NUMBER}?text=${encodeURIComponent(text)}`).catch(() => {});

// Arrow that slides forward and comes back, to invite the tap.
function MovingArrow() {
  const v = useRef(new Animated.Value(0)).current;
  useEffect(() => {
    const step = (toValue) => Animated.timing(v, { toValue, duration: 550, easing: Easing.inOut(Easing.ease), useNativeDriver: true });
    const loop = Animated.loop(Animated.sequence([step(1), step(0)]));
    loop.start();
    return () => loop.stop();
  }, []);
  return (
    <Animated.View style={{ transform: [{ translateX: v.interpolate({ inputRange: [0, 1], outputRange: [-3, 5] }) }] }}>
      <Sym n="arrow" size={19} color={C.white} bold />
    </Animated.View>
  );
}

// Stay summary + booking request. Nothing is paid here: the payment methods are only announced ("coming soon").
// The request stays "pending" until the Doumia team confirms it.
export default function PaymentScreen({ listing: l, payload, onBack, onSubmit, onNeedAuth }) {
  const { t } = useI18n();
  const { user } = useAuth();
  const [open, setOpen] = useState(false); // payment methods: closed at first
  const sent = useRef(false); // one request only, even if the button is tapped twice
  const { deposit, balance } = depositOf(payload.total, l.price);

  // Sends the request; App then shows the confirmation page. { whatsapp: true } also opens WhatsApp.
  const send = (opts) => {
    if (sent.current) return;
    sent.current = true;
    onSubmit?.(payload, opts);
  };
  // No account yet → create one first, then the request is sent.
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
          <View style={{ marginTop: 2 }}><Icon name="calendarCheck" size={30} color={C.greenDark} /></View>
          <View style={{ flex: 1 }}>
            <Text style={[s.noteT, { fontSize: 16 }]}>{t('payGuaranteeT')}</Text>
            <Text style={s.noteB}>{t('payGuaranteeB')}</Text>
          </View>
        </View>

        <View style={s.methods}>
          <Pressable onPress={() => setOpen(!open)} style={[s.mHead, open && s.mHeadOn]} accessibilityRole="button" accessibilityState={{ expanded: open }}>
            <View style={s.mIcon}><CardIcon color={C.green} /></View>
            <View style={{ flex: 1 }}>
              <Text style={s.mTitle}>{t('payChoose')}</Text>
              <Text style={s.mHint}>{t(open ? 'payOpen' : 'payList')}</Text>
            </View>
            <View style={open && { transform: [{ rotate: '180deg' }] }}><Icon name="chevDown" size={26} stroke={2.2} color={open ? C.greenDark : C.ink} /></View>
          </Pressable>
          {/* information only: these rows cannot be tapped */}
          {open && methods.map((m, i) => (
            <View key={m.k} style={[s.method, i > 0 && s.mLine]}>
              {m.tile}
              <View style={{ flex: 1 }}><Text style={s.mName}>{m.name}</Text><Text style={s.mSub}>{m.sub}</Text></View>
              <View style={s.soonPill}><Text style={s.soonTxt}>{t('paySoon')}</Text></View>
            </View>
          ))}
        </View>

        <View style={s.note}>
          <Icon name="info" size={26} color={C.greenDark} />
          <Text style={s.noteTxt}>{t('payNote')}</Text>
        </View>

        <View style={s.trust}>
          {[['shieldCheck', 'payT1'], ['assist', 'payT2'], ['bolt', 'payT3']].map(([ic, k], i) => (
            <View key={k} style={[s.trustCell, i > 0 && { borderLeftWidth: 1, borderLeftColor: C.line }]}>
              <Icon name={ic} size={24} color={C.green} /><Text style={s.trustTxt}>{t(k)}</Text>
            </View>
          ))}
        </View>
      </ScrollView>

      {/* always visible: outside the ScrollView, so nothing can hide behind it. App.js adds the safe area below. */}
      <View style={s.foot}>
        <View style={s.footRow}><Text style={s.footL}>{t('payDeposit')}</Text><Text style={s.footV}>{fmt(deposit)}</Text></View>
        <Pulse><Pressable onPress={finish} style={({ pressed }) => [s.wa, pressed && { opacity: 0.85 }]} accessibilityRole="button">
          <Solid name="whatsapp" size={32} />
          <View style={{ flexShrink: 1 }}>
            <Text style={s.waTxt}>{t('cfSend')}</Text>
            <Text style={s.waSub}>{t('cfSendSub')}</Text>
          </View>
          <MovingArrow />
          <Shine />
        </Pressable></Pulse>
      </View>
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
  methods: { borderWidth: 1, borderColor: C.line, borderRadius: 14, marginTop: 10, overflow: 'hidden' },
  mHead: { flexDirection: 'row', alignItems: 'center', gap: 10, minHeight: 64, paddingHorizontal: 12, paddingVertical: 9 },
  mHeadOn: { backgroundColor: C.mint },
  mIcon: { width: 38, alignItems: 'center' },
  mTitle: { fontSize: 15.5, fontWeight: '800', color: C.ink },
  mHint: { fontSize: 12.5, lineHeight: 16, color: C.ink, marginTop: 2 },
  method: { flexDirection: 'row', alignItems: 'center', gap: 10, minHeight: 58, marginHorizontal: 12, paddingVertical: 8 },
  mLine: { borderTopWidth: 1, borderTopColor: C.line },
  tile: { width: 46, height: 40, borderRadius: 10, flexDirection: 'row', alignItems: 'center', justifyContent: 'center' },
  mName: { fontSize: 15, fontWeight: '700', color: C.ink },
  mSub: { fontSize: 11.5, color: C.muted, lineHeight: 14.5 },
  soonPill: { backgroundColor: '#FFF1D6', borderRadius: 12, paddingHorizontal: 8, paddingVertical: 5, maxWidth: 78 },
  soonTxt: { fontSize: 11.5, fontWeight: '700', color: '#8A5A00', textAlign: 'center', lineHeight: 13.5 },
  note: { flexDirection: 'row', gap: 10, backgroundColor: '#F1F9EE', borderWidth: 1, borderColor: '#CFE4CA', borderRadius: 14, padding: 12, marginTop: 10 },
  noteT: { fontSize: 15.5, fontWeight: '700', color: C.greenDark },
  noteTxt: { flex: 1, fontSize: 13, lineHeight: 19, color: C.ink },
  noteB: { fontSize: 13, lineHeight: 19, color: C.ink, marginTop: 3 },
  foot: { paddingHorizontal: 14, paddingTop: 10, paddingBottom: 10, borderTopWidth: 1, borderTopColor: C.line, backgroundColor: C.white },
  footRow: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', gap: 10, paddingHorizontal: 4, marginBottom: 8 },
  footL: { flexShrink: 1, fontSize: 15, fontWeight: '800', color: C.ink },
  footV: { fontSize: 18, fontWeight: '800', color: C.greenDark },
  wa: { minHeight: 60, paddingVertical: 8, paddingHorizontal: 12, borderRadius: 14, backgroundColor: C.green, flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 10, overflow: 'hidden' },
  waTxt: { color: C.white, fontSize: 15.5, lineHeight: 20, fontWeight: '800' },
  waSub: { color: C.white, fontSize: 12, lineHeight: 16, marginTop: 1 },
  trust: { flexDirection: 'row', marginTop: 14, paddingTop: 12, borderTopWidth: 1, borderTopColor: C.line },
  trustCell: { flex: 1, alignItems: 'center', gap: 4, paddingHorizontal: 4 },
  trustTxt: { fontSize: 11, color: C.ink, textAlign: 'center' },
});
