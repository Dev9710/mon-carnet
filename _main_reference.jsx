import React, { useState, useMemo, useEffect } from 'react';
import { MapPin, Star, Award, ChevronRight, Plus, Utensils, X, Soup, Beef, IceCream, Wine, Search, Sparkle, Compass, ExternalLink, PenLine, Trash2, Settings, Check, ChevronLeft, AlertCircle } from 'lucide-react';

// --- Thème Prestige ---
const THEME = {
  bg: 'bg-[#0A0A0A]',
  glass: 'bg-black/40 backdrop-blur-xl border border-white/10',
  gold: 'text-[#E5C17E]',
  goldBg: 'bg-[#E5C17E]',
  input: 'bg-white/5 border border-white/10 rounded-2xl px-5 py-4 focus:border-[#E5C17E] outline-none transition-all placeholder:text-white/20'
};

const App = () => {
  // Navigation & UI State
  const [activeTab, setActiveTab] = useState('home'); 
  const [selectedResto, setSelectedResto] = useState(null);
  const [selectedCategory, setSelectedCategory] = useState(null);
  const [isAdding, setIsAdding] = useState(false);
  const [isAddingDiscovery, setIsAddingDiscovery] = useState(false);
  const [isCategoryPickerOpen, setIsCategoryPickerOpen] = useState(false);
  const [isManageCategoriesOpen, setIsManageCategoriesOpen] = useState(false);
  const [categorySearch, setCategorySearch] = useState('');
  const [toast, setToast] = useState(null);
  
  const [menuInput, setMenuInput] = useState({ type: null, value: '' });

  const itemEmojis = {
    entree: '🥗',
    plat: '🍽️',
    dessert: '🍰',
    cocktail: '🍸'
  };

  // Data State
  const [restaurants, setRestaurants] = useState([
    { id: 1, name: "Septime", type: "Gastronomique", image: "https://images.unsplash.com/photo-1559339352-11d035aa65de?auto=format&fit=crop&q=80&w=1000", stars: 5, ranking: 1, address: "80 Rue de Charonne, 75011 Paris", description: "Une cuisine d'auteur brute et élégante. Le homard bleu est inoubliable.", menu: { plat: "Canard de Challans rôti" } },
    { id: 2, name: "Ciro's", type: "Italien", image: "https://images.unsplash.com/photo-1541544741938-0af808871cc0?auto=format&fit=crop&q=80&w=1000", stars: 4, ranking: 1, address: "Promenade des Planches, 14800 Deauville", description: "Le temple de la pasta traditionnelle. Service attentionné.", menu: { entree: "Burrata crémeuse" } }
  ]);

  const [discoveries, setDiscoveries] = useState([
    { id: 'd1', name: "Plénitude", type: "Gastronomique", url: "https://www.instagram.com/chefarnauddonckele/", address: "8 Quai du Louvre, 75001 Paris" }
  ]);

  const [categories, setCategories] = useState([
    { id: '1', name: "Gastronomique", image: "https://images.unsplash.com/photo-1504674900247-0877df9cc836?auto=format&fit=crop&q=80&w=600" },
    { id: '2', name: "Italien", image: "https://images.unsplash.com/photo-1498579127080-c8946683e354?auto=format&fit=crop&q=80&w=600" },
    { id: '3', name: "Japonais", image: "https://images.unsplash.com/photo-1579871494447-9811cf80d66c?auto=format&fit=crop&q=80&w=600" },
    { id: '4', name: "Bistronomie", image: "https://images.unsplash.com/photo-1559339352-11d035aa65de?auto=format&fit=crop&q=80&w=1000" },
  ]);

  // Form State
  const [newResto, setNewResto] = useState({
    name: '', type: '', address: '', stars: 0, description: '', 
    menu: { entree: '', plat: '', dessert: '', cocktail: '' },
    image: ''
  });

  const [newDiscovery, setNewDiscovery] = useState({ name: '', type: '', address: '', url: '' });

  const showToast = (message) => {
    setToast(message);
    setTimeout(() => setToast(null), 3000);
  };

  const handleAddRestaurant = () => {
    if (!newResto.name || !newResto.type) return;
    const sameTypeCount = restaurants.filter(r => r.type === newResto.type).length;
    const restaurantToAdd = { ...newResto, id: Date.now(), ranking: sameTypeCount + 1 };
    setRestaurants([restaurantToAdd, ...restaurants]);
    resetForm();
    setIsAdding(false);
    showToast(`${newResto.name} ajouté au carnet`);
  };

  const handleAddDiscovery = () => {
    if (!newDiscovery.name) return;
    setDiscoveries([{ ...newDiscovery, id: Date.now() }, ...discoveries]);
    setNewDiscovery({ name: '', type: '', address: '', url: '' });
    setIsAddingDiscovery(false);
    showToast("Découverte enregistrée");
  };

  const promoteDiscovery = (discovery) => {
    setNewResto(prev => ({ 
        ...prev, 
        name: discovery.name, 
        type: discovery.type, 
        address: discovery.address || ''
    }));
    setIsAdding(true);
  };

  const resetForm = () => {
    setNewResto({ name: '', type: '', address: '', stars: 0, description: '', menu: { entree: '', plat: '', dessert: '', cocktail: '' }, image: '' });
    setCategorySearch('');
  };

  const filteredRestaurants = useMemo(() => {
    if (!selectedCategory) return [];
    return restaurants.filter(r => r.type === selectedCategory).sort((a, b) => a.ranking - b.ranking);
  }, [selectedCategory, restaurants]);

  return (
    <div className={`flex flex-col h-screen w-full max-w-md mx-auto ${THEME.bg} text-white font-sans overflow-hidden shadow-2xl relative`}>
      
      {/* Notifications */}
      {toast && (
        <div className="absolute top-12 left-1/2 -translate-x-1/2 z-[3000] bg-white text-black px-6 py-3 rounded-full flex items-center gap-3 shadow-2xl animate-in fade-in slide-in-from-top-4 border border-black/5">
          <AlertCircle className="w-4 h-4 text-[#E5C17E]" />
          <span className="text-[10px] font-bold uppercase tracking-tight">{toast}</span>
        </div>
      )}

      {/* Fond Dynamique de l'application */}
      <div className="absolute inset-0 z-0">
        <img 
          src={selectedResto ? selectedResto.image : (selectedCategory ? categories.find(c => c.name === selectedCategory)?.image : (restaurants[0]?.image || ''))} 
          className="w-full h-full object-cover opacity-20 transition-all duration-1000 scale-110 blur-sm" 
          alt="Fond" 
        />
        <div className="absolute inset-0 bg-gradient-to-b from-[#0A0A0A] via-[#0A0A0A]/90 to-[#0A0A0A]" />
      </div>

      <div className="relative z-10 flex flex-col h-full">
        {/* Barre d'état fantôme pour mobile */}
        <div className="h-12 w-full bg-transparent shrink-0" />

        {/* HEADER */}
        <div className="px-6 pt-4 flex justify-between items-center shrink-0">
           <div className="space-y-1">
              <h1 className="text-3xl font-serif italic tracking-tight text-white">Le Carnet</h1>
              <p className="text-gray-400 text-[9px] uppercase tracking-[0.2em]">Archivage Culinaire</p>
           </div>
           
           {activeTab !== 'discovery' && (
             <button onClick={() => setIsAdding(true)} className="group flex flex-col items-end gap-1 active:scale-95 transition-transform">
               <span className="text-[8px] font-bold uppercase tracking-widest text-[#E5C17E]/60">Nouveau</span>
               <div className="w-12 h-12 bg-white rounded-2xl flex items-center justify-center shadow-lg">
                  <Plus className="w-7 h-7 text-black" strokeWidth={2.5} />
               </div>
             </button>
           )}
        </div>

        {/* CONTENU PRINCIPAL */}
        <main className="flex-1 overflow-y-auto relative">
          
          {/* VUE ACCUEIL */}
          {activeTab === 'home' && (
            <div className="px-6 pb-32 pt-8 space-y-8 animate-in fade-in duration-500">
              {restaurants.length > 0 ? (
                <div onClick={() => setSelectedResto(restaurants[0])} className="relative h-[480px] w-full rounded-[40px] overflow-hidden shadow-2xl border border-white/10 group cursor-pointer">
                  <img src={restaurants[0].image} className="absolute inset-0 w-full h-full object-cover transition-transform duration-700 group-hover:scale-110" alt="Hero" />
                  <div className="absolute inset-0 bg-gradient-to-t from-black via-transparent opacity-90" />
                  <div className="absolute bottom-0 p-8 w-full space-y-4">
                    <div className="flex items-center gap-2">
                       <Sparkle className="w-4 h-4 text-[#E5C17E] fill-[#E5C17E]" />
                       <span className="text-[10px] font-bold uppercase tracking-widest text-[#E5C17E]">Dernier coup de cœur</span>
                    </div>
                    <h3 className="text-4xl font-serif italic">{restaurants[0].name}</h3>
                    <p className="text-gray-300 text-xs italic font-serif opacity-80 line-clamp-2 leading-relaxed">"{restaurants[0].description}"</p>
                  </div>
                </div>
              ) : (
                <div className="h-[480px] flex flex-col items-center justify-center border border-dashed border-white/10 rounded-[40px]">
                   <Utensils className="w-12 h-12 text-white/10 mb-4" />
                   <p className="text-white/20 text-[10px] uppercase tracking-widest">Aucun restaurant archivé</p>
                </div>
              )}
            </div>
          )}

          {/* VUE COLLECTIONS */}
          {activeTab === 'rankings' && (
            <div className="px-6 pt-8 pb-40 space-y-6">
              {!selectedCategory ? (
                <>
                  <div className="mb-4">
                    <h2 className="text-2xl font-serif italic text-white">Mes Collections</h2>
                  </div>
                  <div className="grid grid-cols-2 gap-4 animate-in fade-in duration-500">
                    {categories.map((cat, idx) => (
                      <div key={idx} onClick={() => setSelectedCategory(cat.name)} className="relative h-48 rounded-[32px] overflow-hidden group border border-white/5 shadow-xl active:scale-95 transition-all cursor-pointer">
                        <img src={cat.image} className="absolute inset-0 w-full h-full object-cover opacity-60 transition-transform group-hover:scale-110" alt={cat.name} />
                        <div className="absolute inset-0 bg-gradient-to-t from-black to-transparent opacity-80" />
                        <div className="absolute bottom-5 left-5">
                          <p className="text-sm font-bold tracking-tight text-white">{cat.name}</p>
                          <p className="text-[9px] text-white/40 uppercase tracking-widest">{restaurants.filter(r => r.type === cat.name).length} adresses</p>
                        </div>
                      </div>
                    ))}
                  </div>
                </>
              ) : (
                <div className="space-y-4 animate-in slide-in-from-right-4">
                  <div className="flex items-center gap-4 sticky top-0 z-20 bg-[#0A0A0A]/80 backdrop-blur-lg py-4 -mx-6 px-6 mb-4 justify-between">
                    <div className="flex items-center gap-4">
                      <button onClick={() => setSelectedCategory(null)} className="p-2 bg-white/5 rounded-full"><ChevronLeft className="w-5 h-5" /></button>
                      <h2 className="text-2xl font-serif italic text-white">{selectedCategory}</h2>
                    </div>
                  </div>
                  {filteredRestaurants.length > 0 ? filteredRestaurants.map((r) => (
                    <div key={r.id} onClick={() => setSelectedResto(r)} className="relative h-28 rounded-[28px] overflow-hidden flex items-center border border-white/5 bg-white/5 active:scale-[0.98] transition-all cursor-pointer">
                      <img src={r.image} className="absolute inset-0 w-full h-full object-cover opacity-30" alt={r.name} />
                      <div className="relative w-full px-6 flex items-center justify-between text-white">
                         <div className="flex items-center gap-5">
                           <span className={`text-3xl font-serif italic w-8 text-center ${r.ranking === 1 ? THEME.gold : 'text-white/30'}`}>{r.ranking}</span>
                           <div className="flex-1 min-w-0">
                             <h3 className="text-lg font-bold tracking-tight truncate">{r.name}</h3>
                             <p className="text-[9px] text-white/40 uppercase tracking-widest truncate">{r.address}</p>
                           </div>
                         </div>
                         <ChevronRight className="w-4 h-4 text-white/20" />
                      </div>
                    </div>
                  )) : (
                    <div className="py-20 text-center space-y-4">
                       <p className="text-white/20 text-[10px] uppercase tracking-widest">Vide dans cette catégorie</p>
                       <button onClick={() => { setNewResto({...newResto, type: selectedCategory}); setIsAdding(true); }} className="px-6 py-3 bg-white/5 border border-white/10 rounded-full text-[10px] font-bold uppercase tracking-widest">Ajouter un lieu</button>
                    </div>
                  )}
                </div>
              )}
            </div>
          )}

          {/* VUE EXPLORER (DÉCOUVERTES) */}
          {activeTab === 'discovery' && (
            <div className="px-6 pt-8 pb-40 space-y-8 animate-in fade-in duration-500">
              <header className="flex justify-between items-end">
                <div className="space-y-1">
                  <h2 className="text-3xl font-serif italic">À Découvrir</h2>
                  <p className="text-[9px] uppercase tracking-widest text-white/30">Wishlist Culinaire</p>
                </div>
                <button onClick={() => setIsAddingDiscovery(true)} className="w-12 h-12 bg-white/5 border border-white/10 rounded-2xl flex items-center justify-center active:scale-95 transition-all">
                  <Plus className="w-6 h-6 text-[#E5C17E]" />
                </button>
              </header>
              
              <div className="space-y-4">
                {discoveries.map((disco) => (
                  <div key={disco.id} className="group bg-white/5 border border-white/5 rounded-[32px] p-6 hover:bg-white/10 transition-all">
                    <div className="flex justify-between items-start mb-4">
                      <div className="space-y-1">
                        <p className="text-[8px] font-bold text-[#E5C17E] uppercase tracking-[0.2em]">{disco.type}</p>
                        <h3 className="text-xl font-serif italic">{disco.name}</h3>
                      </div>
                      <div className="flex gap-2">
                         <button onClick={() => promoteDiscovery(disco)} className="p-3 bg-white text-black rounded-2xl shadow-lg active:scale-95 transition-transform"><PenLine className="w-4 h-4" /></button>
                         <button onClick={() => setDiscoveries(prev => prev.filter(d => d.id !== disco.id))} className="p-3 bg-white/5 rounded-2xl text-red-500/50 hover:text-red-500"><Trash2 className="w-4 h-4" /></button>
                      </div>
                    </div>
                    <div className="flex items-center justify-between text-[9px] uppercase tracking-widest text-white/30 pt-4 border-t border-white/5">
                       <div className="flex items-center gap-2"><MapPin className="w-3 h-3" /> {disco.address || 'Lieu non défini'}</div>
                       {disco.url && <a href={disco.url} target="_blank" className="flex items-center gap-1 text-[#E5C17E]">Source <ExternalLink className="w-2 h-2" /></a>}
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}
        </main>

        {/* NAVIGATION BASSE (CORRIGÉE) */}
        <nav className="absolute bottom-0 left-0 right-0 h-32 bg-gradient-to-t from-[#0A0A0A] via-[#0A0A0A] to-transparent flex items-end justify-center px-4 pb-8 z-[100]">
          <div className={`${THEME.glass} w-full max-w-[360px] h-[76px] rounded-full flex items-center shadow-2xl relative overflow-hidden`}>
             <button 
                onClick={() => { setActiveTab('home'); setSelectedCategory(null); }} 
                className="flex-1 flex flex-col items-center justify-center gap-1 z-10 h-full"
             >
               <Utensils className={`w-5 h-5 transition-colors ${activeTab === 'home' ? THEME.gold : 'text-white/20'}`} />
               <span className={`text-[7px] font-bold uppercase tracking-widest ${activeTab === 'home' ? THEME.gold : 'text-white/10'}`}>Accueil</span>
             </button>
             
             <button 
                onClick={() => { setActiveTab('rankings'); setSelectedCategory(null); }} 
                className="flex-1 flex flex-col items-center justify-center gap-1 z-10 h-full"
             >
               <Award className={`w-5 h-5 transition-colors ${activeTab === 'rankings' ? THEME.gold : 'text-white/20'}`} />
               <span className={`text-[7px] font-bold uppercase tracking-widest ${activeTab === 'rankings' ? THEME.gold : 'text-white/10'}`}>Collections</span>
             </button>
             
             <button 
                onClick={() => { setActiveTab('discovery'); setSelectedCategory(null); }} 
                className="flex-1 flex flex-col items-center justify-center gap-1 z-10 h-full"
             >
               <Compass className={`w-5 h-5 transition-colors ${activeTab === 'discovery' ? THEME.gold : 'text-white/20'}`} />
               <span className={`text-[7px] font-bold uppercase tracking-widest ${activeTab === 'discovery' ? THEME.gold : 'text-white/10'}`}>Explorer</span>
             </button>
             
             <button 
                onClick={() => setIsManageCategoriesOpen(true)} 
                className="flex-1 flex flex-col items-center justify-center gap-1 z-10 h-full"
             >
               <Settings className={`w-5 h-5 transition-colors ${isManageCategoriesOpen ? THEME.gold : 'text-white/20'}`} />
               <span className={`text-[7px] font-bold uppercase tracking-widest ${isManageCategoriesOpen ? THEME.gold : 'text-white/10'}`}>Gérer</span>
             </button>
          </div>
        </nav>
      </div>

      {/* MODAL AJOUT RESTO */}
      {isAdding && (
        <div className="absolute inset-0 z-[1200] flex flex-col justify-end bg-black/95 backdrop-blur-2xl">
          <div className="absolute inset-0" onClick={() => setIsAdding(false)} />
          <div className="relative w-full h-[95%] bg-[#0A0A0A] rounded-t-[50px] flex flex-col border-t border-white/10 overflow-hidden animate-in slide-in-from-bottom duration-500">
            <div className="p-8 space-y-8 flex-1 overflow-y-auto pb-24">
              <header className="flex justify-between items-center text-white">
                <div>
                  <h2 className="text-3xl font-serif italic text-white">Archivage</h2>
                  <p className="text-[9px] uppercase tracking-widest text-[#E5C17E] mt-1 font-bold italic flex items-center gap-2"><Sparkle className="w-3 h-3 fill-[#E5C17E]" /> Nouveau Trésor</p>
                </div>
                <button onClick={() => { setIsAdding(false); resetForm(); }} className="p-2 bg-white/5 rounded-full"><X className="w-6 h-6 text-white" /></button>
              </header>

              <div className="space-y-6">
                <div className="space-y-2">
                  <label className="text-[10px] uppercase tracking-widest text-gray-500 ml-2">Établissement</label>
                  <input type="text" placeholder="Le nom du lieu..." className={`w-full ${THEME.input}`} value={newResto.name} onChange={e => setNewResto({...newResto, name: e.target.value})} />
                </div>

                <div className="space-y-2">
                  <label className="text-[10px] uppercase tracking-widest text-gray-500 ml-2">Cuisine</label>
                  <div onClick={() => setIsCategoryPickerOpen(true)} className={`w-full ${THEME.input} flex items-center justify-between cursor-pointer group`}>
                    <span className={newResto.type ? 'text-white' : 'text-white/20'}>{newResto.type || "Quelle spécialité ?"}</span>
                    <ChevronRight className="w-4 h-4 text-white/20 group-hover:text-[#E5C17E] transition-colors" />
                  </div>
                </div>

                <div className="space-y-2">
                  <label className="text-[10px] uppercase tracking-widest text-gray-500 ml-2">Localisation</label>
                  <input type="text" placeholder="Adresse ou quartier..." className={`w-full ${THEME.input}`} value={newResto.address} onChange={e => setNewResto({...newResto, address: e.target.value})} />
                </div>
                
                <div className="space-y-4">
                  <label className="text-[10px] uppercase tracking-widest text-gray-500 ml-2">L'Assiette Mémorable</label>
                  <div className="grid grid-cols-4 gap-2">
                    {['entree', 'plat', 'dessert', 'cocktail'].map(item => (
                      <button key={item} onClick={() => setMenuInput({ type: item, value: newResto.menu[item] || '' })} className={`flex flex-col items-center gap-2 p-3 rounded-2xl border transition-all relative overflow-hidden ${newResto.menu[item] ? 'bg-[#E5C17E]/10 border-[#E5C17E]/40 text-[#E5C17E]' : 'bg-white/5 border-white/5 text-gray-500 active:scale-95'}`}>
                         {item === 'entree' && <Soup className="w-4 h-4" />}
                         {item === 'plat' && <Beef className="w-4 h-4" />}
                         {item === 'dessert' && <IceCream className="w-4 h-4" />}
                         {item === 'cocktail' && <Wine className="w-4 h-4" />}
                        <span className="text-[7px] font-bold uppercase tracking-tighter">{item}</span>
                        {newResto.menu[item] && (
                          <div className="absolute bottom-1 px-1.5 py-0.5 bg-[#E5C17E] rounded-full flex items-center gap-1 animate-in zoom-in-50">
                             <span className="text-[8px]">{itemEmojis[item]}</span>
                             <span className="text-[6px] font-black text-black uppercase">OK</span>
                          </div>
                        )}
                      </button>
                    ))}
                  </div>
                  {menuInput.type && (
                    <div className="bg-white/10 border border-[#E5C17E]/30 p-4 rounded-2xl flex gap-2 animate-in slide-in-from-top-2">
                      <input autoFocus className="flex-1 bg-transparent border-b border-white/10 outline-none text-sm text-white" placeholder={`Quel ${menuInput.type} ?`} value={menuInput.value} onChange={e => setMenuInput({...menuInput, value: e.target.value})} onKeyDown={e => e.key === 'Enter' && (setNewResto(prev => ({ ...prev, menu: { ...prev.menu, [menuInput.type]: menuInput.value } })), setMenuInput({ type: null, value: '' }))} />
                      <button onClick={() => { setNewResto(prev => ({ ...prev, menu: { ...prev.menu, [menuInput.type]: menuInput.value } })); setMenuInput({ type: null, value: '' }); }} className="p-2 bg-[#E5C17E] text-black rounded-lg"><Check className="w-4 h-4" /></button>
                    </div>
                  )}
                </div>

                <div className="space-y-2">
                  <label className="text-[10px] uppercase tracking-widest text-gray-500 ml-2">Note sur l'expérience</label>
                  <textarea placeholder="Le service, l'ambiance, les détails..." rows="3" className={`w-full ${THEME.input}`} value={newResto.description} onChange={e => setNewResto({...newResto, description: e.target.value})} />
                </div>
                
                <div className="space-y-2">
                  <label className="text-[10px] uppercase tracking-widest text-gray-500 ml-2">Visuel (URL)</label>
                  <input type="text" placeholder="https://..." className={`w-full ${THEME.input}`} value={newResto.image} onChange={e => setNewResto({...newResto, image: e.target.value})} />
                </div>

                <div className="flex justify-center gap-3 py-4 bg-white/5 rounded-3xl border border-white/5">
                  {[1, 2, 3, 4, 5].map((num) => (
                    <button key={num} onClick={() => setNewResto({...newResto, stars: num})} className="p-1"><Star className={`w-8 h-8 ${num <= newResto.stars ? 'fill-[#E5C17E] text-[#E5C17E]' : 'text-white/10'}`} /></button>
                  ))}
                </div>
              </div>

              <button onClick={handleAddRestaurant} disabled={!newResto.name || newResto.stars === 0} className={`w-full py-5 rounded-3xl font-bold tracking-widest text-[11px] transition-all shadow-xl mb-12 ${(!newResto.name || newResto.stars === 0) ? 'bg-white/5 text-gray-600' : 'bg-[#E5C17E] text-black active:scale-95'}`}>SCELLER DANS LE CARNET</button>
            </div>
          </div>
        </div>
      )}

      {/* MODAL SÉLECTION CATÉGORIE (UTILISÉ DANS AJOUT) */}
      {isCategoryPickerOpen && (
        <div className="absolute inset-0 z-[1500] bg-black">
          <div className="flex flex-col h-full bg-[#0A0A0A]">
            <header className="px-8 pt-16 pb-6 shrink-0 space-y-4">
               <div className="flex justify-between items-center"><h3 className="text-3xl font-serif italic text-white">Spécialité</h3><button onClick={() => setIsCategoryPickerOpen(false)} className="p-3 bg-white/5 rounded-full text-white/50"><X className="w-6 h-6" /></button></div>
               <div className="relative">
                 <Search className="absolute left-6 top-1/2 -translate-y-1/2 w-4 h-4 text-white/20" />
                 <input type="text" placeholder="Rechercher une cuisine..." className="w-full bg-white/5 border border-white/10 rounded-3xl py-4 pl-14 pr-6 outline-none text-white focus:border-[#E5C17E]/30" value={categorySearch} onChange={e => setCategorySearch(e.target.value)} />
               </div>
            </header>
            <div className="flex-1 overflow-y-auto px-8 pb-32 grid grid-cols-2 gap-4">
              {categories.filter(c => c.name.toLowerCase().includes(categorySearch.toLowerCase())).map((cat) => (
                <button key={cat.id} onClick={() => { setNewResto({...newResto, type: cat.name}); setIsCategoryPickerOpen(false); }} className={`relative h-32 rounded-[32px] overflow-hidden border transition-all active:scale-95 ${newResto.type === cat.name ? 'border-[#E5C17E] shadow-[0_0_20px_rgba(229,193,126,0.2)]' : 'border-white/5'}`}>
                   <img src={cat.image} className="absolute inset-0 w-full h-full object-cover opacity-30" alt={cat.name} />
                   <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-black/20" />
                   <div className={`absolute bottom-5 inset-x-0 text-center font-bold text-[10px] uppercase tracking-widest ${newResto.type === cat.name ? 'text-[#E5C17E]' : 'text-white/60'}`}>{cat.name}</div>
                </button>
              ))}
            </div>
          </div>
        </div>
      )}

      {/* MODAL DÉTAILS RESTO */}
      {selectedResto && (
        <div className="absolute inset-0 z-[1100] flex flex-col justify-end bg-black/95">
          <div className="absolute inset-0" onClick={() => setSelectedResto(null)} />
          <div className="relative w-full h-[92%] bg-[#0A0A0A] rounded-t-[50px] overflow-hidden border-t border-white/10 animate-in slide-in-from-bottom duration-500">
            <div className="relative h-80">
              <img src={selectedResto.image} className="w-full h-full object-cover" alt={selectedResto.name} />
              <div className="absolute inset-0 bg-gradient-to-t from-[#0A0A0A] via-transparent" />
              <button onClick={() => setSelectedResto(null)} className="absolute top-8 right-8 p-3 bg-black/40 rounded-full backdrop-blur-md"><X className="w-5 h-5 text-white" /></button>
            </div>
            <div className="p-8 overflow-y-auto pb-44 space-y-10">
              <div className="space-y-3">
                 <p className="text-[#E5C17E] text-[10px] font-bold uppercase tracking-widest">{selectedResto.type}</p>
                 <div className="flex justify-between items-start text-white"><h2 className="text-4xl font-serif italic">{selectedResto.name}</h2><div className="flex gap-1 pt-3">{[...Array(5)].map((_, i) => <Star key={i} className={`w-4 h-4 ${i < selectedResto.stars ? 'fill-[#E5C17E] text-[#E5C17E]' : 'text-white/10'}`} />)}</div></div>
                 <p className="text-[10px] text-white/30 uppercase tracking-[0.2em]">{selectedResto.address}</p>
              </div>
              <div className="space-y-4">
                 <p className="text-[10px] uppercase tracking-widest text-white/30 italic">Notes de dégustation</p>
                 <div className="p-6 bg-white/5 rounded-[32px] border border-white/5 italic font-serif text-lg text-gray-200 leading-relaxed">"{selectedResto.description || "Un moment suspendu."}"</div>
              </div>
              {selectedResto.menu && (
                <div className="space-y-4">
                  <p className="text-[9px] uppercase tracking-widest text-white/30">L'expérience vécue</p>
                  <div className="space-y-4">
                    {Object.entries(selectedResto.menu).map(([key, val]) => val && (
                      <div key={key} className="flex items-start gap-4 p-5 bg-white/5 rounded-[32px]">
                        <div className="mt-1 text-[#E5C17E] bg-[#E5C17E]/10 p-2.5 rounded-2xl">{key === 'entree' && <Soup className="w-5 h-5" />}{key === 'plat' && <Beef className="w-5 h-5" />}{key === 'dessert' && <IceCream className="w-5 h-5" />}{key === 'cocktail' && <Wine className="w-5 h-5" />}</div>
                        <div className="flex-1"><p className="text-[8px] font-bold text-white/40 uppercase mb-1">{key} {itemEmojis[key]}</p><p className="text-lg font-serif italic text-white/90">{val}</p></div>
                      </div>
                    ))}
                  </div>
                </div>
              )}
            </div>
          </div>
        </div>
      )}

      {/* MODAL GÉRER CATEGORIES */}
      {isManageCategoriesOpen && (
        <div className="absolute inset-0 z-[2000] bg-black">
           <div className="flex flex-col h-full bg-[#0A0A0A]">
             <header className="px-8 pt-16 pb-6 flex justify-between items-center border-b border-white/5">
                <h3 className="text-2xl font-serif italic text-white">Gérer les Collections</h3>
                <button onClick={() => setIsManageCategoriesOpen(false)} className="p-3 bg-white/5 rounded-full"><X className="w-6 h-6" /></button>
             </header>
             <div className="flex-1 overflow-y-auto p-8 space-y-4">
                {categories.map(cat => (
                  <div key={cat.id} className="flex items-center justify-between p-4 bg-white/5 rounded-3xl border border-white/5">
                    <div className="flex items-center gap-4">
                      <img src={cat.image} className="w-12 h-12 rounded-2xl object-cover" />
                      <span className="font-bold text-sm">{cat.name}</span>
                    </div>
                    <button onClick={() => setCategories(categories.filter(c => c.id !== cat.id))} className="p-2 text-red-500/50"><Trash2 className="w-4 h-4" /></button>
                  </div>
                ))}
             </div>
           </div>
        </div>
      )}

      {/* MODAL AJOUT DÉCOUVERTE */}
      {isAddingDiscovery && (
        <div className="absolute inset-0 z-[1500] flex flex-col justify-end bg-black/90">
           <div className="absolute inset-0" onClick={() => setIsAddingDiscovery(false)} />
           <div className="relative w-full h-[70%] bg-[#0A0A0A] rounded-t-[50px] p-8 space-y-6 animate-in slide-in-from-bottom">
              <header className="flex justify-between items-center">
                 <h3 className="text-2xl font-serif italic">Nouvel Explorer</h3>
                 <button onClick={() => setIsAddingDiscovery(false)} className="p-2 bg-white/5 rounded-full"><X className="w-5 h-5" /></button>
              </header>
              <div className="space-y-4">
                 <input type="text" placeholder="Nom du lieu..." className={THEME.input} value={newDiscovery.name} onChange={e => setNewDiscovery({...newDiscovery, name: e.target.value})} />
                 <input type="text" placeholder="Type de cuisine..." className={THEME.input} value={newDiscovery.type} onChange={e => setNewDiscovery({...newDiscovery, type: e.target.value})} />
                 <input type="text" placeholder="Source (URL Instagram/Site)..." className={THEME.input} value={newDiscovery.url} onChange={e => setNewDiscovery({...newDiscovery, url: e.target.value})} />
                 <button onClick={handleAddDiscovery} className="w-full py-5 bg-[#E5C17E] text-black rounded-3xl font-bold tracking-widest text-[10px]">AJOUTER À MA WISHLIST</button>
              </div>
           </div>
        </div>
      )}

      <style dangerouslySetInnerHTML={{ __html: `
        @import url('https://fonts.googleapis.com/css2?family=Playfair+Display:ital,wght@0,400;1,400&family=Plus+Jakarta+Sans:wght@400;600;700;800&display=swap');
        body { font-family: 'Plus Jakarta Sans', sans-serif; background: #000; overflow: hidden; margin: 0; }
        .font-serif { font-family: 'Playfair Display', serif; }
        ::-webkit-scrollbar { width: 0px; }
      `}} />
    </div>
  );
};

export default App;