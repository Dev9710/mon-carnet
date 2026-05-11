# Handoff : Mon Carnet — Redesign

## Vue d'ensemble

Mon Carnet est une application mobile de carnet gastronomique personnel. L'utilisateur archive ses restaurants ("pépites"), les note, les classe par cuisine, et garde une liste d'envies à tester.

Ce package documente le **redesign visuel complet** de l'application existante. Les fichiers HTML inclus sont des **références de design** — des prototypes haute-fidélité montrant l'apparence et les interactions souhaitées. La tâche est de **reproduire ces designs dans l'environnement existant** (`mc-*.jsx` + React/Babel) en appliquant les nouveaux tokens et composants documentés ici.

## Fidelité

**Haute-fidélité (hifi)** — Les maquettes sont pixel-perfect avec couleurs finales, typographie, espacements et interactions. Reproduire l'UI de façon fidèle en utilisant les patterns existants du codebase.

---

## Architecture du codebase existant

```
Mon Carnet.html          ← shell HTML + tweaks
mc-data.js               ← tokens globaux + données seed
mc-icons.jsx             ← icônes Lucide React
mc-common.jsx            ← Pressable, StarRow, StarRating, ModalSheet, FieldInput, Toast
mc-nav.jsx               ← BottomNav
mc-home.jsx              ← HomeView
mc-collections.jsx       ← CollectionsView
mc-discovery.jsx         ← DiscoveryView
mc-modals.jsx            ← AddRestaurantModal, AddDiscoveryModal, RestaurantDetailModal, ManageCategoriesModal
mc-app.jsx               ← App root
```

---

## Design Tokens — Ce qui change

### Typographie

| Usage | Avant | Après |
|---|---|---|
| Titres / italique display | `Playfair Display` | **`Cormorant Garamond`** |
| UI / labels / boutons | `-apple-system` (système) | **`DM Sans`** |

**Import Google Fonts à ajouter dans `Mon Carnet.html` :**
```html
<link href="https://fonts.googleapis.com/css2?family=Cormorant+Garamond:ital,wght@0,300;0,400;0,600;0,700;1,300;1,400;1,600;1,700&family=DM+Sans:opsz,wght@9..40,300;9..40,400;9..40,500;9..40,600;9..40,700&display=swap" rel="stylesheet">
```

### Couleurs

| Token | Avant (mc-data.js) | Après |
|---|---|---|
| `GOLD` | `#E5C17E` | **`#D4A853`** |
| `DARK` / fond principal | `#0A0A0A` | **`#0C0906`** |
| `SHEET_BG` | `#0C0B09` | **`#110C07`** |
| `FONT_ITALIC` | `'Playfair Display', Georgia, serif` | **`'Cormorant Garamond', Georgia, serif`** |
| Surface carte | `rgba(255,255,255,0.04)` | **`rgba(255,248,230,0.042)`** |
| Bordure dorée | `rgba(229,193,126,0.15)` | **`rgba(212,168,83,0.15)`** |
| Bordure subtile | `rgba(255,255,255,0.07)` | inchangé |

**Modifier dans `mc-data.js` :**
```js
const GOLD = '#D4A853';
const DARK = '#0C0906';
const SHEET_BG = '#110C07';
const FONT_ITALIC = "'Cormorant Garamond', Georgia, serif";
```

### Font UI — Ajouter dans `mc-data.js`
```js
const FONT_UI = "'DM Sans', sans-serif";
// Exporter via Object.assign(window, { ..., FONT_UI })
```

---

## Navigation — Labels à mettre à jour

**Fichier : `mc-nav.jsx`**

```js
// AVANT
const TABS = [
  { key: 'home',      label: 'Carnet',      Icon: BookOpen  },
  { key: 'rankings',  label: 'Classement',  Icon: Award     },
  { key: 'discovery', label: 'Découvertes', Icon: Compass   },
  { key: 'settings',  label: 'Réglages',    Icon: Settings2 },
];

// APRÈS
const TABS = [
  { key: 'home',      label: 'Accueil',     Icon: BookOpen  },
  { key: 'rankings',  label: 'Collections', Icon: Award     },
  { key: 'discovery', label: 'Explorer',    Icon: Compass   },
  { key: 'settings',  label: 'Gérer',       Icon: Settings2 },
];
```

