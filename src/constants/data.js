export const INITIAL_RESTAURANTS = [
  {
    id: 1,
    name: "Septime",
    type: "Gastronomique",
    address: "80 Rue de Charonne, 75011 Paris",
    ranking: 1,
    visits: [
      {
        id: 'v1',
        date: '2025-10-15T20:00:00.000Z',
        stars: 5,
        description: "Une cuisine d'auteur brute et élégante. Le homard bleu est inoubliable.",
        menu: { entree: [], plat: [{ text: "Canard de Challans rôti", emoji: "❤️" }], dessert: [], cocktail: [] },
        photos: [],
        image: "https://images.unsplash.com/photo-1559339352-11d035aa65de?auto=format&fit=crop&q=80&w=1000",
      }
    ],
  },
  {
    id: 2,
    name: "Ciro's",
    type: "Italien",
    address: "Promenade des Planches, 14800 Deauville",
    ranking: 1,
    visits: [
      {
        id: 'v2',
        date: '2026-01-10T19:30:00.000Z',
        stars: 4,
        description: "Le temple de la pasta traditionnelle. Service attentionné.",
        menu: { entree: [{ text: "Burrata crémeuse", emoji: "🔥" }], plat: [], dessert: [], cocktail: [] },
        photos: [],
        image: "https://images.unsplash.com/photo-1541544741938-0af808871cc0?auto=format&fit=crop&q=80&w=1000",
      }
    ],
  },
];

export const INITIAL_DISCOVERIES = [
  {
    id: 'd1',
    name: "Plénitude",
    type: "Gastronomique",
    url: "https://www.instagram.com/chefarnauddonckele/",
    address: "8 Quai du Louvre, 75001 Paris",
  },
];

export const INITIAL_CATEGORIES = [
  { id: '1', name: "Gastronomique", image: "https://images.unsplash.com/photo-1504674900247-0877df9cc836?auto=format&fit=crop&q=80&w=600" },
  { id: '2', name: "Italien", image: "https://images.unsplash.com/photo-1498579127080-c8946683e354?auto=format&fit=crop&q=80&w=600" },
  { id: '3', name: "Japonais", image: "https://images.unsplash.com/photo-1579871494447-9811cf80d66c?auto=format&fit=crop&q=80&w=600" },
  { id: '4', name: "Bistronomie", image: "https://images.unsplash.com/photo-1559339352-11d035aa65de?auto=format&fit=crop&q=80&w=1000" },
];
