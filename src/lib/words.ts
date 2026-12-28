const WORDS = "Zero One Two Three Four Five Six Seven Eight Nine Ten Eleven Twelve Thirteen Fourteen Fifteen Sixteen Seventeen Eighteen Nineteen Twenty".split(" ");

// A count that begins a sentence: a word up to twenty, digits from there on.
export const countWord = (count: number): string => WORDS[count] ?? String(count);
