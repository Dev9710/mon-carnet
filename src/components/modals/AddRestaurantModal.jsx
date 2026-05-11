import React, { useState } from 'react';
import {
  Modal, View, Text, TouchableOpacity, TextInput, Image,
  ScrollView, StyleSheet, KeyboardAvoidingView, Platform,
} from 'react-native';
import { X, Check, Soup, Beef, IceCreamCone, Wine, Gem, ChevronRight, ImagePlus, Utensils, MapPin, Search } from 'lucide-react-native';
import { GooglePlacesAutocomplete } from 'react-native-google-places-autocomplete';
import { GOOGLE_PLACES_API_KEY } from '../../constants/config';

import * as ImagePicker from 'expo-image-picker';
import * as FileSystem from 'expo-file-system';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import * as Haptics from 'expo-haptics';
import StarRating from '../common/StarRating';
import CategoryPickerModal from './CategoryPickerModal';
import { GOLD_COLOR, FONTS } from '../../constants/theme';
import { ordinalVisit } from '../../utils/date';

const MENU_ITEMS = [
  { key: 'entree',   label: 'Entrée',   Icon: Soup        },
  { key: 'plat',     label: 'Plat',     Icon: Beef        },
  { key: 'dessert',  label: 'Dessert',  Icon: IceCreamCone },
  { key: 'cocktail', label: 'Cocktail', Icon: Wine        },
];

const EMOJI_REACTIONS = ['❤️', '🔥', '⭐', '😍', '👑', '🏆', '💎', '🫶', '✨', '🎯'];

