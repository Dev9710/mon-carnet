import React, { useMemo, useRef, useEffect, useState } from 'react';
import {
  View, Text, TouchableOpacity, Image, ScrollView,
  StyleSheet, Animated, Easing,
} from 'react-native';
import { Utensils, Star, Gem, ChevronRight, TrendingUp } from 'lucide-react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { GOLD_COLOR, FONTS, FONT_UI } from '../../constants/theme';
import { latestVisit, timeAgo, ordinalVisit } from '../../utils/date';

// ── Constants ─────────────────────────────────────────────────────────────
const LEVELS = [
  { label: 'Curieux',      min: 1,  next: 6  },
  { label: 'Explorateur',  min: 6,  next: 16 },
  { label: 'Gastronome',   min: 16, next: 31 },
  { label: 'Connaisseur',  min: 31, next: 51 },
  { label: 'Grand Maître', min: 51, next: null },
];

function getLevel(total) {
  if (total === 0) return null;
  for (let i = LEVELS.length - 1; i >= 0; i--) {
    if (total >= LEVELS[i].min) {
      const lvl = LEVELS[i];
      const progress = lvl.next
        ? Math.min((total - lvl.min) / (lvl.next - lvl.min), 1)
        : 1;
      return {
        label:  lvl.label,
        num:    i + 1,
        max:    LEVELS.length,
        progress,
        toNext: lvl.next ? lvl.next - total : 0,
        isMax:  !lvl.next,
      };
    }
  }
  return null;
}

function getGreeting() {
  const h = new Date().getHours();
  if (h >= 5 && h < 12) return 'Bonjour';
  if (h >= 12 && h < 18) return 'Bon après-midi';
  if (h >= 18) return 'Bonsoir';
  return 'Bonne nuit';
}

// Creates a pair of Animated.Values for fade + slide
const mkAnim = () => ({ op: new Animated.Value(0), y: new Animated.Value(24) });

// ── Sub-components ────────────────────────────────────────────────────────
function StarRow({ count, size = 11 }) {
  return (
    <View style={styles.starRow}>
      {Array.from({ length: 5 }).map((_, i) => (
        <Star
          key={i}
          size={size}
          color={i < count ? GOLD_COLOR : 'rgba(255,255,255,0.1)'}
          fill={i < count ? GOLD_COLOR : 'transparent'}
        />
      ))}
    </View>
  );
}


