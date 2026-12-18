import type { Exercise } from '../../core/exercise';
import { sample } from '../../core/random';
import { Board, type SudokuProblem } from './Board';
import { makePuzzle } from './logic';

const EMOJIS = ['🍎', '🍌', '🍇', '🍓', '🐱', '🐶', '🐸', '⭐', '🚗', '🌸'];
const BLANKS = { easy: 6, medium: 8, hard: 10 }; // easy: 10 cells out of 16 are given

/** Easy uses pictures, medium and hard use digits. */
export const sudoku: Exercise<SudokuProblem> = {
  id: 'sudoku',
  title: 'Mini-sudoku',
  category: 'logic',
  icon: '4️⃣',
  Board,
  generate: (d) => {
    const symbols = d === 'easy' ? sample(EMOJIS, 4) : ['1', '2', '3', '4'];
    const { puzzle, solution } = makePuzzle(BLANKS[d]);
    return {
      prompt: `Chaque ligne, chaque colonne et chaque carré contient ${d === 'easy' ? 'chaque image' : 'chaque chiffre'} une seule fois`,
      puzzle,
      full: solution,
      symbols,
    };
  },
};