export default function AddRestaurantModal({
  visible, newResto, onRestoChange, categories,
  onSubmit, onClose,
  restaurant = null, isEditMode = false, isEditVisitMode = false,
}) {
  const [isCategoryPickerOpen, setIsCategoryPickerOpen] = useState(false);
  const [isAssiettOpen,        setIsAssiettOpen]        = useState(false);
  const [activeInput,          setActiveInput]          = useState(null);
  const [inputText,            setInputText]            = useState('');
  const [emojiTarget,          setEmojiTarget]          = useState(null);
  const [focusedField,         setFocusedField]         = useState(null);
  const [isManualMode,         setIsManualMode]         = useState(false);
  const insets = useSafeAreaInsets();

  const isValid = isEditMode
    ? !!newResto.name
    : (restaurant ? newResto.stars > 0 : !!(newResto.name && newResto.stars > 0));

  // ─── Photos ───────────────────────────────────────────────────────────────
  const persistImage = async (uri) => {
    const filename = `carnet_${Date.now()}.jpg`;
    const dest = `${FileSystem.documentDirectory}${filename}`;
    await FileSystem.copyAsync({ from: uri, to: dest });
    return dest;
  };

  const addPhoto = async () => {
    if ((newResto.photos || []).length >= 4) return;
    const perm = await ImagePicker.requestMediaLibraryPermissionsAsync();
    if (!perm.granted) return;
    const result = await ImagePicker.launchImageLibraryAsync({ mediaTypes: ['images'], quality: 0.85 });
    if (!result.canceled) {
      const uri = await persistImage(result.assets[0].uri);
      const newPhotos = [...(newResto.photos || []), uri];
      onRestoChange({ ...newResto, photos: newPhotos, image: newPhotos[0] });
    }
  };

  const removePhoto = (index) => {
    const updated = [...(newResto.photos || [])];
    updated.splice(index, 1);
    onRestoChange({ ...newResto, photos: updated, image: updated[0] || '' });
  };

  // ─── Menu ─────────────────────────────────────────────────────────────────
  const addDish = (category) => {
    if (!inputText.trim()) return;
    const current = newResto.menu[category] || [];
    if (current.length >= 2) return;
    onRestoChange({
      ...newResto,
      menu: { ...newResto.menu, [category]: [...current, { text: inputText.trim(), emoji: null }] },
    });
    setInputText('');
    setActiveInput(null);
  };

  const removeDish = (category, index) => {
    const updated = [...(newResto.menu[category] || [])];
    updated.splice(index, 1);
    onRestoChange({ ...newResto, menu: { ...newResto.menu, [category]: updated } });
    if (emojiTarget?.category === category && emojiTarget?.index === index) setEmojiTarget(null);
  };

  const applyEmoji = (emoji) => {
    if (!emojiTarget) return;
    const { category, index } = emojiTarget;
    const updated = [...(newResto.menu[category] || [])];
    updated[index] = { ...updated[index], emoji: updated[index].emoji === emoji ? null : emoji };
    onRestoChange({ ...newResto, menu: { ...newResto.menu, [category]: updated } });
    setEmojiTarget(null);
  };

  const toggleInput = (key) => {
    if (activeInput === key) { setActiveInput(null); setInputText(''); }
    else { setActiveInput(key); setInputText(''); setEmojiTarget(null); }
  };

  const toggleEmojiPicker = (category, index) => {
    if (emojiTarget?.category === category && emojiTarget?.index === index) setEmojiTarget(null);
    else { setEmojiTarget({ category, index }); setActiveInput(null); setInputText(''); }
  };

  // ─── Wording helpers ──────────────────────────────────────────────────────
  const titleText = isEditMode
    ? 'Modifier la pépite'
    : restaurant
      ? restaurant.name
      : 'Archivage';

  const subtitleText = isEditMode
    ? 'Mettre à jour les infos'
    : restaurant
      ? ordinalVisit(restaurant.visits.length + 1)
      : 'Nouveau trésor à archiver';

  const submitLabel = isEditMode
    ? 'ENREGISTRER LES MODIFICATIONS'
    : isEditVisitMode
      ? 'MODIFIER CETTE VISITE'
      : restaurant
        ? 'ARCHIVER CETTE VISITE'
        : 'SCELLER DANS LE CARNET';

  // ─── Render ───────────────────────────────────────────────────────────────
  const photos   = newResto.photos || [];
  const hasDishes = Object.values(newResto.menu || {}).some(arr => Array.isArray(arr) && arr.length > 0);

  return (
    <>
      <Modal visible={visible} animationType="slide" transparent onRequestClose={onClose}>
        <KeyboardAvoidingView style={{ flex: 1 }} behavior={Platform.OS === 'ios' ? 'padding' : 'height'}>
          <View style={styles.backdrop}>
            <TouchableOpacity style={StyleSheet.absoluteFillObject} onPress={onClose} activeOpacity={1} />

            <View style={[styles.sheet, { paddingBottom: insets.bottom }]}>

              {/* Gold shimmer at top of sheet — simple View, no gradient (avoids Android flicker) */}
              <View style={styles.shimmerLine} pointerEvents="none" />

              {/* Drag handle */}
              <View style={styles.handle} />

              <ScrollView
                contentContainerStyle={styles.scrollContent}
                showsVerticalScrollIndicator={false}
                keyboardShouldPersistTaps="always"
              >

                {/* ── HEADER ─────────────────────────────────── */}
                <View style={styles.headerRow}>
                  <View style={{ flex: 1, paddingRight: 16 }}>
                    {/* Eyebrow */}
                    <View style={styles.eyebrowRow}>
                      <Gem size={9} color={GOLD_COLOR} fill={GOLD_COLOR} />
                      <Text style={styles.eyebrow}>{subtitleText}</Text>
                    </View>
                    {/* Title */}
                    <Text style={styles.sheetTitle} numberOfLines={1}>{titleText}</Text>
                  </View>
                  <TouchableOpacity
                    onPress={() => { Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light); onClose(); }}
                    style={styles.closeBtn}
                  >
                    <X size={18} color="rgba(255,255,255,0.5)" />
                  </TouchableOpacity>
                </View>

                {/* ── LIEU / TYPE / ADRESSE ──────────────────── */}
                {!restaurant && (
                  <>
                    <SectionDivider label="Le lieu" />

                    {!isManualMode ? (
                      /* ── MODE RECHERCHE ── */
                      <View style={styles.fieldGroup}>
                        <Text style={styles.label}>Rechercher le restaurant</Text>
                        <GooglePlacesAutocomplete
                          placeholder="Sushi Yoshida, Le Comptoir..."
                          onPress={(data, details = null) => {
                            const name = data.structured_formatting?.main_text || data.description;
                            const address = details?.formatted_address || data.description;
                            onRestoChange({ ...newResto, name, address });
                          }}
                          fetchDetails={true}
                          query={{ key: GOOGLE_PLACES_API_KEY, language: 'fr', types: 'establishment' }}
                          styles={placesStyles}
                          textInputProps={{
                            placeholderTextColor: 'rgba(255,255,255,0.18)',
                            onFocus: () => setFocusedField('search'),
                            onBlur: () => setFocusedField(null),
                          }}
                          enablePoweredByContainer={false}
                          debounce={300}
                          minLength={2}
                          keyboardShouldPersistTaps="handled"
                          onFail={(error) => console.error('Places API error:', error)}
                          onNotFound={() => console.log('Places: aucun résultat')}
                          onTimeout={() => console.log('Places: timeout')}
                        />

                        {!!newResto.name && (
                          <View style={styles.selectedCard}>
                            <View style={styles.selectedCardIcon}>
                              <MapPin size={13} color={GOLD_COLOR} />
                            </View>
                            <View style={{ flex: 1, gap: 2 }}>
                              <Text style={styles.selectedCardName}>{newResto.name}</Text>
                              {!!newResto.address && (
                                <Text style={styles.selectedCardAddr} numberOfLines={1}>{newResto.address}</Text>
                              )}
                            </View>
                          </View>
                        )}

                        <View style={{ marginTop: 14 }}>
                          <Text style={styles.label}>Sa spécialité</Text>
                          <TouchableOpacity
                            onPress={() => setIsCategoryPickerOpen(true)}
                            style={[styles.input, styles.inputRow, { marginTop: 8 }]}
                          >
                            <Text style={{ color: newResto.type ? 'white' : 'rgba(255,255,255,0.18)', fontSize: 14 }}>
                              {newResto.type || 'Quelle cuisine ?'}
                            </Text>
                            <ChevronRight size={16} color="rgba(255,255,255,0.2)" />
                          </TouchableOpacity>
                        </View>

                        <TouchableOpacity
                          onPress={() => setIsManualMode(true)}
                          style={styles.modeToggle}
                          hitSlop={{ top: 10, right: 10, bottom: 10, left: 10 }}
                        >
                          <Text style={styles.modeToggleText}>Saisir manuellement →</Text>
                        </TouchableOpacity>
                      </View>
                    ) : (
                      /* ── MODE MANUEL ── */
                      <>
                        <TouchableOpacity
                          onPress={() => setIsManualMode(false)}
                          style={[styles.modeToggle, styles.modeToggleSearch]}
                          hitSlop={{ top: 10, right: 10, bottom: 10, left: 10 }}
                        >
                          <Search size={10} color={GOLD_COLOR} />
                          <Text style={[styles.modeToggleText, { color: GOLD_COLOR }]}>← Utiliser la recherche</Text>
                        </TouchableOpacity>

                        <View style={styles.fieldGroup}>
                          <Text style={styles.label}>Nom de la pépite</Text>
                          <TextInput
                            placeholder="Quel est le nom du lieu ?"
                            placeholderTextColor="rgba(255,255,255,0.18)"
                            value={newResto.name}
                            onChangeText={(text) => onRestoChange({ ...newResto, name: text })}
                            onFocus={() => setFocusedField('name')}
                            onBlur={() => setFocusedField(null)}
                            style={[styles.input, focusedField === 'name' && styles.inputFocused]}
                          />
                        </View>

                        <View style={styles.fieldGroup}>
                          <Text style={styles.label}>Sa spécialité</Text>
                          <TouchableOpacity
                            onPress={() => setIsCategoryPickerOpen(true)}
                            style={[styles.input, styles.inputRow]}
                          >
                            <Text style={{ color: newResto.type ? 'white' : 'rgba(255,255,255,0.18)', fontSize: 14 }}>
                              {newResto.type || 'Quelle cuisine ?'}
                            </Text>
                            <ChevronRight size={16} color="rgba(255,255,255,0.2)" />
                          </TouchableOpacity>
                        </View>

                        <View style={styles.fieldGroup}>
                          <Text style={styles.label}>Où trouver cette pépite</Text>
                          <TextInput
                            placeholder="Adresse, quartier, ville..."
                            placeholderTextColor="rgba(255,255,255,0.18)"
                            value={newResto.address}
                            onChangeText={(text) => onRestoChange({ ...newResto, address: text })}
                            onFocus={() => setFocusedField('address')}
                            onBlur={() => setFocusedField(null)}
                            style={[styles.input, focusedField === 'address' && styles.inputFocused]}
                          />
                        </View>
                      </>
                    )}
                  </>
                )}

                {/* ── VERDICT ────────────────────────────────── */}
                {!isEditMode && (
                  <>
                    <SectionDivider label="Le verdict" />
                    <View style={styles.verdictWrap}>
                      <Text style={styles.verdictHint}>Combien d'étoiles mérite cette pépite ?</Text>
                      <StarRating
                        value={newResto.stars}
                        onChange={(stars) => {
                          Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
                          onRestoChange({ ...newResto, stars });
                        }}
                      />
                    </View>
                  </>
                )}

                {!isEditMode && (
                  <>
                    {/* ── SOUVENIRS PHOTOS ───────────────────── */}
                    <SectionDivider label="Souvenirs photos" />
                    <View style={styles.fieldGroup}>
                      <View style={styles.photosLabelRow}>
                        <Text style={styles.label}>Photos · {photos.length}/4</Text>
                        {photos.length > 0 && (
                          <Text style={styles.photosHint}>La 1ère devient la cover</Text>
                        )}
                      </View>
                      <View style={styles.photosRow}>
                        {photos.map((uri, idx) => (
                          <View key={idx} style={styles.photoThumb}>
                            <Image source={{ uri }} style={StyleSheet.absoluteFillObject} resizeMode="cover" />
                            {idx === 0 && (
                              <View style={styles.coverBadge}>
                                <Text style={styles.coverBadgeText}>COVER</Text>
                              </View>
                            )}
                            <TouchableOpacity
                              onPress={() => removePhoto(idx)}
                              style={styles.photoRemoveBtn}
                              hitSlop={{ top: 6, right: 6, bottom: 6, left: 6 }}
                            >
                              <X size={10} color="white" />
                            </TouchableOpacity>
                          </View>
                        ))}
                        {photos.length < 4 && (
                          <TouchableOpacity onPress={addPhoto} style={styles.photoAdd} activeOpacity={0.7}>
                            <ImagePlus size={20} color="rgba(212,168,83,0.35)" />
                            {photos.length === 0 && (
                              <Text style={styles.photoAddHint}>Ajouter</Text>
                            )}
                          </TouchableOpacity>
                        )}
                      </View>
                    </View>

                    {/* ── L'ASSIETTE MÉMORABLE ───────────────── */}
                    <SectionDivider label="L'assiette mémorable" />
                    <View style={styles.fieldGroup}>
                      {!isAssiettOpen ? (
                        <TouchableOpacity
                          onPress={() => setIsAssiettOpen(true)}
                          style={[styles.expandBtn, hasDishes && styles.expandBtnFilled]}
                          activeOpacity={0.7}
                        >
                          <Utensils size={13} color={hasDishes ? GOLD_COLOR : 'rgba(255,255,255,0.25)'} />
                          <Text style={[styles.expandBtnText, hasDishes && styles.expandBtnTextFilled]}>
                            {hasDishes
                              ? `${Object.values(newResto.menu).flat().length} plat(s) noté(s)`
                              : 'Ajouter les plats mémorables'}
                          </Text>
                          <ChevronRight size={14} color={hasDishes ? 'rgba(212,168,83,0.4)' : 'rgba(255,255,255,0.15)'} />
                        </TouchableOpacity>
                      ) : (
                        <View>
                          <View style={styles.assiettHeader}>
                            <Text style={styles.label}>Vos plats coup de cœur</Text>
                            <TouchableOpacity onPress={() => setIsAssiettOpen(false)}>
                              <Text style={styles.collapseBtn}>Replier ↑</Text>
                            </TouchableOpacity>
                          </View>
                          <Text style={styles.menuHint}>2 plats max par catégorie · Tapez un tag pour réagir</Text>

                          <View style={styles.menuSections}>
                            {MENU_ITEMS.map(({ key, label, Icon }, sectionIdx) => {
                              const dishes = newResto.menu[key] || [];
                              const canAdd = dishes.length < 2;
                              const isInputOpen = activeInput === key;

                              return (
                                <View key={key}>
                                  {sectionIdx > 0 && <View style={styles.menuDivider} />}
                                  <View style={styles.catHeader}>
                                    <View style={[styles.catIconWrap, dishes.length > 0 && styles.catIconActive]}>
                                      <Icon size={13} color={dishes.length > 0 ? GOLD_COLOR : '#4b5563'} />
                                    </View>
                                    <Text style={[styles.catLabel, dishes.length > 0 && styles.catLabelActive]}>{label}</Text>
                                    <View style={{ flex: 1 }} />
                                    {canAdd ? (
                                      <TouchableOpacity onPress={() => toggleInput(key)} style={styles.addTagBtn} activeOpacity={0.7}>
                                        <Text style={[styles.addTagBtnText, isInputOpen && { color: GOLD_COLOR }]}>
                                          {isInputOpen ? '✕ annuler' : '+ ajouter'}
                                        </Text>
                                      </TouchableOpacity>
                                    ) : (
                                      <Text style={styles.fullLabel}>complet</Text>
                                    )}
                                  </View>

                                  {dishes.length > 0 && (
                                    <View style={styles.tagsRow}>
                                      {dishes.map((dish, idx) => {
                                        const isEmojiOpen = emojiTarget?.category === key && emojiTarget?.index === idx;
                                        return (
                                          <View key={idx}>
                                            <TouchableOpacity
                                              onPress={() => toggleEmojiPicker(key, idx)}
                                              style={[styles.tag, dish.emoji && styles.tagFav]}
                                              activeOpacity={0.7}
                                            >
                                              {dish.emoji
                                                ? <Text style={styles.tagEmojiText}>{dish.emoji}</Text>
                                                : <Text style={styles.tagReactHint}>+😊</Text>
                                              }
                                              <Text style={[styles.tagText, dish.emoji && styles.tagTextFav]}>{dish.text}</Text>
                                              <TouchableOpacity onPress={() => removeDish(key, idx)} hitSlop={{ top: 10, right: 10, bottom: 10, left: 6 }} style={styles.tagCloseBtn}>
                                                <Text style={styles.tagCloseText}>✕</Text>
                                              </TouchableOpacity>
                                            </TouchableOpacity>
                                            {isEmojiOpen && (
                                              <View style={styles.emojiPicker}>
                                                {EMOJI_REACTIONS.map((emoji) => (
                                                  <TouchableOpacity key={emoji} onPress={() => applyEmoji(emoji)}
                                                    style={[styles.emojiBtn, dish.emoji === emoji && styles.emojiBtnActive]}
                                                    activeOpacity={0.7}>
                                                    <Text style={styles.emojiText}>{emoji}</Text>
                                                  </TouchableOpacity>
                                                ))}
                                              </View>
                                            )}
                                          </View>
                                        );
                                      })}
                                    </View>
                                  )}

                                  {isInputOpen && (
                                    <View style={styles.tagInputRow}>
                                      <TextInput
                                        autoFocus
                                        style={[styles.tagInput, focusedField === `dish_${key}` && styles.tagInputFocused]}
                                        placeholder={`Quel ${label.toLowerCase()} vous a marqué ?`}
                                        placeholderTextColor="rgba(255,255,255,0.25)"
                                        value={inputText}
                                        onChangeText={setInputText}
                                        onFocus={() => setFocusedField(`dish_${key}`)}
                                        onBlur={() => setFocusedField(null)}
                                        onSubmitEditing={() => addDish(key)}
                                        returnKeyType="done"
                                      />
                                      <TouchableOpacity onPress={() => addDish(key)}
                                        style={[styles.tagConfirmBtn, !inputText.trim() && { opacity: 0.4 }]}>
                                        <Check size={14} color="black" />
                                      </TouchableOpacity>
                                    </View>
                                  )}
                                </View>
                              );
                            })}
                          </View>
                        </View>
                      )}
                    </View>

                    {/* ── RESSENTI ───────────────────────────── */}
                    <SectionDivider label="Ce que j'ai aimé" />
                    <View style={styles.fieldGroup}>
                      <Text style={styles.label}>Votre ressenti</Text>
                      <TextInput
                        placeholder="L'ambiance, les détails, les émotions..."
                        placeholderTextColor="rgba(255,255,255,0.18)"
                        value={newResto.description}
                        onChangeText={(text) => onRestoChange({ ...newResto, description: text })}
                        multiline
                        numberOfLines={3}
                        textAlignVertical="top"
                        onFocus={() => setFocusedField('description')}
                        onBlur={() => setFocusedField(null)}
                        style={[styles.input, styles.inputMultiline, focusedField === 'description' && styles.inputFocused]}
                      />
                    </View>
                  </>
                )}

                {/* ── SUBMIT ─────────────────────────────────── */}
                <TouchableOpacity
                  onPress={() => {
                    if (!isValid) return;
                    Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
                    onSubmit();
                  }}
                  disabled={!isValid}
                  style={[styles.submitBtn, isValid ? styles.submitBtnActive : styles.submitBtnDisabled]}
                >
                  <Gem size={13} color={isValid ? '#1A1200' : '#4b5563'} fill={isValid ? '#1A1200' : 'transparent'} />
                  <Text style={[styles.submitBtnText, { color: isValid ? '#1A1200' : '#4b5563' }]}>
                    {submitLabel}
                  </Text>
                </TouchableOpacity>

              </ScrollView>
            </View>
          </View>
        </KeyboardAvoidingView>
      </Modal>

      {isCategoryPickerOpen && (
        <CategoryPickerModal
          visible={true}
          categories={categories}
          selectedType={newResto.type}
          onSelect={(name) => { onRestoChange({ ...newResto, type: name }); setIsCategoryPickerOpen(false); }}
          onClose={() => setIsCategoryPickerOpen(false)}
        />
      )}
    </>
  );
}

