import React from 'react';
import { Modal, View, Text, TouchableOpacity, Image, ScrollView, StyleSheet, Alert } from 'react-native';
import { X, Soup, Beef, IceCreamCone, Wine, Plus, Star, Pencil, Trash2 } from 'lucide-react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { latestVisit, timeAgo, ordinalVisit, formatMonthYear } from '../../utils/date';
import { GOLD_COLOR, ITEM_EMOJIS, FONTS } from '../../constants/theme';

const MENU_ICONS = { entree: Soup, plat: Beef, dessert: IceCreamCone, cocktail: Wine };

function VisitStars({ value }) {
  return (
    <View style={{ flexDirection: 'row', gap: 3 }}>
      {[1,2,3,4,5].map(n => (
        <Star key={n} size={12} color={n <= value ? GOLD_COLOR : 'rgba(255,255,255,0.1)'} fill={n <= value ? GOLD_COLOR : 'transparent'} />
      ))}
    </View>
  );
}

export default function RestaurantDetailModal({ restaurant, onClose, onAddVisit, onEdit, onDelete, onEditVisit }) {
  const last = latestVisit(restaurant);
  const visitsReversed = [...(restaurant.visits || [])].reverse();

  return (
    <Modal visible={true} animationType="slide" transparent onRequestClose={onClose}>
      <View style={styles.backdrop}>
        <TouchableOpacity style={StyleSheet.absoluteFillObject} onPress={onClose} activeOpacity={1} />
        <View style={styles.sheet}>
          {/* Hero image from latest visit */}
          <View style={{ height: 280, backgroundColor: 'rgba(255,255,255,0.04)' }}>
            {!!last.image && <Image source={{ uri: last.image }} style={StyleSheet.absoluteFillObject} resizeMode="cover" />}
            <LinearGradient colors={['rgba(12,9,6,0.2)', 'rgba(12,9,6,0.3)', '#0C0906']} locations={[0, 0.5, 1]} style={StyleSheet.absoluteFillObject} />
            <TouchableOpacity onPress={onClose} style={styles.closeBtn} accessibilityLabel="Fermer" accessibilityRole="button">
              <X size={20} color="white" />
            </TouchableOpacity>
            <TouchableOpacity onPress={() => { onClose(); setTimeout(() => onEdit(restaurant), 300); }} style={styles.editBtn} accessibilityLabel="Modifier le restaurant" accessibilityRole="button">
              <Pencil size={16} color="white" />
            </TouchableOpacity>
            <TouchableOpacity
              onPress={() => Alert.alert(
                'Supprimer ce restaurant ?',
                `"${restaurant.name}" et toutes ses visites seront supprimés définitivement.`,
                [
                  { text: 'Annuler', style: 'cancel' },
                  { text: 'Supprimer', style: 'destructive', onPress: () => { onClose(); onDelete(restaurant.id); } },
                ]
              )}
              style={styles.deleteBtn}
              accessibilityLabel="Supprimer le restaurant"
              accessibilityRole="button"
            >
              <Trash2 size={16} color="rgba(239,68,68,0.85)" />
            </TouchableOpacity>
          </View>

          <ScrollView contentContainerStyle={styles.scrollContent} showsVerticalScrollIndicator={false}>
            {/* Restaurant identity */}
            <View style={{ gap: 8, marginBottom: 24 }}>
              <Text style={styles.typeLabel}>{restaurant.type}</Text>
              <View style={{ flexDirection: 'row', justifyContent: 'space-between', alignItems: 'flex-start' }}>
                <Text style={styles.restoName}>{restaurant.name}</Text>
                <VisitStars value={last.stars} />
              </View>
              <Text style={styles.address}>{restaurant.address}</Text>
              <Text style={styles.visitSummary}>
                {ordinalVisit(restaurant.visits.length)} · {timeAgo(last.date)}
              </Text>
            </View>

            {/* Nouvelle visite button */}
            <TouchableOpacity
              onPress={() => { onClose(); setTimeout(() => onAddVisit(restaurant), 300); }}
              style={styles.newVisitBtn}
              activeOpacity={0.8}
            >
              <Plus size={16} color={GOLD_COLOR} />
              <Text style={styles.newVisitBtnText}>Nouvelle visite</Text>
            </TouchableOpacity>

            {/* Timeline */}
            <View style={styles.timeline}>
              {visitsReversed.map((visit, idx) => {
                const visitNumber = restaurant.visits.length - idx;
                const hasPhotos = visit.photos && visit.photos.length > 0;
                const hasDishes = visit.menu && Object.values(visit.menu).some(arr => Array.isArray(arr) && arr.length > 0);
                return (
                  <View key={visit.id} style={styles.visitEntry}>
                    {/* Timeline dot + line */}
                    <View style={styles.timelineLeft}>
                      <View style={[styles.timelineDot, idx === 0 && styles.timelineDotLatest]} />
                      {idx < visitsReversed.length - 1 && <View style={styles.timelineLine} />}
                    </View>

                    <View style={styles.visitContent}>
                      {/* Visit header */}
                      <View style={{ flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', marginBottom: 12 }}>
                        <View style={{ gap: 4 }}>
                          <Text style={[styles.visitOrdinal, idx === 0 && { color: GOLD_COLOR }]}>
                            {ordinalVisit(visitNumber)}
                          </Text>
                          <Text style={styles.visitDate}>{formatMonthYear(visit.date)} · {timeAgo(visit.date)}</Text>
                        </View>
                        <View style={{ flexDirection: 'row', alignItems: 'center', gap: 12 }}>
                          <VisitStars value={visit.stars} />
                          {onEditVisit && (
                            <TouchableOpacity
                              onPress={() => { onClose(); setTimeout(() => onEditVisit(restaurant, visit), 300); }}
                              hitSlop={{ top: 10, right: 10, bottom: 10, left: 10 }}
                            >
                              <Pencil size={13} color="rgba(255,255,255,0.25)" />
                            </TouchableOpacity>
                          )}
                        </View>
                      </View>

                      {/* Photos */}
                      {hasPhotos && (
                        <ScrollView horizontal showsHorizontalScrollIndicator={false}
                          style={{ marginHorizontal: -4, marginBottom: 12 }}
                          contentContainerStyle={{ paddingHorizontal: 4, gap: 8 }}>
                          {visit.photos.map((uri, i) => (
                            <Image key={i} source={{ uri }} style={styles.visitPhoto} resizeMode="cover" />
                          ))}
                        </ScrollView>
                      )}

                      {/* Menu */}
                      {hasDishes && (
                        <View style={{ gap: 8, marginBottom: 12 }}>
                          {Object.entries(visit.menu).map(([key, dishes]) => {
                            if (!Array.isArray(dishes) || dishes.length === 0) return null;
                            const Icon = MENU_ICONS[key];
                            return (
                              <View key={key} style={styles.menuRow}>
                                <View style={styles.menuIconWrap}>
                                  {Icon && <Icon size={14} color={GOLD_COLOR} />}
                                </View>
                                <View style={{ flex: 1 }}>
                                  <Text style={styles.menuKey}>{key} {ITEM_EMOJIS[key]}</Text>
                                  <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 6, marginTop: 4 }}>
                                    {dishes.map((dish, i) => (
                                      <View key={i} style={[styles.dishTag, dish.emoji && styles.dishTagFav]}>
                                        {dish.emoji && <Text style={{ fontSize: 12 }}>{dish.emoji}</Text>}
                                        <Text style={[styles.dishText, dish.emoji && { color: 'white' }]}>{dish.text}</Text>
                                      </View>
                                    ))}
                                  </View>
                                </View>
                              </View>
                            );
                          })}
                        </View>
                      )}

                      {/* Description */}
                      {!!visit.description && (
                        <View style={styles.descCard}>
                          <Text style={styles.descText}>"{visit.description}"</Text>
                        </View>
                      )}
                    </View>
                  </View>
                );
              })}
            </View>
          </ScrollView>
        </View>
      </View>
    </Modal>
  );
}

