'use strict';

const GOLD = '#D4A853';
const DARK = '#0C0906';
const SHEET_BG = '#110C07';
const FONT_ITALIC = "'Cormorant Garamond', Georgia, serif";
const FONT_UI = "'DM Sans', sans-serif";

function timeAgo(dateStr) {
  const date = new Date(dateStr);
  const now = new Date();
  const diffDays = Math.floor((now - date) / (1000 * 60 * 60 * 24));
  if (diffDays === 0) return "aujourd'hui";
  if (diffDays === 1) return 'hier';
  if (diffDays < 7) return `il y a ${diffDays} j`;
  if (diffDays < 30) return `il y a ${Math.floor(diffDays / 7)} sem.`;
  if (diffDays < 365) return `il y a ${Math.floor(diffDays / 30)} mois`;
  const y = Math.floor(diffDays / 365);
  return `il y a ${y} an${y > 1 ? 's' : ''}`;
}

function formatMonthYear(dateStr) {
  return new Date(dateStr).toLocaleDateString('fr-FR', { month: 'long', year: 'numeric' });
}

function ordinalVisit(n) { return n === 1 ? '1ère visite' : `${n}ème visite`; }

function latestVisit(restaurant) {
  return restaurant.visits?.[restaurant.visits.length - 1] || {};
}

function getLevel(total) {
  const LEVELS = [
    { label: 'Curieux', min: 1, next: 6 },
    { label: 'Explorateur', min: 6, next: 16 },
    { label: 'Gastronome', min: 16, next: 31 },
    { label: 'Connaisseur', min: 31, next: 51 },
    { label: 'Grand Maître', min: 51, next: null },
  ];
  if (total === 0) return null;
  for (let i = LEVELS.length - 1; i >= 0; i--) {
    if (total >= LEVELS[i].min) {
      const lvl = LEVELS[i];
      const progress = lvl.next ? Math.min((total - lvl.min) / (lvl.next - lvl.min), 1) : 1;
      return { label: lvl.label, progress, toNext: lvl.next ? lvl.next - total : 0, isMax: !lvl.next };
    }
  }
  return null;
}

function getGreeting() {
  const h = new Date().getHours();
  if (h >= 5 && h < 12) return 'Bonjour';
  if (h >= 12 && h < 18) return 'Bon après-midi';
  if (h >= 18) return 'Bonsoir';
  return 'Bonne nuit';
}

const INITIAL_RESTAURANTS = [
  {
    id: 1, name: "Septime", type: "Gastronomique",
    address: "80 Rue de Charonne, 75011 Paris", ranking: 1,
    visits: [{
      id: 'v1', date: '2025-10-15T20:00:00.000Z', stars: 5,
      description: "Une cuisine d'auteur brute et élégante. Le homard bleu est inoubliable.",
      menu: { entree: [], plat: [{ text: "Canard de Challans rôti", emoji: "❤️" }], dessert: [], cocktail: [] },
      photos: [],
      image: "https://images.unsplash.com/photo-1559339352-11d035aa65de?auto=format&fit=crop&q=80&w=800",
    }],
  },
  {
    id: 2, name: "Ciro's", type: "Italien",
    address: "Promenade des Planches, 14800 Deauville", ranking: 1,
    visits: [{
      id: 'v2', date: '2026-01-10T19:30:00.000Z', stars: 4,
      description: "Le temple de la pasta traditionnelle. Service vraiment attentionné.",
      menu: { entree: [{ text: "Burrata crémeuse", emoji: "🔥" }], plat: [], dessert: [], cocktail: [] },
      photos: [],
      image: "https://images.unsplash.com/photo-1541544741938-0af808871cc0?auto=format&fit=crop&q=80&w=800",
    }],
  },
  {
    id: 3, name: "Kei", type: "Japonais",
    address: "5 Rue du Coq Héron, 75001 Paris", ranking: 1,
    visits: [{
      id: 'v3', date: '2026-02-20T19:00:00.000Z', stars: 5,
      description: "La fusion franco-japonaise à son apogée. Menu dégustation exceptionnel.",
      menu: {
        entree: [{ text: "Tataki Wagyu", emoji: "👑" }],
        plat: [{ text: "Homard breton", emoji: "❤️" }],
        dessert: [{ text: "Mochi matcha", emoji: "✨" }],
        cocktail: [],
      },
      photos: [],
      image: "https://images.unsplash.com/photo-1579871494447-9811cf80d66c?auto=format&fit=crop&q=80&w=800",
    }],
  },
  {
    id: 4, name: "Le Comptoir du Relais", type: "Bistronomie",
    address: "9 Carrefour de l'Odéon, 75006 Paris", ranking: 1,
    visits: [{
      id: 'v4', date: '2026-03-05T12:30:00.000Z', stars: 4,
      description: "Impossible de ne pas tomber amoureux du foie gras maison.",
      menu: { entree: [{ text: "Foie gras maison", emoji: "🔥" }], plat: [], dessert: [], cocktail: [] },
      photos: [],
      image: "https://images.unsplash.com/photo-1414235077428-338989a2e8c0?auto=format&fit=crop&q=80&w=800",
    }],
  },
];

const INITIAL_DISCOVERIES = [
  { id: 'd1', name: "Plénitude", type: "Gastronomique", url: "Instagram @chefarnauddonckele", address: "8 Quai du Louvre, 75001 Paris" },
  { id: 'd2', name: "Ōkan", type: "Japonais", url: "Le Fooding 2026", address: "5 Rue des Gravilliers, 75003 Paris" },
];

const INITIAL_CATEGORIES = [
  { id: '1', name: "Gastronomique", image: "https://images.unsplash.com/photo-1504674900247-0877df9cc836?auto=format&fit=crop&q=80&w=600" },
  { id: '2', name: "Italien", image: "https://images.unsplash.com/photo-1498579127080-c8946683e354?auto=format&fit=crop&q=80&w=600" },
  { id: '3', name: "Japonais", image: "https://images.unsplash.com/photo-1579871494447-9811cf80d66c?auto=format&fit=crop&q=80&w=600" },
  { id: '4', name: "Bistronomie", image: "https://images.unsplash.com/photo-1559339352-11d035aa65de?auto=format&fit=crop&q=80&w=600" },
];

Object.assign(window, {
  GOLD, DARK, SHEET_BG, FONT_ITALIC, FONT_UI,
  timeAgo, formatMonthYear, ordinalVisit, latestVisit,
  getLevel, getGreeting,
  INITIAL_RESTAURANTS, INITIAL_DISCOVERIES, INITIAL_CATEGORIES,
});
