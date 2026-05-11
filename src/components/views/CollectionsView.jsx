import React, { useMemo, useRef, useState } from 'react';
import {
  View,
  Text,
  TouchableOpacity,
  Image,
  ScrollView,
  TextInput,
  StyleSheet,
  LayoutAnimation,
  Alert,
} from 'react-native';
import {
  ChevronLeft,
  ChevronRight,
  ChevronUp,
  ChevronDown,
  Search,
  Share2,
  Trophy,
  Medal,
} from 'lucide-react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { captureRef } from 'react-native-view-shot';
import * as Sharing from 'expo-sharing';
import * as Haptics from 'expo-haptics';
import { GOLD_COLOR, FONTS, FONT_UI } from '../../constants/theme';
import { latestVisit } from '../../utils/date';
import ShareCard from '../common/ShareCard';

// ─── Module-level helpers ────────────────────────────────────────────────────

const RANK_COLORS = {
  1: GOLD_COLOR,
  2: 'rgba(220,220,230,0.85)',
  3: 'rgba(200,162,110,0.75)',
};
const rankColor = (n) => RANK_COLORS[n] || 'rgba(255,255,255,0.2)';

const MEDAL_LABELS = { 1: 'Champion', 2: 'Argent', 3: 'Bronze' };
const MEDAL_COLORS = {
  1: { bg: 'rgba(212,168,83,0.15)', border: 'rgba(212,168,83,0.45)', text: GOLD_COLOR },
  2: { bg: 'rgba(200,200,215,0.1)',  border: 'rgba(200,200,215,0.3)',  text: 'rgba(220,220,230,0.9)' },
  3: { bg: 'rgba(200,162,110,0.1)',  border: 'rgba(200,162,110,0.3)',  text: 'rgba(200,162,110,0.85)' },
};

// Stars row — module level to avoid remounting
function Stars({ count = 0, size = 10 }) {
  if (!count) return null;
  return (
    <View style={starStyles.row}>
      {Array.from({ length: Math.min(count, 5) }).map((_, i) => (
        <View key={i} style={[starStyles.dot, { width: size, height: size, borderRadius: size / 2 }]} />
      ))}
    </View>
  );
}

const starStyles = StyleSheet.create({
  row: { flexDirection: 'row', alignItems: 'center', gap: 3 },
  dot: { backgroundColor: GOLD_COLOR, opacity: 0.85 },
});

// Editorial section rule
function SectionRule({ label }) {
  return (
    <View style={ruleStyles.row}>
      <View style={ruleStyles.line} />
      <Text style={ruleStyles.label}>{label}</Text>
      <View style={ruleStyles.line} />
    </View>
  );
}

const ruleStyles = StyleSheet.create({
  row: { flexDirection: 'row', alignItems: 'center', gap: 10, marginVertical: 20 },
  line: { flex: 1, height: 1, backgroundColor: 'rgba(212,168,83,0.18)' },
  label: {
    fontSize: 9,
    fontFamily: FONTS.italic,
    color: 'rgba(212,168,83,0.55)',
    letterSpacing: 2,
    textTransform: 'uppercase',
  },
});

// Avg stars for a list
function avgStars(restoList) {
  if (!restoList.length) return 0;
  const total = restoList.reduce((sum, r) => {
    const v = latestVisit(r);
    return sum + (v.stars || 0);
  }, 0);
  return Math.round(total / restoList.length);
}

// Medal pill — for #1/#2/#3 cards
function MedalPill({ rank }) {
  const c = MEDAL_COLORS[rank];
  if (!c) return null;
  return (
    <View style={[medalStyles.pill, { backgroundColor: c.bg, borderColor: c.border }]}>
      <Text style={[medalStyles.label, { color: c.text }]}>{MEDAL_LABELS[rank]}</Text>
    </View>
  );
}

const medalStyles = StyleSheet.create({
  pill: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 5,
    paddingHorizontal: 12,
    paddingVertical: 5,
    borderRadius: 999,
    borderWidth: 1,
  },
  label: {
    fontSize: 9,
    fontFamily: FONTS.boldItalic,
    letterSpacing: 1.2,
    textTransform: 'uppercase',
  },
});

