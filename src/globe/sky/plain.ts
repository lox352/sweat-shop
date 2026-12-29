/** Letters that are not another with an accent on it, as they are typed without the key for them. */
const typed: Record<string, string> = { ł: "l", ø: "o", ı: "i", đ: "d", ð: "d", þ: "th", ß: "ss", æ: "ae", œ: "oe", ə: "e", ħ: "h", ŋ: "ng" };
const letters = new RegExp(`[${Object.keys(typed).join("")}]`, "g");

/**
 * A name as it is looked for: without accents or capitals, or the marks that
 * are left out or typed another way as often as not. "Lodz" finds Łódź, and
 * "Kings Lynn" and "King’s Lynn" both find King's Lynn.
 */
export const plain = (words: string): string => {
  const lower = words.toLowerCase();
  if (/^[a-z]+(?: [a-z]+)*$/.test(lower) && !/\bsaint\b/.test(lower)) return lower;
  return lower
    .normalize("NFD")
    .replace(/\p{M}/gu, "")
    .replace(letters, (letter) => typed[letter])
    .replace(/['’‘ʻʼ`´.]/g, "")
    .replace(/[\s,()/–-]+/g, " ")
    .trim()
    .replace(/\bsaint\b/g, "st");
};
