import React, { useState } from 'react';
import {
  Modal, View, Text, TouchableOpacity, TextInput,
  ScrollView, StyleSheet, KeyboardAvoidingView, Platform,
} from 'react-native';
import { X, Compass, ChevronRight } from 'lucide-react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { GOLD_COLOR, FONTS } from '../../constants/theme';
import CategoryPickerModal from './CategoryPickerModal';

export default function AddDiscoveryModal({ visible, newDiscovery, onDiscoveryChange, onSubmit, onClose, categories = [] }) {
  const [focusedField, setFocusedField] = useState(null);
  const [isCategoryPickerOpen, setIsCategoryPickerOpen] = useState(false);
  const insets = useSafeAreaInsets();
  const isValid = !!newDiscovery.name.trim();

  return (
    <>
      <Modal visible={visible} animationType="slide" transparent onRequestClose={onClose}>
        <KeyboardAvoidingView style={{ flex: 1 }} behavior={Platform.OS === 'ios' ? 'padding' : 'height'}>
          <View style={styles.backdrop}>
            <TouchableOpacity style={StyleSheet.absoluteFillObject} onPress={onClose} activeOpacity={1} />
            <View style={[styles.sheet, { paddingBottom: Math.max(insets.bottom, 24) }]}>

              {/* Header */}
              <View style={styles.headerRow}>
                <View style={{ gap: 4 }}>
                  <Text style={styles.title}>Explorer</Text>
                  <View style={{ flexDirection: 'row', alignItems: 'center', gap: 8 }}>
                    <Compass size={11} color={GOLD_COLOR} />
                    <Text style={styles.subtitle}>Nouvelle découverte</Text>
                  </View>
                </View>
                <TouchableOpacity onPress={onClose} style={styles.closeBtn}>
                  <X size={20} color="white" />
                </TouchableOpacity>
              </View>

              <ScrollView
                contentContainerStyle={{ gap: 16, paddingBottom: 8 }}
                showsVerticalScrollIndicator={false}
                keyboardShouldPersistTaps="handled"
              >
                {/* Nom */}
                <View style={styles.fieldGroup}>
                  <Text style={styles.label}>Établissement</Text>
                  <TextInput
                    placeholder="Le nom du lieu..."
                    placeholderTextColor="rgba(255,255,255,0.2)"
                    value={newDiscovery.name}
                    onChangeText={(text) => onDiscoveryChange({ ...newDiscovery, name: text })}
                    onFocus={() => setFocusedField('name')}
                    onBlur={() => setFocusedField(null)}
                    style={[styles.input, focusedField === 'name' && styles.inputFocused]}
                  />
                </View>

                {/* Cuisine — CategoryPicker */}
                <View style={styles.fieldGroup}>
                  <Text style={styles.label}>Cuisine</Text>
                  <TouchableOpacity
                    onPress={() => setIsCategoryPickerOpen(true)}
                    style={[styles.input, { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' }]}
                  >
                    <Text style={{ color: newDiscovery.type ? 'white' : 'rgba(255,255,255,0.2)', fontSize: 14 }}>
                      {newDiscovery.type || 'Quelle spécialité ?'}
                    </Text>
                    <ChevronRight size={16} color="rgba(255,255,255,0.2)" />
                  </TouchableOpacity>
                </View>

                {/* Adresse */}
                <View style={styles.fieldGroup}>
                  <Text style={styles.label}>Quartier · Adresse</Text>
                  <TextInput
                    placeholder="Où se cache-t-il ?"
                    placeholderTextColor="rgba(255,255,255,0.2)"
                    value={newDiscovery.address}
                    onChangeText={(text) => onDiscoveryChange({ ...newDiscovery, address: text })}
                    onFocus={() => setFocusedField('address')}
                    onBlur={() => setFocusedField(null)}
                    style={[styles.input, focusedField === 'address' && styles.inputFocused]}
                  />
                </View>

                {/* Source */}
                <View style={styles.fieldGroup}>
                  <Text style={styles.label}>Source</Text>
                  <TextInput
                    placeholder="Instagram · presse · ami..."
                    placeholderTextColor="rgba(255,255,255,0.2)"
                    value={newDiscovery.url}
                    onChangeText={(text) => onDiscoveryChange({ ...newDiscovery, url: text })}
                    onFocus={() => setFocusedField('url')}
                    onBlur={() => setFocusedField(null)}
                    style={[styles.input, focusedField === 'url' && styles.inputFocused]}
                  />
                </View>

                {/* Submit */}
                <TouchableOpacity
                  onPress={onSubmit}
                  disabled={!isValid}
                  style={[styles.submitBtn, !isValid && styles.submitBtnDisabled]}
                  activeOpacity={0.8}
                >
                  <Text style={[styles.submitText, !isValid && { color: '#4b5563' }]}>
                    AJOUTER À MES ENVIES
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
          selectedType={newDiscovery.type}
          onSelect={(name) => {
            onDiscoveryChange({ ...newDiscovery, type: name });
            setIsCategoryPickerOpen(false);
          }}
          onClose={() => setIsCategoryPickerOpen(false)}
        />
      )}
    </>
  );
}

const styles = StyleSheet.create({
  backdrop: {
    flex: 1,
    backgroundColor: 'rgba(0,0,0,0.92)',
    justifyContent: 'flex-end',
  },
  sheet: {
    backgroundColor: '#0A0A0A',
    borderTopLeftRadius: 50,
    borderTopRightRadius: 50,
    borderTopWidth: 1,
    borderColor: 'rgba(255,255,255,0.08)',
    padding: 32,
    gap: 24,
  },
  headerRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  title: {
    fontSize: 30,
    fontFamily: FONTS.italic,
    color: 'white',
  },
  subtitle: {
    fontSize: 9,
    textTransform: 'uppercase',
    letterSpacing: 2,
    color: GOLD_COLOR,
    fontWeight: 'bold',
    fontStyle: 'italic',
  },
  closeBtn: {
    padding: 8,
    backgroundColor: 'rgba(255,255,255,0.05)',
    borderRadius: 999,
  },
  fieldGroup: {
    gap: 8,
  },
  label: {
    fontSize: 10,
    textTransform: 'uppercase',
    letterSpacing: 2,
    color: '#6b7280',
    marginLeft: 8,
  },
  input: {
    backgroundColor: 'rgba(255,255,255,0.05)',
    borderWidth: 1,
    borderColor: 'rgba(255,255,255,0.1)',
    borderRadius: 16,
    paddingHorizontal: 20,
    paddingVertical: 16,
    color: 'white',
    fontSize: 14,
  },
  inputFocused: {
    borderColor: 'rgba(212,168,83,0.6)',
    backgroundColor: 'rgba(212,168,83,0.04)',
  },
  submitBtn: {
    paddingVertical: 20,
    backgroundColor: GOLD_COLOR,
    borderRadius: 24,
    alignItems: 'center',
    marginTop: 8,
  },
  submitBtnDisabled: {
    backgroundColor: 'rgba(255,255,255,0.05)',
  },
  submitText: {
    fontWeight: 'bold',
    letterSpacing: 2,
    fontSize: 10,
    color: '#0A0A0A',
    textTransform: 'uppercase',
  },
});
