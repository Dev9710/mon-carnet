# CLAUDE.md — Mon Carnet

Contexte de travail pour Claude Code. Ce fichier est lu automatiquement à chaque session.

---

## Projet

**Mon Carnet** — Application mobile de carnet gastronomique personnel.
Permet de sauvegarder des restaurants visités, des découvertes à tester, et de gérer des collections.

- **Plateforme** : Android (priorité), iOS secondaire
- **Orientation** : Portrait uniquement
- **Langue** : Français (UI et code)

---

## Stack technique

| Outil | Usage |
|---|---|
| React Native 0.76 + Expo 52 | Framework mobile |
| NativeWind 4 + Tailwind CSS 3 | Styles (classes utilitaires) |
| AsyncStorage | Persistance locale (pas de backend) |
| Lucide React Native | Icônes |
| Expo Image Picker | Sélection photos |
| Expo Haptics | Retours tactiles |
| Expo Linear Gradient | Dégradés |
| Playfair Display | Police décorative (titres italique) |
| Plus Jakarta Sans | Police principale (non utilisée activement) |

---

## Architecture

```
src/
├── components/
│   ├── common/       → composants réutilisables (Toast, StarRating, ShareCard…)
│   ├── modals/       → modales (Add, Detail, Category…)
│   ├── navigation/   → BottomNav
│   └── views/        → écrans principaux (HomeView, CollectionsView, DiscoveryView)
├── constants/
│   ├── theme.js      → couleurs, polices, emojis
│   └── data.js       → données initiales
├── screens/
│   └── MainScreen.jsx → orchestrateur central (état global, navigation)
└── utils/
    ├── storage.js    → lecture/écriture AsyncStorage
    └── date.js       → helpers dates
```

**Règle d'architecture** : l'état global vit dans `MainScreen.jsx`. Les views et modales reçoivent props et callbacks — elles ne gèrent pas leur propre persistance.

---

## Conventions de code

### Composants
- Fichiers `.jsx` (pas `.tsx`) — pas de TypeScript sur ce projet
- Nommage : `PascalCase` pour les composants, `camelCase` pour les fonctions
- Un composant par fichier
- `export default` en bas de fichier

### Styles (NativeWind)
- Utiliser les classes Tailwind en priorité via `className`
- `StyleSheet.create()` uniquement pour les styles dynamiques ou les animations
- Ne jamais mélanger `style={}` inline et `className` sur le même élément sans raison
- Couleurs du thème à utiliser : `gold` (#E5C17E) et `dark` (#0A0A0A) — définies dans `tailwind.config.js` et `src/constants/theme.js`

### Couleurs
- Fond principal : `#0A0A0A` (noir profond)
- Accent : `#E5C17E` (or chaud)
- Texte principal : blanc / blanc/80 / blanc/60
- Ne pas introduire de nouvelles couleurs sans les ajouter dans `theme.js` ET `tailwind.config.js`

### Polices
- Titres décoratifs : `PlayfairDisplay_400Regular_Italic` ou `PlayfairDisplay_700Bold_Italic`
- Importer via les constantes de `theme.js` : `FONTS.italic`, `FONTS.boldItalic`
- Ne pas appeler les noms de police directement en dur dans les composants

### Icônes
- Toujours utiliser `lucide-react-native`
- Taille par défaut : 20, couleur : or (`#E5C17E`) ou blanc selon contexte

### Haptics
- Ajouter un retour haptique sur toutes les actions utilisateur importantes (ajout, suppression, validation)
- `Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light)` pour les taps légers
- `Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success)` pour les confirmations

### Storage
- Toujours passer par les fonctions de `utils/storage.js` — ne jamais appeler AsyncStorage directement dans un composant
- Clés AsyncStorage préfixées : `carnet_*`

### Données
- Données initiales (seed) dans `src/constants/data.js`
- Structure restaurant : `{ name, type, address, stars, description, menu: { entree, plat, dessert, cocktail }, image, photos }`
- Structure discovery : `{ name, type, address, url }`

---

## Ce qu'il ne faut pas faire

- Ne pas introduire de navigation externe (React Navigation, Expo Router) — la navigation est gérée manuellement via `activeTab` dans `MainScreen`
- Ne pas ajouter de backend ou d'API — tout est local (AsyncStorage)
- Ne pas créer de fichiers de test sauf si explicitement demandé
- Ne pas modifier `app.json` sans validation préalable (impacte le build EAS)
- Ne pas utiliser `StyleSheet.absoluteFillObject` — préférer `className="absolute inset-0"`

---

## Commandes utiles

```bash
# Démarrer l'app
npx expo start

# Lancer sur Android (device ou émulateur)
npx expo run:android

# Build EAS
eas build --platform android --profile preview
```
