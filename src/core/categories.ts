export const categories = [
  { id: 'maths', icon: '🔢', label: 'Maths', color: '#d0ebff' },
  { id: 'measures', icon: '📏', label: 'Mesures', color: '#fff3bf' },
  { id: 'letters', icon: '🔤', label: 'Lettres', color: '#ffe3e3' },
  { id: 'logic', icon: '🧩', label: 'Logique', color: '#d3f9d8' },
] as const;

export type CategoryId = (typeof categories)[number]['id'];
