(function(){
const { BookOpen, Award, Compass, Settings2 } = window.LucideReact;
const { GOLD, FONT_UI } = window;

const TABS = [
  { key: 'home',      label: 'Accueil',     Icon: BookOpen  },
  { key: 'rankings',  label: 'Collections', Icon: Award     },
  { key: 'discovery', label: 'Explorer',    Icon: Compass   },
  { key: 'settings',  label: 'Gérer',       Icon: Settings2 },
];

function BottomNav({ activeTab, onTabChange, onManagePress }) {
  return (
    <div style={{ position: 'absolute', bottom: 0, left: 0, right: 0, pointerEvents: 'none' }}>
      {/* Fog gradient */}
      <div style={{
        position: 'absolute', bottom: 0, left: 0, right: 0, height: 140,
        background: 'linear-gradient(to bottom, transparent 0%, rgba(10,10,10,0.7) 35%, rgba(10,10,10,0.98) 100%)',
        pointerEvents: 'none',
      }} />
      {/* Bar */}
      <div style={{
        position: 'relative',
        margin: '0 14px 20px',
        height: 70,
        borderRadius: 999,
        background: 'rgba(16,14,10,0.97)',
        border: '1px solid rgba(229,193,126,0.28)',
        display: 'flex', alignItems: 'center',
        padding: '0 6px',
        boxShadow: '0 12px 32px rgba(0,0,0,0.8)',
        overflow: 'hidden',
        pointerEvents: 'auto',
      }}>
        {/* Top shimmer */}
        <div style={{
          position: 'absolute', top: 0, left: 0, right: 0, height: 1,
          background: 'linear-gradient(to right, transparent, rgba(229,193,126,0.45), transparent)',
          pointerEvents: 'none',
        }} />

        {TABS.map(({ key, label, Icon }) => {
          const isActive = activeTab === key;
          return (
            <div
              key={key}
              onClick={() => key === 'settings' ? onManagePress() : onTabChange(key)}
              style={{
                flex: 1, display: 'flex', alignItems: 'center', justifyContent: 'center',
                height: '100%', cursor: 'pointer',
              }}
            >
              {isActive ? (
                <div style={{
                  height: 52, padding: '0 10px', borderRadius: 999,
                  minWidth: 72,
                  display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center',
                  gap: 3, overflow: 'hidden',
                  background: 'linear-gradient(135deg, #F0CF8E 0%, #C9A35A 100%)',
                  boxShadow: `0 0 16px ${GOLD}66, 0 2px 8px rgba(0,0,0,0.3)`,
                }}>
                  <Icon size={17} color="#1A1200" strokeWidth={2.4} />
                  <span style={{
                    fontSize: 8, fontWeight: 900, textTransform: 'uppercase',
                    letterSpacing: 0.8, color: '#1A1200', fontFamily: FONT_UI,
                  }}>{label}</span>
                </div>
              ) : (
                <div style={{
                  display: 'flex', flexDirection: 'column', alignItems: 'center',
                  gap: 4, padding: '0 4px',
                  transition: 'opacity 0.15s',
                }}>
                  <Icon size={20} color="rgba(255,255,255,0.3)" strokeWidth={1.5} />
                  <span style={{
                    fontSize: 7.5, fontWeight: 700, textTransform: 'uppercase',
                    letterSpacing: 0.6, color: 'rgba(255,255,255,0.28)', fontFamily: FONT_UI,
                  }}>{label}</span>
                </div>
              )}
            </div>
          );
        })}
      </div>
    </div>
  );
}

Object.assign(window, { BottomNav });

})();