import React, { useState, useEffect, useRef } from 'react';
import { View, Text, TouchableOpacity, StatusBar, StyleSheet, Animated } from 'react-native';
import { loadData, saveRestaurants, saveDiscoveries, saveCategories } from '../utils/storage';
import * as Haptics from 'expo-haptics';
import { Sparkles, Compass } from 'lucide-react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { GOLD_COLOR, FONTS } from '../constants/theme';

import Toast from '../components/common/Toast';
import BottomNav from '../components/navigation/BottomNav';
import HomeView from '../components/views/HomeView';
import CollectionsView from '../components/views/CollectionsView';
import DiscoveryView from '../components/views/DiscoveryView';
import AddRestaurantModal from '../components/modals/AddRestaurantModal';
import RestaurantDetailModal from '../components/modals/RestaurantDetailModal';
import AddDiscoveryModal from '../components/modals/AddDiscoveryModal';
import ManageCategoriesModal from '../components/modals/ManageCategoriesModal';

import { INITIAL_RESTAURANTS, INITIAL_DISCOVERIES, INITIAL_CATEGORIES } from '../constants/data';

const EMPTY_RESTO = {
  name: '', type: '', address: '',
  stars: 0, description: '', menu: { entree: [], plat: [], dessert: [], cocktail: [] }, image: '', photos: [],
};
const EMPTY_DISCOVERY = { name: '', type: '', address: '', url: '' };

