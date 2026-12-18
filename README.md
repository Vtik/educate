# Educate

Kid-friendly exercise framework (French UI) built with React, Vite and Phaser 3. React renders the exercise boards; a transparent Phaser layer draws the animations over the exercise through a shared event bus.

## Run

```bash
nvm use        # Node version from .nvmrc
npm install
npm run dev    # development server
npm run build  # type-check + production build
npm test       # logic tests
```

## Architecture

- `src/core/` is the generic shell: a two-level card menu (`categories.ts` → `CardMenu`), `PlayScreen` (one game with difficulty Facile / Moyen / Difficile and per-game correct/wrong counters via `useScore`), `eventBus` (shared `Phaser.Events.EventEmitter`), the `Exercise` contract, the registry, `random.ts` helpers, and the reusable `KeyPad` (`digits` or `letters`) and `useDragDrop` (Pointer Events, touch + mouse).
- `src/core/boards/` are generic boards. A game is mostly **a problem generator** that feeds one of them:
  - `QuizBoard`: type the answer on a key pad (questions with text before/after the answer, optional emoji).
  - `SlotBoard`: drag tiles into ordered slots (separators, labels, custom accept rule).
  - `SortBoard`: drag items into boxes.
  - `ChoiceBoard`: tap the right option (the visual can be any React node, e.g. a clock).
  - `MemoryBoard`: flip cards and find pairs.
- `src/phaser/EffectsScene.ts` is the effects layer, a transparent canvas that covers the board (`PhaserHost`). `step-solved` gives a star burst and `problem-solved` a random celebration (star shower, confetti, rainbow, fireworks, tappable balloons). `wrong-answer` shakes the board with a CSS animation (`PlayScreen`).
- `src/exercises/` are the games:
  - Maths: Addition / Soustraction posée (`verticalAddition/`), tables + − × (`tables.tsx`), Compléter le calcul, Compte les objets, Suite de nombres, Double et moitié, La monnaie (`quizGames.ts`), Pairs et impairs (`sortGames.ts`), Plus grand / plus petit, Compose / Décompose le nombre, Range les nombres (`slotGames.ts`), L'heure (`choiceGames.tsx`), Centaines / dizaines / unités et Décompose en c, d, u (`measureGames.ts`).
  - Mesures (`measureGames.ts`): Les jours de la semaine, Les mois de l'année, Avant / après, Jours / semaines / mois, Mètres et centimètres, Quelle unité ?, Euros et centimes, Les centimes.
  - Lettres: Épelle le mot (`spelling/`), Lettre manquante (`quizGames.ts`), Remets les lettres, Les syllabes, L'alphabet (`slotGames.ts`), Majuscule / minuscule, Un ou une, Singulier / pluriel (`sortGames.ts`), and from the word list (`wordGames.ts`): Les rimes, Complète la phrase, Le bon petit mot, Remets la phrase, Range par catégorie, Combien de lettres ?.
  - Logique: Mémoire (`memory.ts`), Trouve l'intrus (`choiceGames.tsx`), Le mot intrus (`wordGames.ts`), Guide le robot and Où est-il ? (`logicGames.ts`, the second on the generic `GridBoard`), Mini-sudoku (`sudoku/`), Symétrie (`symmetry/`), and the picture games (`wordGames.tsx`, only when `data/images` has pictures): Associe le mot à son image (Lettres), Mémoire des images, Trouve l'image intruse, Range les images, Quel est le mot caché ? (Logique), Couleurs et formes (`sortGames.ts`).

## Series mode

The "Mode série" card on the main page chains exercises: pick the level (easy by default), the number of exercises (5, 10, 20, 50 or 100) and which exercises may come up (by category or one by one), then play them one after the other. Each exercise comes up about equally often and never twice in a row. A summary ends the series, with the number of errors per exercise.
The series also remember the errors of the last 5 plays of each exercise (`localStorage`, key `educate.series.memory.v1`, code in `src/core/seriesMemory.ts`). An exercise with recent errors gets a slightly higher chance to come up: 25 % more per error, at most twice as often. An exercise skipped without being solved counts as one error. Clean plays push old errors out of the memory, so the extra chance fades by itself.
The options are saved in the browser (`localStorage`, key `educate.series.v1`) at each launch and pre-selected next time. Exercises added to the app later are ticked automatically. Code: `src/core/seriesSettings.ts` (options), `series.ts` (order), `SeriesSetup.tsx`, `SeriesScreen.tsx`.
## Words and images

The word games (Épelle le mot, Lettre manquante, Remets les lettres, Un ou une) read `data/words_fr.csv` (`mot;determinant;categorie;phrase`, UTF-8), parsed in `src/data/words.ts`.
Images are optional: drop `data/images/<n>.png` (or jpg, webp, svg, gif), where `<n>` is the line number in `words_fr.csv`. The header is line 1, so the first word is `2.png`. For a word listed in several categories, the image of any of its lines is used. Restart the dev server after adding files. Without an image, the game shows the example sentence with the word hidden.

Keep the full-size originals in `data/images-src/` (git-ignored, named `<n>.png`, `<n>.jpg`…) and run `npm run images`. It writes `data/images/<n>.webp`, longest side 400 px, quality 80 (about 20 to 40 KB each), and skips pictures that are already up to date. Another folder can be given: `npm run images -- <source> <output>`.

## Add an exercise

1. Pick the board that fits (or write a new `Board` component that emits events on the `bus` prop: `Events.StepSolved`, `Events.WrongAnswer`, `Events.ProblemSolved`).
2. Write a `generate(difficulty)` that returns that board's problem, and describe the game: `id`, `title`, `category`, `icon`.
   Example: a new typed game is one `quiz('id', 'Titre', '🎯', 'maths', (d) => ({ before: '2 + 2 =', answer: '4' }))` in `src/exercises/quizGames.ts`.
3. Add it to `src/core/registry.ts`. Categories (Maths, Mesures, Lettres, Logique) are listed in `src/core/categories.ts`.

## French text

UI strings of the shell live in `src/core/strings.fr.ts`; each game keeps its French text next to its code (`strings.fr.ts` in a folder, or at the top of the grouped game files). Spelling words are A-Z only, without accents.