Remplacer également toutes les références `fontFamily` dans mc-nav.jsx :
- Ajouter `fontFamily: FONT_UI` sur les labels
- Appliquer `fontFamily: FONT_ITALIC` sur le titre "Mon Carnet" si présent

---

## Écrans & Composants — Changements détaillés

### 1. Global — `mc-common.jsx`

#### FieldInput
- `borderRadius: 18` → **`borderRadius: 15`**
- Focus border: `rgba(229,193,126,0.5)` → **`rgba(212,168,83,0.45)`**
- Label `fontFamily`: ajouter `FONT_UI`

#### ModalSheet
- `background: SHEET_BG` → **`#110C07`**
- `borderTopLeftRadius: 44` → **`30px`**
- `borderTopRightRadius: 44` → **`30px`**
- Shimmer line position: `top: 0, left: '15%', right: '15%'` → garder
- Drag handle: `width: 36` (inchangé)

#### StarRow
- Gap entre étoiles: `3` → **`2`**
- Taille par défaut: inchangée

---

### 2. HomeView — `mc-home.jsx`

#### Header masthead
```jsx
// Changer la police du titre
fontSize: 40 → 46
fontFamily: FONT_ITALIC  // → Cormorant Garamond automatiquement
```

#### Stats row
**Avant** : stats inline avec petits dots séparateurs
**Après** : stats avec séparateurs hairline verticaux

```jsx
// Structure redesignée
<div style={{ display:'flex', alignItems:'stretch', gap:0 }}>
  {[['4','Pépites'],['4','Cuisines'],['4','Visites']].map(([n, l], i) => (
    <React.Fragment key={i}>
      {i > 0 && <div style={{ width:1, background:'rgba(212,168,83,0.12)', margin:'2px 16px' }} />}
      <div style={{ display:'flex', flexDirection:'column', gap:2 }}>
        <span style={{ fontFamily:FONT_ITALIC, fontSize:28, fontWeight:700, fontStyle:'italic', color:'white' }}>{n}</span>
        <span style={{ fontSize:8, fontWeight:600, letterSpacing:2.5, textTransform:'uppercase', color:'rgba(212,168,83,0.55)', fontFamily:FONT_UI }}>{l}</span>
      </div>
    </React.Fragment>
  ))}
</div>
```

#### Hero card
- Gradient: `rgba(0,0,0,0) 0%, rgba(0,0,0,0.42) 38%, rgba(0,0,0,0.97)` → **`rgba(12,9,6,0) 0%, rgba(12,9,6,0.35) 35%, rgba(12,9,6,0.98)`**
- Nom restaurant: `fontSize: 44` → **`52`**
- Type label: `letterSpacing: 3` → **`4`**

#### Section labels / règles
```jsx
// Remplacer les section labels par ce pattern
<div style={{ display:'flex', alignItems:'center', gap:10, margin:'20px 0 14px' }}>
  <div style={{ flex:1, height:1, background:'rgba(212,168,83,0.12)' }} />
  <span style={{ fontSize:8, fontFamily:FONT_UI, fontWeight:600, letterSpacing:3, textTransform:'uppercase', color:'rgba(212,168,83,0.4)' }}>{label}</span>
  <div style={{ flex:1, height:1, background:'rgba(212,168,83,0.12)' }} />
</div>
```

#### Ornement de fin de carnet
```jsx
<span style={{ fontSize:8, letterSpacing:4, color:'rgba(212,168,83,0.2)', fontFamily:FONT_ITALIC, fontStyle:'italic' }}>· fin du carnet ·</span>
```

---

### 3. CollectionsView — `mc-collections.jsx`

