import React, { useState, useRef, useEffect, useCallback } from 'react';
import { View, Pressable, FlatList, ScrollView, StyleSheet, useWindowDimensions, Modal, Share, Linking, Animated } from 'react-native';
import { Text } from './Type';
import { Fade, GoogleMaps, Icon, Shield, Solid, Sym } from './Icons';
import * as Clipboard from 'expo-clipboard';
import { useVideoPlayer, VideoView } from 'expo-video';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { useI18n } from './i18n';
import { FILL, FULL, Pic } from './Art';
import { fmt, listingTitle } from './data';
import { C, Watermark } from './ui';
import { DEFAULT_VIDEOS, DEFAULT_PHOTOS } from './ListingDetailScreen';
import { useStore } from './store';
import { SHARE_BASE } from './config';

const LIKES = { '1': 126, '2': 98, '3': 54, '4': 31 };
let hintShown = false; // show the swipe hints only the first time

const mediaOf = (l) => [
  ...(l.videos || DEFAULT_VIDEOS).map((v) => ({ ...v, type: 'video' })),
  ...(l.photos || DEFAULT_PHOTOS).map((p) => ({ ...p, type: 'photo' })),
];

// Thin white arrow of the swipe instructions.
const TURN = { left: '0deg', up: '90deg', right: '180deg', down: '270deg' };
const Arrow = ({ to, size = 22 }) => <Icon name="back" size={size} color={C.white} stroke={2.2} style={{ transform: [{ rotate: TURN[to] }] }} />;
const HINT_H = 30; // height of the instruction under the thumbnails

// One slide. Real video plays (and loops) only while its page + slide are the visible ones; tap = pause / play.
function Slide({ item, active, width, height }) {
  const { t } = useI18n();
  const player = useVideoPlayer(item.type === 'video' ? item.src ?? null : null, (p) => { p.loop = true; });
  const [paused, setPaused] = useState(false);
  useEffect(() => {
    if (item.type !== 'video' || !item.src) return;
    if (active) { player.muted = false; player.play(); setPaused(false); } else player.pause();
  }, [active]);
  const toggle = () => {
    if (item.type !== 'video' || !item.src) return;
    if (player.playing) { player.pause(); setPaused(true); } else { player.play(); setPaused(false); }
  };
  return (
    <Pressable onPress={toggle} style={{ width, height, backgroundColor: '#161c17' }}>
      {item.type === 'video' && item.src
        ? <View style={FILL}><VideoView player={player} style={FULL} contentFit="cover" nativeControls={false} /></View>
        : <Pic image={item.image} room={item.room} art={item.art} style={FILL} />}
      {item.type === 'video' && !item.src && <Text style={s.soon}>{t('videoSoon')}</Text>}
      {paused && <View style={s.pauseBtn} pointerEvents="none"><Sym n="play" size={24} color={C.white} /></View>}
    </Pressable>
  );
}

