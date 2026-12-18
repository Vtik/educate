import type { Exercise } from '../../core/exercise';
import { Board } from './Board';
import { frSpelling } from './strings.fr';
import { TYPED_WORDS, type Word } from './words';

export const spelling: Exercise<Word> = {
  id: 'spelling',
  title: frSpelling.title,
  category: 'letters',
  icon: '🔤',
  generate: (difficulty) => {
    const list = TYPED_WORDS[difficulty];
    return list[Math.floor(Math.random() * list.length)];
  },
  Board,
};