// ── Google Places dark styles ─────────────────────────────────────────────
const placesStyles = {
  container:          { flex: 0 },
  textInputContainer: { backgroundColor: 'transparent' },
  textInput: {
    backgroundColor:  'rgba(255,255,255,0.04)',
    borderWidth:      1,
    borderColor:      'rgba(255,255,255,0.08)',
    borderRadius:     18,
    paddingHorizontal: 20,
    color:            'white',
    fontSize:         15,
    height:           52,
    marginBottom:     0,
  },
  listView: {
    backgroundColor: '#1A1510',
    borderRadius:    16,
    borderWidth:     1,
    borderColor:     'rgba(255,255,255,0.1)',
    marginTop:       6,
    overflow:        'hidden',
  },
  row:         { backgroundColor: 'transparent', paddingHorizontal: 16, paddingVertical: 14 },
  description: { color: 'rgba(255,255,255,0.85)', fontSize: 14 },
  separator:   { backgroundColor: 'rgba(255,255,255,0.06)', height: 1, marginLeft: 16 },
};

// ── Section divider ───────────────────────────────────────────────────────
function SectionDivider({ label }) {
  return (
    <View style={divStyles.row}>
      <View style={divStyles.line} />
      <Text style={divStyles.label}>{label}</Text>
      <View style={divStyles.line} />
    </View>
  );
}