function Reel({ l, active, width, height, pageIdx, pageCount, onUp, onDown, onDetails, onClose, onInteract, hintH, hintV, onSeeFavs }) {
  const { t } = useI18n();
  const { isFav, toggleFav, isLiked, toggleLike } = useStore();
  const saved = isFav(l); // Favoris (bookmark) -> Mes favoris in the profile
  const liked = isLiked(l); // heart = like only
  const pop = useRef(new Animated.Value(1)).current;
  const popFav = useRef(new Animated.Value(1)).current;
  const [railY, setRailY] = useState(height);
  // The instructions fade away; the thumbnails and the buttons on the right then slide down into the free space.
  const rowH = useRef(new Animated.Value(hintH ? HINT_H : 0)).current;
  const colV = useRef(new Animated.Value(hintV ? 1 : 0)).current;
  useEffect(() => { Animated.timing(rowH, { toValue: hintH ? HINT_H : 0, duration: 350, useNativeDriver: false }).start(); }, [hintH]);
  useEffect(() => { Animated.timing(colV, { toValue: hintV ? 1 : 0, duration: 350, useNativeDriver: true }).start(); }, [hintV]);
  const [favToast, setFavToast] = useState(false);
  const bounce = (v) => Animated.sequence([Animated.timing(v, { toValue: 1.4, duration: 150, useNativeDriver: true }), Animated.spring(v, { toValue: 1, friction: 4, useNativeDriver: true })]).start();
  const onLike = () => { toggleLike(l); if (!liked) bounce(pop); };
  const onSave = () => { // TikTok-style bookmark: the icon pops and a toast offers to open "Mes favoris"
    toggleFav(l);
    if (!saved) { bounce(popFav); setFavToast(true); setTimeout(() => setFavToast(false), 2800); }
  };
  const insets = useSafeAreaInsets();
  const items = mediaOf(l);
  const [k, setK] = useState(0);
  const list = useRef(null);
  const thumbs = useRef(null);
  const goTo = (n) => {
    const i = Math.max(0, Math.min(items.length - 1, n));
    list.current?.scrollToIndex({ index: i, animated: true });
    setK(i); onInteract();
    thumbs.current?.scrollTo({ x: Math.max(0, i * 50 - width / 2 + 25), animated: true });
  };
  const cur = items[k];
  const likeCount = (LIKES[l.id] || 20) + (liked ? 1 : 0);
  const [shareOpen, setShareOpen] = useState(false);
  const [copied, setCopied] = useState(false);
  const name = listingTitle(l, t);
  const link = `${SHARE_BASE}${l.id}`;
  const msg = t('rlMsg', { t: name, q: l.quartier, p: String(l.price).replace(/\B(?=(\d{3})+(?!\d))/g, ' ') }) + ' ' + link;
  const open = (url) => { setShareOpen(false); Linking.openURL(url).catch(() => {}); };

  return (
    <View style={{ width, height, backgroundColor: '#000' }}>
      <FlatList
        ref={list} data={items} horizontal pagingEnabled showsHorizontalScrollIndicator={false}
        keyExtractor={(_, i) => String(i)}
        getItemLayout={(_, i) => ({ length: width, offset: width * i, index: i })}
        onScrollBeginDrag={onInteract}
        onMomentumScrollEnd={(e) => {
          const i = Math.round(e.nativeEvent.contentOffset.x / width);
          setK(i);
          thumbs.current?.scrollTo({ x: Math.max(0, i * 50 - width / 2 + 25), animated: true });
        }}
        renderItem={({ item, index }) => <Slide item={item} active={active && index === k} width={width} height={height} />}
      />

      {/* dark top and bottom so the white texts stay readable */}
      <Fade from={[0, 0]} to={[1, 0]} stops={[[0.68, '#000', 0], [1, '#000', 0.4]]} />
      <Fade stops={[[0, '#000', 0.45], [0.22, '#000', 0], [0.48, '#000', 0], [1, '#000', 0.85]]} />

      {/* top: back + Vidéo|Photo pill + counter */}
      <View style={[s.top, { paddingTop: insets.top + 14 }]} pointerEvents="box-none">
        <Pressable onPress={onClose} style={s.roundDark} hitSlop={10}><Sym n="left" size={26} color={C.white} /></Pressable>
        <View style={s.pill}>
          <View style={s.pillTag}><Text style={s.pillTagTxt}>{t(cur.type === 'video' ? 'rlVid' : 'rlPho')}</Text></View>
          <Text style={s.pillCount}>{k + 1} / {items.length}</Text>
        </View>
        <View style={{ width: 38 }} />
      </View>

      {cur.type === 'video' && cur.src && <Watermark width={78} pos={{ top: insets.top + 24, right: 12 }} />}

      {/* first visit only: how to reach the other homes */}
      <Animated.View style={[s.hintCol, { top: insets.top + 60, opacity: colV, pointerEvents: 'none' }]} aria-hidden={!hintV}>
        <Arrow to="up" /><Text style={s.hintTxt}>{t('rlUp')}</Text>
        {/* only when there is enough room above the heart */}
        {railY - insets.top > 275 && (
          <>
            <View style={s.hintDots}>{[0, 1, 2].map((i) => <View key={i} style={s.hintDot} />)}</View>
            <Text style={s.hintTxt}>{t('rlDown')}</Text><Arrow to="down" />
          </>
        )}
      </Animated.View>

      {favToast && (
        <View style={s.favToast} pointerEvents="box-none">
          <Text style={s.favToastTxt}>♥ {t('fvAdd')}</Text>
          <Pressable onPress={onSeeFavs} style={s.favToastBtn} hitSlop={8}><Text style={s.favToastBtnTxt}>{t('fvSee')}</Text></Pressable>
        </View>
      )}

      {/* right side: like / favourites / share */}
      <Animated.View style={[s.rail, { bottom: Animated.add(rowH, insets.bottom + 246) }]} pointerEvents="box-none" onLayout={(e) => setRailY(e.nativeEvent.layout.y)}>
        <Pressable onPress={onLike} style={s.act} hitSlop={6}>
          <Animated.View style={[s.icoShadow, { transform: [{ scale: pop }] }]}><Solid name="heart" size={34} outline={!liked} color={liked ? '#FF2D55' : C.white} /></Animated.View>
          <Text style={s.actTxt}>{likeCount}</Text>
        </Pressable>
        <Pressable onPress={onSave} style={s.act} hitSlop={6}>
          <Animated.View style={[s.icoShadow, { transform: [{ scale: popFav }] }]}><Solid name="bookmark" size={34} color={saved ? '#FFC83D' : C.white} /></Animated.View>
          <Text style={s.actTxt}>{t('rlFav')}</Text>
        </Pressable>
        <Pressable onPress={() => setShareOpen(true)} style={s.act} hitSlop={6}>
          <Solid name="share" size={34} />
          <Text style={s.actTxt}>{t('rlShare')}</Text>
        </Pressable>
      </Animated.View>

      {/* bottom: thumbs + info + CTA */}
      <View style={[s.bottom, { paddingBottom: insets.bottom + 16 }]} pointerEvents="box-none">
        <ScrollView ref={thumbs} horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={{ gap: 6, paddingTop: 3, paddingBottom: 8, paddingHorizontal: 1 }}>
          {items.map((it, i) => (
            <Pressable key={i} onPress={() => goTo(i)} style={[s.thumb, i === k && s.thumbOn]}>
              <Pic image={it.image} room={it.room} art={it.art} style={FILL} />
              {it.type === 'video' && <View style={s.thumbPlay}><Sym n="play" size={14} color={C.white} /></View>}
            </Pressable>
          ))}
        </ScrollView>
        <Animated.View style={[s.hintRow, { height: rowH, opacity: rowH.interpolate({ inputRange: [0, HINT_H], outputRange: [0, 1] }) }]} aria-hidden={!hintH}>
          <Arrow to="left" size={19} /><Text style={[s.hintTxt, { flex: 1, fontWeight: '400', fontSize: Math.min(12, (width - 78) / 29) }]} numberOfLines={1} adjustsFontSizeToFit>{t('rlLr')}</Text><Arrow to="right" size={19} />
        </Animated.View>
        <View style={s.ver}>
          <View style={s.verPill}><Text style={s.verTxt}>{t('verified')}</Text></View>
          <View style={s.verSeal}><Shield size={30} /></View>
        </View>
        {/* screen readers: previous / next home without swiping */}
        <Text
          style={s.title}
          accessibilityActions={[pageIdx < pageCount - 1 && { name: 'next', label: t('rlNext') }, pageIdx > 0 && { name: 'prev', label: t('rlPrev') }].filter(Boolean)}
          onAccessibilityAction={(e) => (e.nativeEvent.actionName === 'next' ? onDown() : onUp())}
        >
          {listingTitle(l, t)}
        </Text>
        <Pressable onPress={() => open(`https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(`${l.quartier}, Douala, Cameroun`)}`)} hitSlop={6} style={s.locRow} accessibilityRole="link">
          <GoogleMaps size={22} /><Text style={s.loc}>{l.quartier}, Douala</Text>
        </Pressable>
        <Text style={s.price}>{fmt(l.price)} / {t('night')}</Text>
        <Pressable onPress={() => onDetails(l)} style={s.cta}>
          <Text style={s.ctaTxt}>{t('rlGo')}</Text>
          <Sym n="arrow" size={16} color={C.white} bold />
        </Pressable>
      </View>

      <Modal visible={shareOpen} transparent animationType="slide" onRequestClose={() => setShareOpen(false)}>
        <View style={{ flex: 1, backgroundColor: 'rgba(0,0,0,0.45)', justifyContent: 'flex-end' }}>
          <Pressable style={{ flex: 1 }} onPress={() => setShareOpen(false)} />
          <View style={[s.sheet, { paddingBottom: insets.bottom + 16 }]}>
            <Text style={s.sheetT}>{t('rlShare')}</Text>
            <View style={s.sheetRow}>
              {[['💬', '#25D366', t('rlWa'), () => open(`https://wa.me/?text=${encodeURIComponent(msg)}`)],
                [<Sym key="m" n="mail" size={24} color={C.white} bold />, '#3B82F6', t('rlSms'), () => open(`sms:?&body=${encodeURIComponent(msg)}`)],
                ['🔗', '#6B7280', t('rlCopy'), () => { Clipboard.setStringAsync(link).catch(() => {}); setShareOpen(false); setCopied(true); setTimeout(() => setCopied(false), 1700); }],
                [<Sym key="o" n="more" size={24} color={C.white} bold />, '#111A12', t('rlMore'), () => { setShareOpen(false); Share.share({ message: msg }).catch(() => {}); }]].map(([ic, bg, lb, fn]) => (
                <Pressable key={lb} onPress={fn} style={s.shOpt}>
                  <View style={[s.shIc, { backgroundColor: bg }]}>{typeof ic === 'string' ? <Text style={{ fontSize: 24 }}>{ic}</Text> : ic}</View>
                  <Text style={s.shLb}>{lb}</Text>
                </Pressable>
              ))}
            </View>
            <Pressable onPress={() => setShareOpen(false)} style={s.shCancel}><Text style={{ fontSize: 14, fontWeight: '700', color: C.ink }}>{t('rlCancel')}</Text></Pressable>
          </View>
        </View>
      </Modal>

      {copied && <View style={s.copied} pointerEvents="none"><Text style={{ color: C.white, fontSize: 13 }}>{t('rlCopied')}</Text></View>}
    </View>
  );
}

