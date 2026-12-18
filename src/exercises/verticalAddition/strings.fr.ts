export const frAddition = {
  title: 'Addition posée',
  titleSub: 'Soustraction posée',
  columns: ['unités', 'dizaines', 'centaines', 'milliers'],
  headers: ['Unités', 'Dizaines', 'Centaines', 'Milliers'],
  carry: 'Retenue',
  prompt: (column: string) => `Calcule les ${column}`,
} as const;
