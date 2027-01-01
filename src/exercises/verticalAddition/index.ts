import type { Exercise } from '../../core/exercise';
import { Board } from './Board';
import { type ColumnSeries, generate, generateSubtraction, series } from './logic';
import { frAddition } from './strings.fr';

export const addition: Exercise<ColumnSeries> = {
  id: 'addition',
  title: frAddition.title,
  category: 'calc',
  icon: '➕',
  generate: series(generate),
  Board,
};

export const subtraction: Exercise<ColumnSeries> = {
  id: 'subtraction',
  title: frAddition.titleSub,
  category: 'calc',
  icon: '➖',
  generate: series(generateSubtraction),
  Board,
};