export default function MainScreen() {
  const insets = useSafeAreaInsets();

  const [activeTab, setActiveTab] = useState('home');
  const [selectedResto, setSelectedResto] = useState(null);
  const [selectedCategory, setSelectedCategory] = useState(null);
  const [isAdding, setIsAdding] = useState(false);
  const [editingResto, setEditingResto] = useState(null);
  const [editingVisit, setEditingVisit] = useState(null);
  const [promotedDiscoveryId, setPromotedDiscoveryId] = useState(null);
  const [isAddingDiscovery, setIsAddingDiscovery] = useState(false);
  const [isManageCategoriesOpen, setIsManageCategoriesOpen] = useState(false);
  const [toast, setToast] = useState(null);

  const [restaurants, setRestaurants] = useState(INITIAL_RESTAURANTS);
  const [discoveries, setDiscoveries] = useState(INITIAL_DISCOVERIES);
  const [categories, setCategories] = useState(INITIAL_CATEGORIES);
  const isLoaded = useRef(false);
  const [isBooting, setIsBooting] = useState(true);
  const bootOpacity = useRef(new Animated.Value(0)).current;

  // Chargement initial depuis AsyncStorage
  useEffect(() => {
    loadData().then(({ restaurants: r, discoveries: d, categories: c }) => {
      if (r) setRestaurants(r);
      if (d) setDiscoveries(d);
      if (c) setCategories(c);
      isLoaded.current = true;
      setIsBooting(false);
      Animated.timing(bootOpacity, { toValue: 1, duration: 400, useNativeDriver: true }).start();
    });
  }, []);

  // Sauvegarde automatique à chaque changement
  useEffect(() => {
    if (!isLoaded.current) return;
    saveRestaurants(restaurants);
    saveDiscoveries(discoveries);
    saveCategories(categories);
  }, [restaurants, discoveries, categories]);

  const [newResto, setNewResto] = useState(EMPTY_RESTO);
  const [newDiscovery, setNewDiscovery] = useState(EMPTY_DISCOVERY);
  const [addingVisitToResto, setAddingVisitToResto] = useState(null);
  const [newVisit, setNewVisit] = useState({ stars: 0, description: '', menu: { entree: [], plat: [], dessert: [], cocktail: [] }, image: '', photos: [] });

  const showToast = (message) => {
    setToast(message);
    setTimeout(() => setToast(null), 3000);
  };

  const handleAddRestaurant = () => {
    if (!newResto.name || !newResto.stars) return;
    const visit = {
      id: `v_${Date.now()}`,
      date: new Date().toISOString(),
      stars: newResto.stars,
      description: newResto.description,
      menu: newResto.menu,
      photos: newResto.photos,
      image: newResto.image,
    };
    const sameTypeCount = restaurants.filter(r => r.type === newResto.type).length;
    const restaurant = {
      id: Date.now(),
      name: newResto.name,
      type: newResto.type,
      address: newResto.address,
      ranking: sameTypeCount + 1,
      visits: [visit],
    };
    setRestaurants(prev => [restaurant, ...prev]);
    if (promotedDiscoveryId) {
      setDiscoveries(prev => prev.filter(d => d.id !== promotedDiscoveryId));
      setPromotedDiscoveryId(null);
    }
    setNewResto(EMPTY_RESTO);
    setIsAdding(false);
    Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
    showToast(`${newResto.name} archivé`);
  };

  const handleDeleteRestaurant = (id) => {
    setRestaurants(prev => prev.filter(r => r.id !== id));
    Haptics.notificationAsync(Haptics.NotificationFeedbackType.Warning);
    showToast('Restaurant supprimé');
  };

  const handleOpenEditVisit = (restaurant, visit) => {
    setAddingVisitToResto(restaurant);
    setEditingVisit(visit);
    setNewVisit({
      stars: visit.stars,
      description: visit.description || '',
      menu: visit.menu || { entree: [], plat: [], dessert: [], cocktail: [] },
      image: visit.image || '',
      photos: visit.photos || [],
    });
  };

  const handleSaveEditVisit = () => {
    if (!newVisit.stars) return;
    setRestaurants(prev => prev.map(r =>
      r.id === addingVisitToResto.id
        ? { ...r, visits: r.visits.map(v => v.id === editingVisit.id ? { ...v, ...newVisit } : v) }
        : r
    ));
    const name = addingVisitToResto.name;
    setAddingVisitToResto(null);
    setEditingVisit(null);
    setNewVisit({ stars: 0, description: '', menu: { entree: [], plat: [], dessert: [], cocktail: [] }, image: '', photos: [] });
    Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
    showToast(`Visite chez ${name} modifiée`);
  };

  const handleAddVisit = () => {
    if (!newVisit.stars) return;
    const visit = {
      id: `v_${Date.now()}`,
      date: new Date().toISOString(),
      ...newVisit,
    };
    setRestaurants(prev => prev.map(r =>
      r.id === addingVisitToResto.id
        ? { ...r, visits: [...r.visits, visit] }
        : r
    ));
    const name = addingVisitToResto.name;
    setAddingVisitToResto(null);
    setNewVisit({ stars: 0, description: '', menu: { entree: [], plat: [], dessert: [], cocktail: [] }, image: '', photos: [] });
    Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
    showToast(`Retour chez ${name} archivé`);
  };

  const handleOpenEdit = (resto) => {
    setEditingResto(resto);
    setNewResto({
      name: resto.name,
      type: resto.type,
      address: resto.address || '',
      stars: 0,
      description: '',
      menu: { entree: [], plat: [], dessert: [], cocktail: [] },
      image: '',
      photos: [],
    });
    setIsAdding(true);
  };

  const handleSaveEdit = () => {
    if (!newResto.name) return;
    setRestaurants(prev => prev.map(r =>
      r.id === editingResto.id
        ? { ...r, name: newResto.name, type: newResto.type, address: newResto.address }
        : r
    ));
    setEditingResto(null);
    setNewResto(EMPTY_RESTO);
    setIsAdding(false);
    showToast(`${newResto.name} modifié`);
  };

  const handleAddDiscovery = () => {
    if (!newDiscovery.name) return;
    setDiscoveries(prev => [{ ...newDiscovery, id: Date.now() }, ...prev]);
    setNewDiscovery(EMPTY_DISCOVERY);
    setIsAddingDiscovery(false);
    showToast('Découverte enregistrée');
  };

  const handleReorderResto = (restoId, direction) => {
    setRestaurants(prev => {
      const sorted = prev
        .filter(r => r.type === selectedCategory)
        .sort((a, b) => a.ranking - b.ranking);
      const idx = sorted.findIndex(r => r.id === restoId);
      if (direction === 'up' && idx === 0) return prev;
      if (direction === 'down' && idx === sorted.length - 1) return prev;
      const swapIdx = direction === 'up' ? idx - 1 : idx + 1;
      const r1Id = sorted[idx].id;
      const r2Id = sorted[swapIdx].id;
      const r1Rank = sorted[idx].ranking;
      const r2Rank = sorted[swapIdx].ranking;
      return prev.map(r => {
        if (r.id === r1Id) return { ...r, ranking: r2Rank };
        if (r.id === r2Id) return { ...r, ranking: r1Rank };
        return r;
      });
    });
  };

  const handleAddCategory = (name, imageUri = '') => {
    setCategories(prev => [...prev, { id: Date.now().toString(), name, image: imageUri }]);
    showToast(`Collection "${name}" ajoutée`);
  };

  const handleUpdateCategoryImage = (catId, imageUri) => {
    setCategories(prev => prev.map(c => c.id === catId ? { ...c, image: imageUri } : c));
  };

  const promoteDiscovery = (discovery) => {
    setNewResto(prev => ({
      ...prev,
      name: discovery.name,
      type: discovery.type,
      address: discovery.address || '',
    }));
    setPromotedDiscoveryId(discovery.id);
    setIsAdding(true);
  };

  if (isBooting) {
    return (
      <View style={{ flex: 1, backgroundColor: '#0A0A0A', justifyContent: 'center', alignItems: 'center' }}>
        <StatusBar barStyle="light-content" backgroundColor="#0A0A0A" />
        <Text style={{ fontSize: 38, fontFamily: FONTS.italic, color: 'rgba(255,255,255,0.15)' }}>Le Carnet</Text>
        <Text style={{ color: 'rgba(255,255,255,0.1)', fontSize: 9, textTransform: 'uppercase', letterSpacing: 3, marginTop: 6 }}>
          Mes pépites & envies
        </Text>
      </View>
    );
  }

  return (
    <Animated.View style={{ flex: 1, backgroundColor: '#0A0A0A', opacity: bootOpacity }}>
      <StatusBar barStyle="light-content" backgroundColor="#0A0A0A" />

      {/* Header — hidden on home tab, HomeView manages its own top section */}
      {activeTab !== 'home' && (
        <View style={{ paddingTop: insets.top + 16, paddingHorizontal: 24 }}>
          <Text style={{ fontSize: 30, fontFamily: FONTS.italic, color: 'white' }}>
            Le Carnet
          </Text>
          <Text style={{ color: '#9ca3af', fontSize: 9, textTransform: 'uppercase', letterSpacing: 3, marginTop: 4 }}>
            Mes pépites & envies
          </Text>
        </View>
      )}

      {activeTab === 'home' && (
        <HomeView restaurants={restaurants} onRestoPress={setSelectedResto} />
      )}
      {activeTab === 'rankings' && (
        <CollectionsView
          categories={categories}
          restaurants={restaurants}
          selectedCategory={selectedCategory}
          onCategorySelect={setSelectedCategory}
          onCategoryBack={() => setSelectedCategory(null)}
          onRestoPress={setSelectedResto}
          onReorder={handleReorderResto}
        />
      )}
      {activeTab === 'discovery' && (
        <DiscoveryView
          discoveries={discoveries}
          onPromote={promoteDiscovery}
          onDelete={(id) => setDiscoveries(prev => prev.filter(d => d.id !== id))}
        />
      )}

      <BottomNav
        activeTab={activeTab}
        onTabChange={(tab) => { setActiveTab(tab); setSelectedCategory(null); }}
        onManagePress={() => setIsManageCategoriesOpen(true)}
      />

      {/* FAB — Nouvelle pépite (Home + catégorie) */}
      {(activeTab === 'home' || (activeTab === 'rankings' && !!selectedCategory)) && (
        <TouchableOpacity
          onPress={() => {
            if (selectedCategory) {
              setNewResto(prev => ({ ...prev, type: selectedCategory }));
            }
            setIsAdding(true);
          }}
          style={[styles.fab, { bottom: insets.bottom + 120 }]}
          activeOpacity={0.85}
          accessibilityLabel={selectedCategory ? `Archiver un autre ${selectedCategory}` : 'Nouvelle pépite'}
          accessibilityRole="button"
        >
          <Sparkles size={13} color="#0A0A0A" fill="#0A0A0A" />
          <Text style={styles.fabText}>
            {selectedCategory ? `Un autre ${selectedCategory}` : 'Nouvelle pépite'}
          </Text>
        </TouchableOpacity>
      )}

      {/* FAB — Nouvelle découverte (Discovery) */}
      {activeTab === 'discovery' && (
        <TouchableOpacity
          onPress={() => setIsAddingDiscovery(true)}
          style={[styles.fabDiscovery, { bottom: insets.bottom + 120 }]}
          activeOpacity={0.85}
          accessibilityLabel="Nouvelle découverte"
          accessibilityRole="button"
        >
          <Compass size={13} color={GOLD_COLOR} />
          <Text style={styles.fabDiscoveryText}>Nouvelle découverte</Text>
        </TouchableOpacity>
      )}

      <Toast message={toast} />

      {isAdding && (
        <AddRestaurantModal
          visible={true}
          newResto={newResto}
          onRestoChange={setNewResto}
          categories={categories}
          onSubmit={editingResto ? handleSaveEdit : handleAddRestaurant}
          onClose={() => { setIsAdding(false); setEditingResto(null); setNewResto(EMPTY_RESTO); setPromotedDiscoveryId(null); }}
          isEditMode={!!editingResto}
        />
      )}
      {selectedResto && (
        <RestaurantDetailModal
          restaurant={selectedResto}
          onClose={() => setSelectedResto(null)}
          onAddVisit={(resto) => {
            setAddingVisitToResto(resto);
            setNewVisit({ stars: 0, description: '', menu: { entree: [], plat: [], dessert: [], cocktail: [] }, image: '', photos: [] });
          }}
          onEdit={(resto) => { setSelectedResto(null); handleOpenEdit(resto); }}
          onDelete={(id) => { setSelectedResto(null); handleDeleteRestaurant(id); }}
          onEditVisit={(resto, visit) => { setSelectedResto(null); handleOpenEditVisit(resto, visit); }}
        />
      )}
      {addingVisitToResto && (
        <AddRestaurantModal
          visible={true}
          restaurant={addingVisitToResto}
          newResto={newVisit}
          onRestoChange={setNewVisit}
          categories={categories}
          onSubmit={editingVisit ? handleSaveEditVisit : handleAddVisit}
          onClose={() => { setAddingVisitToResto(null); setEditingVisit(null); setNewVisit({ stars: 0, description: '', menu: { entree: [], plat: [], dessert: [], cocktail: [] }, image: '', photos: [] }); }}
          isEditVisitMode={!!editingVisit}
        />
      )}
      {isAddingDiscovery && (
        <AddDiscoveryModal
          visible={true}
          newDiscovery={newDiscovery}
          onDiscoveryChange={setNewDiscovery}
          categories={categories}
          onSubmit={handleAddDiscovery}
          onClose={() => setIsAddingDiscovery(false)}
        />
      )}
      {isManageCategoriesOpen && (
        <ManageCategoriesModal
          visible={true}
          categories={categories}
          onDelete={(id) => {
            const cat = categories.find(c => c.id === id);
            if (cat) setRestaurants(prev => prev.map(r => r.type === cat.name ? { ...r, type: '' } : r));
            setCategories(prev => prev.filter(c => c.id !== id));
          }}
          onAdd={handleAddCategory}
          onUpdate={handleUpdateCategoryImage}
          onClose={() => setIsManageCategoriesOpen(false)}
        />
      )}
    </Animated.View>
  );
}

const styles = StyleSheet.create({
  fab: {
    position: 'absolute',
    right: 24,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    paddingHorizontal: 20,
    paddingVertical: 13,
    backgroundColor: GOLD_COLOR,
    borderRadius: 999,
    elevation: 8,
    shadowColor: GOLD_COLOR,
    shadowOpacity: 0.45,
    shadowRadius: 16,
    shadowOffset: { width: 0, height: 4 },
  },
  fabText: {
    fontSize: 10,
    fontWeight: 'bold',
    textTransform: 'uppercase',
    letterSpacing: 1.5,
    color: '#0A0A0A',
  },
  fabDiscovery: {
    position: 'absolute',
    right: 24,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    paddingHorizontal: 20,
    paddingVertical: 13,
    backgroundColor: 'rgba(212,168,83,0.08)',
    borderWidth: 1,
    borderColor: 'rgba(212,168,83,0.35)',
    borderRadius: 999,
    elevation: 4,
  },
  fabDiscoveryText: {
    fontSize: 10,
    fontWeight: 'bold',
    textTransform: 'uppercase',
    letterSpacing: 1.5,
    color: GOLD_COLOR,
  },
});
