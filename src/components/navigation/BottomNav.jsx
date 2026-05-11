import { View, Text, TouchableOpacity, StyleSheet } from 'react-native';
import { BookOpen, Award, Compass, Settings2 } from 'lucide-react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import * as Haptics from 'expo-haptics';
import { GOLD_COLOR, FONT_UI } from '../../constants/theme';

const TABS = [
  { key: 'home',      label: 'Accueil',     Icon: BookOpen  },
  { key: 'rankings',  label: 'Collections', Icon: Award     },
  { key: 'discovery', label: 'Explorer',    Icon: Compass   },
  { key: 'settings',  label: 'Gérer',       Icon: Settings2 },
];

export default function BottomNav({ activeTab, onTabChange, onManagePress }) {
  const insets = useSafeAreaInsets();

  function handlePress(key) {
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
    if (key === 'settings') {
      onManagePress();
    } else {
      onTabChange(key);
    }
  }

  return (
    <View style={[styles.wrapper, { paddingBottom: insets.bottom }]} pointerEvents="box-none">

      {/* Fog gradient behind the bar */}
      <LinearGradient
        colors={['transparent', 'rgba(10,10,10,0.7)', 'rgba(10,10,10,0.98)']}
        locations={[0, 0.35, 1]}
        style={styles.fog}
        pointerEvents="none"
      />

      {/* The bar itself */}
      <View style={[styles.bar, { marginBottom: Math.max(insets.bottom, 14) }]}>

        {/* Top shimmer line */}
        <LinearGradient
          colors={['transparent', 'rgba(212,168,83,0.45)', 'transparent']}
          start={{ x: 0, y: 0 }} end={{ x: 1, y: 0 }}
          style={styles.shimmerLine}
          pointerEvents="none"
        />

        {TABS.map(({ key, label, Icon }) => {
          const isActive = activeTab === key;
          return (
            <TouchableOpacity
              key={key}
              onPress={() => handlePress(key)}
              style={styles.tabWrap}
              activeOpacity={0.75}
            >
              {isActive ? (
                /* Active: gold stamp */
                <View style={styles.stamp}>
                  <LinearGradient
                    colors={['#F0CF8E', '#C9A35A']}
                    start={{ x: 0.2, y: 0 }} end={{ x: 0.8, y: 1 }}
                    style={StyleSheet.absoluteFillObject}
                  />
                  <Icon size={17} color="#1A1200" strokeWidth={2.4} />
                  <Text style={styles.stampLabel}>{label}</Text>
                </View>
              ) : (
                /* Inactive: ghost */
                <View style={styles.ghost}>
                  <Icon size={20} color="rgba(255,255,255,0.3)" strokeWidth={1.5} />
                  <Text style={styles.ghostLabel}>{label}</Text>
                </View>
              )}
            </TouchableOpacity>
          );
        })}

      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  wrapper: {
    position: 'absolute',
    bottom: 0,
    left: 0,
    right: 0,
  },
  fog: {
    position: 'absolute',
    bottom: 0,
    left: 0,
    right: 0,
    height: 140,
  },
  bar: {
    marginHorizontal: 14,
    height: 70,
    borderRadius: 999,
    backgroundColor: 'rgba(16,14,10,0.97)',
    borderWidth: 1,
    borderColor: 'rgba(212,168,83,0.28)',
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 6,
    overflow: 'hidden',
    // Elevation
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 12 },
    shadowOpacity: 0.7,
    shadowRadius: 24,
    elevation: 20,
  },
  shimmerLine: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    height: 1,
  },
  tabWrap: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    height: '100%',
  },
  // Active state — gold stamp
  stamp: {
    height: 52,
    paddingHorizontal: 10,
    borderRadius: 999,
    alignItems: 'center',
    justifyContent: 'center',
    gap: 3,
    overflow: 'hidden',
    minWidth: 72,
    // Gold glow
    shadowColor: GOLD_COLOR,
    shadowOffset: { width: 0, height: 0 },
    shadowOpacity: 0.55,
    shadowRadius: 10,
    elevation: 8,
  },
  stampLabel: {
    fontSize: 8,
    fontWeight: '900',
    fontFamily: FONT_UI.bold,
    textTransform: 'uppercase',
    letterSpacing: 0.8,
    color: '#1A1200',
  },
  // Inactive state — ghost
  ghost: {
    alignItems: 'center',
    justifyContent: 'center',
    gap: 4,
    paddingHorizontal: 4,
  },
  ghostLabel: {
    fontSize: 7.5,
    fontWeight: '700',
    fontFamily: FONT_UI.bold,
    textTransform: 'uppercase',
    letterSpacing: 0.6,
    color: 'rgba(255,255,255,0.28)',
  },
});
