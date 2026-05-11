export const timeAgo = (dateStr) => {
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
};

export const formatMonthYear = (dateStr) => {
  return new Date(dateStr).toLocaleDateString('fr-FR', { month: 'long', year: 'numeric' });
};

export const ordinalVisit = (n) => n === 1 ? '1ère visite' : `${n}ème visite`;

export const latestVisit = (restaurant) => restaurant.visits?.[restaurant.visits.length - 1] || {};
