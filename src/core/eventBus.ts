import Phaser from 'phaser';

/** Shared channel between React (exercise boards) and Phaser (effects layer). */
export const bus = new Phaser.Events.EventEmitter();

export const Events = {
  /** One step of a problem was answered correctly (e.g. a column, a letter). */
  StepSolved: 'step-solved',
  /** A wrong answer was given. */
  WrongAnswer: 'wrong-answer',
  /** The whole problem is finished. */
  ProblemSolved: 'problem-solved',
} as const;
