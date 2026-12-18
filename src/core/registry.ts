import type { Exercise } from './exercise';
import { clock, oddOneOut } from '../exercises/choiceGames';
import {
  determiner, fillSentence, HAS_IMAGES, letterCount, matchImage, memoryImages, mysteryWord, oddImage, oddWord, rhyme, sentenceOrder, sortImages, wordCategory,
} from '../exercises/wordGames';
import { robot, whereIs } from '../exercises/logicGames';
import { memory } from '../exercises/memory';
import {
  calendar, cents, euroCents, hundredsTensUnits, lengths, monthsOrder, splitNumber, timeUnits, unitChoice, weekDays,
} from '../exercises/measureGames';
import { counting, doubleHalf, fillBlank, missingLetter, money, sequence } from '../exercises/quizGames';
import { alphabet, compare, compose, decompose, ordering, syllables, unscramble } from '../exercises/slotGames';
import { caseMatch, colorsShapes, gender, parity, plural } from '../exercises/sortGames';
import { spelling } from '../exercises/spelling';
import { sudoku } from '../exercises/sudoku';
import { symmetry } from '../exercises/symmetry';
import { additionTable, multiplicationTable, subtractionTable } from '../exercises/tables';
import { addition, subtraction } from '../exercises/verticalAddition';

// To add an exercise: implement `Exercise` (or reuse a generic board from core/boards) and add it here.
// Menu order = this order, grouped by category.
// eslint-disable-next-line @typescript-eslint/no-explicit-any
export const exercises: Exercise<any>[] = [
  // maths
  addition,
  subtraction,
  additionTable,
  subtractionTable,
  multiplicationTable,
  fillBlank,
  counting,
  sequence,
  doubleHalf,
  money,
  parity,
  compare,
  compose,
  decompose,
  ordering,
  clock,
  hundredsTensUnits,
  splitNumber,
  // measures
  weekDays,
  monthsOrder,
  calendar,
  timeUnits,
  lengths,
  unitChoice,
  euroCents,
  cents,
  // letters
  spelling,
  missingLetter,
  unscramble,
  syllables,
  alphabet,
  caseMatch,
  gender,
  plural,
  rhyme,
  fillSentence,
  determiner,
  sentenceOrder,
  wordCategory,
  letterCount,
  ...(HAS_IMAGES ? [matchImage] : []), // picture games: only once images exist in data/images
  // logic
  memory,
  oddOneOut,
  oddWord,
  robot,
  whereIs,
  sudoku,
  symmetry,
  ...(HAS_IMAGES ? [memoryImages, oddImage, sortImages, mysteryWord] : []),
  colorsShapes,
];
