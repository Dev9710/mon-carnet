(function(){
const { useState, useEffect, useRef } = React;
const { Star, Check } = window.LucideReact;

const { GOLD, SHEET_BG, FONT_ITALIC, FONT_UI } = window;

// ── Pressable ─────────────────────────────────────────────────────────────
// 🔧 AMÉLIORATION: scale(0.97) micro-interaction sur chaque carte pressée
function Pressable({ onPress, style, children }) {
  const [pressed, setPressed] = useState(false);
  return (
    <div
      onClick={onPress}
      onMouseDown={() => setPressed(true)}
      onMouseUp={() => setPressed(false)}
      onMouseLeave={() => setPressed(false)}
      onTouchStart={(e) => { e.stopPropagation(); setPressed(true); }}
      onTouchEnd={(e) => { e.stopPropagation(); setPressed(false); onPress && onPress(); }}
      style={{
        ...style,
        transform: pressed ? 'scale(0.97)' : 'scale(1)',
        transition: 'transform 0.12s cubic-bezier(0.16,1,0.3,1)',
        cursor: 'pointer',
        userSelect: 'none',
        WebkitUserSelect: 'none',
      }}
    >
      {children}
    </div>
  );
}

// ── StarRow ───────────────────────────────────────────────────────────────
function StarRow({ count = 0, size = 11 }) {
  return (
    <div style={{ display: 'flex', gap: 2, alignItems: 'center' }}>
      {[1,2,3,4,5].map(i => (
        <Star key={i} size={size}
          color={i <= count ? GOLD : 'rgba(255,255,255,0.1)'}
          fill={i <= count ? GOLD : 'transparent'}
        />
      ))}
    </div>
  );
}

// ── StarRating (interactive) ──────────────────────────────────────────────
function StarRating({ value = 0, onChange }) {
  return (
    <div style={{
      display: 'flex', justifyContent: 'center', gap: 12,
      padding: '16px 8px',
      background: 'rgba(255,255,255,0.05)',
      borderRadius: 24, border: '1px solid rgba(255,255,255,0.05)',
    }}>
      {[1,2,3,4,5].map(n => (
        <div key={n} onClick={() => onChange && onChange(n)}
          style={{ cursor: 'pointer', padding: 4, transition: 'transform 0.1s', transform: n <= value ? 'scale(1.05)' : 'scale(1)' }}>
          <Star size={32}
            color={n <= value ? GOLD : 'rgba(255,255,255,0.1)'}
            fill={n <= value ? GOLD : 'transparent'}
          />
        </div>
      ))}
    </div>
  );
}

// ── SectionRule ───────────────────────────────────────────────────────────
function SectionRule({ label }) {
  return (
    <div style={{ display: 'flex', alignItems: 'center', gap: 10, margin: '20px 0' }}>
      <div style={{ flex: 1, height: 1, background: 'rgba(212,168,83,0.18)' }} />
      <span style={{
        fontSize: 9, fontFamily: FONT_ITALIC, color: 'rgba(212,168,83,0.55)',
        letterSpacing: 2, textTransform: 'uppercase', fontStyle: 'italic',
      }}>{label}</span>
      <div style={{ flex: 1, height: 1, background: 'rgba(212,168,83,0.18)' }} />
    </div>
  );
}

// ── SectionDivider ────────────────────────────────────────────────────────
function SectionDivider({ label }) {
  return (
    <div style={{ display: 'flex', alignItems: 'center', gap: 10, margin: '4px 0 18px' }}>
      <div style={{ flex: 1, height: 1, background: 'rgba(212,168,83,0.1)' }} />
      <span style={{ fontSize: 8, textTransform: 'uppercase', letterSpacing: 3, color: 'rgba(212,168,83,0.35)', fontWeight: 700 }}>
        {label}
      </span>
      <div style={{ flex: 1, height: 1, background: 'rgba(212,168,83,0.1)' }} />
    </div>
  );
}

// ── Toast ─────────────────────────────────────────────────────────────────
// 🔧 AMÉLIORATION: fond sombre avec bordure or (était fond blanc cassant le thème)
// 🔧 AMÉLIORATION: icône Check (succès) au lieu de CircleAlert
function Toast({ message }) {
  const [visible, setVisible] = useState(false);
  const [displayMsg, setDisplayMsg] = useState(null);
  const timerRef = useRef(null);

  useEffect(() => {
    if (!message) return;
    setDisplayMsg(message);
    setVisible(true);
    clearTimeout(timerRef.current);
    timerRef.current = setTimeout(() => setVisible(false), 2600);
    return () => clearTimeout(timerRef.current);
  }, [message]);

  if (!displayMsg) return null;

  return (
    <div style={{
      position: 'absolute', top: 56, left: 0, right: 0,
      display: 'flex', justifyContent: 'center',
      zIndex: 9999, pointerEvents: 'none',
      opacity: visible ? 1 : 0,
      transform: visible ? 'translateY(0)' : 'translateY(-10px)',
      transition: 'opacity 0.22s ease, transform 0.22s ease',
    }}>
      <div style={{
        background: 'rgba(16,14,10,0.97)',
        border: '1px solid rgba(212,168,83,0.4)',
        borderRadius: 999,
        padding: '10px 20px',
        display: 'flex', alignItems: 'center', gap: 10,
        boxShadow: '0 8px 32px rgba(0,0,0,0.7), 0 0 0 0.5px rgba(212,168,83,0.12)',
      }}>
        <Check size={14} color={GOLD} strokeWidth={2.5} />
        <span style={{ color: 'white', fontSize: 10, fontWeight: 700, textTransform: 'uppercase', letterSpacing: 1.2 }}>
          {displayMsg}
        </span>
      </div>
    </div>
  );
}

// ── FieldInput ────────────────────────────────────────────────────────────
// 🔧 AMÉLIORATION: labels en or (rgba(212,168,83,0.45)) pour cohérence totale
function FieldInput({ label, value, onChange, placeholder, multiline = false, suffix }) {
  const [focused, setFocused] = useState(false);
  const baseStyle = {
    background: focused ? 'rgba(212,168,83,0.03)' : 'rgba(255,255,255,0.04)',
    border: `1px solid ${focused ? 'rgba(212,168,83,0.45)' : 'rgba(255,255,255,0.08)'}`,
    borderRadius: 15,
    padding: '14px 20px',
    color: 'white',
    fontSize: 15,
    width: '100%',
    outline: 'none',
    boxSizing: 'border-box',
    fontFamily: 'inherit',
    transition: 'border-color 0.2s, background 0.2s',
  };
  return (
    <div style={{ marginBottom: 20 }}>
      <div style={{
        fontSize: 9, textTransform: 'uppercase', letterSpacing: 2,
        color: 'rgba(212,168,83,0.45)', marginBottom: 8, marginLeft: 4, fontWeight: 700, fontFamily: FONT_UI,
      }}>
        {label}
      </div>
      {multiline
        ? <textarea rows={3} value={value} onChange={e => onChange(e.target.value)}
            placeholder={placeholder} style={{ ...baseStyle, resize: 'none', display: 'block', minHeight: 88 }}
            onFocus={() => setFocused(true)} onBlur={() => setFocused(false)} />
        : <input type="text" value={value} onChange={e => onChange(e.target.value)}
            placeholder={placeholder} style={baseStyle}
            onFocus={() => setFocused(true)} onBlur={() => setFocused(false)} />
      }
    </div>
  );
}

// ── ModalSheet ────────────────────────────────────────────────────────────
// Wrapper bottom-sheet avec drag handle + shimmer — utilisé par toutes les modales
// 🔧 AMÉLIORATION: AddDiscoveryModal avait ces éléments manquants
function ModalSheet({ children, height = '95%', onClose }) {
  return (
    <div
      style={{
        position: 'absolute', inset: 0,
        background: 'rgba(0,0,0,0.92)',
        display: 'flex', flexDirection: 'column', justifyContent: 'flex-end',
        zIndex: 100,
      }}
      onClick={onClose}
    >
      <div
        onClick={e => e.stopPropagation()}
        style={{
          height,
          background: SHEET_BG,
          borderTopLeftRadius: 30,
          borderTopRightRadius: 30,
          border: '1px solid rgba(212,168,83,0.15)',
          borderBottom: 'none',
          overflow: 'hidden',
          position: 'relative',
          display: 'flex', flexDirection: 'column',
          animation: 'slideUp 0.35s cubic-bezier(0.16,1,0.3,1) forwards',
        }}
      >
        {/* Shimmer line dorée */}
        <div style={{
          position: 'absolute', top: 0, left: '15%', right: '15%',
          height: 1, background: 'rgba(212,168,83,0.35)', zIndex: 10, pointerEvents: 'none',
        }} />
        {/* Drag handle */}
        <div style={{
          width: 36, height: 4, borderRadius: 99,
          background: 'rgba(255,255,255,0.12)',
          alignSelf: 'center', marginTop: 14, marginBottom: 4, flexShrink: 0,
        }} />
        {children}
      </div>
    </div>
  );
}

Object.assign(window, {
  Pressable, StarRow, StarRating,
  SectionRule, SectionDivider, Toast,
  FieldInput, ModalSheet,
});

})();