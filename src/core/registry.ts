import type { Exercise } from './exercise';
import { arabicAlphabet, arabicDictation, arabicSpelling, arabicUnscramble } from '../exercises/arabic';
import { arabicListenFrench, arabicListenImage, arabicListenWord, HAS_AUDIO } from '../exercises/arabic/listen';
import { arabicColors, arabicDots, arabicFirstLetter, arabicForms, arabicLetterMemory, arabicLetterName } from '../exercises/arabic/learn';
import { findSound, soundLetter, soundMark, soundMemory, soundSyllable, soundTable, soundVowel, syllableDictation } from '../exercises/arabic/pronunciation';
import { HAS_SYLLABLES } from '../exercises/arabic/syllables';
import { blocks } from '../exercises/blocks';
import { clock, oddOneOut } from '../exercises/choiceGames';
import {
  determiner, fillSentence, HAS_IMAGES, letterCount, matchImage, memoryImages, mysteryWord, oddImage, oddWord, rhyme, sentenceOrder, sortImages, wordCategory,
} from '../exercises/wordGames';
import { patterns, robot, whereIs } from '../exercises/logicGames';
import { memory } from '../exercises/memory';
import {
  calendar, cents, euroCents, hundredsTensUnits, lengths, makeChange, moneySum, monthsOrder, splitNumber, timeUnits, unitChoice, weekDays,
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
// Menu order = this order. The card an exercise appears under is its `category` (see core/categories.ts);
// keep similar exercises next to each other.
// eslint-disable-next-line @typescript-eslint/no-explicit-any
export const exercises: Exercise<any>[] = [
  // calc: written and mental calculation
  addition,
  subtraction,
  additionTable,
  subtractionTable,
  multiplicationTable,
  fillBlank,
  doubleHalf,
  // numbers: counting, comparing, place value
  counting,
  sequence,
  ordering,
  compare,
  parity,
  compose,
  decompose,
  hundredsTensUnits,
  splitNumber,
  blocks,
  // time
  clock,
  weekDays,
  monthsOrder,
  calendar,
  timeUnits,
  // measures and money
  lengths,
  unitChoice,
  money,
  euroCents,
  cents,
  moneySum,
  makeChange,
  // letters
  alphabet,
  caseMatch,
  spelling,
  missingLetter,
  unscramble,
  letterCount,
  syllables,
  // words and sentences
  gender,
  determiner,
  plural,
  rhyme,
  fillSentence,
  sentenceOrder,
  wordCategory,
  // images: only once images exist in data/images
  ...(HAS_IMAGES ? [matchImage, mysteryWord, memoryImages, oddImage, sortImages] : []),
  // arabic
  arabicLetterMemory,
  arabicLetterName,
  arabicFirstLetter,
  arabicForms,
  arabicDots,
  arabicColors,
  ...(HAS_AUDIO ? [arabicListenImage, arabicListenWord, arabicListenFrench, arabicDictation] : []),
  arabicAlphabet,
  arabicSpelling,
  arabicUnscramble,
  // arabic pronunciation
  ...(HAS_SYLLABLES ? [soundTable, soundLetter, soundVowel, soundMark, soundSyllable, syllableDictation, findSound, soundMemory] : []),
  // logic
  oddOneOut,
  oddWord,
  colorsShapes,
  patterns,
  memory,
  robot,
  whereIs,
  sudoku,
  symmetry,
];