// Compact row — rank 4+ and reorder mode
function CompactRestoRow({ r, isFirst, isLast, isReorderMode, onPress, onReorder }) {
  const visit = latestVisit(r);
  const accentColor = r.ranking <= 3 ? rankColor(r.ranking) : 'rgba(255,255,255,0.1)';
  return (
    <TouchableOpacity
      onPress={() => !isReorderMode && onPress(r)}
      activeOpacity={isReorderMode ? 1 : 0.82}
      style={compactStyles.card}
    >
      {/* Left accent bar */}
      <View style={[compactStyles.accentBar, { backgroundColor: accentColor }]} />

      {/* Subtle background image */}
      {!!visit.image && (
        <Image
          source={{ uri: visit.image }}
          style={[StyleSheet.absoluteFillObject, { opacity: 0.1, left: 4 }]}
          resizeMode="cover"
        />
      )}

      {/* Rank */}
      <Text style={[compactStyles.rank, { color: rankColor(r.ranking) }]}>
        {r.ranking}
      </Text>

      {/* Info */}
      <View style={compactStyles.info}>
        <Text style={compactStyles.name} numberOfLines={1}>{r.name}</Text>
        <View style={compactStyles.metaRow}>
          <Stars count={visit.stars} size={6} />
          {!!r.address && (
            <Text style={compactStyles.address} numberOfLines={1}>{r.address}</Text>
          )}
        </View>
      </View>

      {/* Right */}
      {isReorderMode ? (
        <View style={compactStyles.arrows}>
          <TouchableOpacity
            onPress={() => !isFirst && onReorder(r.id, 'up')}
            hitSlop={{ top: 12, right: 12, bottom: 6, left: 12 }}
          >
            <ChevronUp size={18} color={isFirst ? 'rgba(255,255,255,0.1)' : 'rgba(255,255,255,0.5)'} />
          </TouchableOpacity>
          <TouchableOpacity
            onPress={() => !isLast && onReorder(r.id, 'down')}
            hitSlop={{ top: 6, right: 12, bottom: 12, left: 12 }}
          >
            <ChevronDown size={18} color={isLast ? 'rgba(255,255,255,0.1)' : 'rgba(255,255,255,0.5)'} />
          </TouchableOpacity>
        </View>
      ) : (
        <ChevronRight size={14} color="rgba(255,255,255,0.12)" />
      )}
    </TouchableOpacity>
  );
}

const compactStyles = StyleSheet.create({
  card: {
    height: 72,
    borderRadius: 18,
    overflow: 'hidden',
    backgroundColor: 'rgba(255,255,255,0.032)',
    borderWidth: 1,
    borderColor: 'rgba(255,255,255,0.07)',
    flexDirection: 'row',
    alignItems: 'center',
    paddingLeft: 0,
    paddingRight: 18,
    gap: 16,
  },
  accentBar: {
    width: 3,
    height: '60%',
    borderRadius: 999,
    marginLeft: 16,
    opacity: 0.6,
  },
  rank: {
    fontSize: 22,
    fontFamily: FONTS.boldItalic,
    width: 28,
    textAlign: 'center',
  },
  info: { flex: 1 },
  name: {
    fontSize: 15,
    fontFamily: FONTS.italic,
    color: 'white',
    letterSpacing: -0.2,
  },
  metaRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    marginTop: 3,
  },
  address: {
    fontSize: 9,
    color: 'rgba(255,255,255,0.3)',
    textTransform: 'uppercase',
    letterSpacing: 1.2,
    flex: 1,
  },
  arrows: { alignItems: 'center', gap: 2 },
});

