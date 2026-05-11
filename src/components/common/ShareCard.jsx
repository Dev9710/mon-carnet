import React from 'react';
import { View, Text, Image, StyleSheet } from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { Star } from 'lucide-react-native';
import { GOLD_COLOR, FONTS } from '../../constants/theme';
import { latestVisit } from '../../utils/date';

// Rendu hors-écran — capturé via captureRef, jamais affiché directement
export default function ShareCard({ category, restaurants, cardRef }) {
  const top3 = restaurants.slice(0, 3);
  const coverImage = latestVisit(top3[0]).image;

  return (
    <View ref={cardRef} style={styles.card} collapsable={false}>
      {/* Fond — photo du #1 */}
      {!!coverImage && (
        <Image source={{ uri: coverImage }} style={StyleSheet.absoluteFillObject} resizeMode="cover" />
      )}
      <LinearGradient
        colors={['rgba(10,10,10,0.35)', 'rgba(10,10,10,0.97)']}
        style={StyleSheet.absoluteFillObject}
      />

      {/* Contenu */}
      <View style={styles.inner}>
        {/* Header */}
        <View style={styles.header}>
          <Text style={styles.label}>MES FAVS</Text>
          <Text style={styles.category}>{category}</Text>
          <View style={styles.divider} />
        </View>

        {/* Top 3 */}
        <View style={styles.list}>
          {top3.map((r, idx) => {
            const last = latestVisit(r);
            return (
              <View key={r.id} style={styles.row}>
                <Text style={[styles.rank, idx === 0 && styles.rankGold]}>
                  {idx + 1}
                </Text>
                <View style={styles.info}>
                  <Text style={styles.name} numberOfLines={1}>{r.name}</Text>
                  {!!r.address && (
                    <Text style={styles.address} numberOfLines={1}>{r.address}</Text>
                  )}
                </View>
                <View style={styles.stars}>
                  {Array.from({ length: last.stars }).map((_, i) => (
                    <Star key={i} size={9} color={GOLD_COLOR} fill={GOLD_COLOR} />
                  ))}
                </View>
              </View>
            );
          })}
        </View>

        {/* Branding */}
        <Text style={styles.branding}>LE CARNET · Archivage Culinaire</Text>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  card: {
    width: 360,
    height: 480,
    backgroundColor: '#0A0A0A',
    borderRadius: 32,
    overflow: 'hidden',
  },
  inner: {
    flex: 1,
    padding: 36,
    justifyContent: 'flex-end',
  },
  header: {
    marginBottom: 28,
  },
  label: {
    fontSize: 9,
    fontWeight: 'bold',
    letterSpacing: 3,
    color: GOLD_COLOR,
    textTransform: 'uppercase',
    marginBottom: 6,
  },
  category: {
    fontSize: 36,
    fontFamily: FONTS.italic,
    color: 'white',
    marginBottom: 16,
  },
  divider: {
    height: 1,
    backgroundColor: 'rgba(212,168,83,0.25)',
  },
  list: {
    gap: 20,
    marginBottom: 32,
  },
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 16,
  },
  rank: {
    fontSize: 28,
    fontFamily: FONTS.italic,
    color: 'rgba(255,255,255,0.3)',
    width: 28,
    textAlign: 'center',
  },
  rankGold: {
    color: GOLD_COLOR,
  },
  info: {
    flex: 1,
    gap: 2,
  },
  name: {
    fontSize: 17,
    fontWeight: 'bold',
    color: 'white',
    letterSpacing: -0.3,
  },
  address: {
    fontSize: 9,
    color: 'rgba(255,255,255,0.35)',
    textTransform: 'uppercase',
    letterSpacing: 1.5,
  },
  stars: {
    flexDirection: 'row',
    gap: 2,
  },
  branding: {
    fontSize: 8,
    fontWeight: 'bold',
    letterSpacing: 2,
    color: 'rgba(255,255,255,0.2)',
    textTransform: 'uppercase',
    textAlign: 'center',
  },
});
