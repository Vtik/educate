import type { Exercise } from '../../core/exercise';
import { Board } from './Board';
import { type ColumnProblem, generate, generateSubtraction } from './logic';
import { frAddition } from './strings.fr';

export const addition: Exercise<ColumnProblem> = {
  id: 'addition',
  title: frAddition.title,
  category: 'maths',
  icon: '➕',
  generate,
  Board,
};

export const subtraction: Exercise<ColumnProblem> = {
  id: 'subtraction',
  title: frAddition.titleSub,
  category: 'maths',
  icon: '➖',
  generate: generateSubtraction,
  Board,
};
