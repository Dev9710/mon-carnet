import React, { useState } from 'react';
import { Modal, View, Text, TouchableOpacity, Image, ScrollView, TextInput, StyleSheet, Alert } from 'react-native';
import { X, Trash2, Plus, ImagePlus } from 'lucide-react-native';
import * as ImagePicker from 'expo-image-picker';
import * as FileSystem from 'expo-file-system';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { GOLD_COLOR, FONTS } from '../../constants/theme';

const persistImage = async (uri) => {
  const filename = `cat_${Date.now()}.jpg`;
  const dest = `${FileSystem.documentDirectory}${filename}`;
  await FileSystem.copyAsync({ from: uri, to: dest });
  return dest;
};

const pickImage = async () => {
  const perm = await ImagePicker.requestMediaLibraryPermissionsAsync();
  if (!perm.granted) return null;
  const result = await ImagePicker.launchImageLibraryAsync({ mediaTypes: ['images'], quality: 0.85 });
  if (result.canceled) return null;
  try {
    return await persistImage(result.assets[0].uri);
  } catch (e) {
    console.warn('[cat image]', e);
    return null;
  }
};

export default function ManageCategoriesModal({ visible, categories, onDelete, onAdd, onUpdate = () => {}, onClose }) {
  const insets = useSafeAreaInsets();
  const [newName, setNewName] = useState('');
  const [newImage, setNewImage] = useState('');

  const isDuplicate = categories.some(c => c.name.toLowerCase() === newName.trim().toLowerCase());
  const canAdd = newName.trim().length > 0 && !isDuplicate;

  const handlePickNewImage = async () => {
    const uri = await pickImage();
    if (uri) setNewImage(uri);
  };

  const handlePickCatImage = async (catId) => {
    const uri = await pickImage();
    if (uri) onUpdate(catId, uri);
  };

  const handleAdd = () => {
    if (!canAdd) return;
    onAdd(newName.trim(), newImage);
    setNewName('');
    setNewImage('');
  };

  return (
    <Modal visible={visible} animationType="slide" onRequestClose={onClose}>
      <View style={[styles.container, { paddingTop: insets.top }]}>
        {/* Header */}
        <View style={styles.header}>
          <Text style={styles.title}>Gérer les Collections</Text>
          <TouchableOpacity onPress={onClose} style={styles.closeBtn}>
            <X size={24} color="white" />
          </TouchableOpacity>
        </View>

        {/* Ajouter une catégorie */}
        <View style={styles.addSection}>
          <Text style={styles.addLabel}>Nouvelle collection</Text>
          <View style={styles.addRow}>
            <TouchableOpacity onPress={handlePickNewImage} style={styles.imagePickBtn} activeOpacity={0.7}>
              {newImage
                ? <Image source={{ uri: newImage }} style={styles.imagePickPreview} resizeMode="cover" />
                : <ImagePlus size={20} color="rgba(255,255,255,0.25)" />
              }
            </TouchableOpacity>
            <TextInput
              placeholder="Ex: Thaïlandais, Ramen..."
              placeholderTextColor="rgba(255,255,255,0.2)"
              value={newName}
              onChangeText={setNewName}
              onSubmitEditing={handleAdd}
              returnKeyType="done"
              style={styles.addInput}
            />
            <TouchableOpacity
              onPress={handleAdd}
              disabled={!canAdd}
              style={[styles.addBtn, canAdd && styles.addBtnActive]}
              activeOpacity={0.8}
            >
              <Plus size={18} color={canAdd ? '#0A0A0A' : 'rgba(255,255,255,0.2)'} />
            </TouchableOpacity>
          </View>
          {isDuplicate && newName.trim().length > 0 && (
            <Text style={styles.dupWarning}>Cette collection existe déjà</Text>
          )}
        </View>

        {/* Liste */}
        <ScrollView style={{ flex: 1 }} contentContainerStyle={styles.list} showsVerticalScrollIndicator={false}>
          {categories.map((cat) => (
            <View key={cat.id} style={styles.catRow}>
              <View style={{ flexDirection: 'row', alignItems: 'center', gap: 16 }}>
                <TouchableOpacity onPress={() => handlePickCatImage(cat.id)} style={styles.catImageWrap} activeOpacity={0.7}>
                  {!!cat.image
                    ? <Image source={{ uri: cat.image }} style={styles.catImage} resizeMode="cover" />
                    : <ImagePlus size={18} color="rgba(255,255,255,0.2)" />
                  }
                </TouchableOpacity>
                <Text style={styles.catName}>{cat.name}</Text>
              </View>
              <TouchableOpacity
                onPress={() => Alert.alert(
                  'Supprimer la collection ?',
                  `"${cat.name}" sera supprimée définitivement.`,
                  [
                    { text: 'Annuler', style: 'cancel' },
                    { text: 'Supprimer', style: 'destructive', onPress: () => onDelete(cat.id) },
                  ]
                )}
                style={{ padding: 8 }}
              >
                <Trash2 size={16} color="rgba(239,68,68,0.5)" />
              </TouchableOpacity>
            </View>
          ))}
        </ScrollView>
      </View>
    </Modal>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#0A0A0A',
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: 32,
    paddingVertical: 24,
    borderBottomWidth: 1,
    borderBottomColor: 'rgba(255,255,255,0.05)',
  },
  title: {
    fontSize: 22,
    fontFamily: FONTS.italic,
    color: 'white',
  },
  closeBtn: {
    padding: 12,
    backgroundColor: 'rgba(255,255,255,0.05)',
    borderRadius: 999,
  },
  addSection: {
    paddingHorizontal: 32,
    paddingVertical: 24,
    gap: 10,
    borderBottomWidth: 1,
    borderBottomColor: 'rgba(255,255,255,0.05)',
  },
  addLabel: {
    fontSize: 9,
    textTransform: 'uppercase',
    letterSpacing: 2,
    color: 'rgba(255,255,255,0.3)',
    marginLeft: 4,
  },
  addRow: {
    flexDirection: 'row',
    gap: 12,
    alignItems: 'center',
  },
  addInput: {
    flex: 1,
    backgroundColor: 'rgba(255,255,255,0.05)',
    borderWidth: 1,
    borderColor: 'rgba(255,255,255,0.1)',
    borderRadius: 16,
    paddingHorizontal: 20,
    paddingVertical: 14,
    color: 'white',
    fontSize: 14,
  },
  addBtn: {
    width: 48,
    height: 48,
    borderRadius: 16,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: 'rgba(255,255,255,0.05)',
    borderWidth: 1,
    borderColor: 'rgba(255,255,255,0.1)',
  },
  addBtnActive: {
    backgroundColor: GOLD_COLOR,
    borderColor: GOLD_COLOR,
  },
  dupWarning: {
    fontSize: 9,
    color: 'rgba(239,68,68,0.6)',
    textTransform: 'uppercase',
    letterSpacing: 1.5,
    marginLeft: 4,
  },
  list: {
    padding: 32,
    gap: 16,
  },
  catRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    padding: 16,
    backgroundColor: 'rgba(255,255,255,0.05)',
    borderRadius: 24,
    borderWidth: 1,
    borderColor: 'rgba(255,255,255,0.05)',
  },
  catImageWrap: {
    width: 48,
    height: 48,
    borderRadius: 16,
    backgroundColor: 'rgba(255,255,255,0.05)',
    overflow: 'hidden',
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 1,
    borderColor: 'rgba(255,255,255,0.08)',
  },
  catImage: {
    width: 48,
    height: 48,
    borderRadius: 16,
  },
  imagePickBtn: {
    width: 48,
    height: 48,
    borderRadius: 16,
    backgroundColor: 'rgba(255,255,255,0.05)',
    borderWidth: 1,
    borderStyle: 'dashed',
    borderColor: 'rgba(255,255,255,0.15)',
    overflow: 'hidden',
    alignItems: 'center',
    justifyContent: 'center',
  },
  imagePickPreview: {
    width: 48,
    height: 48,
  },
  catName: {
    fontWeight: 'bold',
    fontSize: 14,
    color: 'white',
  },
});
