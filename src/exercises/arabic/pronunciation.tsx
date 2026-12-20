import { AudioButton } from '../../core/AudioButton';
import { MemoryBoard, type MemoryProblem } from '../../core/boards/MemoryBoard';
import type { Difficulty, Exercise } from '../../core/exercise';
import { pick, sample, shuffle } from '../../core/random';
import { choice, withOptions } from '../choiceGames';
import { pool } from './letters';
import { SoundBoard, SoundTableBoard, type SoundProblem, type SoundTableProblem } from './SoundBoards';
import { SpellBoard, type ArabicSpell } from './SpellBoard';
import { otherLetters, SYLLABLES, syllablesFor, VOWELS, wrongSyllables, type Syllable } from './syllables';

/** Pronunciation games built on data/audio_ar/lettres: every letter said with fatha, damma and kasra. */
const WRONG: Record<Difficulty, number> = { easy: 2, medium: 3, hard: 4 };
const hear = (s: Syllable) => <AudioButton src={s.audio} />;

export const soundLetter = choice('soundLetter', 'Quelle lettre entends-tu ?', '🔊', 'pronunciation', (d) => {
  const target = pick(syllablesFor(d));
  const letters = pool(d).map((l) => l.letter);
  return {
    ...withOptions('Écoute et choisis la lettre', target.letter, otherLetters(target.letter, letters, WRONG[d], d === 'hard'), hear(target)),
    arabic: true,
  };
});

export const soundVowel = choice('soundVowel', 'Quelle voyelle entends-tu ?', '🎵', 'pronunciation', (d) => {
  const target = pick(syllablesFor(d));
  const others = SYLLABLES.filter((s) => s.letter === target.letter && s !== target);
  return { ...withOptions('Écoute : quelle voyelle ?', target.text, others.map((s) => s.text), hear(target)), arabic: true };
});

/** The mark alone, drawn on a tatweel so it stays visible whatever the letter. */
const markKey = (mark: string) => '\u0640' + mark;

export const soundMark = choice('soundMark', 'Quel diacritique entends-tu ?', '🔣', 'pronunciation', (d) => {
  const target = pick(syllablesFor(d));
  return {
    ...withOptions('Écoute : quel diacritique entends-tu ?', markKey(target.mark), VOWELS.filter((m) => m !== target.mark).map(markKey), hear(target)),
    arabic: 'marks',
  };
});

export const soundSyllable = choice('soundSyllable', 'Quelle syllabe entends-tu ?', '🎯', 'pronunciation', (d) => {
  const target = pick(syllablesFor(d));
  return {
    ...withOptions('Écoute et choisis la syllabe', target.text, wrongSyllables(target, d, WRONG[d]).map((s) => s.text), hear(target)),
    arabic: true,
  };
});

export const syllableDictation: Exercise<ArabicSpell> = {
  id: 'syllableDictation',
  title: 'Dictée de syllabes',
  category: 'pronunciation',
  icon: '✏️',
  generate: (d) => {
    const s = pick(syllablesFor(d));
    return { word: s.text, fr: '', audio: s.audio, listen: true, prompt: 'Écoute et écris la syllabe en arabe' };
  },
  Board: SpellBoard,
};

export const findSound: Exercise<SoundProblem> = {
  id: 'findSound',
  title: 'Trouve le bon son',
  category: 'pronunciation',
  icon: '🔍',
  generate: (d) => {
    const target = pick(syllablesFor(d));
    const all = shuffle([target, ...wrongSyllables(target, d, d === 'hard' ? 3 : 2)]);
    return { prompt: 'Écoute les sons : lequel est celui-ci ?', text: target.text, sounds: all.map((s) => s.audio), answer: all.indexOf(target) };
  },
  Board: SoundBoard,
};

export const soundMemory: Exercise<MemoryProblem> = {
  id: 'soundMemory',
  title: 'Mémoire des sons',
  category: 'pronunciation',
  icon: '🃏',
  Board: MemoryBoard,
  generate: (d) => ({
    prompt: 'Retrouve chaque syllabe et son son',
    cards: shuffle(
      sample(syllablesFor(d), d === 'easy' ? 3 : d === 'medium' ? 4 : 6).flatMap((s) => [
        { pair: s.text, label: s.text },
        { pair: s.text, label: '🔊', audio: s.audio },
      ]),
    ),
  }),
};

export const soundTable: Exercise<SoundTableProblem> = {
  id: 'soundTable',
  title: 'Le tableau des sons',
  category: 'pronunciation',
  icon: '🗂️',
  reference: true,
  generate: (d) => ({ syllables: syllablesFor(d) }),
  Board: SoundTableBoard,
};
