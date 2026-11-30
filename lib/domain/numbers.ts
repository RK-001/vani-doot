const DEVANAGARI_ZERO = 0x0966;
const KANNADA_ZERO = 0x0ce6;

const EN_ONES: Record<string, number> = {
  zero: 0, one: 1, two: 2, three: 3, four: 4, five: 5, six: 6, seven: 7, eight: 8, nine: 9,
  ten: 10, eleven: 11, twelve: 12, thirteen: 13, fourteen: 14, fifteen: 15, sixteen: 16,
  seventeen: 17, eighteen: 18, nineteen: 19,
};
const EN_TENS: Record<string, number> = {
  twenty: 20, thirty: 30, forty: 40, fifty: 50, sixty: 60, seventy: 70, eighty: 80, ninety: 90,
};

/** Converts Devanagari and Kannada digits to ASCII digits. */
export function normalizeDigits(text: string): string {
  return Array.from(text)
    .map((ch) => {
      const code = ch.codePointAt(0) ?? 0;
      if (code >= DEVANAGARI_ZERO && code <= DEVANAGARI_ZERO + 9) return String(code - DEVANAGARI_ZERO);
      if (code >= KANNADA_ZERO && code <= KANNADA_ZERO + 9) return String(code - KANNADA_ZERO);
      return ch;
    })
    .join("");
}

function englishWordNumbers(text: string): number[] {
  const words = text.toLowerCase().replace(/-/g, " ").split(/[^a-z]+/).filter(Boolean);
  const found: number[] = [];
  for (let i = 0; i < words.length; i++) {
    const w = words[i];
    if (w in EN_TENS) {
      const next = words[i + 1];
      if (next && next in EN_ONES && EN_ONES[next] > 0 && EN_ONES[next] < 10) {
        found.push(EN_TENS[w] + EN_ONES[next]);
        i++;
      } else {
        found.push(EN_TENS[w]);
      }
    } else if (w in EN_ONES) {
      found.push(EN_ONES[w]);
    }
  }
  return found;
}

/**
 * All number candidates in a text (digits in any supported script, plus English number words).
 * Used to cross-check what the AI understood, since a wrong Dindi number is the worst failure.
 */
export function extractNumberCandidates(text: string): number[] {
  const normalized = normalizeDigits(text);
  const digits = (normalized.match(/\d{1,4}/g) ?? []).map(Number);
  return Array.from(new Set([...digits, ...englishWordNumbers(normalized)]));
}