const styles = StyleSheet.create({
  backdrop: {
    flex: 1,
    backgroundColor: 'rgba(0,0,0,0.95)',
    justifyContent: 'flex-end',
  },
  sheet: {
    height: '92%',
    backgroundColor: '#0A0A0A',
    borderTopLeftRadius: 50,
    borderTopRightRadius: 50,
    borderTopWidth: 1,
    borderColor: 'rgba(255,255,255,0.1)',
    overflow: 'hidden',
  },
  closeBtn: {
    position: 'absolute',
    top: 32,
    right: 32,
    padding: 12,
    backgroundColor: 'rgba(0,0,0,0.4)',
    borderRadius: 999,
  },
  editBtn: {
    position: 'absolute',
    top: 32,
    right: 88,
    padding: 12,
    backgroundColor: 'rgba(0,0,0,0.4)',
    borderRadius: 999,
  },
  deleteBtn: {
    position: 'absolute',
    top: 32,
    left: 32,
    padding: 12,
    backgroundColor: 'rgba(0,0,0,0.4)',
    borderRadius: 999,
  },
  scrollContent: {
    padding: 32,
    paddingBottom: 80,
  },
  typeLabel: {
    fontSize: 10,
    fontWeight: 'bold',
    textTransform: 'uppercase',
    letterSpacing: 2,
    color: '#E5C17E',
  },
  restoName: {
    fontSize: 40,
    fontFamily: FONTS.boldItalic,
    color: 'white',
    flex: 1,
    marginRight: 16,
  },
  address: {
    fontSize: 10,
    color: 'rgba(255,255,255,0.3)',
    textTransform: 'uppercase',
    letterSpacing: 3,
  },
  visitSummary: {
    fontSize: 11,
    color: 'rgba(212,168,83,0.6)',
    fontStyle: 'italic',
    letterSpacing: 0.5,
  },
  newVisitBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
    paddingVertical: 14,
    marginBottom: 32,
    backgroundColor: 'rgba(212,168,83,0.08)',
    borderWidth: 1,
    borderColor: 'rgba(212,168,83,0.25)',
    borderRadius: 16,
  },
  newVisitBtnText: {
    fontSize: 12,
    fontWeight: 'bold',
    textTransform: 'uppercase',
    letterSpacing: 2,
    color: GOLD_COLOR,
  },
  timeline: {
    gap: 0,
  },
  visitEntry: {
    flexDirection: 'row',
    gap: 16,
  },
  timelineLeft: {
    alignItems: 'center',
    width: 16,
    paddingTop: 4,
  },
  timelineDot: {
    width: 10,
    height: 10,
    borderRadius: 999,
    backgroundColor: 'rgba(255,255,255,0.2)',
    borderWidth: 2,
    borderColor: 'rgba(255,255,255,0.1)',
  },
  timelineDotLatest: {
    backgroundColor: GOLD_COLOR,
    borderColor: 'rgba(212,168,83,0.4)',
  },
  timelineLine: {
    width: 1,
    flex: 1,
    backgroundColor: 'rgba(255,255,255,0.06)',
    marginTop: 6,
    marginBottom: 0,
  },
  visitContent: {
    flex: 1,
    paddingBottom: 32,
  },
  visitOrdinal: {
    fontSize: 14,
    fontWeight: 'bold',
    color: 'rgba(255,255,255,0.7)',
    fontStyle: 'italic',
  },
  visitDate: {
    fontSize: 10,
    color: 'rgba(255,255,255,0.3)',
    textTransform: 'uppercase',
    letterSpacing: 1.5,
  },
  visitPhoto: {
    width: 160,
    height: 110,
    borderRadius: 16,
    backgroundColor: 'rgba(255,255,255,0.05)',
  },
  menuRow: {
    flexDirection: 'row',
    gap: 12,
    alignItems: 'flex-start',
  },
  menuIconWrap: {
    width: 28,
    height: 28,
    backgroundColor: 'rgba(212,168,83,0.1)',
    borderRadius: 8,
    alignItems: 'center',
    justifyContent: 'center',
    marginTop: 2,
  },
  menuKey: {
    fontSize: 8,
    fontWeight: 'bold',
    color: 'rgba(255,255,255,0.4)',
    textTransform: 'uppercase',
    letterSpacing: 1,
  },
  dishTag: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 5,
    paddingHorizontal: 10,
    paddingVertical: 6,
    backgroundColor: 'rgba(255,255,255,0.07)',
    borderRadius: 999,
    borderWidth: 1,
    borderColor: 'rgba(255,255,255,0.1)',
  },
  dishTagFav: {
    backgroundColor: 'rgba(212,168,83,0.1)',
    borderColor: 'rgba(212,168,83,0.35)',
  },
  dishText: {
    fontSize: 13,
    fontStyle: 'italic',
    color: 'rgba(255,255,255,0.75)',
  },
  descCard: {
    padding: 20,
    backgroundColor: 'rgba(255,255,255,0.04)',
    borderRadius: 20,
    borderWidth: 1,
    borderColor: 'rgba(255,255,255,0.05)',
  },
  descText: {
    fontStyle: 'italic',
    fontSize: 15,
    color: 'rgba(209,213,219,1)',
    lineHeight: 24,
  },
});