#### Category grid cards
- `borderRadius: 28` → garder
- Border: `rgba(229,193,126,0.3)` → **`rgba(212,168,83,0.25)`**
- Nom de catégorie: `fontSize: 18` → **`20`**, ajouter `fontFamily: FONT_ITALIC, fontStyle: 'italic'`
- Badge pépites: `fontFamily: FONT_ITALIC, fontStyle: 'italic'`

#### Collection detail — Vue compact (ranking rows)
Remplacer la vue podium/champion par des **rangées compactes** (hauteur 88px) :

```jsx
// Chaque rangée de ranking
<div style={{ height:88, borderRadius:20, overflow:'hidden', position:'relative', border:`1px solid ${rank===1 ? 'rgba(212,168,83,0.3)' : 'rgba(255,255,255,0.08)'}` }}>
  <img src={visit.image} style={{ position:'absolute', inset:0, width:'100%', height:'100%', objectFit:'cover', opacity: rank===1 ? 0.65 : 0.5 }} />
  <div style={{ position:'absolute', inset:0, background:'linear-gradient(to right, rgba(12,9,6,0.82), rgba(12,9,6,0.3))' }} />
  <div style={{ position:'relative', zIndex:1, height:'100%', display:'flex', alignItems:'center', gap:14, padding:'0 20px' }}>
    <span style={{ fontFamily:FONT_ITALIC, fontSize:48, fontStyle:'italic', fontWeight:700, color: rank===1 ? GOLD : 'rgba(255,255,255,0.35)', lineHeight:1 }}>{rank}</span>
    <div style={{ flex:1 }}>
      <div style={{ fontFamily:FONT_ITALIC, fontSize:20, fontStyle:'italic', fontWeight:700, color:'white' }}>{resto.name}</div>
      <div style={{ fontSize:8, fontFamily:FONT_UI, fontWeight:600, textTransform:'uppercase', letterSpacing:2, color:'rgba(255,255,255,0.3)', marginTop:4 }}>{resto.address}</div>
    </div>
  </div>
</div>
```

#### Ghost backdrop text
```jsx
// Texte fantôme derrière le titre de collection
<div style={{ position:'absolute', top:-14, left:-8, fontSize:90, fontFamily:FONT_ITALIC, fontStyle:'italic', fontWeight:700, color:'rgba(212,168,83,0.045)', letterSpacing:-3, lineHeight:'90px', textTransform:'uppercase', userSelect:'none' }}>
  {selectedCategory}
</div>
```

---

### 4. AddRestaurantModal — `mc-modals.jsx`

#### Ordre des sections (à réordonner)
Le formulaire réel suit cet ordre :
1. **Établissement** (nom)
2. **Cuisine** (picker)
3. **Localisation** (adresse)
4. **Votre Verdict** (étoiles)
5. **Photos** ← **NOUVELLE SECTION À AJOUTER**
6. **+ Ajouter l'assiette mémorable** (dépliable)
7. **Note sur l'expérience** (textarea)
8. **Sceller dans le carnet** (CTA)

#### Section Photos (nouvelle — à implémenter)

Ajouter dans `EMPTY_RESTO` dans `mc-app.jsx` :
```js
const EMPTY_RESTO = { 
  name: '', type: '', address: '', stars: 0, description: '', 
  menu: { entree: [], plat: [], dessert: [], cocktail: [] }, 
  image: '', 
  photos: []  // ← déjà présent, maintenant exposé dans l'UI
};
```