// Ranking row — 88px compact, photo bg, large rank numeral
function RankingRow({ r, onPress }) {
  const visit = latestVisit(r);
  const isFirst = r.ranking === 1;
  return (
    <TouchableOpacity onPress={() => onPress(r)} activeOpacity={0.85} style={[rankRowStyles.card, { borderColor: isFirst ? 'rgba(212,168,83,0.3)' : 'rgba(255,255,255,0.08)' }]}>
      {!!visit.image && (
        <Image source={{ uri: visit.image }} style={[StyleSheet.absoluteFillObject, { opacity: isFirst ? 0.65 : 0.5 }]} resizeMode="cover" />
      )}
      <LinearGradient colors={['rgba(12,9,6,0.82)', 'rgba(12,9,6,0.3)']} start={{ x: 0, y: 0 }} end={{ x: 1, y: 0 }} style={StyleSheet.absoluteFillObject} />
      <View style={rankRowStyles.inner}>
        <Text style={[rankRowStyles.num, { color: isFirst ? GOLD_COLOR : 'rgba(255,255,255,0.35)' }]}>{r.ranking}</Text>
        <View style={rankRowStyles.info}>
          <Text style={rankRowStyles.name} numberOfLines={1}>{r.name}</Text>
          {!!r.address && <Text style={rankRowStyles.address} numberOfLines={1}>{r.address}</Text>}
        </View>
        <Stars count={visit.stars ?? 0} size={9} />
      </View>
    </TouchableOpacity>
  );
}

const rankRowStyles = StyleSheet.create({
  card: {
    height: 88, borderRadius: 20, overflow: 'hidden',
    borderWidth: 1,
  },
  inner: {
    flex: 1, flexDirection: 'row', alignItems: 'center',
    gap: 14, paddingHorizontal: 20,
  },
  num: {
    fontFamily: FONTS.boldItalic, fontSize: 48, lineHeight: 52,
  },
  info: { flex: 1 },
  name: {
    fontFamily: FONTS.boldItalic, fontSize: 20, color: 'white',
  },
  address: {
    fontSize: 8, fontFamily: FONT_UI.bold,
    textTransform: 'uppercase', letterSpacing: 2,
    color: 'rgba(255,255,255,0.3)', marginTop: 4,
  },
});

// ─── Main component ──────────────────────────────────────────────────────────

