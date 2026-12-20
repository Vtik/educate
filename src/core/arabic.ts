/** Arabic letters in alphabetical order, then the other letter forms found in words. */
export const ARABIC_ALPHABET = [...'ابتثجحخدذرزسشصضطظعغفقكلمنهوي'];
const ARABIC_FORMS = [...'ءأإآؤئةى'];

/** fatha, damma, kasra, sukun, shadda, then the three tanwin. */
export const ARABIC_MARKS = ['\u064E', '\u064F', '\u0650', '\u0652', '\u0651', '\u064B', '\u064C', '\u064D'];

export const ARABIC_KEYS = [...ARABIC_ALPHABET, ...ARABIC_FORMS];

/** A letter with its diacritics is one unit: "بَ" is one cell, not two. */
export const splitLetters = (word: string): string[] => word.normalize('NFC').match(/\p{L}\p{M}*/gu) ?? [];

export const stripMarks = (word: string): string => word.replace(/\p{M}/gu, '');
