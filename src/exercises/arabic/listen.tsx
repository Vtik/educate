import { AudioButton } from '../../core/AudioButton';
import type { Difficulty } from '../../core/exercise';
import { splitLetters } from '../../core/arabic';
import { pick, sample, shuffle } from '../../core/random';
import { ARABIC_ENTRIES, type ArabicWord } from '../../data/words_ar';
import { choice, withOptions } from '../choiceGames';

/** Listening games: the spoken Arabic word of data/audio_ar is played, the child picks the picture, the written word or the French word. */
const HEARD = ARABIC_ENTRIES.filter((w) => w.audio);
/** Registered only once the audio folder holds enough files. */
export const HAS_AUDIO = HEARD.length >= 12;

const WRONG: Record<Difficulty, number> = { easy: 2, medium: 3, hard: 4 };
const sameCategory = (a: ArabicWord, b: ArabicWord) => a.category === b.category;
const sameFirstLetter = (a: ArabicWord, b: ArabicWord) => splitLetters(a.bare)[0] === splitLetters(b.bare)[0];

/** Wrong choices: any word at the easy level, look-alikes (same `alike` group) first when harder. */
const others = (target: ArabicWord, from: ArabicWord[], d: Difficulty, alike: (a: ArabicWord, b: ArabicWord) => boolean) => {
  const rest = from.filter((w) => w !== target);
  const near = d === 'easy' ? [] : rest.filter((w) => alike(target, w));
  return [...sample(near, WRONG[d]), ...sample(rest.filter((w) => !near.includes(w)), WRONG[d])].slice(0, WRONG[d]);
};

export const arabicListenImage = choice('arabicListenImage', "Écoute et trouve l'image", '👂', 'arabic', (d) => {
  const pool = HEARD.filter((w) => w.image);
  const target = pick(pool);
  const words = shuffle([target, ...others(target, pool, d, sameCategory)]);
  return {
    prompt: 'Écoute et choisis la bonne image',
    visual: <AudioButton src={target.audio!} />,
    options: words.map((w) => w.fr),
    images: words.map((w) => w.image),
    answer: words.indexOf(target),
  };
});

export const arabicListenWord = choice('arabicListenWord', 'Écoute et trouve le mot', '🔉', 'arabic', (d) => {
  const pool = HEARD.filter((w) => !/\s/.test(w.word));
  const target = pick(pool);
  return {
    ...withOptions(
      'Écoute et choisis le mot écrit',
      target.word,
      others(target, pool, d, sameFirstLetter).map((w) => w.word),
      <AudioButton src={target.audio!} />,
    ),
    arabic: true,
  };
});

export const arabicListenFrench = choice('arabicListenFrench', 'Écoute et traduis', '🗣️', 'arabic', (d) => {
  const target = pick(HEARD);
  return withOptions(
    'Écoute : que veut dire ce mot ?',
    target.fr,
    others(target, HEARD, d, sameCategory).map((w) => w.fr),
    <AudioButton src={target.audio!} />,
  );
});
