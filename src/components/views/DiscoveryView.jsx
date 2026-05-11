import React from 'react';
import { View, Text, TouchableOpacity, ScrollView, StyleSheet, Alert } from 'react-native';
import { MapPin, CheckCheck, Trash2, Compass } from 'lucide-react-native';
import { GOLD_COLOR, FONTS, FONT_UI } from '../../constants/theme';

export default function DiscoveryView({ discoveries, onPromote, onDelete }) {
  return (
    <ScrollView
      showsVerticalScrollIndicator={false}
      contentContainerStyle={{ paddingHorizontal: 24, paddingTop: 32, paddingBottom: 160 }}
    >
      {/* Header */}
      <View style={{ gap: 4, marginBottom: 32 }}>
        <Text style={styles.title}>Mes Envies</Text>
        <Text style={styles.subtitle}>
          {discoveries.length > 0
            ? `${discoveries.length} adresse${discoveries.length > 1 ? 's' : ''} à goûter`
            : 'Mes envies culinaires'}
        </Text>
      </View>

      {discoveries.length === 0 ? (
        /* Empty state */
        <View style={styles.emptyState}>
          <Compass size={48} color="rgba(255,255,255,0.08)" />
          <Text style={styles.emptyTitle}>Votre prochaine pépite{'\n'}vous attend quelque part</Text>
          <Text style={styles.emptyHint}>Utilisez "Nouvelle découverte" pour la noter</Text>
        </View>
      ) : (
        <View style={{ gap: 16 }}>
          {discoveries.map((disco) => (
            <View key={disco.id} style={styles.card}>
              {/* Top row */}
              <View style={styles.cardTop}>
                <View style={{ flex: 1, gap: 4 }}>
                  {disco.type ? (
                    <Text style={styles.discoType}>{disco.type}</Text>
                  ) : null}
                  <Text style={styles.discoName}>{disco.name}</Text>
                </View>
                <TouchableOpacity
                  onPress={() => Alert.alert(
                    'Supprimer ?',
                    disco.name,
                    [
                      { text: 'Annuler', style: 'cancel' },
                      { text: 'Supprimer', style: 'destructive', onPress: () => onDelete(disco.id) },
                    ]
                  )}
                  style={styles.deleteBtn}
                  activeOpacity={0.7}
                  hitSlop={{ top: 8, right: 8, bottom: 8, left: 8 }}
                >
                  <Trash2 size={14} color="rgba(255,255,255,0.2)" />
                </TouchableOpacity>
              </View>

              {/* Meta row */}
              {(disco.address || disco.url) && (
                <View style={styles.metaRow}>
                  {disco.address ? (
                    <View style={{ flexDirection: 'row', alignItems: 'center', gap: 6, flex: 1 }}>
                      <MapPin size={11} color="rgba(255,255,255,0.25)" />
                      <Text style={styles.metaText} numberOfLines={1}>{disco.address}</Text>
                    </View>
                  ) : null}
                  {disco.url ? (
                    <Text style={styles.sourceText} numberOfLines={1}>{disco.url}</Text>
                  ) : null}
                </View>
              )}

              {/* CTA — J'y suis allé */}
              <TouchableOpacity
                onPress={() => onPromote(disco)}
                style={styles.ctaBtn}
                activeOpacity={0.8}
              >
                <CheckCheck size={15} color={GOLD_COLOR} />
                <Text style={styles.ctaText}>J'y suis allé !</Text>
              </TouchableOpacity>
            </View>
          ))}
        </View>
      )}
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  title: {
    fontSize: 38,
    fontFamily: FONTS.boldItalic,
    color: 'white',
    lineHeight: 42,
    marginBottom: 4,
  },
  subtitle: {
    fontSize: 9,
    fontFamily: FONT_UI.semiBold,
    textTransform: 'uppercase',
    letterSpacing: 2,
    color: 'rgba(255,255,255,0.3)',
  },
  // Empty state
  emptyState: {
    paddingTop: 80,
    alignItems: 'center',
    gap: 16,
  },
  emptyTitle: {
    fontSize: 16,
    fontStyle: 'italic',
    color: 'rgba(255,255,255,0.25)',
    textAlign: 'center',
    lineHeight: 24,
  },
  emptyHint: {
    fontSize: 9,
    textTransform: 'uppercase',
    letterSpacing: 1.5,
    color: 'rgba(255,255,255,0.12)',
    textAlign: 'center',
  },
  // Card
  card: {
    backgroundColor: 'rgba(255,255,255,0.04)',
    borderWidth: 1,
    borderColor: 'rgba(255,255,255,0.07)',
    borderRadius: 28,
    padding: 24,
    gap: 16,
  },
  cardTop: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    justifyContent: 'space-between',
    gap: 12,
  },
  discoType: {
    fontSize: 8,
    fontWeight: 'bold',
    color: GOLD_COLOR,
    textTransform: 'uppercase',
    letterSpacing: 3,
    opacity: 0.8,
  },
  discoName: {
    fontSize: 26,
    fontFamily: FONTS.boldItalic,
    color: 'white',
  },
  deleteBtn: {
    marginTop: 4,
    padding: 4,
  },
  // Meta
  metaRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  metaText: {
    fontSize: 9,
    textTransform: 'uppercase',
    letterSpacing: 1.5,
    color: 'rgba(255,255,255,0.25)',
    flex: 1,
  },
  sourceText: {
    fontSize: 9,
    color: 'rgba(255,255,255,0.2)',
    fontStyle: 'italic',
    maxWidth: 120,
  },
  // CTA
  ctaBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
    paddingVertical: 12,
    backgroundColor: 'rgba(212,168,83,0.07)',
    borderWidth: 1,
    borderColor: 'rgba(212,168,83,0.2)',
    borderRadius: 16,
  },
  ctaText: {
    fontSize: 11,
    fontWeight: 'bold',
    textTransform: 'uppercase',
    letterSpacing: 1.5,
    color: GOLD_COLOR,
  },
});