// ── HomeView ──────────────────────────────────────────────────────────────
export default function HomeView({ restaurants, onRestoPress }) {
  const insets = useSafeAreaInsets();

  // ── Derived data ───────────────────────────────────────
  const stats = useMemo(() => ({
    total:  restaurants.length,
    types:  new Set(restaurants.map(r => r.type).filter(Boolean)).size,
    visits: restaurants.reduce((acc, r) => acc + (r.visits?.length ?? 0), 0),
  }), [restaurants]);

  const level = useMemo(() => getLevel(stats.total), [stats.total]);

  const feed = useMemo(() => {
    if (restaurants.length <= 1) return [];
    return [...restaurants]
      .sort((a, b) => new Date(latestVisit(b).date) - new Date(latestVisit(a).date))
      .slice(0, 5)
      .filter(r => r.id !== restaurants[0]?.id);
  }, [restaurants]);

  const tresors = useMemo(() =>
    restaurants.filter(r => (latestVisit(r).stars ?? 0) >= 5).slice(0, 3),
    [restaurants]
  );

  // Feed split: first 2 as 2-col grid, rest full-width
  const showGrid  = feed.length >= 2;
  const gridPair  = showGrid ? feed.slice(0, 2) : [];
  const listItems = showGrid ? feed.slice(2) : feed;

  const hero      = restaurants[0] ?? null;
  const heroVisit = hero ? latestVisit(hero) : null;

  // ── #1 Count-up animation for stats ───────────────────
  const [counters, setCounters] = useState({ total: 0, types: 0, visits: 0 });

  useEffect(() => {
    if (restaurants.length === 0) return;
    const STEPS = 24;
    let step = 0;
    const id = setInterval(() => {
      step++;
      const ease = 1 - Math.pow(1 - step / STEPS, 3); // cubic ease-out
      setCounters({
        total:  Math.round(stats.total  * ease),
        types:  Math.round(stats.types  * ease),
        visits: Math.round(stats.visits * ease),
      });
      if (step >= STEPS) clearInterval(id);
    }, 900 / STEPS);
    return () => clearInterval(id);
  }, [stats.total, stats.types, stats.visits]);

  // ── #4 Progress bar animated width ────────────────────
  const progressAnim = useRef(new Animated.Value(0)).current;

  useEffect(() => {
    if (!level) return;
    Animated.timing(progressAnim, {
      toValue:        level.progress,
      duration:       950,
      delay:          320,
      easing:         Easing.out(Easing.quad),
      useNativeDriver: false,  // layout prop — cannot use native driver
    }).start();
  }, [level?.progress]);

  const progressWidth = progressAnim.interpolate({
    inputRange:  [0, 1],
    outputRange: ['0%', '100%'],
  });

  // ── #1 Staggered entrance animations ──────────────────
  const A = useRef({
    header:  mkAnim(),
    stats:   mkAnim(),
    hero:    mkAnim(),
    tresors: mkAnim(),
    feed:    [mkAnim(), mkAnim(), mkAnim(), mkAnim(), mkAnim()],
  }).current;

  useEffect(() => {
    const enter = ({ op, y }, delay) =>
      Animated.parallel([
        Animated.timing(op, { toValue: 1, duration: 560, delay, easing: Easing.out(Easing.quad), useNativeDriver: true }),
        Animated.timing(y,  { toValue: 0, duration: 560, delay, easing: Easing.out(Easing.quad), useNativeDriver: true }),
      ]);

    Animated.parallel([
      enter(A.header,  0),
      enter(A.stats,   110),
      enter(A.hero,    240),
      enter(A.tresors, 360),
      ...A.feed.map((a, i) => enter(a, 420 + i * 65)),
    ]).start();
  }, []);

  // Shorthand: build animated style from a pair
  const as = ({ op, y }) => ({ opacity: op, transform: [{ translateY: y }] });

  // ─────────────────────────────────────────────────────
  return (
    <ScrollView
      showsVerticalScrollIndicator={false}
      contentContainerStyle={{ paddingBottom: insets.bottom + 200 }}
    >

      {/* ── HEADER (greeting + stats + level fusionnés) ── */}
      <Animated.View style={[styles.header, { paddingTop: insets.top + 14 }, as(A.header)]}>

        {/* Masthead rule */}
        <View style={styles.mastheadRow}>
          <View style={styles.mastheadLine} />
          <Text style={styles.mastheadLabel}>Le Carnet</Text>
          <View style={styles.mastheadLine} />
        </View>

        {/* Greeting */}
        <Text style={styles.greetingTime}>{getGreeting()}</Text>

        {restaurants.length > 0 ? (
          <>
            {/* Stats — hairline separators */}
            <View style={styles.statsHairline}>
              {[
                [counters.total, stats.total > 1 ? 'Pépites' : 'Pépite'],
                [counters.types, 'Cuisines'],
                [counters.visits, 'Visites'],
              ].map(([n, l], i) => (
                <React.Fragment key={i}>
                  {i > 0 && <View style={styles.statSeparator} />}
                  <View style={{ gap: 2 }}>
                    <Text style={styles.statHairlineNum}>{n}</Text>
                    <Text style={styles.statHairlineLab}>{l}</Text>
                  </View>
                </React.Fragment>
              ))}
            </View>

            {/* Level + progress — single compact row */}
            {level && (
              <View style={styles.levelRow}>
                <View style={styles.levelBadge}>
                  <TrendingUp size={8} color={GOLD_COLOR} strokeWidth={2.5} />
                  <Text style={styles.levelNum}>{level.label}</Text>
                </View>
                <View style={styles.progressTrack}>
                  <Animated.View style={[styles.progressFill, { width: progressWidth }]} />
                </View>
                <Text style={styles.levelNext}>
                  {level.isMax ? 'max' : `+${level.toNext}`}
                </Text>
              </View>
            )}
          </>
        ) : (
          <Text style={styles.greetingSub}>Votre carnet vous attend</Text>
        )}

      </Animated.View>

      {/* Section label for hero */}
      {hero && (
        <View style={styles.sectionLabelRow}>
          <View style={styles.sectionLine} />
          <Text style={styles.sectionLabel}>Dernière pépite</Text>
          <View style={styles.sectionLine} />
        </View>
      )}

      {/* ── #3 HERO — full-bleed ─────────────────────── */}
      <Animated.View style={as(A.hero)}>
        {hero ? (
          <TouchableOpacity onPress={() => onRestoPress(hero)} activeOpacity={0.88} style={styles.heroCard}>

            {!!heroVisit.image && (
              <Image
                source={{ uri: heroVisit.image }}
                style={StyleSheet.absoluteFillObject}
                resizeMode="cover"
              />
            )}

            <LinearGradient
              colors={['rgba(12,9,6,0)', 'rgba(12,9,6,0.35)', 'rgba(12,9,6,0.98)']}
              locations={[0, 0.35, 1]}
              style={StyleSheet.absoluteFillObject}
            />

            {/* Top badge */}
            <View style={styles.heroBadge}>
              <Gem size={10} color={GOLD_COLOR} fill={GOLD_COLOR} />
              <Text style={styles.heroBadgeText}>
                {ordinalVisit(hero.visits?.length ?? 0)} · {timeAgo(heroVisit.date)}
              </Text>
            </View>

            {/* Bottom content */}
            <View style={styles.heroContent}>
              {!!hero.type && <Text style={styles.heroType}>{hero.type}</Text>}
              <Text style={styles.heroTitle} numberOfLines={2}>{hero.name}</Text>
              <View style={styles.heroFooter}>
                <StarRow count={heroVisit.stars ?? 0} size={14} />
                <View style={styles.heroTapHint}>
                  <Text style={styles.heroTapText}>Voir</Text>
                  <ChevronRight size={12} color={GOLD_COLOR} />
                </View>
              </View>
              {!!heroVisit.description && (
                <Text style={styles.heroQuote} numberOfLines={2}>
                  « {heroVisit.description} »
                </Text>
              )}
            </View>

          </TouchableOpacity>
        ) : (
          <View style={styles.emptyCard}>
            <Utensils size={40} color="rgba(212,168,83,0.15)" />
            <Text style={styles.emptyTitle}>Votre carnet vous attend</Text>
            <Text style={styles.emptyHint}>Ajoutez votre première pépite</Text>
          </View>
        )}
      </Animated.View>

      {/* ── TRÉSORS ──────────────────────────────────── */}
      {tresors.length > 0 && (
        <Animated.View style={[{ marginTop: 32, paddingHorizontal: 20 }, as(A.tresors)]}>
          <View style={styles.sectionHeaderRow}>
            <View style={styles.sectionLine} />
            <Text style={styles.sectionLabel}>Mes trésors · {tresors.length} · 5 étoiles</Text>
            <View style={styles.sectionLine} />
          </View>
          <View style={{ gap: 10, marginTop: 14 }}>
            {tresors.map(r => {
              const v = latestVisit(r);
              return (
                <TouchableOpacity key={r.id} onPress={() => onRestoPress(r)} activeOpacity={0.85} style={styles.tresorCard}>
                  {!!v.image && (
                    <Image source={{ uri: v.image }} style={[StyleSheet.absoluteFillObject, { opacity: 0.35 }]} resizeMode="cover" />
                  )}
                  <LinearGradient colors={['transparent', 'rgba(0,0,0,0.7)']} style={StyleSheet.absoluteFillObject} start={{ x: 0, y: 0 }} end={{ x: 1, y: 0 }} />
                  <View style={styles.tresorContent}>
                    <View style={{ flex: 1 }}>
                      {!!r.type && <Text style={styles.tresorType}>{r.type}</Text>}
                      <Text style={styles.tresorName} numberOfLines={1}>{r.name}</Text>
                    </View>
                    <View style={styles.tresorRight}>
                      <StarRow count={v.stars ?? 0} size={9} />
                      <View style={styles.tresorGem}>
                        <Gem size={10} color={GOLD_COLOR} fill={GOLD_COLOR} />
                      </View>
                    </View>
                  </View>
                </TouchableOpacity>
              );
            })}
          </View>
        </Animated.View>
      )}

      {/* ── #5 FEED — variable rhythm ─────────────────── */}
      {feed.length > 0 && (
        <View style={{ marginTop: 32, paddingHorizontal: 20 }}>
          <View style={styles.sectionHeaderRow}>
            <View style={styles.sectionLine} />
            <Text style={styles.sectionLabel}>Récemment ajoutées</Text>
            <View style={styles.sectionLine} />
          </View>
          <View style={{ marginTop: 14, gap: 10 }}>

            {/* 2-column grid — first pair */}
            {showGrid && (
              <View style={{ flexDirection: 'row', gap: 10 }}>
                {gridPair.map((r, i) => {
                  const v = latestVisit(r);
                  return (
                    <Animated.View key={r.id} style={[{ flex: 1 }, as(A.feed[i])]}>
                      <TouchableOpacity onPress={() => onRestoPress(r)} activeOpacity={0.85} style={styles.gridCard}>
                        {!!v.image && (
                          <Image source={{ uri: v.image }} style={[StyleSheet.absoluteFillObject, { opacity: 0.5 }]} resizeMode="cover" />
                        )}
                        <LinearGradient colors={['transparent', 'rgba(0,0,0,0.88)']} locations={[0.25, 1]} style={StyleSheet.absoluteFillObject} />
                        <View style={styles.gridContent}>
                          {!!r.type && <Text style={styles.gridType}>{r.type}</Text>}
                          <Text style={styles.gridName} numberOfLines={2}>{r.name}</Text>
                          <StarRow count={v.stars ?? 0} size={9} />
                        </View>
                      </TouchableOpacity>
                    </Animated.View>
                  );
                })}
              </View>
            )}

            {/* Full-width cards — remaining */}
            {listItems.map((r, i) => {
              const v = latestVisit(r);
              const aIdx = showGrid ? i + 2 : i;
              return (
                <Animated.View key={r.id} style={as(A.feed[aIdx])}>
                  <TouchableOpacity onPress={() => onRestoPress(r)} activeOpacity={0.85} style={styles.feedCard}>
                    {!!v.image && (
                      <Image source={{ uri: v.image }} style={[StyleSheet.absoluteFillObject, { opacity: 0.3 }]} resizeMode="cover" />
                    )}
                    <LinearGradient colors={['rgba(0,0,0,0.1)', 'rgba(0,0,0,0.72)']} style={StyleSheet.absoluteFillObject} start={{ x: 0, y: 0 }} end={{ x: 1, y: 0 }} />
                    <View style={styles.feedContent}>
                      <View style={styles.feedLeft}>
                        {!!r.type && <Text style={styles.feedType}>{r.type}</Text>}
                        <Text style={styles.feedName} numberOfLines={1}>{r.name}</Text>
                        <StarRow count={v.stars ?? 0} size={9} />
                      </View>
                      <Text style={styles.feedTime}>{timeAgo(v.date)}</Text>
                    </View>
                  </TouchableOpacity>
                </Animated.View>
              );
            })}

          </View>
        </View>
      )}

      {/* Bottom rule */}
      {restaurants.length > 0 && (
        <View style={styles.bottomRule}>
          <View style={styles.bottomLine} />
          <Text style={styles.bottomText}>· fin du carnet ·</Text>
          <View style={styles.bottomLine} />
        </View>
      )}

    </ScrollView>
  );
}