Ajouter dans `mc-modals.jsx`, section Photos :
```jsx
{/* ── Section Photos ── */}
<SectionDivider label="Photos" />
<div style={{ marginBottom:20 }}>
  <div style={{ display:'flex', gap:10, flexWrap:'wrap' }}>
    {/* Slots photos existantes */}
    {(newResto.photos || []).map((photo, idx) => (
      <div key={idx} style={{ width:88, height:88, borderRadius:18, overflow:'hidden', position:'relative', border:`1px solid rgba(212,168,83,0.2)` }}>
        <img src={photo.url} style={{ width:'100%', height:'100%', objectFit:'cover' }} alt="" />
        <div 
          onClick={() => {
            const updated = [...(newResto.photos || [])];
            updated.splice(idx, 1);
            onRestoChange({ ...newResto, photos: updated });
          }}
          style={{ position:'absolute', top:5, right:5, width:20, height:20, borderRadius:99, background:'rgba(12,9,6,0.8)', border:'1px solid rgba(255,255,255,0.15)', display:'flex', alignItems:'center', justifyContent:'center', cursor:'pointer' }}
        >
          <X size={10} color="rgba(255,255,255,0.8)" />
        </div>
      </div>
    ))}
    
    {/* Slot ajout */}
    {(newResto.photos || []).length < 4 && (
      <div 
        onClick={() => {
          // Ouvrir l'input URL
          const url = window.prompt('URL de la photo :');
          if (url) onRestoChange({ ...newResto, photos: [...(newResto.photos||[]), { url, caption:'' }] });
        }}
        style={{ width:88, height:88, borderRadius:18, border:'1.5px dashed rgba(212,168,83,0.2)', background:'rgba(255,255,255,0.025)', display:'flex', flexDirection:'column', alignItems:'center', justifyContent:'center', gap:6, cursor:'pointer' }}
      >
        <ImagePlus size={22} color="rgba(255,255,255,0.25)" />
        <span style={{ fontSize:8, fontFamily:FONT_UI, fontWeight:700, textTransform:'uppercase', letterSpacing:1.5, color:'rgba(255,255,255,0.2)' }}>Ajouter</span>
      </div>
    )}
  </div>
</div>
```

> Note: `FONT_UI` doit être disponible via `window.FONT_UI` (exporté depuis mc-data.js)

#### Titre de la modale
```jsx
// Changer "Nouvelle pépite" → "Archivage" quand c'est un nouveau restaurant
const titleText = isEditMode ? 'Modifier la pépite' : restaurant ? restaurant.name : 'Archivage';
```

---

### 5. DiscoveryView — `mc-discovery.jsx`

#### Header
```jsx
<div style={{ fontFamily:FONT_ITALIC, fontSize:38, fontStyle:'italic', fontWeight:700, color:'white', lineHeight:'42px', marginBottom:4 }}>Mes Envies</div>
```

#### Discovery cards
- `borderRadius: 28` → garder
- Border: `rgba(255,255,255,0.07)` → garder
- Nom: `fontSize: 22` → **`26`**, ajouter `fontFamily: FONT_ITALIC, fontStyle: 'italic'`
- Type label: `letterSpacing: 3` → garder, couleur `GOLD`

---

### 6. RestaurantDetailModal — `mc-modals.jsx`

#### Hero gradient
```jsx
// Avant
background: 'linear-gradient(to bottom, rgba(0,0,0,0.1) 0%, rgba(0,0,0,0.3) 50%, #0A0A0A 100%)'
// Après
background: 'linear-gradient(to bottom, rgba(12,9,6,0.2) 0%, rgba(12,9,6,0.3) 50%, #0C0906 100%)'
```

#### Nom du restaurant
```jsx
fontSize: 32 → 40
```

#### Affichage photos dans la timeline
Si `visit.photos` contient des photos, les afficher en grille 3 colonnes avant la description :
```jsx
{visit.photos?.length > 0 && (
  <div style={{ display:'grid', gridTemplateColumns:'1fr 1fr 1fr', gap:8, marginBottom:12 }}>
    {visit.photos.map((p, i) => (
      <div key={i} style={{ aspectRatio:'1', borderRadius:12, overflow:'hidden' }}>
        <img src={p.url} style={{ width:'100%', height:'100%', objectFit:'cover' }} alt="" />
      </div>
    ))}
  </div>
)}
```

---

### 7. ManageCategoriesModal — `mc-modals.jsx`

#### Image slot pour chaque catégorie
Le screenshot montre que chaque collection a une **miniature image**. Le composant existant a déjà `cat.image` dans les données. S'assurer que la logique d'affichage thumbnail est active :

