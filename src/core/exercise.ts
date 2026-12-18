import type Phaser from 'phaser';
import type { ComponentType } from 'react';
import type { CategoryId } from './categories';

export type Difficulty = 'easy' | 'medium' | 'hard';

export interface BoardProps<P> {
  problem: P;
  /** Emit Events.StepSolved / WrongAnswer / ProblemSolved on this bus. */
  bus: Phaser.Events.EventEmitter;
}

/**
 * Contract every exercise plugin implements.
 * The shell owns difficulty, scoring, the "next problem" button and the effects;
 * the plugin owns its rules and its board UI.
 */
export interface Exercise<P = unknown> {
  id: string;
  title: string;
  /** Top-level menu card this game appears under. */
  category: CategoryId;
  /** Emoji shown on the game card. */
  icon: string;
  generate(difficulty: Difficulty): P;
  Board: ComponentType<BoardProps<P>>;
}
