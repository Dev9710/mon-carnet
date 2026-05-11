(function(){
const { useState, useRef } = React;
const { Sparkles, Compass } = window.LucideReact;
const { GOLD, INITIAL_RESTAURANTS, INITIAL_DISCOVERIES, INITIAL_CATEGORIES } = window;
const {
  Toast, BottomNav,
  HomeView, CollectionsView, DiscoveryView,
  AddRestaurantModal, AddDiscoveryModal, RestaurantDetailModal, ManageCategoriesModal,
} = window;

const EMPTY_RESTO = { name: '', type: '', address: '', stars: 0, description: '', menu: { entree: [], plat: [], dessert: [], cocktail: [] }, image: '', photos: [] };
const EMPTY_DISCOVERY = { name: '', type: '', address: '', url: '' };

function App() {
  const [activeTab, setActiveTab] = useState('home');
  const [restaurants, setRestaurants] = useState(INITIAL_RESTAURANTS);
  const [discoveries, setDiscoveries] = useState(INITIAL_DISCOVERIES);
  const [categories, setCategories] = useState(INITIAL_CATEGORIES);
  const [selectedCategory, setSelectedCategory] = useState(null);
  const [selectedResto, setSelectedResto] = useState(null);
  const [isAdding, setIsAdding] = useState(false);
  const [editingResto, setEditingResto] = useState(null);
  const [addingVisitTo, setAddingVisitTo] = useState(null);
  const [editingVisit, setEditingVisit] = useState(null);
  const [isAddingDiscovery, setIsAddingDiscovery] = useState(false);
  const [isManagingCats, setIsManagingCats] = useState(false);
  const [promotedId, setPromotedId] = useState(null);
  const [toast, setToast] = useState(null);
  const [newResto, setNewResto] = useState(EMPTY_RESTO);
  const [newDiscovery, setNewDiscovery] = useState(EMPTY_DISCOVERY);
  const [newVisit, setNewVisit] = useState({ stars: 0, description: '', menu: { entree: [], plat: [], dessert: [], cocktail: [] }, image: '', photos: [] });
  const toastTimer = useRef(null);

  const showToast = (msg) => {
    setToast(null);
    clearTimeout(toastTimer.current);
    toastTimer.current = setTimeout(() => setToast(msg), 50);
  };

  const handleAddRestaurant = () => {
    if (!newResto.name || !newResto.stars) return;
    const visit = { id: `v_${Date.now()}`, date: new Date().toISOString(), stars: newResto.stars, description: newResto.description, menu: newResto.menu, photos: newResto.photos, image: newResto.image };
    const sameTypeCount = restaurants.filter(r => r.type === newResto.type).length;
    const resto = { id: Date.now(), name: newResto.name, type: newResto.type, address: newResto.address, ranking: sameTypeCount + 1, visits: [visit] };
    setRestaurants(prev => [resto, ...prev]);
    if (promotedId) { setDiscoveries(prev => prev.filter(d => d.id !== promotedId)); setPromotedId(null); }
    setNewResto(EMPTY_RESTO);
    setIsAdding(false);
    showToast(`${newResto.name} archivé ✦`);
  };

  const handleSaveEdit = () => {
    if (!newResto.name) return;
    setRestaurants(prev => prev.map(r => r.id === editingResto.id ? { ...r, name: newResto.name, type: newResto.type, address: newResto.address } : r));
    const name = newResto.name;
    setEditingResto(null); setNewResto(EMPTY_RESTO); setIsAdding(false);
    showToast(`${name} modifié`);
  };

  const handleAddVisit = () => {
    if (!newVisit.stars) return;
    const visit = { id: `v_${Date.now()}`, date: new Date().toISOString(), ...newVisit };
    setRestaurants(prev => prev.map(r => r.id === addingVisitTo.id ? { ...r, visits: [...r.visits, visit] } : r));
    const name = addingVisitTo.name;
    setAddingVisitTo(null);
    setNewVisit({ stars: 0, description: '', menu: { entree: [], plat: [], dessert: [], cocktail: [] }, image: '', photos: [] });
    showToast(`Retour chez ${name} archivé`);
  };

  const handleSaveEditVisit = () => {
    if (!newVisit.stars) return;
    setRestaurants(prev => prev.map(r =>
      r.id === addingVisitTo.id ? { ...r, visits: r.visits.map(v => v.id === editingVisit.id ? { ...v, ...newVisit } : v) } : r
    ));
    const name = addingVisitTo.name;
    setAddingVisitTo(null); setEditingVisit(null);
    setNewVisit({ stars: 0, description: '', menu: { entree: [], plat: [], dessert: [], cocktail: [] }, image: '', photos: [] });
    showToast(`Visite chez ${name} modifiée`);
  };

  const handleDeleteRestaurant = (id) => {
    setRestaurants(prev => prev.filter(r => r.id !== id));
    showToast('Restaurant supprimé');
  };

  const handleAddDiscovery = () => {
    if (!newDiscovery.name) return;
    setDiscoveries(prev => [{ ...newDiscovery, id: Date.now() }, ...prev]);
    setNewDiscovery(EMPTY_DISCOVERY);
    setIsAddingDiscovery(false);
    showToast('Découverte enregistrée');
  };

  const promoteDiscovery = (disco) => {
    setNewResto(prev => ({ ...prev, name: disco.name, type: disco.type, address: disco.address || '' }));
    setPromotedId(disco.id);
    setIsAdding(true);
  };

  const handleOpenEdit = (resto) => {
    setEditingResto(resto);
    setNewResto({ name: resto.name, type: resto.type, address: resto.address || '', stars: 0, description: '', menu: { entree: [], plat: [], dessert: [], cocktail: [] }, image: '', photos: [] });
    setIsAdding(true);
  };

  const handleReorder = (restoId, direction) => {
    setRestaurants(prev => {
      const sorted = prev.filter(r => r.type === selectedCategory).sort((a, b) => a.ranking - b.ranking);
      const idx = sorted.findIndex(r => r.id === restoId);
      if (direction === 'up' && idx === 0) return prev;
      if (direction === 'down' && idx === sorted.length - 1) return prev;
      const swapIdx = direction === 'up' ? idx - 1 : idx + 1;
      const r1Id = sorted[idx].id, r2Id = sorted[swapIdx].id;
      const r1Rank = sorted[idx].ranking, r2Rank = sorted[swapIdx].ranking;
      return prev.map(r => r.id === r1Id ? { ...r, ranking: r2Rank } : r.id === r2Id ? { ...r, ranking: r1Rank } : r);
    });
  };

  const showFab = activeTab === 'home' || (activeTab === 'rankings' && !!selectedCategory);
  const showFabDiscovery = activeTab === 'discovery';

  return (
    <div style={{ position: 'relative', width: '100%', height: '100%', overflow: 'hidden', display: 'flex', flexDirection: 'column' }}>
      {/* Status bar placeholder */}
      <div style={{ height: 44, flexShrink: 0, display: 'flex', alignItems: 'center', justifyContent: 'space-between', padding: '0 24px', background: '#0A0A0A', zIndex: 10 }}>
        <span style={{ fontSize: 12, fontWeight: 700, color: 'white' }}>{new Date().toLocaleTimeString('fr-FR', { hour: '2-digit', minute: '2-digit' })}</span>
        <div style={{ display: 'flex', gap: 6, alignItems: 'center' }}>
          <div style={{ display: 'flex', gap: 2 }}>
            {[1,2,3,4].map(i => <div key={i} style={{ width: 3, height: 3 + i * 2, background: i <= 3 ? 'white' : 'rgba(255,255,255,0.3)', borderRadius: 1 }} />)}
          </div>
          <svg width="16" height="12" viewBox="0 0 16 12" fill="none"><path d="M8 2.5C10.2 2.5 12.2 3.4 13.6 4.9L15 3.5C13.2 1.6 10.7.5 8 .5s-5.2 1.1-7 3L2.4 4.9C3.8 3.4 5.8 2.5 8 2.5z" fill="white"/><path d="M8 5.5c1.5 0 2.8.6 3.8 1.6L13.2 5.7C11.8 4.4 10 3.5 8 3.5s-3.8.9-5.2 2.2l1.4 1.4C5.2 6.1 6.5 5.5 8 5.5z" fill="white"/><path d="M8 8.5c.8 0 1.5.3 2 .8L11.5 7.8C10.6 7 9.4 6.5 8 6.5s-2.6.5-3.5 1.3L6 9.3c.5-.5 1.2-.8 2-.8z" fill="white"/><circle cx="8" cy="11" r="1" fill="white"/></svg>
          <div style={{ display: 'flex', alignItems: 'center', gap: 2 }}>
            <div style={{ width: 22, height: 11, border: '1px solid rgba(255,255,255,0.45)', borderRadius: 3, padding: '1px 2px', display: 'flex', alignItems: 'center', gap: 1 }}>
              <div style={{ flex: 1, height: '100%', background: 'white', borderRadius: 1 }} />
              <div style={{ width: 4, height: '100%', background: 'rgba(255,255,255,0.4)', borderRadius: 1 }} />
            </div>
          </div>
        </div>
      </div>

      {/* Conditionally rendered header for non-home tabs */}
      {activeTab !== 'home' && (
        <div style={{ padding: '16px 24px 0', flexShrink: 0, background: '#0A0A0A' }}>
          <div style={{ fontSize: 30, fontFamily: window.FONT_ITALIC, fontStyle: 'italic', fontWeight: 700, color: 'white' }}>Le Carnet</div>
          <div style={{ color: '#9ca3af', fontSize: 9, textTransform: 'uppercase', letterSpacing: 3, marginTop: 4 }}>Mes pépites & envies</div>
        </div>
      )}

      {/* Views */}
      <div style={{ flex: 1, overflow: 'hidden', position: 'relative' }}>
        {activeTab === 'home' && (
          <HomeView restaurants={restaurants} onRestoPress={setSelectedResto} onAddPress={() => setIsAdding(true)} />
        )}
        {activeTab === 'rankings' && (
          <CollectionsView
            categories={categories} restaurants={restaurants}
            selectedCategory={selectedCategory}
            onCategorySelect={setSelectedCategory}
            onCategoryBack={() => setSelectedCategory(null)}
            onRestoPress={setSelectedResto}
            onReorder={handleReorder}
          />
        )}
        {activeTab === 'discovery' && (
          <DiscoveryView discoveries={discoveries} onPromote={promoteDiscovery} onDelete={id => setDiscoveries(prev => prev.filter(d => d.id !== id))} />
        )}
      </div>

      <BottomNav activeTab={activeTab} onTabChange={tab => { setActiveTab(tab); setSelectedCategory(null); }} onManagePress={() => setIsManagingCats(true)} />

      {/* FAB — Nouvelle pépite */}
      {showFab && (
        <div onClick={() => { if (selectedCategory) setNewResto(p => ({ ...p, type: selectedCategory })); setIsAdding(true); }}
          style={{
            position: 'absolute', right: 20, bottom: 108,
            display: 'flex', alignItems: 'center', gap: 8,
            padding: '13px 20px', borderRadius: 999,
            background: GOLD,
            boxShadow: `0 4px 20px ${GOLD}55, 0 8px 32px rgba(0,0,0,0.4)`,
            cursor: 'pointer', zIndex: 50,
          }}>
          <Sparkles size={13} color="#0A0A0A" fill="#0A0A0A" />
          <span style={{ fontSize: 10, fontWeight: 900, textTransform: 'uppercase', letterSpacing: 1.5, color: '#0A0A0A' }}>
            {selectedCategory ? `Un autre ${selectedCategory}` : 'Nouvelle pépite'}
          </span>
        </div>
      )}

      {/* FAB — Découverte */}
      {showFabDiscovery && (
        <div onClick={() => setIsAddingDiscovery(true)}
          style={{
            position: 'absolute', right: 20, bottom: 108,
            display: 'flex', alignItems: 'center', gap: 8,
            padding: '13px 20px', borderRadius: 999,
            background: 'rgba(229,193,126,0.08)',
            border: '1px solid rgba(229,193,126,0.35)',
            cursor: 'pointer', zIndex: 50,
          }}>
          <Compass size={13} color={GOLD} />
          <span style={{ fontSize: 10, fontWeight: 900, textTransform: 'uppercase', letterSpacing: 1.5, color: GOLD }}>Nouvelle découverte</span>
        </div>
      )}

      <Toast message={toast} />

      {/* Modals */}
      {isAdding && (
        <AddRestaurantModal
          visible={true}
          newResto={newResto}
          onRestoChange={setNewResto}
          categories={categories}
          onSubmit={editingResto ? handleSaveEdit : handleAddRestaurant}
          onClose={() => { setIsAdding(false); setEditingResto(null); setNewResto(EMPTY_RESTO); setPromotedId(null); }}
          isEditMode={!!editingResto}
        />
      )}
      {selectedResto && (
        <RestaurantDetailModal
          restaurant={selectedResto}
          onClose={() => setSelectedResto(null)}
          onAddVisit={resto => { setAddingVisitTo(resto); setNewVisit({ stars: 0, description: '', menu: { entree: [], plat: [], dessert: [], cocktail: [] }, image: '', photos: [] }); }}
          onEdit={resto => { setSelectedResto(null); handleOpenEdit(resto); }}
          onDelete={id => { setSelectedResto(null); handleDeleteRestaurant(id); }}
          onEditVisit={(resto, visit) => {
            setSelectedResto(null);
            setAddingVisitTo(resto);
            setEditingVisit(visit);
            setNewVisit({ stars: visit.stars, description: visit.description || '', menu: visit.menu || { entree: [], plat: [], dessert: [], cocktail: [] }, image: visit.image || '', photos: visit.photos || [] });
          }}
        />
      )}
      {addingVisitTo && (
        <AddRestaurantModal
          visible={true}
          restaurant={addingVisitTo}
          newResto={newVisit}
          onRestoChange={setNewVisit}
          categories={categories}
          onSubmit={editingVisit ? handleSaveEditVisit : handleAddVisit}
          onClose={() => { setAddingVisitTo(null); setEditingVisit(null); setNewVisit({ stars: 0, description: '', menu: { entree: [], plat: [], dessert: [], cocktail: [] }, image: '', photos: [] }); }}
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
      {isManagingCats && (
        <ManageCategoriesModal
          visible={true}
          categories={categories}
          onDelete={id => { const cat = categories.find(c => c.id === id); if (cat) setRestaurants(prev => prev.map(r => r.type === cat.name ? { ...r, type: '' } : r)); setCategories(prev => prev.filter(c => c.id !== id)); }}
          onAdd={(name) => setCategories(prev => [...prev, { id: Date.now().toString(), name, image: '' }])}
          onClose={() => setIsManagingCats(false)}
        />
      )}

      {/* Home indicator */}
      <div style={{ position: 'absolute', bottom: 8, left: '50%', transform: 'translateX(-50%)', width: 134, height: 5, background: 'rgba(255,255,255,0.35)', borderRadius: 3, zIndex: 5, pointerEvents: 'none' }} />
    </div>
  );
}

const root = ReactDOM.createRoot(document.getElementById('app'));
root.render(<App />);

})();