const divStyles = StyleSheet.create({
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    marginBottom: 18,
    marginTop: 4,
  },
  line: {
    flex: 1,
    height: 1,
    backgroundColor: 'rgba(212,168,83,0.1)',
  },
  label: {
    fontSize: 8,
    textTransform: 'uppercase',
    letterSpacing: 3,
    color: 'rgba(212,168,83,0.35)',
    fontWeight: '700',
  },
});

// ── Main styles ───────────────────────────────────────────────────────────
const styles = StyleSheet.create({
  backdrop: {
    flex: 1,
    backgroundColor: 'rgba(0,0,0,0.92)',
    justifyContent: 'flex-end',
  },
  sheet: {
    height: '95%',
    backgroundColor: '#0C0B09',
    borderTopLeftRadius: 44,
    borderTopRightRadius: 44,
    borderTopWidth: 1,
    borderColor: 'rgba(212,168,83,0.15)',
    overflow: 'hidden',
  },
  shimmerLine: {
    position: 'absolute',
    top: 0,
    left: '15%',
    right: '15%',
    height: 1,
    backgroundColor: 'rgba(212,168,83,0.35)',
    zIndex: 10,
  },
  handle: {
    width: 36,
    height: 4,
    borderRadius: 99,
    backgroundColor: 'rgba(255,255,255,0.12)',
    alignSelf: 'center',
    marginTop: 14,
    marginBottom: 4,
  },
  scrollContent: {
    paddingHorizontal: 28,
    paddingTop: 20,
    paddingBottom: 56,
  },

  // HEADER
  headerRow: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    justifyContent: 'space-between',
    marginBottom: 32,
  },
  eyebrowRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    marginBottom: 6,
  },
  eyebrow: {
    fontSize: 9,
    textTransform: 'uppercase',
    letterSpacing: 2.5,
    color: GOLD_COLOR,
    fontWeight: '700',
  },
  sheetTitle: {
    fontFamily: FONTS.boldItalic,
    fontSize: 32,
    color: 'white',
    lineHeight: 36,
  },
  closeBtn: {
    width: 36,
    height: 36,
    borderRadius: 99,
    backgroundColor: 'rgba(255,255,255,0.06)',
    borderWidth: 1,
    borderColor: 'rgba(255,255,255,0.08)',
    alignItems: 'center',
    justifyContent: 'center',
    marginTop: 4,
  },

  // FIELDS
  fieldGroup: {
    gap: 8,
    marginBottom: 20,
  },
  label: {
    fontSize: 9,
    textTransform: 'uppercase',
    letterSpacing: 2,
    color: 'rgba(212,168,83,0.45)',
    marginLeft: 4,
    fontWeight: '700',
  },
  input: {
    backgroundColor: 'rgba(255,255,255,0.04)',
    borderWidth: 1,
    borderColor: 'rgba(255,255,255,0.08)',
    borderRadius: 18,
    paddingHorizontal: 20,
    paddingVertical: 16,
    color: 'white',
    fontSize: 15,
  },
  inputRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  inputMultiline: {
    minHeight: 88,
  },
  inputFocused: {
    borderColor: 'rgba(212,168,83,0.5)',
    backgroundColor: 'rgba(212,168,83,0.03)',
  },

  // VERDICT
  verdictWrap: {
    alignItems: 'center',
    paddingVertical: 8,
    marginBottom: 20,
    gap: 14,
  },
  verdictHint: {
    fontFamily: FONTS.italic,
    fontSize: 14,
    color: 'rgba(255,255,255,0.35)',
    textAlign: 'center',
  },

  // PHOTOS
  photosLabelRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  photosHint: {
    fontSize: 9,
    color: 'rgba(255,255,255,0.2)',
    fontStyle: 'italic',
  },
  photosRow: {
    flexDirection: 'row',
    gap: 10,
    flexWrap: 'wrap',
  },
  photoThumb: {
    width: 80,
    height: 80,
    borderRadius: 16,
    overflow: 'hidden',
    backgroundColor: 'rgba(255,255,255,0.05)',
  },
  coverBadge: {
    position: 'absolute',
    bottom: 6,
    left: 6,
    backgroundColor: 'rgba(212,168,83,0.9)',
    paddingHorizontal: 6,
    paddingVertical: 2,
    borderRadius: 999,
  },
  coverBadgeText: {
    fontSize: 7,
    fontWeight: '900',
    color: '#0A0A0A',
    letterSpacing: 1,
  },
  photoRemoveBtn: {
    position: 'absolute',
    top: 4,
    right: 4,
    backgroundColor: 'rgba(0,0,0,0.65)',
    borderRadius: 999,
    padding: 3,
  },
  photoAdd: {
    width: 80,
    height: 80,
    borderRadius: 16,
    borderWidth: 1,
    borderStyle: 'dashed',
    borderColor: 'rgba(212,168,83,0.2)',
    backgroundColor: 'rgba(212,168,83,0.03)',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 4,
  },
  photoAddHint: {
    fontSize: 8,
    color: 'rgba(212,168,83,0.3)',
    textTransform: 'uppercase',
    letterSpacing: 1.5,
  },

  // L'ASSIETTE
  expandBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    paddingHorizontal: 18,
    paddingVertical: 16,
    backgroundColor: 'rgba(255,255,255,0.03)',
    borderWidth: 1,
    borderStyle: 'dashed',
    borderColor: 'rgba(255,255,255,0.09)',
    borderRadius: 18,
  },
  expandBtnFilled: {
    borderStyle: 'solid',
    borderColor: 'rgba(212,168,83,0.22)',
    backgroundColor: 'rgba(212,168,83,0.04)',
  },
  expandBtnText: {
    flex: 1,
    fontSize: 13,
    color: 'rgba(255,255,255,0.28)',
    fontStyle: 'italic',
  },
  expandBtnTextFilled: {
    color: 'rgba(212,168,83,0.7)',
    fontStyle: 'normal',
  },
  assiettHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: 6,
  },
  collapseBtn: {
    fontSize: 10,
    color: 'rgba(255,255,255,0.25)',
  },
  menuHint: {
    fontSize: 10,
    color: 'rgba(255,255,255,0.2)',
    marginLeft: 4,
    marginBottom: 10,
    fontStyle: 'italic',
  },
  menuSections: {
    backgroundColor: 'rgba(255,255,255,0.03)',
    borderWidth: 1,
    borderColor: 'rgba(255,255,255,0.07)',
    borderRadius: 20,
    paddingVertical: 4,
    paddingHorizontal: 16,
  },
  menuDivider: {
    height: 1,
    backgroundColor: 'rgba(255,255,255,0.05)',
    marginVertical: 2,
  },
  catHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    paddingVertical: 14,
  },
  catIconWrap: {
    width: 28,
    height: 28,
    borderRadius: 8,
    backgroundColor: 'rgba(255,255,255,0.05)',
    alignItems: 'center',
    justifyContent: 'center',
  },
  catIconActive: {
    backgroundColor: 'rgba(212,168,83,0.1)',
  },
  catLabel: {
    fontSize: 11,
    fontWeight: '700',
    textTransform: 'uppercase',
    letterSpacing: 1.5,
    color: '#374151',
  },
  catLabelActive: {
    color: 'rgba(212,168,83,0.75)',
  },
  addTagBtn: {
    paddingHorizontal: 10,
    paddingVertical: 5,
    backgroundColor: 'rgba(255,255,255,0.04)',
    borderRadius: 999,
    borderWidth: 1,
    borderColor: 'rgba(255,255,255,0.07)',
  },
  addTagBtnText: {
    fontSize: 9,
    fontWeight: '700',
    textTransform: 'uppercase',
    letterSpacing: 1,
    color: 'rgba(255,255,255,0.28)',
  },
  fullLabel: {
    fontSize: 9,
    textTransform: 'uppercase',
    letterSpacing: 1,
    color: 'rgba(212,168,83,0.35)',
    fontStyle: 'italic',
  },
  tagsRow: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 8,
    paddingBottom: 12,
  },
  tag: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    paddingLeft: 10,
    paddingRight: 8,
    paddingVertical: 7,
    backgroundColor: 'rgba(255,255,255,0.06)',
    borderRadius: 999,
    borderWidth: 1,
    borderColor: 'rgba(255,255,255,0.1)',
  },
  tagFav: {
    backgroundColor: 'rgba(212,168,83,0.09)',
    borderColor: 'rgba(212,168,83,0.3)',
  },
  tagEmojiText: { fontSize: 14 },
  tagReactHint: { fontSize: 10, opacity: 0.3 },
  tagText: { fontSize: 13, color: 'rgba(255,255,255,0.7)' },
  tagTextFav: { color: 'white' },
  tagCloseBtn: { marginLeft: 2 },
  tagCloseText: { fontSize: 9, color: 'rgba(255,255,255,0.22)', fontWeight: 'bold' },
  emojiPicker: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 6,
    padding: 10,
    marginBottom: 10,
    backgroundColor: 'rgba(255,255,255,0.04)',
    borderRadius: 16,
    borderWidth: 1,
    borderColor: 'rgba(255,255,255,0.07)',
  },
  emojiBtn: {
    width: 36,
    height: 36,
    alignItems: 'center',
    justifyContent: 'center',
    borderRadius: 10,
    backgroundColor: 'rgba(255,255,255,0.04)',
  },
  emojiBtnActive: {
    backgroundColor: 'rgba(212,168,83,0.18)',
    borderWidth: 1,
    borderColor: 'rgba(212,168,83,0.4)',
  },
  emojiText: { fontSize: 18 },
  tagInputRow: {
    flexDirection: 'row',
    gap: 8,
    paddingBottom: 12,
    alignItems: 'center',
  },
  tagInput: {
    flex: 1,
    backgroundColor: 'rgba(255,255,255,0.06)',
    borderWidth: 1,
    borderColor: 'rgba(212,168,83,0.2)',
    borderRadius: 12,
    paddingHorizontal: 14,
    paddingVertical: 10,
    color: 'white',
    fontSize: 13,
  },
  tagInputFocused: {
    borderColor: 'rgba(212,168,83,0.55)',
    backgroundColor: 'rgba(212,168,83,0.05)',
  },
  tagConfirmBtn: {
    width: 36,
    height: 36,
    backgroundColor: GOLD_COLOR,
    borderRadius: 10,
    alignItems: 'center',
    justifyContent: 'center',
  },

  // SELECTED PLACE CARD
  selectedCard: {
    flexDirection:   'row',
    alignItems:      'flex-start',
    gap:             10,
    marginTop:       8,
    padding:         14,
    backgroundColor: 'rgba(212,168,83,0.05)',
    borderWidth:     1,
    borderColor:     'rgba(212,168,83,0.2)',
    borderRadius:    16,
  },
  selectedCardIcon: {
    width:           28,
    height:          28,
    backgroundColor: 'rgba(212,168,83,0.12)',
    borderRadius:    8,
    alignItems:      'center',
    justifyContent:  'center',
    marginTop:       1,
  },
  selectedCardName: {
    fontSize:   14,
    color:      'white',
    fontWeight: '600',
  },
  selectedCardAddr: {
    fontSize:        10,
    color:           'rgba(255,255,255,0.35)',
    textTransform:   'uppercase',
    letterSpacing:   1,
    marginTop:       2,
  },

  // MODE TOGGLE
  modeToggle: {
    alignSelf:  'center',
    marginTop:  14,
  },
  modeToggleSearch: {
    flexDirection:  'row',
    alignItems:     'center',
    gap:            6,
    marginBottom:   16,
  },
  modeToggleText: {
    fontSize:             10,
    color:                'rgba(255,255,255,0.25)',
    textDecorationLine:   'underline',
    textDecorationColor:  'rgba(255,255,255,0.15)',
    letterSpacing:        0.5,
  },

  // SUBMIT
  submitBtn: {
    width: '100%',
    paddingVertical: 20,
    borderRadius: 99,
    marginTop: 12,
    marginBottom: 24,
    alignItems: 'center',
    justifyContent: 'center',
    flexDirection: 'row',
    gap: 10,
    overflow: 'hidden',
  },
  submitBtnActive: {
    backgroundColor: GOLD_COLOR,
    shadowColor: GOLD_COLOR,
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.4,
    shadowRadius: 14,
    elevation: 10,
  },
  submitBtnDisabled: {
    backgroundColor: 'rgba(255,255,255,0.04)',
    borderWidth: 1,
    borderColor: 'rgba(255,255,255,0.07)',
  },
  submitBtnText: {
    fontWeight: '900',
    letterSpacing: 2,
    fontSize: 11,
    textTransform: 'uppercase',
  },
});