```jsx
// Déjà présent, vérifier que cat.image s'affiche correctement
{cat.image ? (
  <img src={cat.image} style={{ width:48, height:48, borderRadius:16, objectFit:'cover' }} alt="" />
) : (
  <div style={{ width:48, height:48, borderRadius:16, background:'rgba(255,255,255,0.05)', border:'1px dashed rgba(255,255,255,0.15)', display:'flex', alignItems:'center', justifyContent:'center' }}>
    <ImagePlus size={18} color="rgba(255,255,255,0.2)" />
  </div>
)}
```

Ajouter un **slot image** dans le formulaire "Nouvelle collection" :
```jsx
<div style={{ display:'flex', gap:10, alignItems:'center' }}>
  {/* Image picker slot */}
  <div style={{ width:46, height:46, borderRadius:14, border:'1.5px dashed rgba(255,255,255,0.15)', background:'rgba(255,255,255,0.03)', display:'flex', alignItems:'center', justifyContent:'center', flexShrink:0, cursor:'pointer' }}
    onClick={() => { const url = window.prompt('URL image :'); /* set image */ }}>
    <ImagePlus size={18} color="rgba(255,255,255,0.2)" />
  </div>
  <input type="text" ... /> {/* champ nom existant */}
  <button ... /> {/* bouton + existant */}
</div>
```

---

## Interactions & Animations

### Micro-interaction Pressable (déjà présente)
Le composant `Pressable` dans `mc-common.jsx` gère déjà `scale(0.97)` au press. Garder tel quel.

### Transitions modales
- ModalSheet : `animation: 'slideUp 0.35s cubic-bezier(0.16,1,0.3,1)'` → garder
- ManageCategoriesModal : `animation: 'slideUp 0.3s ease'` → garder

### Barre de progression niveau (HomeView)
```jsx
// Transition déjà présente, garder :
transition: 'width 0.95s cubic-bezier(0.16,1,0.3,1)'
```

---

## Ordre d'implémentation recommandé

1. **`mc-data.js`** — Changer les 4 tokens (GOLD, DARK, SHEET_BG, FONT_ITALIC) + ajouter FONT_UI
2. **`Mon Carnet.html`** — Ajouter le Google Fonts import, mettre à jour les labels nav dans le Tweaks panel
3. **`mc-nav.jsx`** — Mettre à jour les labels TABS + appliquer FONT_UI
4. **`mc-common.jsx`** — Appliquer FONT_UI sur labels, ajuster ModalSheet border-radius
5. **`mc-home.jsx`** — Stats hairline, hero gradient, section rules
6. **`mc-collections.jsx`** — Ranking rows compact, ghost backdrop, typo
7. **`mc-modals.jsx`** — Section photos, titre "Archivage", hero gradient, image catégories
8. **`mc-discovery.jsx`** — Typo + taille des noms

---

## Assets

- **Images restaurants** : Unsplash (déjà intégrées via URLs dans les données seed)
- **Icônes** : Lucide React (déjà utilisé via CDN `window.LucideReact`)
- **Fonts** : Google Fonts (Cormorant Garamond + DM Sans) — à ajouter

---

## Fichiers de référence inclus dans ce package

| Fichier | Description |
|---|---|
| `Mon Carnet Storyboard.html` | Storyboard complet — 14 écrans haute-fidélité |
| `Mon Carnet.html` | Prototype live interactif (état actuel, avant redesign) |
| `mc-*.jsx / mc-data.js` | Composants source de l'application |

Ouvrir `Mon Carnet Storyboard.html` dans un navigateur pour visualiser tous les écrans côte à côte avec pan/zoom.

---

## Comment utiliser avec Claude Code dans VS Code

1. Ouvrir le dossier du projet dans VS Code
2. Ouvrir Claude Code (extension ou terminal)
3. Dire à Claude Code : *"Applique le redesign documenté dans `design_handoff_mon_carnet/README.md` au codebase existant, en commençant par `mc-data.js`"*
4. Procéder fichier par fichier selon l'ordre recommandé ci-dessus
5. Tester dans le navigateur après chaque fichier

> Le storyboard `Mon Carnet Storyboard.html` est votre référence visuelle — ouvrez-le en parallèle pendant l'implémentation pour comparer.