export default function CollectionsView({
  categories,
  restaurants,
  selectedCategory,
  onCategorySelect,
  onCategoryBack,
  onRestoPress,
  onReorder,
}) {
  const [isReorderMode, setIsReorderMode] = useState(false);
  const [catSearchInput, setCatSearchInput] = useState('');
  const [catSearch, setCatSearch] = useState('');
  const [restoSearchInput, setRestoSearchInput] = useState('');
  const [restoSearch, setRestoSearch] = useState('');
  const [isSharing, setIsSharing] = useState(false);
  const cardRef = useRef(null);
  const catSearchTimer = useRef(null);
  const restoSearchTimer = useRef(null);

  const handleCatSearchChange = (text) => {
    setCatSearchInput(text);
    clearTimeout(catSearchTimer.current);
    catSearchTimer.current = setTimeout(() => setCatSearch(text), 200);
  };

  const handleRestoSearchChange = (text) => {
    setRestoSearchInput(text);
    clearTimeout(restoSearchTimer.current);
    restoSearchTimer.current = setTimeout(() => setRestoSearch(text), 200);
  };

  const top3 = useMemo(() => {
    if (!selectedCategory) return [];
    return restaurants
      .filter((r) => r.type === selectedCategory)
      .sort((a, b) => a.ranking - b.ranking)
      .slice(0, 3);
  }, [selectedCategory, restaurants]);

  const handleShare = async () => {
    if (top3.length < 3 || isSharing) return;
    setIsSharing(true);
    try {
      const uri = await captureRef(cardRef, { format: 'png', quality: 1 });
      await Sharing.shareAsync(uri, {
        mimeType: 'image/png',
        dialogTitle: `Mes favs ${selectedCategory}`,
      });
      Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
    } catch (e) {
      console.warn('[share] failed:', e);
      Alert.alert('Partage impossible', 'Une erreur est survenue lors de la génération du visuel.');
    } finally {
      setIsSharing(false);
    }
  };

  const filteredRestaurants = useMemo(() => {
    if (!selectedCategory) return [];
    const base = restaurants
      .filter((r) => r.type === selectedCategory)
      .sort((a, b) => a.ranking - b.ranking);
    if (!restoSearch.trim()) return base;
    const q = restoSearch.toLowerCase();
    return base.filter(
      (r) =>
        r.name.toLowerCase().includes(q) ||
        (r.address || '').toLowerCase().includes(q)
    );
  }, [selectedCategory, restaurants, restoSearch]);

  const filteredCategories = useMemo(() => {
    if (!catSearch.trim()) return categories;
    const q = catSearch.toLowerCase();
    return categories.filter((c) => c.name.toLowerCase().includes(q));
  }, [categories, catSearch]);

  const categoryPairs = useMemo(() => {
    const pairs = [];
    for (let i = 0; i < filteredCategories.length; i += 2) {
      pairs.push(filteredCategories.slice(i, i + 2));
    }
    return pairs;
  }, [filteredCategories]);

  const handleReorder = (id, dir) => {
    LayoutAnimation.configureNext({
      duration: 240,
      update: { type: LayoutAnimation.Types.easeInEaseOut },
    });
    onReorder(id, dir);
  };

  // ── Category list view ────────────────────────────────────────────────────
  if (!selectedCategory) {
    return (
      <React.Fragment>
        <ScrollView
          showsVerticalScrollIndicator={false}
          contentContainerStyle={styles.scrollContent}
          keyboardShouldPersistTaps="handled"
        >
          {/* Editorial masthead */}
          <View style={styles.masthead}>
            <SectionRule label="Classement" />
            <Text style={styles.mastheadTitle}>Mes collections</Text>
          </View>

          {/* Search */}
          <View style={styles.searchRow}>
            <Search size={14} color="rgba(255,255,255,0.25)" />
            <TextInput
              placeholder="Rechercher une collection..."
              placeholderTextColor="rgba(255,255,255,0.2)"
              value={catSearchInput}
              onChangeText={handleCatSearchChange}
              style={styles.searchInput}
              returnKeyType="search"
            />
          </View>

          {/* Category grid */}
          <View style={styles.categoryGrid}>
            {categoryPairs.length > 0 ? (
              categoryPairs.map((pair, pairIdx) => (
                <View key={pairIdx} style={styles.categoryRow}>
                  {pair.map((cat) => {
                    const catRestos = restaurants.filter((r) => r.type === cat.name);
                    const count = catRestos.length;
                    const top = catRestos.sort((a, b) => a.ranking - b.ranking)[0];
                    const topVisit = top ? latestVisit(top) : null;
                    const bgImage = topVisit?.image || cat.image || null;
                    const avg = avgStars(catRestos);
                    const hasBorder = count >= 1;

                    return (
                      <TouchableOpacity
                        key={cat.id}
                        onPress={() => {
                          Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
                          setCatSearchInput('');
                          setCatSearch('');
                          onCategorySelect(cat.name);
                        }}
                        activeOpacity={0.82}
                        style={[
                          styles.categoryCard,
                          hasBorder && styles.categoryCardBordered,
                        ]}
                      >
                        {!!bgImage && (
                          <Image
                            source={{ uri: bgImage }}
                            style={[StyleSheet.absoluteFillObject, { opacity: 0.5 }]}
                            resizeMode="cover"
                          />
                        )}
                        <LinearGradient
                          colors={['transparent', 'rgba(0,0,0,0.9)']}
                          style={StyleSheet.absoluteFillObject}
                        />
                        <View style={styles.pillBadge}>
                          <Text style={styles.pillBadgeText}>{count} pépite{count > 1 ? 's' : ''}</Text>
                        </View>
                        <View style={styles.categoryCardBottom}>
                          <Text style={styles.categoryCardName}>{cat.name}</Text>
                          {avg > 0 && (
                            <View style={styles.categoryStarsRow}>
                              <Stars count={avg} size={8} />
                            </View>
                          )}
                          {!!top && (
                            <Text style={styles.categoryTopName} numberOfLines={1}>
                              · {top.name}
                            </Text>
                          )}
                        </View>
                      </TouchableOpacity>
                    );
                  })}
                  {pair.length === 1 && <View style={{ flex: 1 }} />}
                </View>
              ))
            ) : (
              <View style={styles.emptyContainer}>
                <Text style={styles.emptyText}>Aucune collection trouvée</Text>
              </View>
            )}
          </View>
        </ScrollView>
      </React.Fragment>
    );
  }

  // ── Category detail view ──────────────────────────────────────────────────

  const allInCategory = restaurants
    .filter((r) => r.type === selectedCategory)
    .sort((a, b) => a.ranking - b.ranking);
  const totalCount = allInCategory.length;

  const champion = filteredRestaurants[0] || null;
  const second = filteredRestaurants[1] || null;
  const third = filteredRestaurants[2] || null;
  const suiteItems = filteredRestaurants.slice(3);

  const showSearch = totalCount > 4 && !isReorderMode;
  const hasTwoSideBySide = !!second && !!third;
  const hasSecondAlone = !!second && !third;

  const champVisit = champion ? latestVisit(champion) : null;

  return (
    <React.Fragment>
      <ScrollView
        showsVerticalScrollIndicator={false}
        contentContainerStyle={styles.scrollContent}
        keyboardShouldPersistTaps="handled"
      >

        {/* ── Atmospheric header ── */}
        <View style={styles.detailHeaderWrap}>
          {/* Ghost category name — atmospheric backdrop */}
          <Text style={styles.detailGhostName} numberOfLines={1} adjustsFontSizeToFit>
            {selectedCategory}
          </Text>

          {/* Top row: back + actions */}
          <View style={styles.detailTopRow}>
            <TouchableOpacity
              onPress={() => {
                Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
                setIsReorderMode(false);
                setRestoSearchInput('');
                setRestoSearch('');
                onCategoryBack();
              }}
              style={styles.backBtn}
              hitSlop={{ top: 10, right: 10, bottom: 10, left: 10 }}
            >
              <ChevronLeft size={18} color="rgba(255,255,255,0.8)" strokeWidth={2} />
              <Text style={styles.backLabel}>Mes collections</Text>
            </TouchableOpacity>

            <View style={styles.detailHeaderActions}>
              {top3.length >= 3 && !isReorderMode && (
                <TouchableOpacity
                  onPress={handleShare}
                  disabled={isSharing}
                  style={styles.iconBtn}
                  activeOpacity={0.8}
                >
                  <Share2 size={14} color={GOLD_COLOR} />
                </TouchableOpacity>
              )}
              {totalCount > 1 && (
                <TouchableOpacity
                  onPress={() => {
                    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
                    setIsReorderMode((v) => !v);
                  }}
                  style={[styles.textBtn, isReorderMode && styles.textBtnActive]}
                  activeOpacity={0.8}
                >
                  <Text style={[styles.textBtnLabel, isReorderMode && styles.textBtnLabelActive]}>
                    {isReorderMode ? 'Terminé' : 'Classer'}
                  </Text>
                </TouchableOpacity>
              )}
            </View>
          </View>

          {/* Title block */}
          <View style={styles.detailTitleBlock}>
            <Text style={styles.detailCategoryTitle}>{selectedCategory}</Text>
            <Text style={styles.detailSubtitle}>
              {totalCount} pépite{totalCount > 1 ? 's' : ''} · classement personnel
            </Text>
          </View>
        </View>

        {/* ── Search ── */}
        {showSearch && (
          <View style={[styles.searchRow, { marginBottom: 4, marginTop: -4 }]}>
            <Search size={14} color="rgba(255,255,255,0.25)" />
            <TextInput
              placeholder="Rechercher..."
              placeholderTextColor="rgba(255,255,255,0.2)"
              value={restoSearchInput}
              onChangeText={handleRestoSearchChange}
              style={styles.searchInput}
              returnKeyType="search"
            />
          </View>
        )}

        {/* ── Empty state ── */}
        {filteredRestaurants.length === 0 && (
          <View style={styles.emptyContainer}>
            <Text style={styles.emptyText}>
              {restoSearchInput ? 'Aucun résultat' : 'Aucune pépite dans cette collection'}
            </Text>
          </View>
        )}

        {/* ── Reorder mode ── */}
        {isReorderMode && filteredRestaurants.length > 0 && (
          <>
            <View style={styles.reorderHint}>
              <Text style={styles.reorderHintText}>Utilisez les flèches pour réordonner votre palmarès</Text>
            </View>
            <View style={styles.listGap}>
              {filteredRestaurants.map((r, idx) => (
                <CompactRestoRow
                  key={r.id}
                  r={r}
                  isFirst={idx === 0}
                  isLast={idx === filteredRestaurants.length - 1}
                  isReorderMode={true}
                  onPress={onRestoPress}
                  onReorder={handleReorder}
                />
              ))}
            </View>
          </>
        )}

        {/* ── Normal mode — rangées 88px uniformes ── */}
        {!isReorderMode && filteredRestaurants.length > 0 && (
          <>
            <SectionRule label="Palmarès" />
            <View style={styles.listGap}>
              {filteredRestaurants.map((r) => (
                <RankingRow key={r.id} r={r} onPress={onRestoPress} />
              ))}
            </View>
          </>
        )}
      </ScrollView>

      {/* ShareCard hors-écran */}
      {top3.length >= 3 && (
        <View style={styles.offscreen} pointerEvents="none">
          <ShareCard cardRef={cardRef} category={selectedCategory} restaurants={top3} />
        </View>
      )}
    </React.Fragment>
  );
}

