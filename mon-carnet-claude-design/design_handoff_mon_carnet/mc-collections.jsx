(function(){
const { useState, useMemo } = React;
const { ChevronLeft, ChevronRight, ChevronUp, ChevronDown, Search, Trophy, Award } = window.LucideReact;
const { GOLD, FONT_ITALIC, FONT_UI, latestVisit } = window;
const { Pressable, StarRow, SectionRule } = window;

const RANK_COLORS = { 1: GOLD, 2: 'rgba(220,220,230,0.85)', 3: 'rgba(200,162,110,0.75)' };
const rankColor = n => RANK_COLORS[n] || 'rgba(255,255,255,0.2)';
const MEDAL_COLORS = {
  1: { bg: 'rgba(212,168,83,0.15)', border: 'rgba(212,168,83,0.45)', text: GOLD },
  2: { bg: 'rgba(200,200,215,0.1)', border: 'rgba(200,200,215,0.3)', text: 'rgba(220,220,230,0.9)' },
  3: { bg: 'rgba(200,162,110,0.1)', border: 'rgba(200,162,110,0.3)', text: 'rgba(200,162,110,0.85)' },
};
const MEDAL_LABELS = { 1: 'Champion', 2: 'Argent', 3: 'Bronze' };

function MedalPill({ rank }) {
  const c = MEDAL_COLORS[rank];
  if (!c) return null;
  return (
    <div style={{ display: 'inline-flex', alignItems: 'center', gap: 5, padding: '5px 12px', borderRadius: 999, background: c.bg, border: `1px solid ${c.border}` }}>
      <span style={{ fontSize: 9, fontFamily: FONT_ITALIC, letterSpacing: 1.2, textTransform: 'uppercase', color: c.text, fontStyle: 'italic', fontWeight: 700 }}>{MEDAL_LABELS[rank]}</span>
    </div>
  );
}

function CompactRow({ r, isFirst, isLast, reorder, onPress, onReorder }) {
  const v = latestVisit(r);
  return (
    <Pressable onPress={() => !reorder && onPress(r)} style={{
      height: 72, borderRadius: 18, overflow: 'hidden',
      background: 'rgba(255,255,255,0.032)', border: '1px solid rgba(255,255,255,0.07)',
      display: 'flex', alignItems: 'center', paddingRight: 18, gap: 16, position: 'relative',
    }}>
      {v.image && <img src={v.image} style={{ position: 'absolute', inset: 0, width: '100%', height: '100%', objectFit: 'cover', opacity: 0.1 }} alt="" />}
      <div style={{ position: 'relative', zIndex: 1, display: 'flex', alignItems: 'center', gap: 16, width: '100%' }}>
        <div style={{ width: 3, height: '60%', minHeight: 24, borderRadius: 999, background: rankColor(r.ranking), opacity: 0.6, marginLeft: 16 }} />
        <span style={{ fontSize: 22, fontFamily: FONT_ITALIC, fontStyle: 'italic', fontWeight: 700, color: rankColor(r.ranking), width: 28, textAlign: 'center' }}>{r.ranking}</span>
        <div style={{ flex: 1 }}>
          <div style={{ fontSize: 15, fontFamily: FONT_ITALIC, fontStyle: 'italic', color: 'white', letterSpacing: -0.2 }}>{r.name}</div>
          <div style={{ display: 'flex', alignItems: 'center', gap: 8, marginTop: 3 }}>
            <StarRow count={v.stars} size={6} />
            {r.address && <span style={{ fontSize: 9, color: 'rgba(255,255,255,0.3)', textTransform: 'uppercase', letterSpacing: 1.2 }}>{r.address}</span>}
          </div>
        </div>
        {reorder ? (
          <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 2 }}>
            <div onClick={e => { e.stopPropagation(); !isFirst && onReorder(r.id, 'up'); }} style={{ cursor: isFirst ? 'default' : 'pointer', padding: 4 }}>
              <ChevronUp size={18} color={isFirst ? 'rgba(255,255,255,0.1)' : 'rgba(255,255,255,0.5)'} />
            </div>
            <div onClick={e => { e.stopPropagation(); !isLast && onReorder(r.id, 'down'); }} style={{ cursor: isLast ? 'default' : 'pointer', padding: 4 }}>
              <ChevronDown size={18} color={isLast ? 'rgba(255,255,255,0.1)' : 'rgba(255,255,255,0.5)'} />
            </div>
          </div>
        ) : (
          <ChevronRight size={14} color="rgba(255,255,255,0.12)" />
        )}
      </div>
    </Pressable>
  );
}

