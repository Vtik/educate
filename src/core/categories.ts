/** Top-level cards of the menu, in this order. Each exercise declares the `id` of its category. */
export const categories = [
  { id: 'calc', icon: '🧮', label: 'Calcul', color: '#e3ebf7' },
  { id: 'numbers', icon: '🔢', label: 'Nombres', color: '#dcedf0' },
  { id: 'time', icon: '🕒', label: 'Le temps', color: '#f6eecf' },
  { id: 'measures', icon: '📏', label: 'Mesures et monnaie', color: '#f5e6d6' },
  { id: 'letters', icon: '🔤', label: 'Lettres', color: '#f3e0de' },
  { id: 'words', icon: '📖', label: 'Mots et phrases', color: '#f1dde6' },
  { id: 'images', icon: '🖼️', label: 'Images', color: '#e9dff0' },
  { id: 'arabic', icon: '🌙', label: 'Arabe', color: '#e4e0f3' },
  { id: 'pronunciation', icon: '🗣️', label: 'Prononciation arabe', color: '#f3e3cf' },
  { id: 'logic', icon: '🧩', label: 'Logique', color: '#dcebdc' },
] as const;

export type CategoryId = (typeof categories)[number]['id'];