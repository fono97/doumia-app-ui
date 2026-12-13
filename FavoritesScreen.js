import React from 'react';
import { View, ScrollView, Pressable } from 'react-native';
import { Sym } from './Icons';
import { useI18n } from './i18n';
import { C } from './ui';
import { useStore } from './store';
import { Empty, HomeLines, PageTop, PhotoRow } from './ReservationsScreen';

// "Mes favoris": the homes the customer saved with the heart.
export default function FavoritesScreen({ onBack, onOpen }) {
  const { t } = useI18n();
  const { favList, toggleFav } = useStore();
  return (
    <View style={{ flex: 1, backgroundColor: C.white }}>
      <PageTop title={t('mzFavs')} onBack={onBack} />
      <ScrollView contentContainerStyle={{ paddingHorizontal: 14, paddingBottom: 12, gap: 10 }} showsVerticalScrollIndicator={false}>
        {favList.map((l) => (
          <PhotoRow
            key={l.id} l={l} onPress={() => onOpen?.(l, favList)}
            right={(
              <Pressable onPress={() => toggleFav(l)} hitSlop={10} style={{ width: 36, height: 36, alignItems: 'center', justifyContent: 'center' }}>
                <Sym n="heart" size={26} color={C.green} />
              </Pressable>
            )}
          >
            <HomeLines l={l} />
          </PhotoRow>
        ))}
        {!favList.length && <Empty emoji="🤍" title={t('mzNoFavs')} sub={t('mzNoFavsSub')} />}
      </ScrollView>
    </View>
  );
}
