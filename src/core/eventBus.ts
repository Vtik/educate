type Handler = () => void;

/**
 * Tiny event emitter. Deliberately not Phaser's: importing Phaser here would pull the whole engine
 * into the main bundle, and it is only needed once a game screen is opened (see PlayScreen).
 */
export class Bus {
  private handlers = new Map<string, Set<Handler>>();

  on(event: string, fn: Handler) {
    this.handlers.set(event, (this.handlers.get(event) ?? new Set()).add(fn));
  }

  off(event: string, fn: Handler) {
    this.handlers.get(event)?.delete(fn);
  }

  emit(event: string) {
    this.handlers.get(event)?.forEach((fn) => fn());
  }
}

/** Shared channel between React (exercise boards) and Phaser (effects layer). */
export const bus = new Bus();

export const Events = {
  /** One step of a problem was answered correctly (e.g. a column, a letter). */
  StepSolved: 'step-solved',
  /** A wrong answer was given. */
  WrongAnswer: 'wrong-answer',
  /** The whole problem is finished. */
  ProblemSolved: 'problem-solved',
} as const;