// TikTok-style feed: swipe up / down = next / previous listing, swipe left / right = video → photos.
export default function ReelsScreen({ listings, startIndex = 0, onClose, onDetails, onSeeFavs }) {
  const { width, height } = useWindowDimensions();
  const [page, setPage] = useState(startIndex);
  const [hint, setHint] = useState({ h: !hintShown, v: !hintShown });
  const outer = useRef(null);
  const { pushRecent } = useStore();
  useEffect(() => { if (listings[page]) pushRecent(listings[page]); }, [page]); // feeds "Récemment consultés" on Home

  useEffect(() => { hintShown = true; const id = setTimeout(() => setHint({ h: false, v: false }), 8000); return () => clearTimeout(id); }, []);
  const go = useCallback((n) => {
    const i = Math.max(0, Math.min(listings.length - 1, n));
    outer.current?.scrollToIndex({ index: i, animated: true });
    setPage(i); setHint((h) => ({ ...h, v: false }));
  }, [listings.length]);

  return (
    <View style={{ flex: 1, backgroundColor: '#000' }}>
      <FlatList
        ref={outer} data={listings} pagingEnabled showsVerticalScrollIndicator={false}
        keyExtractor={(l) => l.id} initialScrollIndex={startIndex}
        getItemLayout={(_, i) => ({ length: height, offset: height * i, index: i })}
        onScrollBeginDrag={() => setHint((h) => ({ ...h, v: false }))}
        onMomentumScrollEnd={(e) => setPage(Math.round(e.nativeEvent.contentOffset.y / height))}
        windowSize={3} initialNumToRender={1}
        renderItem={({ item, index }) => (
          <Reel
            l={item} active={index === page} width={width} height={height} pageIdx={index} pageCount={listings.length}
            onUp={() => go(index - 1)} onDown={() => go(index + 1)}
            onDetails={(x) => onDetails(x, index)} onClose={onClose} onSeeFavs={onSeeFavs} onInteract={() => setHint((h) => ({ ...h, h: false }))} hintH={hint.h} hintV={hint.v}
          />
        )}
      />
    </View>
  );
}

