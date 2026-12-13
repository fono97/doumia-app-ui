import React from 'react';
import { View, ScrollView, Pressable, StyleSheet } from 'react-native';
import { Text } from './Type';
import { useI18n } from './i18n';
import { C } from './ui';
import { useStore } from './store';
import { Empty, HomeLines, PageTop, PhotoRow } from './ReservationsScreen';

// Pages opened from the Profile menu: "Récemment consultés" and "Mes logements".
export function RecentScreen({ onBack, onOpen }) {
  const { t } = useI18n();
  const { recent } = useStore();
  return (
    <View style={{ flex: 1, backgroundColor: C.white }}>
      <PageTop title={t('mzRecent')} onBack={onBack} />
      <ScrollView contentContainerStyle={{ paddingHorizontal: 14, paddingBottom: 12, gap: 10 }} showsVerticalScrollIndicator={false}>
        {recent.map((l) => <PhotoRow key={l.id} l={l} onPress={() => onOpen?.(l, recent)}><HomeLines l={l} /></PhotoRow>)}
        {!recent.length && <Empty emoji="🕘" title={t('mzNoRec')} sub={t('mzNoRecSub')} />}
      </ScrollView>
    </View>
  );
}

// Owner's own listings. Empty until the backend returns listings submitted by this account.
export function MineScreen({ onBack, onAdd }) {
  const { t } = useI18n();
  return (
    <View style={{ flex: 1, backgroundColor: C.white }}>
      <PageTop title={t('mzMine')} onBack={onBack} />
      <View style={{ paddingHorizontal: 14 }}>
        <Empty emoji="🏠" title={t('mzNoMine')} sub={t('mzNoMineSub')} />
        <Pressable onPress={onAdd} style={s.cta}><Text style={s.ctaTxt}>{t('adGo')}</Text></Pressable>
      </View>
    </View>
  );
}

const s = StyleSheet.create({
  cta: { height: 50, borderRadius: 12, backgroundColor: C.green, alignItems: 'center', justifyContent: 'center', marginTop: 6 },
  ctaTxt: { color: C.white, fontSize: 16, fontWeight: '800' },
});