// ─── Styles ──────────────────────────────────────────────────────────────────

const styles = StyleSheet.create({
  scrollContent: {
    paddingHorizontal: 20,
    paddingTop: 28,
    paddingBottom: 160,
  },

  // ── Category list ──
  masthead: { marginBottom: 8 },
  mastheadTitle: {
    fontSize: 32,
    fontFamily: FONTS.boldItalic,
    color: 'white',
    letterSpacing: -0.5,
    marginTop: -8,
    marginBottom: 20,
  },
  searchRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    backgroundColor: 'rgba(255,255,255,0.05)',
    borderWidth: 1,
    borderColor: 'rgba(255,255,255,0.08)',
    borderRadius: 16,
    paddingHorizontal: 16,
    paddingVertical: 11,
    marginBottom: 20,
  },
  searchInput: {
    flex: 1,
    color: 'white',
    fontSize: 14,
    padding: 0,
  },
  categoryGrid: { gap: 14 },
  categoryRow: { flexDirection: 'row', gap: 14 },
  categoryCard: {
    flex: 1,
    height: 190,
    borderRadius: 28,
    overflow: 'hidden',
    backgroundColor: 'rgba(255,255,255,0.04)',
    borderWidth: 1,
    borderColor: 'rgba(255,255,255,0.06)',
    justifyContent: 'flex-end',
  },
  categoryCardBordered: { borderColor: 'rgba(212,168,83,0.25)' },
  pillBadge: {
    position: 'absolute',
    top: 14,
    right: 14,
    backgroundColor: 'rgba(10,10,10,0.65)',
    borderWidth: 1,
    borderColor: 'rgba(212,168,83,0.35)',
    borderRadius: 999,
    paddingHorizontal: 10,
    paddingVertical: 4,
  },
  pillBadgeText: {
    fontSize: 9,
    fontFamily: FONTS.italic,
    color: GOLD_COLOR,
    letterSpacing: 0.5,
  },
  categoryCardBottom: { padding: 16, gap: 4 },
  categoryCardName: {
    fontSize: 20,
    fontFamily: FONTS.boldItalic,
    color: 'white',
    letterSpacing: -0.3,
  },
  categoryStarsRow: { marginTop: 2 },
  categoryTopName: {
    fontSize: 11,
    fontFamily: FONTS.italic,
    color: GOLD_COLOR,
    opacity: 0.8,
    marginTop: 2,
  },

  // ── Empty ──
  emptyContainer: { paddingVertical: 60, alignItems: 'center' },
  emptyText: {
    color: 'rgba(255,255,255,0.2)',
    fontSize: 10,
    textTransform: 'uppercase',
    letterSpacing: 2,
  },

  // ── Detail: atmospheric header ──
  detailHeaderWrap: {
    marginBottom: 24,
    overflow: 'hidden',
  },
  detailGhostName: {
    position: 'absolute',
    top: -14,
    left: -8,
    fontSize: 90,
    fontFamily: FONTS.boldItalic,
    color: 'rgba(212,168,83,0.045)',
    letterSpacing: -3,
    lineHeight: 90,
    textTransform: 'uppercase',
  },
  detailTopRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: 28,
    paddingTop: 2,
  },
  backBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
  },
  backLabel: {
    fontSize: 12,
    fontFamily: FONTS.italic,
    color: 'rgba(255,255,255,0.4)',
    letterSpacing: 0.3,
  },
  detailHeaderActions: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  iconBtn: {
    width: 36,
    height: 36,
    borderRadius: 18,
    borderWidth: 1,
    borderColor: 'rgba(212,168,83,0.25)',
    backgroundColor: 'rgba(212,168,83,0.06)',
    alignItems: 'center',
    justifyContent: 'center',
  },
  textBtn: {
    paddingHorizontal: 16,
    paddingVertical: 8,
    borderRadius: 999,
    borderWidth: 1,
    borderColor: 'rgba(255,255,255,0.12)',
    backgroundColor: 'rgba(255,255,255,0.04)',
  },
  textBtnActive: {
    borderColor: 'rgba(212,168,83,0.4)',
    backgroundColor: 'rgba(212,168,83,0.08)',
  },
  textBtnLabel: {
    fontSize: 10,
    fontFamily: FONTS.boldItalic,
    textTransform: 'uppercase',
    letterSpacing: 1.5,
    color: 'rgba(255,255,255,0.4)',
  },
  textBtnLabelActive: { color: GOLD_COLOR },
  detailTitleBlock: { gap: 4 },
  detailCategoryTitle: {
    fontSize: 42,
    fontFamily: FONTS.boldItalic,
    color: 'white',
    letterSpacing: -1,
    lineHeight: 44,
  },
  detailSubtitle: {
    fontSize: 11,
    fontFamily: FONTS.italic,
    color: 'rgba(212,168,83,0.45)',
    letterSpacing: 0.5,
  },

  // ── Champion card ──
  championCard: {
    height: 250,
    borderRadius: 28,
    overflow: 'hidden',
    borderWidth: 1,
    borderColor: 'rgba(212,168,83,0.35)',
    backgroundColor: 'rgba(16,14,10,0.97)',
    marginBottom: 12,
    justifyContent: 'flex-end',
  },
  champMedalWrap: {
    position: 'absolute',
    top: 18,
    right: 18,
  },
  championContent: {
    flexDirection: 'row',
    alignItems: 'flex-end',
    gap: 14,
    padding: 22,
  },
  championRank: {
    fontSize: 80,
    fontFamily: FONTS.boldItalic,
    color: GOLD_COLOR,
    lineHeight: 76,
    opacity: 0.9,
  },
  championInfo: {
    flex: 1,
    gap: 6,
    paddingBottom: 6,
  },
  championName: {
    fontSize: 24,
    fontFamily: FONTS.boldItalic,
    color: 'white',
    letterSpacing: -0.5,
    lineHeight: 27,
  },
  championAddress: {
    fontSize: 9,
    color: 'rgba(255,255,255,0.35)',
    textTransform: 'uppercase',
    letterSpacing: 1.8,
    marginTop: 2,
  },

  // ── Podium pair ──
  podiumPair: {
    flexDirection: 'row',
    gap: 10,
    marginBottom: 4,
  },
  podiumSideCard: {
    flex: 1,
    height: 150,
    borderRadius: 22,
    overflow: 'hidden',
    backgroundColor: 'rgba(255,255,255,0.04)',
    borderWidth: 1,
    borderColor: 'rgba(255,255,255,0.07)',
    justifyContent: 'flex-end',
  },
  podiumMedalWrap: {
    position: 'absolute',
    top: 12,
    left: 12,
  },
  podiumSideContent: {
    padding: 14,
    gap: 4,
  },
  podiumSideRank: {
    fontSize: 36,
    fontFamily: FONTS.boldItalic,
    lineHeight: 38,
  },
  podiumSideName: {
    fontSize: 13,
    fontFamily: FONTS.boldItalic,
    color: 'white',
    letterSpacing: -0.3,
  },

  // ── Reorder hint ──
  reorderHint: {
    marginBottom: 16,
    alignItems: 'center',
  },
  reorderHintText: {
    fontSize: 10,
    fontFamily: FONTS.italic,
    color: 'rgba(212,168,83,0.4)',
    letterSpacing: 0.3,
    textAlign: 'center',
  },

  // ── List gap ──
  listGap: { gap: 10 },

  // ── Off-screen ShareCard ──
  offscreen: {
    position: 'absolute',
    left: -9999,
    top: -9999,
  },
});