const s = StyleSheet.create({
  top: { position: 'absolute', top: 0, left: 0, right: 0, flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', paddingHorizontal: 12, paddingBottom: 10 },
  roundDark: { width: 38, height: 38, borderRadius: 19, backgroundColor: 'rgba(0,0,0,0.35)', alignItems: 'center', justifyContent: 'center' },
  pill: { flexDirection: 'row', alignItems: 'center', gap: 8, backgroundColor: 'rgba(0,0,0,0.4)', borderRadius: 18, padding: 3, paddingRight: 12 },
  pillTag: { backgroundColor: C.white, borderRadius: 15, paddingHorizontal: 12, paddingVertical: 4 },
  pillTagTxt: { fontSize: 13, fontWeight: '700', color: '#111' },
  pillCount: { fontSize: 13, fontWeight: '700', color: C.white },
  rail: { position: 'absolute', right: 10, alignItems: 'center', gap: 10, zIndex: 5 },
  act: { alignItems: 'center', minWidth: 46, gap: 7, paddingVertical: 2 },
  favToast: { position: 'absolute', alignSelf: 'center', top: 70, zIndex: 20, flexDirection: 'row', alignItems: 'center', gap: 12, backgroundColor: 'rgba(0,0,0,0.82)', borderRadius: 22, paddingLeft: 16, paddingRight: 8, paddingVertical: 8 },
  favToastTxt: { color: C.white, fontSize: 13.5, fontWeight: '600' },
  favToastBtn: { backgroundColor: C.green, borderRadius: 16, paddingHorizontal: 14, paddingVertical: 6 },
  favToastBtnTxt: { color: C.white, fontSize: 13, fontWeight: '800' },
  icoShadow: { shadowColor: '#000', shadowOpacity: 0.55, shadowRadius: 3, shadowOffset: { width: 0, height: 1 } },
  copied: { position: 'absolute', alignSelf: 'center', bottom: 90, zIndex: 7, backgroundColor: 'rgba(0,0,0,0.8)', borderRadius: 14, paddingHorizontal: 14, paddingVertical: 8 },
  sheet: { backgroundColor: C.white, borderTopLeftRadius: 20, borderTopRightRadius: 20, padding: 16 },
  sheetT: { textAlign: 'center', fontSize: 15, fontWeight: '800', color: C.ink, marginBottom: 14 },
  sheetRow: { flexDirection: 'row', justifyContent: 'space-between', paddingHorizontal: 5 },
  shOpt: { alignItems: 'center', gap: 6, minWidth: 62 },
  shIc: { width: 54, height: 54, borderRadius: 27, alignItems: 'center', justifyContent: 'center' },
  shLb: { fontSize: 12, fontWeight: '600', color: C.ink },
  shCancel: { height: 44, borderRadius: 12, backgroundColor: '#F0F4F0', alignItems: 'center', justifyContent: 'center', marginTop: 16 },
  actTxt: { color: C.white, fontSize: 12, fontWeight: '700', textShadowColor: 'rgba(0,0,0,0.6)', textShadowRadius: 4 },
  bottom: { position: 'absolute', left: 0, right: 0, bottom: 0, paddingHorizontal: 14 },
  thumb: { width: 44, height: 44, borderRadius: 8, overflow: 'hidden', borderWidth: 2, borderColor: 'rgba(255,255,255,0.55)', backgroundColor: '#222' },
  thumbOn: { borderColor: C.green, boxShadow: '0px 0px 0px 2px #fff' },
  thumbPlay: { ...StyleSheet.absoluteFill, alignItems: 'center', justifyContent: 'center', backgroundColor: 'rgba(0,0,0,0.25)' },
  ver: { alignSelf: 'flex-start', height: 30, justifyContent: 'center', marginTop: 1, marginBottom: 1 },
  verPill: { height: 24, marginLeft: 14, paddingLeft: 20, paddingRight: 10, borderTopRightRadius: 11, borderBottomRightRadius: 11, backgroundColor: C.green, justifyContent: 'center' },
  verTxt: { color: C.white, fontSize: 13, fontWeight: '700' },
  verSeal: { position: 'absolute', left: 0, top: 0 },
  title: { color: C.white, fontSize: 18, fontWeight: '800', marginTop: 4 },
  locRow: { alignSelf: 'flex-start', flexDirection: 'row', alignItems: 'center', gap: 5, marginTop: 4 },
  loc: { color: '#E8EFE8', fontSize: 13.5 },
  price: { color: C.white, fontSize: 19, fontWeight: '800', marginTop: 6, marginBottom: 10 },
  cta: { height: 48, borderRadius: 12, backgroundColor: C.green, flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 4 },
  ctaTxt: { color: C.white, fontSize: 16, fontWeight: '800' },
  soon: { position: 'absolute', left: 0, right: 0, top: '46%', textAlign: 'center', color: C.white, fontSize: 13 },
  pauseBtn: { paddingLeft: 4, position: 'absolute', left: '50%', top: '44%', marginLeft: -32, width: 64, height: 64, borderRadius: 32, backgroundColor: 'rgba(0,0,0,0.45)', borderWidth: 2, borderColor: C.white, alignItems: 'center', justifyContent: 'center' },
  hintCol: { position: 'absolute', right: 8, width: 98, alignItems: 'center', gap: 4, zIndex: 4 },
  hintRow: { flexDirection: 'row', alignItems: 'center', gap: 4, paddingHorizontal: 2, overflow: 'hidden' },
  hintTxt: { color: C.white, fontSize: 12, lineHeight: 15.5, fontWeight: '500', textAlign: 'center', textShadowColor: 'rgba(0,0,0,0.7)', textShadowRadius: 4 },
  hintDots: { gap: 4, marginVertical: 5 },
  hintDot: { width: 4, height: 4, borderRadius: 2, backgroundColor: C.white },
});
