(function(){
const { useState } = React;
const { X, Gem, ChevronRight, Star, Plus, Pencil, Trash2, Soup, Beef, IceCreamCone, Wine, Utensils, Check, ImagePlus, MapPin, Compass } = window.LucideReact;
const { GOLD, DARK, FONT_ITALIC, FONT_UI, latestVisit, timeAgo, ordinalVisit, formatMonthYear } = window;
const { ModalSheet, SectionDivider, StarRating, StarRow, FieldInput, Pressable } = window;

// ── AddRestaurantModal ────────────────────────────────────────────────────────
function AddRestaurantModal({ visible, newResto, onRestoChange, categories, onSubmit, onClose, restaurant, isEditMode, isEditVisitMode }) {
  const [catOpen, setCatOpen] = useState(false);
  const [assiettOpen, setAssiettOpen] = useState(false);
  const [activeInput, setActiveInput] = useState(null);
  const [inputText, setInputText] = useState('');

  if (!visible) return null;

  const isValid = isEditMode
    ? !!newResto.name
    : (restaurant ? newResto.stars > 0 : !!(newResto.name && newResto.stars > 0));

  const titleText = isEditMode ? 'Modifier la pépite' : restaurant ? restaurant.name : 'Archivage';
  const subtitleText = isEditMode ? 'Mettre à jour les infos' : restaurant ? ordinalVisit(restaurant.visits.length + 1) : 'Nouveau trésor à archiver';
  const submitLabel = isEditMode ? 'Enregistrer les modifications' : isEditVisitMode ? 'Modifier cette visite' : restaurant ? 'Archiver cette visite' : 'Sceller dans le carnet';

  const hasDishes = Object.values(newResto.menu || {}).some(arr => Array.isArray(arr) && arr.length > 0);

  const addDish = (cat) => {
    if (!inputText.trim()) return;
    const cur = newResto.menu[cat] || [];
    if (cur.length >= 2) return;
    onRestoChange({ ...newResto, menu: { ...newResto.menu, [cat]: [...cur, { text: inputText.trim(), emoji: null }] } });
    setInputText('');
    setActiveInput(null);
  };

  const removeDish = (cat, idx) => {
    const updated = [...(newResto.menu[cat] || [])];
    updated.splice(idx, 1);
    onRestoChange({ ...newResto, menu: { ...newResto.menu, [cat]: updated } });
  };

  const MENU_ITEMS = [
    { key: 'entree', label: 'Entrée', Icon: Soup },
    { key: 'plat', label: 'Plat', Icon: Beef },
    { key: 'dessert', label: 'Dessert', Icon: IceCreamCone },
    { key: 'cocktail', label: 'Cocktail', Icon: Wine },
  ];

  return (
    <>
      <ModalSheet onClose={onClose}>
        {/* Header */}
        <div style={{ display: 'flex', alignItems: 'flex-start', justifyContent: 'space-between', padding: '8px 28px 0', flexShrink: 0 }}>
          <div style={{ flex: 1, paddingRight: 16 }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: 6, marginBottom: 6 }}>
              <Gem size={9} color={GOLD} fill={GOLD} />
              <span style={{ fontSize: 9, textTransform: 'uppercase', letterSpacing: 2.5, color: GOLD, fontWeight: 700 }}>{subtitleText}</span>
            </div>
            <div style={{ fontFamily: FONT_ITALIC, fontSize: 30, color: 'white', fontStyle: 'italic', fontWeight: 700, lineHeight: '34px' }}>{titleText}</div>
          </div>
          <div onClick={onClose} style={{ width: 36, height: 36, borderRadius: 99, background: 'rgba(255,255,255,0.06)', border: '1px solid rgba(255,255,255,0.08)', display: 'flex', alignItems: 'center', justifyContent: 'center', cursor: 'pointer', marginTop: 4 }}>
            <X size={18} color="rgba(255,255,255,0.5)" />
          </div>
        </div>

        {/* Scrollable content */}
        <div style={{ flex: 1, overflowY: 'auto', padding: '20px 28px 40px' }} className="hide-scroll">

          {/* Lieu / Type / Adresse (only for new restaurant) */}
          {!restaurant && !isEditMode && (<>
            <SectionDivider label="Le lieu" />
            <FieldInput label="Nom de la pépite" value={newResto.name} onChange={v => onRestoChange({ ...newResto, name: v })} placeholder="Quel est le nom du lieu ?" />
            <div style={{ marginBottom: 20 }}>
              <div style={{ fontSize: 9, textTransform: 'uppercase', letterSpacing: 2, color: 'rgba(212,168,83,0.45)', marginBottom: 8, marginLeft: 4, fontWeight: 700 }}>Sa spécialité</div>
              <div onClick={() => setCatOpen(true)} style={{
                display: 'flex', alignItems: 'center', justifyContent: 'space-between',
                background: 'rgba(255,255,255,0.04)', border: '1px solid rgba(255,255,255,0.08)',
                borderRadius: 18, padding: '14px 20px', cursor: 'pointer',
              }}>
                <span style={{ color: newResto.type ? 'white' : 'rgba(255,255,255,0.18)', fontSize: 15 }}>{newResto.type || 'Quelle cuisine ?'}</span>
                <ChevronRight size={16} color="rgba(255,255,255,0.2)" />
              </div>
            </div>
            <FieldInput label="Où trouver cette pépite" value={newResto.address || ''} onChange={v => onRestoChange({ ...newResto, address: v })} placeholder="Adresse, quartier, ville..." />
          </>)}

          {/* Edit mode: only name/type/address */}
          {isEditMode && (<>
            <SectionDivider label="Le lieu" />
            <FieldInput label="Nom de la pépite" value={newResto.name} onChange={v => onRestoChange({ ...newResto, name: v })} placeholder="Quel est le nom du lieu ?" />
            <div style={{ marginBottom: 20 }}>
              <div style={{ fontSize: 9, textTransform: 'uppercase', letterSpacing: 2, color: 'rgba(212,168,83,0.45)', marginBottom: 8, marginLeft: 4, fontWeight: 700 }}>Sa spécialité</div>
              <div onClick={() => setCatOpen(true)} style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', background: 'rgba(255,255,255,0.04)', border: '1px solid rgba(255,255,255,0.08)', borderRadius: 18, padding: '14px 20px', cursor: 'pointer' }}>
                <span style={{ color: newResto.type ? 'white' : 'rgba(255,255,255,0.18)', fontSize: 15 }}>{newResto.type || 'Quelle cuisine ?'}</span>
                <ChevronRight size={16} color="rgba(255,255,255,0.2)" />
              </div>
            </div>
            <FieldInput label="Adresse" value={newResto.address || ''} onChange={v => onRestoChange({ ...newResto, address: v })} placeholder="Adresse, quartier, ville..." />
          </>)}

          {/* Verdict */}
          {!isEditMode && (<>
            <SectionDivider label="Le verdict" />
            <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 14, marginBottom: 20, paddingTop: 8 }}>
              <div style={{ fontFamily: FONT_ITALIC, fontSize: 14, color: 'rgba(255,255,255,0.35)', fontStyle: 'italic', textAlign: 'center' }}>Combien d'étoiles mérite cette pépite ?</div>
              <StarRating value={newResto.stars} onChange={v => onRestoChange({ ...newResto, stars: v })} />
            </div>

            {/* Photos */}
            <SectionDivider label="Photos" />
            <div style={{ marginBottom: 20 }}>
              <div style={{ display: 'flex', gap: 10, flexWrap: 'wrap' }}>
                {(newResto.photos || []).map((photo, idx) => (
                  <div key={idx} style={{ width: 88, height: 88, borderRadius: 18, overflow: 'hidden', position: 'relative', border: '1px solid rgba(212,168,83,0.2)' }}>
                    <img src={photo.url} style={{ width: '100%', height: '100%', objectFit: 'cover' }} alt="" />
                    <div onClick={() => { const updated = [...(newResto.photos || [])]; updated.splice(idx, 1); onRestoChange({ ...newResto, photos: updated }); }}
                      style={{ position: 'absolute', top: 5, right: 5, width: 20, height: 20, borderRadius: 99, background: 'rgba(12,9,6,0.8)', border: '1px solid rgba(255,255,255,0.15)', display: 'flex', alignItems: 'center', justifyContent: 'center', cursor: 'pointer' }}>
                      <X size={10} color="rgba(255,255,255,0.8)" />
                    </div>
                  </div>
                ))}
                {(newResto.photos || []).length < 4 && (
                  <div onClick={() => { const url = window.prompt('URL de la photo :'); if (url) onRestoChange({ ...newResto, photos: [...(newResto.photos || []), { url, caption: '' }] }); }}
                    style={{ width: 88, height: 88, borderRadius: 18, border: '1.5px dashed rgba(212,168,83,0.2)', background: 'rgba(255,255,255,0.025)', display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', gap: 6, cursor: 'pointer' }}>
                    <ImagePlus size={22} color="rgba(255,255,255,0.25)" />
                    <span style={{ fontSize: 8, fontFamily: FONT_UI, fontWeight: 700, textTransform: 'uppercase', letterSpacing: 1.5, color: 'rgba(255,255,255,0.2)' }}>Ajouter</span>
                  </div>
                )}
              </div>
            </div>

            {/* L'assiette mémorable */}
            <SectionDivider label="L'assiette mémorable" />
            <div style={{ marginBottom: 20 }}>
              {!assiettOpen ? (
                <div onClick={() => setAssiettOpen(true)} style={{
                  display: 'flex', alignItems: 'center', gap: 10,
                  padding: '14px 18px',
                  background: hasDishes ? 'rgba(212,168,83,0.04)' : 'rgba(255,255,255,0.03)',
                  border: `1px ${hasDishes ? 'solid' : 'dashed'} ${hasDishes ? 'rgba(212,168,83,0.22)' : 'rgba(255,255,255,0.09)'}`,
                  borderRadius: 18, cursor: 'pointer',
                }}>
                  <Utensils size={13} color={hasDishes ? GOLD : 'rgba(255,255,255,0.25)'} />
                  <span style={{ flex: 1, fontSize: 13, color: hasDishes ? 'rgba(212,168,83,0.7)' : 'rgba(255,255,255,0.28)', fontStyle: hasDishes ? 'normal' : 'italic' }}>
                    {hasDishes ? `${Object.values(newResto.menu).flat().length} plat(s) noté(s)` : 'Ajouter les plats mémorables'}
                  </span>
                  <ChevronRight size={14} color={hasDishes ? 'rgba(212,168,83,0.4)' : 'rgba(255,255,255,0.15)'} />
                </div>
              ) : (
                <div>
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 10 }}>
                    <div style={{ fontSize: 9, textTransform: 'uppercase', letterSpacing: 2, color: 'rgba(212,168,83,0.45)', fontWeight: 700 }}>Vos plats coup de cœur</div>
                    <div onClick={() => setAssiettOpen(false)} style={{ fontSize: 10, color: 'rgba(255,255,255,0.25)', cursor: 'pointer' }}>Replier ↑</div>
                  </div>
                  <div style={{ background: 'rgba(255,255,255,0.03)', border: '1px solid rgba(255,255,255,0.07)', borderRadius: 20, padding: '4px 16px' }}>
                    {MENU_ITEMS.map(({ key, label, Icon }, si) => {
                      const dishes = newResto.menu[key] || [];
                      const canAdd = dishes.length < 2;
                      const open = activeInput === key;
                      return (
                        <div key={key}>
                          {si > 0 && <div style={{ height: 1, background: 'rgba(255,255,255,0.05)', margin: '2px 0' }} />}
                          <div style={{ display: 'flex', alignItems: 'center', gap: 10, padding: '12px 0' }}>
                            <div style={{ width: 28, height: 28, borderRadius: 8, background: dishes.length > 0 ? 'rgba(212,168,83,0.1)' : 'rgba(255,255,255,0.05)', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                              <Icon size={13} color={dishes.length > 0 ? GOLD : '#4b5563'} />
                            </div>
                            <span style={{ fontSize: 11, fontWeight: 700, textTransform: 'uppercase', letterSpacing: 1.5, color: dishes.length > 0 ? 'rgba(212,168,83,0.75)' : '#374151' }}>{label}</span>
                            <div style={{ flex: 1 }} />
                            {canAdd ? (
                              <div onClick={() => setActiveInput(open ? null : key)} style={{ padding: '5px 10px', background: 'rgba(255,255,255,0.04)', border: '1px solid rgba(255,255,255,0.07)', borderRadius: 999, cursor: 'pointer' }}>
                                <span style={{ fontSize: 9, fontWeight: 700, textTransform: 'uppercase', letterSpacing: 1, color: open ? GOLD : 'rgba(255,255,255,0.28)' }}>{open ? '✕ annuler' : '+ ajouter'}</span>
                              </div>
                            ) : (
                              <span style={{ fontSize: 9, color: 'rgba(212,168,83,0.35)', fontStyle: 'italic' }}>complet</span>
                            )}
                          </div>
                          {dishes.length > 0 && (
                            <div style={{ display: 'flex', flexWrap: 'wrap', gap: 8, paddingBottom: 12 }}>
                              {dishes.map((dish, idx) => (
                                <div key={idx} style={{ display: 'flex', alignItems: 'center', gap: 6, padding: '7px 10px', background: dish.emoji ? 'rgba(212,168,83,0.09)' : 'rgba(255,255,255,0.06)', border: `1px solid ${dish.emoji ? 'rgba(212,168,83,0.3)' : 'rgba(255,255,255,0.1)'}`, borderRadius: 999 }}>
                                  {dish.emoji && <span style={{ fontSize: 14 }}>{dish.emoji}</span>}
                                  <span style={{ fontSize: 13, color: dish.emoji ? 'white' : 'rgba(255,255,255,0.7)' }}>{dish.text}</span>
                                  <div onClick={() => removeDish(key, idx)} style={{ cursor: 'pointer', marginLeft: 2 }}>
                                    <span style={{ fontSize: 9, color: 'rgba(255,255,255,0.22)', fontWeight: 700 }}>✕</span>
                                  </div>
                                </div>
                              ))}
                            </div>
                          )}
                          {open && (
                            <div style={{ display: 'flex', gap: 8, paddingBottom: 12, alignItems: 'center' }}>
                              <input autoFocus type="text" value={inputText} onChange={e => setInputText(e.target.value)}
                                onKeyDown={e => e.key === 'Enter' && addDish(key)}
                                placeholder={`Quel ${label.toLowerCase()} vous a marqué ?`}
                                style={{ flex: 1, background: 'rgba(255,255,255,0.06)', border: '1px solid rgba(212,168,83,0.2)', borderRadius: 12, padding: '10px 14px', color: 'white', fontSize: 13, outline: 'none', fontFamily: 'inherit' }} />
                              <div onClick={() => addDish(key)} style={{ width: 36, height: 36, background: GOLD, borderRadius: 10, display: 'flex', alignItems: 'center', justifyContent: 'center', cursor: 'pointer', opacity: inputText.trim() ? 1 : 0.4 }}>
                                <Check size={14} color="black" />
                              </div>
                            </div>
                          )}
                        </div>
                      );
                    })}
                  </div>
                </div>
              )}
            </div>

            {/* Ressenti */}
            <SectionDivider label="Ce que j'ai aimé" />
            <FieldInput label="Votre ressenti" value={newResto.description || ''} onChange={v => onRestoChange({ ...newResto, description: v })} placeholder="L'ambiance, les détails, les émotions..." multiline />
          </>)}

          {/* Submit */}
          <div onClick={() => { if (!isValid) return; onSubmit(); }} style={{
            width: '100%', padding: '18px 0', borderRadius: 99, marginTop: 12, marginBottom: 8,
            display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 10,
            background: isValid ? GOLD : 'rgba(255,255,255,0.04)',
            border: isValid ? 'none' : '1px solid rgba(255,255,255,0.07)',
            boxShadow: isValid ? `0 4px 20px ${GOLD}44` : 'none',
            cursor: isValid ? 'pointer' : 'default',
            transition: 'all 0.2s',
          }}>
            <Gem size={13} color={isValid ? '#1A1200' : '#4b5563'} fill={isValid ? '#1A1200' : 'transparent'} />
            <span style={{ fontSize: 11, fontWeight: 900, letterSpacing: 2, textTransform: 'uppercase', color: isValid ? '#1A1200' : '#4b5563' }}>{submitLabel}</span>
          </div>
        </div>
      </ModalSheet>

      {/* Category picker overlay */}
      {catOpen && (
        <div style={{ position: 'absolute', inset: 0, background: '#0C0906', zIndex: 200, display: 'flex', flexDirection: 'column' }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', padding: '24px 32px 16px' }}>
            <div style={{ fontSize: 30, fontFamily: FONT_ITALIC, fontStyle: 'italic', color: 'white' }}>Spécialité</div>
            <div onClick={() => setCatOpen(false)} style={{ padding: 12, background: 'rgba(255,255,255,0.05)', borderRadius: 999, cursor: 'pointer' }}>
              <X size={24} color="rgba(255,255,255,0.5)" />
            </div>
          </div>
          <div style={{ flex: 1, overflowY: 'auto', padding: '0 32px 80px', display: 'flex', flexDirection: 'column', gap: 16 }} className="hide-scroll">
            {categories.reduce((pairs, cat, i) => { if (i % 2 === 0) pairs.push([cat]); else pairs[pairs.length-1].push(cat); return pairs; }, []).map((pair, pi) => (
              <div key={pi} style={{ display: 'flex', gap: 16 }}>
                {pair.map(cat => (
                  <Pressable key={cat.id} onPress={() => { onRestoChange({ ...newResto, type: cat.name }); setCatOpen(false); }} style={{
                    flex: 1, height: 128, borderRadius: 32, overflow: 'hidden',
                    border: `1px solid ${newResto.type === cat.name ? GOLD : 'rgba(255,255,255,0.05)'}`,
                    background: 'rgba(255,255,255,0.04)', position: 'relative',
                    display: 'flex', alignItems: 'flex-end', justifyContent: 'center', paddingBottom: 20,
                  }}>
                    {cat.image && <img src={cat.image} style={{ position: 'absolute', inset: 0, width: '100%', height: '100%', objectFit: 'cover', opacity: 0.3 }} alt="" />}
                    <span style={{ fontSize: 10, fontWeight: 700, textTransform: 'uppercase', letterSpacing: 2, color: newResto.type === cat.name ? GOLD : 'rgba(255,255,255,0.6)', position: 'relative', zIndex: 1 }}>{cat.name}</span>
                  </Pressable>
                ))}
                {pair.length === 1 && <div style={{ flex: 1 }} />}
              </div>
            ))}
          </div>
        </div>
      )}
    </>
  );
}

// ── AddDiscoveryModal ─────────────────────────────────────────────────────────
// 🔧 AMÉLIORATION: drag handle + shimmer via ModalSheet (était absent)
// 🔧 AMÉLIORATION: labels en or cohérents (était #6b7280)
// 🔧 AMÉLIORATION: feedback visuel sur submit (simule haptics)
function AddDiscoveryModal({ visible, newDiscovery, onDiscoveryChange, categories, onSubmit, onClose }) {
  const [catOpen, setCatOpen] = useState(false);
  const [submitted, setSubmitted] = useState(false);

  if (!visible) return null;

  const isValid = !!newDiscovery.name.trim();

  const handleSubmit = () => {
    if (!isValid) return;
    setSubmitted(true);
    setTimeout(() => { setSubmitted(false); onSubmit(); }, 300);
  };

  return (
    <>
      <ModalSheet onClose={onClose} height="88%">
        {/* Header */}
        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', padding: '8px 32px 0', flexShrink: 0 }}>
          <div style={{ display: 'flex', flexDirection: 'column', gap: 4 }}>
            <div style={{ fontSize: 30, fontFamily: FONT_ITALIC, fontStyle: 'italic', color: 'white' }}>Explorer</div>
            <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
              <Compass size={11} color={GOLD} />
              <span style={{ fontSize: 9, textTransform: 'uppercase', letterSpacing: 2, color: GOLD, fontWeight: 700 }}>Nouvelle découverte</span>
            </div>
          </div>
          <div onClick={onClose} style={{ padding: 8, background: 'rgba(255,255,255,0.05)', borderRadius: 999, cursor: 'pointer' }}>
            <X size={20} color="white" />
          </div>
        </div>

        {/* Content */}
        <div style={{ flex: 1, overflowY: 'auto', padding: '24px 32px 40px' }} className="hide-scroll">
          <FieldInput label="Établissement" value={newDiscovery.name} onChange={v => onDiscoveryChange({ ...newDiscovery, name: v })} placeholder="Le nom du lieu..." />

          <div style={{ marginBottom: 20 }}>
            <div style={{ fontSize: 9, textTransform: 'uppercase', letterSpacing: 2, color: 'rgba(212,168,83,0.45)', marginBottom: 8, marginLeft: 4, fontWeight: 700 }}>Cuisine</div>
            <div onClick={() => setCatOpen(true)} style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', background: 'rgba(255,255,255,0.04)', border: '1px solid rgba(255,255,255,0.08)', borderRadius: 18, padding: '14px 20px', cursor: 'pointer' }}>
              <span style={{ color: newDiscovery.type ? 'white' : 'rgba(255,255,255,0.18)', fontSize: 14 }}>{newDiscovery.type || 'Quelle spécialité ?'}</span>
              <ChevronRight size={16} color="rgba(255,255,255,0.2)" />
            </div>
          </div>

          <FieldInput label="Quartier · Adresse" value={newDiscovery.address || ''} onChange={v => onDiscoveryChange({ ...newDiscovery, address: v })} placeholder="Où se cache-t-il ?" />
          <FieldInput label="Source" value={newDiscovery.url || ''} onChange={v => onDiscoveryChange({ ...newDiscovery, url: v })} placeholder="Instagram · presse · ami..." />

          <div onClick={handleSubmit} style={{
            padding: '18px 0', borderRadius: 24, marginTop: 8,
            display: 'flex', alignItems: 'center', justifyContent: 'center',
            background: isValid ? (submitted ? 'rgba(212,168,83,0.7)' : GOLD) : 'rgba(255,255,255,0.05)',
            cursor: isValid ? 'pointer' : 'default',
            transform: submitted ? 'scale(0.97)' : 'scale(1)',
            transition: 'all 0.15s',
          }}>
            <span style={{ fontWeight: 700, letterSpacing: 2, fontSize: 10, color: isValid ? '#0C0906' : '#4b5563', textTransform: 'uppercase' }}>
              Ajouter à mes envies
            </span>
          </div>
        </div>
      </ModalSheet>

      {catOpen && (
        <div style={{ position: 'absolute', inset: 0, background: '#0C0906', zIndex: 200, display: 'flex', flexDirection: 'column' }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', padding: '24px 32px 16px' }}>
            <div style={{ fontSize: 30, fontFamily: FONT_ITALIC, fontStyle: 'italic', color: 'white' }}>Spécialité</div>
            <div onClick={() => setCatOpen(false)} style={{ padding: 12, background: 'rgba(255,255,255,0.05)', borderRadius: 999, cursor: 'pointer' }}>
              <X size={24} color="rgba(255,255,255,0.5)" />
            </div>
          </div>
          <div style={{ flex: 1, overflowY: 'auto', padding: '0 32px 80px', display: 'flex', flexDirection: 'column', gap: 16 }} className="hide-scroll">
            {categories.reduce((pairs, cat, i) => { if (i % 2 === 0) pairs.push([cat]); else pairs[pairs.length-1].push(cat); return pairs; }, []).map((pair, pi) => (
              <div key={pi} style={{ display: 'flex', gap: 16 }}>
                {pair.map(cat => (
                  <Pressable key={cat.id} onPress={() => { onDiscoveryChange({ ...newDiscovery, type: cat.name }); setCatOpen(false); }} style={{ flex: 1, height: 128, borderRadius: 32, overflow: 'hidden', border: `1px solid ${newDiscovery.type === cat.name ? GOLD : 'rgba(255,255,255,0.05)'}`, background: 'rgba(255,255,255,0.04)', position: 'relative', display: 'flex', alignItems: 'flex-end', justifyContent: 'center', paddingBottom: 20 }}>
                    {cat.image && <img src={cat.image} style={{ position: 'absolute', inset: 0, width: '100%', height: '100%', objectFit: 'cover', opacity: 0.3 }} alt="" />}
                    <span style={{ fontSize: 10, fontWeight: 700, textTransform: 'uppercase', letterSpacing: 2, color: newDiscovery.type === cat.name ? GOLD : 'rgba(255,255,255,0.6)', position: 'relative', zIndex: 1 }}>{cat.name}</span>
                  </Pressable>
                ))}
                {pair.length === 1 && <div style={{ flex: 1 }} />}
              </div>
            ))}
          </div>
        </div>
      )}
    </>
  );
}

// ── RestaurantDetailModal ─────────────────────────────────────────────────────
// 🔧 AMÉLIORATION: shimmer line + drag handle via ModalSheet
// 🔧 AMÉLIORATION: hero area plus soignée avec gradient amélioré
function RestaurantDetailModal({ restaurant, onClose, onAddVisit, onEdit, onDelete, onEditVisit }) {
  const [showDeleteConfirm, setShowDeleteConfirm] = useState(false);
  if (!restaurant) return null;

  const last = latestVisit(restaurant);
  const visitsReversed = [...(restaurant.visits || [])].reverse();

  const MENU_ICONS = { entree: Soup, plat: Beef, dessert: IceCreamCone, cocktail: Wine };
  const MENU_LABELS = { entree: 'Entrée', plat: 'Plat', dessert: 'Dessert', cocktail: 'Cocktail' };

  return (
    <ModalSheet onClose={onClose} height="92%">
      {/* Hero */}
      <div style={{ height: 260, position: 'relative', flexShrink: 0, background: 'rgba(255,255,255,0.04)' }}>
        {last.image && <img src={last.image} style={{ position: 'absolute', inset: 0, width: '100%', height: '100%', objectFit: 'cover' }} alt="" />}
        <div style={{ position: 'absolute', inset: 0, background: 'linear-gradient(to bottom, rgba(12,9,6,0.2) 0%, rgba(12,9,6,0.3) 50%, #0C0906 100%)' }} />
        {/* Actions */}
        <div onClick={onClose} style={{ position: 'absolute', top: 20, right: 20, width: 40, height: 40, background: 'rgba(0,0,0,0.45)', borderRadius: 999, display: 'flex', alignItems: 'center', justifyContent: 'center', cursor: 'pointer' }}>
          <X size={20} color="white" />
        </div>
        <div onClick={() => { onClose(); setTimeout(() => onEdit(restaurant), 300); }} style={{ position: 'absolute', top: 20, right: 70, width: 40, height: 40, background: 'rgba(0,0,0,0.45)', borderRadius: 999, display: 'flex', alignItems: 'center', justifyContent: 'center', cursor: 'pointer' }}>
          <Pencil size={16} color="white" />
        </div>
        {showDeleteConfirm ? (
          <div style={{ position: 'absolute', top: 20, left: 20, display: 'flex', gap: 8 }}>
            <div onClick={() => setShowDeleteConfirm(false)} style={{ padding: '8px 14px', background: 'rgba(0,0,0,0.6)', borderRadius: 999, cursor: 'pointer' }}>
              <span style={{ fontSize: 10, color: 'rgba(255,255,255,0.6)', fontWeight: 700 }}>Annuler</span>
            </div>
            <div onClick={() => { onClose(); onDelete(restaurant.id); }} style={{ padding: '8px 14px', background: 'rgba(239,68,68,0.2)', border: '1px solid rgba(239,68,68,0.4)', borderRadius: 999, cursor: 'pointer' }}>
              <span style={{ fontSize: 10, color: 'rgba(239,68,68,0.9)', fontWeight: 700 }}>Supprimer</span>
            </div>
          </div>
        ) : (
          <div onClick={() => setShowDeleteConfirm(true)} style={{ position: 'absolute', top: 20, left: 20, width: 40, height: 40, background: 'rgba(0,0,0,0.45)', borderRadius: 999, display: 'flex', alignItems: 'center', justifyContent: 'center', cursor: 'pointer' }}>
            <Trash2 size={16} color="rgba(239,68,68,0.85)" />
          </div>
        )}
      </div>

      {/* Content */}
      <div style={{ flex: 1, overflowY: 'auto', padding: '28px 32px 80px' }} className="hide-scroll">
        {/* Identity */}
        <div style={{ display: 'flex', flexDirection: 'column', gap: 8, marginBottom: 24 }}>
          <span style={{ fontSize: 10, fontWeight: 700, textTransform: 'uppercase', letterSpacing: 2, color: GOLD }}>{restaurant.type}</span>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start' }}>
            <div style={{ fontFamily: FONT_ITALIC, fontSize: 40, color: 'white', fontStyle: 'italic', flex: 1, marginRight: 16, lineHeight: '44px' }}>{restaurant.name}</div>
            <StarRow count={last.stars} size={12} />
          </div>
          {restaurant.address && <span style={{ fontSize: 10, color: 'rgba(255,255,255,0.3)', textTransform: 'uppercase', letterSpacing: 3 }}>{restaurant.address}</span>}
          <span style={{ fontSize: 11, color: 'rgba(212,168,83,0.6)', fontStyle: 'italic', letterSpacing: 0.5 }}>
            {ordinalVisit(restaurant.visits.length)} · {timeAgo(last.date)}
          </span>
        </div>

        {/* Add visit button */}
        <Pressable onPress={() => { onClose(); setTimeout(() => onAddVisit(restaurant), 300); }} style={{
          display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 8,
          padding: '14px 0', marginBottom: 32,
          background: 'rgba(212,168,83,0.08)', border: '1px solid rgba(212,168,83,0.25)',
          borderRadius: 16,
        }}>
          <Plus size={16} color={GOLD} />
          <span style={{ fontSize: 12, fontWeight: 700, textTransform: 'uppercase', letterSpacing: 2, color: GOLD }}>Nouvelle visite</span>
        </Pressable>

        {/* Timeline */}
        <div style={{ display: 'flex', flexDirection: 'column' }}>
          {visitsReversed.map((visit, idx) => {
            const visitNum = restaurant.visits.length - idx;
            const hasPhotos = visit.photos?.length > 0;
            const hasDishes = visit.menu && Object.values(visit.menu).some(arr => Array.isArray(arr) && arr.length > 0);
            const isLatest = idx === 0;
            return (
              <div key={visit.id} style={{ display: 'flex', gap: 16 }}>
                {/* Timeline left */}
                <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', width: 16 }}>
                  <div style={{ width: 10, height: 10, borderRadius: 999, background: isLatest ? GOLD : 'rgba(255,255,255,0.2)', border: `2px solid ${isLatest ? 'rgba(212,168,83,0.4)' : 'rgba(255,255,255,0.1)'}`, marginTop: 4, flexShrink: 0 }} />
                  {idx < visitsReversed.length - 1 && <div style={{ width: 1, flex: 1, background: 'rgba(255,255,255,0.06)', marginTop: 6 }} />}
                </div>
                {/* Visit content */}
                <div style={{ flex: 1, paddingBottom: 32 }}>
                  <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 12 }}>
                    <div style={{ display: 'flex', flexDirection: 'column', gap: 4 }}>
                      <span style={{ fontSize: 14, fontWeight: 700, fontStyle: 'italic', color: isLatest ? GOLD : 'rgba(255,255,255,0.7)' }}>{ordinalVisit(visitNum)}</span>
                      <span style={{ fontSize: 10, color: 'rgba(255,255,255,0.3)', textTransform: 'uppercase', letterSpacing: 1.5 }}>{formatMonthYear(visit.date)} · {timeAgo(visit.date)}</span>
                    </div>
                    <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
                      <StarRow count={visit.stars} size={12} />
                      {onEditVisit && (
                        <div onClick={() => { onClose(); setTimeout(() => onEditVisit(restaurant, visit), 300); }} style={{ cursor: 'pointer', padding: 4 }}>
                          <Pencil size={13} color="rgba(255,255,255,0.25)" />
                        </div>
                      )}
                    </div>
                  </div>

                  {/* Dishes */}
                  {hasDishes && (
                    <div style={{ display: 'flex', flexDirection: 'column', gap: 8, marginBottom: 12 }}>
                      {Object.entries(visit.menu).map(([key, dishes]) => {
                        if (!Array.isArray(dishes) || dishes.length === 0) return null;
                        const Icon = MENU_ICONS[key];
                        return (
                          <div key={key} style={{ display: 'flex', gap: 12, alignItems: 'flex-start' }}>
                            <div style={{ width: 28, height: 28, background: 'rgba(212,168,83,0.1)', borderRadius: 8, display: 'flex', alignItems: 'center', justifyContent: 'center', marginTop: 2, flexShrink: 0 }}>
                              {Icon && <Icon size={14} color={GOLD} />}
                            </div>
                            <div style={{ flex: 1 }}>
                              <div style={{ fontSize: 8, fontWeight: 700, color: 'rgba(255,255,255,0.4)', textTransform: 'uppercase', letterSpacing: 1, marginBottom: 4 }}>{MENU_LABELS[key]}</div>
                              <div style={{ display: 'flex', flexWrap: 'wrap', gap: 6 }}>
                                {dishes.map((dish, i) => (
                                  <div key={i} style={{ display: 'flex', alignItems: 'center', gap: 5, padding: '6px 10px', background: dish.emoji ? 'rgba(212,168,83,0.1)' : 'rgba(255,255,255,0.07)', border: `1px solid ${dish.emoji ? 'rgba(212,168,83,0.35)' : 'rgba(255,255,255,0.1)'}`, borderRadius: 999 }}>
                                    {dish.emoji && <span style={{ fontSize: 12 }}>{dish.emoji}</span>}
                                    <span style={{ fontSize: 13, fontStyle: 'italic', color: dish.emoji ? 'white' : 'rgba(255,255,255,0.75)' }}>{dish.text}</span>
                                  </div>
                                ))}
                              </div>
                            </div>
                          </div>
                        );
                      })}
                    </div>
                  )}

                  {/* Photos */}
                  {visit.photos?.length > 0 && (
                    <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr 1fr', gap: 8, marginBottom: 12 }}>
                      {visit.photos.map((p, i) => (
                        <div key={i} style={{ aspectRatio: '1', borderRadius: 12, overflow: 'hidden' }}>
                          <img src={p.url} style={{ width: '100%', height: '100%', objectFit: 'cover' }} alt="" />
                        </div>
                      ))}
                    </div>
                  )}

                  {/* Description */}
                  {visit.description && (
                    <div style={{ padding: 20, background: 'rgba(255,255,255,0.04)', borderRadius: 20, border: '1px solid rgba(255,255,255,0.05)' }}>
                      <span style={{ fontStyle: 'italic', fontSize: 15, color: 'rgba(209,213,219,1)', lineHeight: '24px' }}>"{visit.description}"</span>
                    </div>
                  )}
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </ModalSheet>
  );
}

// ── ManageCategoriesModal ────────────────────────────────────────────────────
function ManageCategoriesModal({ visible, categories, onDelete, onAdd, onClose }) {
  const [newName, setNewName] = useState('');
  const [newImage, setNewImage] = useState('');
  if (!visible) return null;

  const isDup = categories.some(c => c.name.toLowerCase() === newName.trim().toLowerCase());
  const canAdd = newName.trim().length > 0 && !isDup;

  const handleAdd = () => {
    if (!canAdd) return;
    onAdd(newName.trim(), newImage || undefined);
    setNewName('');
    setNewImage('');
  };

  return (
    <div style={{ position: 'absolute', inset: 0, background: '#0C0906', zIndex: 100, display: 'flex', flexDirection: 'column', animation: 'slideUp 0.3s ease forwards' }}>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', padding: '48px 32px 24px', borderBottom: '1px solid rgba(255,255,255,0.05)' }}>
        <div style={{ fontFamily: FONT_ITALIC, fontSize: 22, color: 'white', fontStyle: 'italic' }}>Gérer les Collections</div>
        <div onClick={onClose} style={{ padding: 12, background: 'rgba(255,255,255,0.05)', borderRadius: 999, cursor: 'pointer' }}>
          <X size={24} color="white" />
        </div>
      </div>
      {/* Add new */}
      <div style={{ padding: '24px 32px', borderBottom: '1px solid rgba(255,255,255,0.05)', display: 'flex', flexDirection: 'column', gap: 10 }}>
        <div style={{ fontSize: 9, textTransform: 'uppercase', letterSpacing: 2, color: 'rgba(255,255,255,0.3)', marginLeft: 4 }}>Nouvelle collection</div>
        <div style={{ display: 'flex', gap: 10, alignItems: 'center' }}>
          <div onClick={() => { const url = window.prompt('URL image de la collection :'); if (url) setNewImage(url); }}
            style={{ width: 46, height: 46, borderRadius: 14, border: '1.5px dashed rgba(255,255,255,0.15)', background: newImage ? 'transparent' : 'rgba(255,255,255,0.03)', display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0, cursor: 'pointer', overflow: 'hidden', position: 'relative' }}>
            {newImage
              ? <img src={newImage} style={{ width: '100%', height: '100%', objectFit: 'cover' }} alt="" />
              : <ImagePlus size={18} color="rgba(255,255,255,0.2)" />}
          </div>
          <input type="text" value={newName} onChange={e => setNewName(e.target.value)} onKeyDown={e => e.key === 'Enter' && handleAdd()}
            placeholder="Ex: Thaïlandais, Ramen..."
            style={{ flex: 1, background: 'rgba(255,255,255,0.05)', border: '1px solid rgba(255,255,255,0.1)', borderRadius: 16, padding: '14px 20px', color: 'white', fontSize: 14, outline: 'none', fontFamily: 'inherit' }} />
          <div onClick={handleAdd} style={{ width: 48, height: 48, borderRadius: 16, display: 'flex', alignItems: 'center', justifyContent: 'center', background: canAdd ? GOLD : 'rgba(255,255,255,0.05)', border: `1px solid ${canAdd ? GOLD : 'rgba(255,255,255,0.1)'}`, cursor: canAdd ? 'pointer' : 'default' }}>
            <Plus size={18} color={canAdd ? '#0C0906' : 'rgba(255,255,255,0.2)'} />
          </div>
        </div>
        {isDup && newName.trim() && <span style={{ fontSize: 9, color: 'rgba(239,68,68,0.6)', textTransform: 'uppercase', letterSpacing: 1.5, marginLeft: 4 }}>Cette collection existe déjà</span>}
      </div>
      {/* List */}
      <div style={{ flex: 1, overflowY: 'auto', padding: '32px', display: 'flex', flexDirection: 'column', gap: 16 }} className="hide-scroll">
        {categories.map(cat => (
          <div key={cat.id} style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', padding: 16, background: 'rgba(255,255,255,0.05)', borderRadius: 24, border: '1px solid rgba(255,255,255,0.05)' }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: 16 }}>
              {cat.image ? (
                <img src={cat.image} style={{ width: 48, height: 48, borderRadius: 16, objectFit: 'cover' }} alt="" />
              ) : (
                <div style={{ width: 48, height: 48, borderRadius: 16, background: 'rgba(255,255,255,0.05)', border: '1px dashed rgba(255,255,255,0.15)', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                  <ImagePlus size={18} color="rgba(255,255,255,0.2)" />
                </div>
              )}
              <span style={{ fontWeight: 700, fontSize: 14, color: 'white' }}>{cat.name}</span>
            </div>
            <div onClick={() => onDelete(cat.id)} style={{ padding: 8, cursor: 'pointer' }}>
              <Trash2 size={16} color="rgba(239,68,68,0.5)" />
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}

Object.assign(window, { AddRestaurantModal, AddDiscoveryModal, RestaurantDetailModal, ManageCategoriesModal });

})();