function CollectionsView({ categories, restaurants, selectedCategory, onCategorySelect, onCategoryBack, onRestoPress, onReorder }) {
  const [reorder, setReorder] = useState(false);
  const [catSearch, setCatSearch] = useState('');
  const [restoSearch, setRestoSearch] = useState('');

  const filteredCats = useMemo(() => {
    if (!catSearch.trim()) return categories;
    return categories.filter(c => c.name.toLowerCase().includes(catSearch.toLowerCase()));
  }, [categories, catSearch]);

  const catPairs = useMemo(() => {
    const pairs = [];
    for (let i = 0; i < filteredCats.length; i += 2) pairs.push(filteredCats.slice(i, i + 2));
    return pairs;
  }, [filteredCats]);

  const allInCat = useMemo(() => {
    if (!selectedCategory) return [];
    return restaurants.filter(r => r.type === selectedCategory).sort((a, b) => a.ranking - b.ranking);
  }, [selectedCategory, restaurants]);

  const filtered = useMemo(() => {
    if (!restoSearch.trim()) return allInCat;
    const q = restoSearch.toLowerCase();
    return allInCat.filter(r => r.name.toLowerCase().includes(q) || (r.address || '').toLowerCase().includes(q));
  }, [allInCat, restoSearch]);

  // Category list
  if (!selectedCategory) {
    return (
      <div style={{ overflowY: 'auto', height: '100%', padding: '28px 20px 160px' }} className="hide-scroll">
        <SectionRule label="Classement" />
        <div style={{ fontFamily: FONT_ITALIC, fontSize: 32, color: 'white', fontStyle: 'italic', fontWeight: 700, letterSpacing: -0.5, marginTop: -8, marginBottom: 20 }}>
          Mes collections
        </div>
        {/* Search */}
        <div style={{ display: 'flex', alignItems: 'center', gap: 12, background: 'rgba(255,255,255,0.05)', border: '1px solid rgba(255,255,255,0.08)', borderRadius: 16, padding: '11px 16px', marginBottom: 20 }}>
          <Search size={14} color="rgba(255,255,255,0.25)" />
          <input type="text" value={catSearch} onChange={e => setCatSearch(e.target.value)}
            placeholder="Rechercher une collection..."
            style={{ flex: 1, background: 'none', border: 'none', outline: 'none', color: 'white', fontSize: 14, fontFamily: 'inherit' }} />
        </div>
        {/* Grid */}
        <div style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
          {catPairs.length > 0 ? catPairs.map((pair, pi) => (
            <div key={pi} style={{ display: 'flex', gap: 14 }}>
              {pair.map(cat => {
                const catRestos = restaurants.filter(r => r.type === cat.name);
                const top = catRestos.sort((a, b) => a.ranking - b.ranking)[0];
                const topV = top ? latestVisit(top) : null;
                const bgImg = topV?.image || cat.image;
                const count = catRestos.length;
                return (
                  <Pressable key={cat.id} onPress={() => { setCatSearch(''); onCategorySelect(cat.name); }} style={{
                    flex: 1, height: 190, borderRadius: 28, overflow: 'hidden',
                    background: 'rgba(255,255,255,0.04)',
                    border: `1px solid ${count >= 1 ? 'rgba(212,168,83,0.25)' : 'rgba(255,255,255,0.06)'}`,
                    position: 'relative', display: 'flex', flexDirection: 'column', justifyContent: 'flex-end',
                  }}>
                    {bgImg && <img src={bgImg} style={{ position: 'absolute', inset: 0, width: '100%', height: '100%', objectFit: 'cover', opacity: 0.5 }} alt="" />}
                    <div style={{ position: 'absolute', inset: 0, background: 'linear-gradient(to bottom, transparent, rgba(0,0,0,0.9))' }} />
                    <div style={{ position: 'absolute', top: 14, right: 14, background: 'rgba(10,10,10,0.65)', border: '1px solid rgba(212,168,83,0.35)', borderRadius: 999, padding: '4px 10px' }}>
                      <span style={{ fontSize: 9, fontFamily: FONT_ITALIC, color: GOLD, letterSpacing: 0.5, fontStyle: 'italic' }}>{count} pépite{count > 1 ? 's' : ''}</span>
                    </div>
                    <div style={{ position: 'relative', zIndex: 1, padding: 16, display: 'flex', flexDirection: 'column', gap: 4 }}>
                      <div style={{ fontSize: 20, fontFamily: FONT_ITALIC, fontStyle: 'italic', fontWeight: 700, color: 'white', letterSpacing: -0.3 }}>{cat.name}</div>
                      {top && <div style={{ fontSize: 11, fontFamily: FONT_ITALIC, fontStyle: 'italic', color: GOLD, opacity: 0.8 }}>· {top.name}</div>}
                    </div>
                  </Pressable>
                );
              })}
              {pair.length === 1 && <div style={{ flex: 1 }} />}
            </div>
          )) : (
            /* 🔧 AMÉLIORATION: empty state illustré avec icône */
            <div style={{ paddingTop: 60, display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 16 }}>
              <Trophy size={40} color="rgba(212,168,83,0.12)" />
              <div style={{ fontFamily: FONT_ITALIC, fontSize: 16, color: 'rgba(255,255,255,0.25)', fontStyle: 'italic', textAlign: 'center' }}>
                Aucune collection trouvée
              </div>
              <div style={{ fontSize: 9, textTransform: 'uppercase', letterSpacing: 2, color: 'rgba(255,255,255,0.12)', textAlign: 'center' }}>
                Ajustez votre recherche
              </div>
            </div>
          )}
        </div>
      </div>
    );
  }

  // Category detail
  const champion = filtered[0] || null;
  const second = filtered[1] || null;
  const third = filtered[2] || null;
  const suite = filtered.slice(3);
  const champV = champion ? latestVisit(champion) : null;

  return (
    <div style={{ overflowY: 'auto', height: '100%', padding: '28px 20px 160px' }} className="hide-scroll">
      {/* Ghost name backdrop */}
      <div style={{ position: 'relative', marginBottom: 24, overflow: 'hidden' }}>
        <div style={{
          position: 'absolute', top: -14, left: -8,
          fontSize: 90, fontFamily: FONT_ITALIC, fontStyle: 'italic', fontWeight: 700,
          color: 'rgba(212,168,83,0.045)', letterSpacing: -3, lineHeight: '90px',
          textTransform: 'uppercase', userSelect: 'none', pointerEvents: 'none',
        }}>{selectedCategory}</div>

        {/* Top row */}
        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 28, paddingTop: 2, position: 'relative', zIndex: 1 }}>
          <div onClick={() => { setReorder(false); setRestoSearch(''); onCategoryBack(); }}
            style={{ display: 'flex', alignItems: 'center', gap: 6, cursor: 'pointer' }}>
            <ChevronLeft size={18} color="rgba(255,255,255,0.8)" strokeWidth={2} />
            <span style={{ fontSize: 12, fontFamily: FONT_ITALIC, fontStyle: 'italic', color: 'rgba(255,255,255,0.4)', letterSpacing: 0.3 }}>Mes collections</span>
          </div>
          <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
            {allInCat.length > 1 && (
              <div onClick={() => setReorder(v => !v)} style={{
                padding: '8px 16px', borderRadius: 999, cursor: 'pointer',
                border: `1px solid ${reorder ? 'rgba(212,168,83,0.4)' : 'rgba(255,255,255,0.12)'}`,
                background: reorder ? 'rgba(212,168,83,0.08)' : 'rgba(255,255,255,0.04)',
              }}>
                <span style={{ fontSize: 10, fontFamily: FONT_ITALIC, fontStyle: 'italic', fontWeight: 700, textTransform: 'uppercase', letterSpacing: 1.5, color: reorder ? GOLD : 'rgba(255,255,255,0.4)' }}>
                  {reorder ? 'Terminé' : 'Classer'}
                </span>
              </div>
            )}
          </div>
        </div>

        {/* Title */}
        <div style={{ position: 'relative', zIndex: 1 }}>
          <div style={{ fontSize: 42, fontFamily: FONT_ITALIC, fontStyle: 'italic', fontWeight: 700, color: 'white', letterSpacing: -1, lineHeight: '44px' }}>{selectedCategory}</div>
          <div style={{ fontSize: 11, fontFamily: FONT_ITALIC, fontStyle: 'italic', color: 'rgba(212,168,83,0.45)', letterSpacing: 0.5, marginTop: 4 }}>
            {allInCat.length} pépite{allInCat.length > 1 ? 's' : ''} · classement personnel
          </div>
        </div>
      </div>

      {/* Search */}
      {allInCat.length > 4 && !reorder && (
        <div style={{ display: 'flex', alignItems: 'center', gap: 12, background: 'rgba(255,255,255,0.05)', border: '1px solid rgba(255,255,255,0.08)', borderRadius: 16, padding: '11px 16px', marginBottom: 16 }}>
          <Search size={14} color="rgba(255,255,255,0.25)" />
          <input type="text" value={restoSearch} onChange={e => setRestoSearch(e.target.value)}
            placeholder="Rechercher..."
            style={{ flex: 1, background: 'none', border: 'none', outline: 'none', color: 'white', fontSize: 14, fontFamily: 'inherit' }} />
        </div>
      )}

      {filtered.length === 0 && (
        <div style={{ paddingTop: 60, display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 12 }}>
          <span style={{ fontSize: 10, textTransform: 'uppercase', letterSpacing: 2, color: 'rgba(255,255,255,0.2)' }}>Aucun résultat</span>
        </div>
      )}

      {/* Reorder mode */}
      {reorder && filtered.length > 0 && (
        <>
          <div style={{ textAlign: 'center', marginBottom: 16 }}>
            <span style={{ fontSize: 10, fontFamily: FONT_ITALIC, fontStyle: 'italic', color: 'rgba(255,255,255,0.3)' }}>Utilisez les flèches pour réordonner</span>
          </div>
          <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
            {filtered.map((r, idx) => (
              <CompactRow key={r.id} r={r} isFirst={idx === 0} isLast={idx === filtered.length - 1}
                reorder={true} onPress={onRestoPress} onReorder={onReorder} />
            ))}
          </div>
        </>
      )}

      {/* Normal mode — rangées compactes 88px uniformes */}
      {!reorder && filtered.length > 0 && (<>
        <SectionRule label="Palmarès" />
        <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
          {filtered.map(r => {
            const v = latestVisit(r);
            const isFirst = r.ranking === 1;
            return (
              <Pressable key={r.id} onPress={() => onRestoPress(r)} style={{
                height: 88, borderRadius: 20, overflow: 'hidden', position: 'relative',
                border: `1px solid ${isFirst ? 'rgba(212,168,83,0.3)' : 'rgba(255,255,255,0.08)'}`,
              }}>
                {v.image && <img src={v.image} style={{ position: 'absolute', inset: 0, width: '100%', height: '100%', objectFit: 'cover', opacity: isFirst ? 0.65 : 0.5 }} alt="" />}
                <div style={{ position: 'absolute', inset: 0, background: 'linear-gradient(to right, rgba(12,9,6,0.82), rgba(12,9,6,0.3))' }} />
                <div style={{ position: 'relative', zIndex: 1, height: '100%', display: 'flex', alignItems: 'center', gap: 14, padding: '0 20px' }}>
                  <span style={{ fontFamily: FONT_ITALIC, fontSize: 48, fontStyle: 'italic', fontWeight: 700, color: isFirst ? GOLD : 'rgba(255,255,255,0.35)', lineHeight: 1 }}>{r.ranking}</span>
                  <div style={{ flex: 1 }}>
                    <div style={{ fontFamily: FONT_ITALIC, fontSize: 20, fontStyle: 'italic', fontWeight: 700, color: 'white' }}>{r.name}</div>
                    {r.address && <div style={{ fontSize: 8, fontFamily: FONT_UI, fontWeight: 600, textTransform: 'uppercase', letterSpacing: 2, color: 'rgba(255,255,255,0.3)', marginTop: 4 }}>{r.address}</div>}
                  </div>
                  <StarRow count={v.stars ?? 0} size={9} />
                </div>
              </Pressable>
            );
          })}
        </div>
      </>)}
    </div>
  );
}

Object.assign(window, { CollectionsView });

})();