// ── Styles ────────────────────────────────────────────────────────────────
const styles = StyleSheet.create({

  // HEADER — compact unified block
  header: {
    paddingHorizontal: 24,
    paddingBottom: 20,
    gap: 10,
  },

  // Masthead rule
  mastheadRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    marginBottom: 2,
  },
  mastheadLine: {
    flex: 1,
    height: 1,
    backgroundColor: 'rgba(212,168,83,0.12)',
  },
  mastheadLabel: {
    fontFamily: FONTS.italic,
    fontSize: 11,
    color: 'rgba(212,168,83,0.4)',
    letterSpacing: 1,
  },

  // Greeting
  greetingTime: {
    fontFamily: FONTS.boldItalic,
    fontSize: 46,
    color: 'white',
    lineHeight: 50,
  },
  greetingSub: {
    fontSize: 10,
    textTransform: 'uppercase',
    letterSpacing: 2.5,
    color: 'rgba(212,168,83,0.45)',
    fontWeight: '700',
  },

  // Stats — hairline separators
  statsHairline: {
    flexDirection: 'row',
    alignItems: 'stretch',
  },
  statHairlineNum: {
    fontFamily: FONTS.boldItalic,
    fontSize: 28,
    color: 'white',
    lineHeight: 32,
  },
  statHairlineLab: {
    fontSize: 8,
    fontFamily: FONT_UI.semiBold,
    fontWeight: '600',
    letterSpacing: 2.5,
    textTransform: 'uppercase',
    color: 'rgba(212,168,83,0.55)',
  },
  statSeparator: {
    width: 1,
    backgroundColor: 'rgba(212,168,83,0.12)',
    marginHorizontal: 16,
    marginVertical: 2,
  },

  // Level — single compact row
  levelRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  levelBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    backgroundColor: 'rgba(212,168,83,0.1)',
    borderRadius: 100,
    paddingHorizontal: 8,
    paddingVertical: 3,
  },
  levelNum: {
    fontSize: 8,
    fontWeight: '900',
    textTransform: 'uppercase',
    letterSpacing: 0.8,
    color: GOLD_COLOR,
  },
  progressTrack: {
    flex: 1,
    height: 2,
    backgroundColor: 'rgba(255,255,255,0.07)',
    borderRadius: 99,
    overflow: 'hidden',
  },
  progressFill: {
    height: '100%',
    backgroundColor: GOLD_COLOR,
    borderRadius: 99,
  },
  levelNext: {
    fontSize: 8,
    textTransform: 'uppercase',
    letterSpacing: 1,
    color: 'rgba(255,255,255,0.2)',
  },

  // SECTION LABELS — centré ligne · label · ligne
  sectionLabelRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    paddingHorizontal: 20,
    marginTop: 20,
    marginBottom: 14,
  },
  sectionHeaderRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    marginTop: 20,
    marginBottom: 14,
  },
  sectionLabel: {
    fontSize: 8,
    fontFamily: FONT_UI.semiBold,
    textTransform: 'uppercase',
    letterSpacing: 3,
    color: 'rgba(212,168,83,0.4)',
  },
  sectionLine: {
    flex: 1,
    height: 1,
    backgroundColor: 'rgba(212,168,83,0.12)',
  },

  // HERO — full-bleed (#3)
  heroCard: {
    height: 490,
    overflow: 'hidden',
    // No borderRadius, no horizontal margin — pure full-bleed
  },
  heroBadge: {
    position: 'absolute',
    top: 20,
    left: 20,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    backgroundColor: 'rgba(0,0,0,0.55)',
    borderWidth: 1,
    borderColor: 'rgba(212,168,83,0.25)',
    borderRadius: 100,
    paddingHorizontal: 12,
    paddingVertical: 6,
  },
  heroBadgeText: {
    fontSize: 9,
    textTransform: 'uppercase',
    letterSpacing: 2,
    color: GOLD_COLOR,
    fontWeight: '700',
  },
  heroContent: {
    position: 'absolute',
    bottom: 0,
    left: 0,
    right: 0,
    padding: 26,
    gap: 10,
  },
  heroType: {
    fontSize: 9,
    textTransform: 'uppercase',
    letterSpacing: 4,
    color: 'rgba(212,168,83,0.6)',
    fontWeight: '700',
  },
  heroTitle: {
    fontFamily: FONTS.boldItalic,
    fontSize: 52,
    color: 'white',
    lineHeight: 56,
  },
  heroFooter: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  heroTapHint: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 3,
  },
  heroTapText: {
    fontSize: 9,
    textTransform: 'uppercase',
    letterSpacing: 2,
    color: GOLD_COLOR,
    fontWeight: '700',
  },
  heroQuote: {
    fontFamily: FONTS.italic,
    fontSize: 13,
    color: 'rgba(255,255,255,0.58)',
    lineHeight: 20,
  },

  // EMPTY STATE
  emptyCard: {
    height: 400,
    marginHorizontal: 20,
    borderRadius: 28,
    borderWidth: 1,
    borderStyle: 'dashed',
    borderColor: 'rgba(212,168,83,0.15)',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 12,
  },
  emptyTitle: {
    fontFamily: FONTS.italic,
    fontSize: 18,
    color: 'rgba(255,255,255,0.3)',
  },
  emptyHint: {
    fontSize: 9,
    textTransform: 'uppercase',
    letterSpacing: 2.5,
    color: 'rgba(255,255,255,0.12)',
  },

  // TRÉSORS
  tresorCard: {
    height: 72,
    borderRadius: 18,
    overflow: 'hidden',
    backgroundColor: 'rgba(255,255,255,0.04)',
    borderWidth: 1,
    borderColor: 'rgba(212,168,83,0.14)',
    justifyContent: 'center',
  },
  tresorContent: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 18,
  },
  tresorType: {
    fontSize: 8,
    textTransform: 'uppercase',
    letterSpacing: 2,
    color: GOLD_COLOR,
    opacity: 0.7,
    marginBottom: 3,
  },
  tresorName: {
    fontFamily: FONTS.italic,
    fontSize: 17,
    color: 'white',
  },
  tresorRight: {
    alignItems: 'flex-end',
    gap: 6,
  },
  tresorGem: {
    width: 24,
    height: 24,
    borderRadius: 12,
    backgroundColor: 'rgba(212,168,83,0.12)',
    alignItems: 'center',
    justifyContent: 'center',
  },

  // GRID CARDS — 2-col (#5)
  gridCard: {
    height: 152,
    borderRadius: 18,
    overflow: 'hidden',
    backgroundColor: 'rgba(255,255,255,0.04)',
    borderWidth: 1,
    borderColor: 'rgba(255,255,255,0.06)',
  },
  gridContent: {
    position: 'absolute',
    bottom: 0,
    left: 0,
    right: 0,
    padding: 14,
    gap: 5,
  },
  gridType: {
    fontSize: 7,
    textTransform: 'uppercase',
    letterSpacing: 2,
    color: GOLD_COLOR,
    opacity: 0.75,
  },
  gridName: {
    fontFamily: FONTS.italic,
    fontSize: 14,
    color: 'white',
    lineHeight: 18,
  },

  // FEED CARDS — full-width (#5)
  feedCard: {
    height: 80,
    borderRadius: 18,
    overflow: 'hidden',
    backgroundColor: 'rgba(255,255,255,0.04)',
    borderWidth: 1,
    borderColor: 'rgba(255,255,255,0.06)',
    justifyContent: 'center',
  },
  feedContent: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 18,
  },
  feedLeft: {
    flex: 1,
    gap: 4,
  },
  feedType: {
    fontSize: 8,
    textTransform: 'uppercase',
    letterSpacing: 2,
    color: GOLD_COLOR,
    opacity: 0.65,
  },
  feedName: {
    fontFamily: FONTS.italic,
    fontSize: 17,
    color: 'white',
  },
  feedTime: {
    fontSize: 9,
    textTransform: 'uppercase',
    letterSpacing: 1.5,
    color: 'rgba(255,255,255,0.28)',
  },

  // STARS
  starRow: {
    flexDirection: 'row',
    gap: 2,
  },

  // BOTTOM RULE
  bottomRule: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    paddingHorizontal: 20,
    marginTop: 40,
    marginBottom: 8,
  },
  bottomLine: {
    flex: 1,
    height: 1,
    backgroundColor: 'rgba(212,168,83,0.15)',
  },
  bottomText: {
    fontSize: 8,
    fontFamily: FONTS.italic,
    letterSpacing: 4,
    color: 'rgba(212,168,83,0.2)',
  },
});
