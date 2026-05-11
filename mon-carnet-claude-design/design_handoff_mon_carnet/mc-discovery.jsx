(function(){
const { Compass, MapPin, CheckCheck, Trash2 } = window.LucideReact;
const { GOLD, FONT_ITALIC, FONT_UI } = window;
const { Pressable } = window;

// 🔧 AMÉLIORATION: empty state utilise fontFamily Playfair Display (était fontStyle: italic CSS seulement)
// 🔧 AMÉLIORATION: delete avec confirmation inline (swipe-like visuel)
function DiscoveryView({ discoveries, onPromote, onDelete }) {
  const [confirmId, setConfirmId] = React.useState(null);

  return (
    <div style={{ overflowY: 'auto', height: '100%', padding: '32px 24px 160px' }} className="hide-scroll">
      {/* Header */}
      <div style={{ display: 'flex', flexDirection: 'column', gap: 4, marginBottom: 32 }}>
        <div style={{ fontFamily: FONT_ITALIC, fontSize: 38, fontStyle: 'italic', fontWeight: 700, color: 'white', lineHeight: '42px', marginBottom: 4 }}>Mes Envies</div>
        <div style={{ fontSize: 9, fontFamily: FONT_UI, fontWeight: 600, textTransform: 'uppercase', letterSpacing: 2, color: 'rgba(255,255,255,0.3)' }}>
          {discoveries.length > 0
            ? `${discoveries.length} adresse${discoveries.length > 1 ? 's' : ''} à goûter`
            : 'Mes envies culinaires'}
        </div>
      </div>

      {discoveries.length === 0 ? (
        /* 🔧 AMÉLIORATION: Playfair Display appliqué correctement + CTA tappable */
        <div style={{ paddingTop: 72, display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 20 }}>
          <div style={{
            width: 80, height: 80, borderRadius: 40,
            background: 'rgba(212,168,83,0.06)', border: '1px solid rgba(212,168,83,0.12)',
            display: 'flex', alignItems: 'center', justifyContent: 'center',
          }}>
            <Compass size={36} color="rgba(212,168,83,0.2)" />
          </div>
          <div style={{
            fontFamily: FONT_ITALIC, fontStyle: 'italic',
            fontSize: 18, color: 'rgba(255,255,255,0.28)',
            textAlign: 'center', lineHeight: '28px',
          }}>
            Votre prochaine pépite{'\n'}vous attend quelque part
          </div>
          <div style={{
            fontSize: 9, textTransform: 'uppercase', letterSpacing: 2,
            color: 'rgba(255,255,255,0.12)', textAlign: 'center',
          }}>
            Utilisez "Nouvelle découverte" pour la noter
          </div>
        </div>
      ) : (
        <div style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
          {discoveries.map(disco => (
            <div key={disco.id} style={{
              background: 'rgba(255,255,255,0.04)',
              border: '1px solid rgba(255,255,255,0.07)',
              borderRadius: 28, padding: 24,
              display: 'flex', flexDirection: 'column', gap: 16,
              transition: 'border-color 0.2s',
            }}>
              {/* Top row */}
              <div style={{ display: 'flex', alignItems: 'flex-start', justifyContent: 'space-between', gap: 12 }}>
                <div style={{ flex: 1, display: 'flex', flexDirection: 'column', gap: 4 }}>
                  {disco.type && (
                    <div style={{ fontSize: 8, fontWeight: 700, color: GOLD, textTransform: 'uppercase', letterSpacing: 3, opacity: 0.8 }}>
                      {disco.type}
                    </div>
                  )}
                  <div style={{ fontFamily: FONT_ITALIC, fontSize: 26, fontStyle: 'italic', fontWeight: 700, color: 'white' }}>
                    {disco.name}
                  </div>
                </div>
                {confirmId === disco.id ? (
                  <div style={{ display: 'flex', gap: 8, marginTop: 4 }}>
                    <div onClick={() => setConfirmId(null)}
                      style={{ padding: '6px 12px', borderRadius: 999, background: 'rgba(255,255,255,0.06)', border: '1px solid rgba(255,255,255,0.1)', cursor: 'pointer' }}>
                      <span style={{ fontSize: 9, color: 'rgba(255,255,255,0.5)', fontWeight: 700 }}>Annuler</span>
                    </div>
                    <div onClick={() => { onDelete(disco.id); setConfirmId(null); }}
                      style={{ padding: '6px 12px', borderRadius: 999, background: 'rgba(239,68,68,0.12)', border: '1px solid rgba(239,68,68,0.3)', cursor: 'pointer' }}>
                      <span style={{ fontSize: 9, color: 'rgba(239,68,68,0.85)', fontWeight: 700 }}>Supprimer</span>
                    </div>
                  </div>
                ) : (
                  <div onClick={() => setConfirmId(disco.id)} style={{ marginTop: 4, padding: 4, cursor: 'pointer' }}>
                    <Trash2 size={14} color="rgba(255,255,255,0.2)" />
                  </div>
                )}
              </div>

              {/* Meta */}
              {(disco.address || disco.url) && (
                <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                  {disco.address && (
                    <div style={{ display: 'flex', alignItems: 'center', gap: 6, flex: 1 }}>
                      <MapPin size={11} color="rgba(255,255,255,0.25)" />
                      <span style={{ fontSize: 9, textTransform: 'uppercase', letterSpacing: 1.5, color: 'rgba(255,255,255,0.25)' }}>
                        {disco.address}
                      </span>
                    </div>
                  )}
                  {disco.url && (
                    <span style={{ fontSize: 9, color: 'rgba(255,255,255,0.2)', fontStyle: 'italic', maxWidth: 120, overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
                      {disco.url}
                    </span>
                  )}
                </div>
              )}

              {/* CTA */}
              <Pressable onPress={() => onPromote(disco)} style={{
                display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 8,
                padding: '12px 0',
                background: 'rgba(212,168,83,0.07)', border: '1px solid rgba(212,168,83,0.2)',
                borderRadius: 16,
              }}>
                <CheckCheck size={15} color={GOLD} />
                <span style={{ fontSize: 11, fontWeight: 700, textTransform: 'uppercase', letterSpacing: 1.5, color: GOLD }}>
                  J'y suis allé !
                </span>
              </Pressable>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}

Object.assign(window, { DiscoveryView });

})();