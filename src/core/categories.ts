/** Top-level cards of the menu, in this order. Each exercise declares the `id` of its category. */
export const categories = [
  { id: 'calc', icon: '🧮', label: 'Calcul', color: '#d0ebff' },
  { id: 'numbers', icon: '🔢', label: 'Nombres', color: '#c5f6fa' },
  { id: 'time', icon: '🕒', label: 'Le temps', color: '#fff3bf' },
  { id: 'measures', icon: '📏', label: 'Mesures et monnaie', color: '#ffe8cc' },
  { id: 'letters', icon: '🔤', label: 'Lettres', color: '#ffe3e3' },
  { id: 'words', icon: '📖', label: 'Mots et phrases', color: '#fcc2d7' },
  { id: 'images', icon: '🖼️', label: 'Images', color: '#eebefa' },
  { id: 'arabic', icon: '🌙', label: 'Arabe', color: '#e5dbff' },
  { id: 'pronunciation', icon: '🗣️', label: 'Prononciation arabe', color: '#ffd8a8' },
  { id: 'logic', icon: '🧩', label: 'Logique', color: '#d3f9d8' },
] as const;

export type CategoryId = (typeof categories)[number]['id'];