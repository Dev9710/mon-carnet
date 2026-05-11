(function(){
const { useMemo, useEffect, useRef, useState } = React;
const { Utensils, Star, Gem, ChevronRight, TrendingUp } = window.LucideReact;
const { GOLD, FONT_ITALIC, FONT_UI, latestVisit, timeAgo, ordinalVisit, getLevel, getGreeting } = window;
const { Pressable, StarRow } = window;

function HomeView({ restaurants, onRestoPress, onAddPress }) {
  const stats = useMemo(() => ({
    total: restaurants.length,
    types: new Set(restaurants.map(r => r.type).filter(Boolean)).size,
    visits: restaurants.reduce((acc, r) => acc + (r.visits?.length ?? 0), 0),
  }), [restaurants]);

  const level = useMemo(() => getLevel(stats.total), [stats.total]);

  const feed = useMemo(() => {
    if (restaurants.length <= 1) return [];
    return [...restaurants]
      .sort((a, b) => new Date(latestVisit(b).date) - new Date(latestVisit(a).date))
      .slice(0, 5)
      .filter(r => r.id !== restaurants[0]?.id);
  }, [restaurants]);

  const tresors = useMemo(() =>
    restaurants.filter(r => (latestVisit(r).stars ?? 0) >= 5).slice(0, 3),
    [restaurants]
  );

  const showGrid = feed.length >= 2;
  const gridPair = showGrid ? feed.slice(0, 2) : [];
  const listItems = showGrid ? feed.slice(2) : feed;
  const hero = restaurants[0] ?? null;
  const heroVisit = hero ? latestVisit(hero) : null;

  const [counters, setCounters] = useState({ total: 0, types: 0, visits: 0 });
  const [progress, setProgress] = useState(0);

  useEffect(() => {
    if (restaurants.length === 0) return;
    const STEPS = 24;
    let step = 0;
    const id = setInterval(() => {
      step++;
      const ease = 1 - Math.pow(1 - step / STEPS, 3);
      setCounters({
        total: Math.round(stats.total * ease),
        types: Math.round(stats.types * ease),
        visits: Math.round(stats.visits * ease),
      });
      if (step >= STEPS) clearInterval(id);
    }, 900 / STEPS);
    return () => clearInterval(id);
  }, [stats.total]);

  useEffect(() => {
    if (!level) return;
    const t = setTimeout(() => setProgress(level.progress), 320);
    return () => clearTimeout(t);
  }, [level?.progress]);

  return (
    <div style={{ overflowY: 'auto', height: '100%', paddingBottom: 160 }} className="hide-scroll">

      {/* HEADER */}
      <div style={{ padding: '14px 24px 20px', display: 'flex', flexDirection: 'column', gap: 10 }}>
        {/* Masthead */}
        <div style={{ display: 'flex', alignItems: 'center', gap: 10, marginBottom: 2 }}>
          <div style={{ flex: 1, height: 1, background: 'rgba(212,168,83,0.18)' }} />
          <span style={{ fontFamily: FONT_ITALIC, fontSize: 11, color: 'rgba(212,168,83,0.45)', letterSpacing: 1, fontStyle: 'italic' }}>Le Carnet</span>
          <div style={{ flex: 1, height: 1, background: 'rgba(212,168,83,0.18)' }} />
        </div>
        <div style={{ fontFamily: FONT_ITALIC, fontSize: 46, color: 'white', lineHeight: '50px', fontStyle: 'italic', fontWeight: 700 }}>
          {getGreeting()}
        </div>

        {restaurants.length > 0 ? (<>
          {/* Stats hairline */}
          <div style={{ display: 'flex', alignItems: 'stretch', gap: 0 }}>
            {[
              [counters.total, stats.total > 1 ? 'Pépites' : 'Pépite'],
              [counters.types, 'Cuisines'],
              [counters.visits, 'Visites'],
            ].map(([n, l], i) => (
              <React.Fragment key={i}>
                {i > 0 && <div style={{ width: 1, background: 'rgba(212,168,83,0.12)', margin: '2px 16px' }} />}
                <div style={{ display: 'flex', flexDirection: 'column', gap: 2 }}>
                  <span style={{ fontFamily: FONT_ITALIC, fontSize: 28, fontWeight: 700, fontStyle: 'italic', color: 'white' }}>{n}</span>
                  <span style={{ fontSize: 8, fontWeight: 600, letterSpacing: 2.5, textTransform: 'uppercase', color: 'rgba(212,168,83,0.55)', fontFamily: FONT_UI }}>{l}</span>
                </div>
              </React.Fragment>
            ))}
          </div>
          {/* Level */}
          {level && (
            <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: 4, background: 'rgba(212,168,83,0.1)', borderRadius: 100, padding: '3px 8px' }}>
                <TrendingUp size={8} color={GOLD} strokeWidth={2.5} />
                <span style={{ fontSize: 8, fontWeight: 900, textTransform: 'uppercase', letterSpacing: 0.8, color: GOLD }}>{level.label}</span>
              </div>
              <div style={{ flex: 1, height: 2, background: 'rgba(255,255,255,0.07)', borderRadius: 99, overflow: 'hidden' }}>
                <div style={{ height: '100%', width: `${progress * 100}%`, background: GOLD, borderRadius: 99, transition: 'width 0.95s cubic-bezier(0.16,1,0.3,1)' }} />
              </div>
              <span style={{ fontSize: 8, textTransform: 'uppercase', letterSpacing: 1, color: 'rgba(255,255,255,0.2)' }}>
                {level.isMax ? 'max' : `+${level.toNext}`}
              </span>
            </div>
          )}
        </>) : (
          <div style={{ fontSize: 10, textTransform: 'uppercase', letterSpacing: 2.5, color: 'rgba(212,168,83,0.45)', fontWeight: 700 }}>
            Votre carnet vous attend
          </div>
        )}
      </div>

      {/* Section label */}
      {hero && (
        <div style={{ display: 'flex', alignItems: 'center', gap: 10, padding: '0 20px', margin: '20px 0 14px' }}>
          <div style={{ flex: 1, height: 1, background: 'rgba(212,168,83,0.12)' }} />
          <span style={{ fontSize: 8, fontFamily: FONT_UI, fontWeight: 600, letterSpacing: 3, textTransform: 'uppercase', color: 'rgba(212,168,83,0.4)' }}>Dernière pépite</span>
          <div style={{ flex: 1, height: 1, background: 'rgba(212,168,83,0.12)' }} />
        </div>
      )}

      {/* HERO */}
      {hero ? (
        <Pressable onPress={() => onRestoPress(hero)} style={{ position: 'relative', height: 480, overflow: 'hidden', cursor: 'pointer' }}>
          {heroVisit.image && (
            <img src={heroVisit.image} style={{ position: 'absolute', inset: 0, width: '100%', height: '100%', objectFit: 'cover' }} alt="" />
          )}
          <div style={{ position: 'absolute', inset: 0, background: 'linear-gradient(to bottom, rgba(12,9,6,0) 0%, rgba(12,9,6,0.35) 35%, rgba(12,9,6,0.98) 100%)' }} />
          {/* Badge */}
          <div style={{
            position: 'absolute', top: 20, left: 20,
            display: 'flex', alignItems: 'center', gap: 6,
            background: 'rgba(0,0,0,0.55)', border: '1px solid rgba(212,168,83,0.25)',
            borderRadius: 100, padding: '6px 12px',
          }}>
            <Gem size={10} color={GOLD} fill={GOLD} />
            <span style={{ fontSize: 9, textTransform: 'uppercase', letterSpacing: 2, color: GOLD, fontWeight: 700 }}>
              {ordinalVisit(hero.visits?.length ?? 0)} · {timeAgo(heroVisit.date)}
            </span>
          </div>
          {/* Content */}
          <div style={{ position: 'absolute', bottom: 0, left: 0, right: 0, padding: 26, display: 'flex', flexDirection: 'column', gap: 10 }}>
            {hero.type && <span style={{ fontSize: 9, textTransform: 'uppercase', letterSpacing: 4, color: 'rgba(212,168,83,0.6)', fontWeight: 700 }}>{hero.type}</span>}
            <div style={{ fontFamily: FONT_ITALIC, fontSize: 52, color: 'white', lineHeight: '56px', fontStyle: 'italic', fontWeight: 700 }}>{hero.name}</div>
            <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
              <StarRow count={heroVisit.stars ?? 0} size={14} />
              <div style={{ display: 'flex', alignItems: 'center', gap: 3 }}>
                <span style={{ fontSize: 9, textTransform: 'uppercase', letterSpacing: 2, color: GOLD, fontWeight: 700 }}>Voir</span>
                <ChevronRight size={12} color={GOLD} />
              </div>
            </div>
            {heroVisit.description && (
              <div style={{ fontFamily: FONT_ITALIC, fontSize: 13, color: 'rgba(255,255,255,0.58)', lineHeight: '20px', fontStyle: 'italic' }}>
                « {heroVisit.description} »
              </div>
            )}
          </div>
        </Pressable>
      ) : (
        /* 🔧 AMÉLIORATION: empty state avec CTA explicite et tappable */
        <Pressable onPress={onAddPress} style={{ margin: '0 20px', height: 380, borderRadius: 28, border: '1px dashed rgba(212,168,83,0.15)', display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', gap: 16 }}>
          <Utensils size={44} color="rgba(212,168,83,0.15)" />
          <div style={{ fontFamily: FONT_ITALIC, fontSize: 20, color: 'rgba(255,255,255,0.3)', fontStyle: 'italic', textAlign: 'center' }}>Votre carnet vous attend</div>
          <div style={{ background: 'rgba(212,168,83,0.08)', border: '1px solid rgba(212,168,83,0.2)', borderRadius: 999, padding: '10px 20px' }}>
            <span style={{ fontSize: 9, textTransform: 'uppercase', letterSpacing: 2, color: GOLD, fontWeight: 700 }}>Archiver ma première pépite</span>
          </div>
        </Pressable>
      )}

      {/* TRÉSORS */}
      {tresors.length > 0 && (
        <div style={{ marginTop: 32, padding: '0 20px' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: 10, margin: '20px 0 14px' }}>
            <div style={{ flex: 1, height: 1, background: 'rgba(212,168,83,0.12)' }} />
            <span style={{ fontSize: 8, fontFamily: FONT_UI, fontWeight: 600, letterSpacing: 3, textTransform: 'uppercase', color: 'rgba(212,168,83,0.4)' }}>Mes trésors · {tresors.length} · 5 étoiles</span>
            <div style={{ flex: 1, height: 1, background: 'rgba(212,168,83,0.12)' }} />
          </div>
          <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
            {tresors.map(r => {
              const v = latestVisit(r);
              return (
                <Pressable key={r.id} onPress={() => onRestoPress(r)} style={{
                  height: 72, borderRadius: 18, overflow: 'hidden',
                  background: 'rgba(255,255,255,0.04)', border: '1px solid rgba(212,168,83,0.14)',
                  display: 'flex', alignItems: 'center', justifyContent: 'center',
                  position: 'relative',
                }}>
                  {v.image && <img src={v.image} style={{ position: 'absolute', inset: 0, width: '100%', height: '100%', objectFit: 'cover', opacity: 0.35 }} alt="" />}
                  <div style={{ position: 'absolute', inset: 0, background: 'linear-gradient(to right, transparent, rgba(0,0,0,0.7))' }} />
                  <div style={{ position: 'relative', zIndex: 1, display: 'flex', alignItems: 'center', justifyContent: 'space-between', width: '100%', padding: '0 18px' }}>
                    <div>
                      {r.type && <div style={{ fontSize: 8, textTransform: 'uppercase', letterSpacing: 2, color: GOLD, opacity: 0.7, marginBottom: 3 }}>{r.type}</div>}
                      <div style={{ fontFamily: FONT_ITALIC, fontSize: 17, color: 'white', fontStyle: 'italic' }}>{r.name}</div>
                    </div>
                    <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'flex-end', gap: 6 }}>
                      <StarRow count={v.stars ?? 0} size={9} />
                      <div style={{ width: 24, height: 24, borderRadius: 12, background: 'rgba(212,168,83,0.12)', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                        <Gem size={10} color={GOLD} fill={GOLD} />
                      </div>
                    </div>
                  </div>
                </Pressable>
              );
            })}
          </div>
        </div>
      )}

      {/* FEED */}
      {feed.length > 0 && (
        <div style={{ marginTop: 32, padding: '0 20px' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: 10, margin: '20px 0 14px' }}>
            <div style={{ flex: 1, height: 1, background: 'rgba(212,168,83,0.12)' }} />
            <span style={{ fontSize: 8, fontFamily: FONT_UI, fontWeight: 600, letterSpacing: 3, textTransform: 'uppercase', color: 'rgba(212,168,83,0.4)' }}>Récemment ajoutées</span>
            <div style={{ flex: 1, height: 1, background: 'rgba(212,168,83,0.12)' }} />
          </div>
          <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
            {showGrid && (
              <div style={{ display: 'flex', gap: 10 }}>
                {gridPair.map(r => {
                  const v = latestVisit(r);
                  return (
                    <Pressable key={r.id} onPress={() => onRestoPress(r)} style={{
                      flex: 1, height: 152, borderRadius: 18, overflow: 'hidden',
                      background: 'rgba(255,255,255,0.04)', border: '1px solid rgba(255,255,255,0.06)',
                      position: 'relative',
                    }}>
                      {v.image && <img src={v.image} style={{ position: 'absolute', inset: 0, width: '100%', height: '100%', objectFit: 'cover', opacity: 0.5 }} alt="" />}
                      <div style={{ position: 'absolute', inset: 0, background: 'linear-gradient(to bottom, transparent 25%, rgba(0,0,0,0.88) 100%)' }} />
                      <div style={{ position: 'absolute', bottom: 0, left: 0, right: 0, padding: 14, display: 'flex', flexDirection: 'column', gap: 5 }}>
                        {r.type && <span style={{ fontSize: 7, textTransform: 'uppercase', letterSpacing: 2, color: GOLD, opacity: 0.75 }}>{r.type}</span>}
                        <div style={{ fontFamily: FONT_ITALIC, fontSize: 14, color: 'white', lineHeight: '18px', fontStyle: 'italic' }}>{r.name}</div>
                        <StarRow count={v.stars ?? 0} size={9} />
                      </div>
                    </Pressable>
                  );
                })}
              </div>
            )}
            {listItems.map(r => {
              const v = latestVisit(r);
              return (
                <Pressable key={r.id} onPress={() => onRestoPress(r)} style={{
                  height: 80, borderRadius: 18, overflow: 'hidden',
                  background: 'rgba(255,255,255,0.04)', border: '1px solid rgba(255,255,255,0.06)',
                  display: 'flex', alignItems: 'center', position: 'relative',
                }}>
                  {v.image && <img src={v.image} style={{ position: 'absolute', inset: 0, width: '100%', height: '100%', objectFit: 'cover', opacity: 0.3 }} alt="" />}
                  <div style={{ position: 'absolute', inset: 0, background: 'linear-gradient(to right, rgba(0,0,0,0.1), rgba(0,0,0,0.72))' }} />
                  <div style={{ position: 'relative', zIndex: 1, display: 'flex', alignItems: 'center', justifyContent: 'space-between', width: '100%', padding: '0 18px' }}>
                    <div style={{ display: 'flex', flexDirection: 'column', gap: 4 }}>
                      {r.type && <span style={{ fontSize: 8, textTransform: 'uppercase', letterSpacing: 2, color: GOLD, opacity: 0.65 }}>{r.type}</span>}
                      <div style={{ fontFamily: FONT_ITALIC, fontSize: 17, color: 'white', fontStyle: 'italic' }}>{r.name}</div>
                      <StarRow count={v.stars ?? 0} size={9} />
                    </div>
                    <span style={{ fontSize: 9, textTransform: 'uppercase', letterSpacing: 1.5, color: 'rgba(255,255,255,0.28)' }}>{timeAgo(v.date)}</span>
                  </div>
                </Pressable>
              );
            })}
          </div>
        </div>
      )}

      {/* Bottom rule */}
      {restaurants.length > 0 && (
        <div style={{ display: 'flex', alignItems: 'center', gap: 12, padding: '40px 20px 8px' }}>
          <div style={{ flex: 1, height: 1, background: 'rgba(212,168,83,0.15)' }} />
          <span style={{ fontSize: 8, letterSpacing: 4, color: 'rgba(212,168,83,0.2)', fontFamily: FONT_ITALIC, fontStyle: 'italic' }}>· fin du carnet ·</span>
          <div style={{ flex: 1, height: 1, background: 'rgba(212,168,83,0.15)' }} />
        </div>
      )}
    </div>
  );
}

Object.assign(window, { HomeView });

})();