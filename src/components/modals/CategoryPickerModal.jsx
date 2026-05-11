import React, { useState } from 'react';
import {
  Modal, View, Text, TouchableOpacity, TextInput,
  ScrollView, Image, StyleSheet,
} from 'react-native';
import { X, Search } from 'lucide-react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { GOLD_COLOR } from '../../constants/theme';

export default function CategoryPickerModal({ visible, categories, selectedType, onSelect, onClose }) {
  const [search, setSearch] = useState('');
  const insets = useSafeAreaInsets();

  const filtered = categories.filter(c =>
    c.name.toLowerCase().includes(search.toLowerCase())
  );

  const pairs = [];
  for (let i = 0; i < filtered.length; i += 2) {
    pairs.push(filtered.slice(i, i + 2));
  }

  const handleSelect = (name) => {
    onSelect(name);
    setSearch('');
  };

  return (
    <Modal visible={visible} animationType="slide" onRequestClose={onClose}>
      <View style={[styles.container, { paddingTop: insets.top }]}>
        {/* Header */}
        <View style={styles.header}>
          <Text style={styles.title}>Spécialité</Text>
          <TouchableOpacity onPress={onClose} style={styles.closeBtn}>
            <X size={24} color="rgba(255,255,255,0.5)" />
          </TouchableOpacity>
        </View>

        {/* Recherche */}
        <View style={styles.searchContainer}>
          <View style={styles.searchIcon}>
            <Search size={16} color="rgba(255,255,255,0.2)" />
          </View>
          <TextInput
            placeholder="Rechercher une cuisine..."
            placeholderTextColor="rgba(255,255,255,0.2)"
            value={search}
            onChangeText={setSearch}
            style={styles.searchInput}
          />
        </View>

        {/* Grille catégories */}
        <ScrollView style={{ flex: 1 }} contentContainerStyle={{ paddingHorizontal: 32, paddingBottom: 128, gap: 16 }} showsVerticalScrollIndicator={false}>
          {pairs.map((pair, pairIdx) => (
            <View key={pairIdx} style={{ flexDirection: 'row', gap: 16, marginTop: pairIdx === 0 ? 0 : 0 }}>
              {pair.map((cat) => {
                const isSelected = selectedType === cat.name;
                return (
                  <TouchableOpacity
                    key={cat.id}
                    onPress={() => handleSelect(cat.name)}
                    activeOpacity={0.8}
                    style={[styles.catCard, { flex: 1 }, isSelected && styles.catCardSelected]}
                  >
                    <Image
                      source={{ uri: cat.image }}
                      style={[StyleSheet.absoluteFillObject, { opacity: 0.3 }]}
                      resizeMode="cover"
                    />
                    <Text style={[styles.catName, isSelected && { color: GOLD_COLOR }]}>
                      {cat.name}
                    </Text>
                  </TouchableOpacity>
                );
              })}
              {pair.length === 1 && <View style={{ flex: 1 }} />}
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
    paddingTop: 24,
    paddingBottom: 16,
  },
  title: {
    fontSize: 30,
    fontStyle: 'italic',
    color: 'white',
  },
  closeBtn: {
    padding: 12,
    backgroundColor: 'rgba(255,255,255,0.05)',
    borderRadius: 999,
  },
  searchContainer: {
    marginHorizontal: 32,
    marginBottom: 24,
    position: 'relative',
  },
  searchIcon: {
    position: 'absolute',
    left: 20,
    top: 0,
    bottom: 0,
    justifyContent: 'center',
    zIndex: 1,
  },
  searchInput: {
    backgroundColor: 'rgba(255,255,255,0.05)',
    borderWidth: 1,
    borderColor: 'rgba(255,255,255,0.1)',
    borderRadius: 999,
    paddingVertical: 16,
    paddingLeft: 52,
    paddingRight: 24,
    color: 'white',
    fontSize: 14,
  },
  catCard: {
    height: 128,
    borderRadius: 32,
    overflow: 'hidden',
    borderWidth: 1,
    borderColor: 'rgba(255,255,255,0.05)',
    alignItems: 'center',
    justifyContent: 'flex-end',
    paddingBottom: 20,
  },
  catCardSelected: {
    borderColor: '#E5C17E',
    shadowColor: '#E5C17E',
    shadowOpacity: 0.2,
    shadowRadius: 20,
    elevation: 8,
  },
  catName: {
    fontWeight: 'bold',
    fontSize: 10,
    textTransform: 'uppercase',
    letterSpacing: 2,
    color: 'rgba(255,255,255,0.6)',
  },
});
