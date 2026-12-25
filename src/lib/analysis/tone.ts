import type { Story, Tone, ToneReading } from "../types";

/** 2 is strong wording, 1 is mild. Tuned for news, where "arrest" or "relief" sets the tone more than adjectives do. */
const STRONG_NEGATIVE = "dead death deaths die died dies kill killed killing kills murder murdered murders rape raped fatal tragedy tragic massacre terror terrorist blast explosion suicide stampede collapse collapsed collapses";
const MILD_NEGATIVE = "accident accidents accused alleged allegedly anger angry arrest arrested arrests assault assaulted attack attacked attacks bail ban banned blaze burnt chaos clash clashes complaint complaints concern concerns condemn condemned corruption crash crashed crashes crime crisis damage damaged danger dangerous delay delayed delays denied dispute drown drowned epidemic extortion fail failed fails failure fake fear fears fine fined fire flood flooded floods fraud guilty harassment hazardous hit hurt illegal injured injuries injury jailed kidnapped lapse lapses layoffs loss losses missing negligence outage outrage outbreak panic poor pollution problem problems protest protests robbed robbery scam severe shortage shut slams smog stabbed stolen stranded strike struggle suspended theft threat threatened threats toxic violation violations violence violent warn warned warning warns waterlogging worst worsens";
const STRONG_POSITIVE = "award awarded awards breakthrough celebrate celebrated celebrates historic honour honoured record-breaking rescue rescued rescues saved triumph victory win winner winners wins won";
const MILD_POSITIVE = "achievement achieves approved benefit benefits best better boost boosts champion champions clean cleaner ease eases easier expand expands felicitated free gain gains gift good great growth happy help helped helps hope improve improved improvement improves inaugurated innovation joy launch launched launches lifeline milestone new-look opens peace peaceful popular praise praised progress promising proud recovered recovers recovery relief restored revival revived safe safer smooth smoother success successful successfully support supports topper top-ranked upgrade upgraded welcome welcomed";

const WEIGHTS = new Map<string, number>();
const addWords = (words: string, weight: number) => words.split(" ").forEach((word) => WEIGHTS.set(word, weight));
addWords(STRONG_NEGATIVE, -2);
addWords(MILD_NEGATIVE, -1);
addWords(STRONG_POSITIVE, 2);
addWords(MILD_POSITIVE, 1);

const NEGATIONS = new Set(["no", "not", "never", "without", "cannot", "neither", "nor", "zero"]);
const isNegation = (token: string) => NEGATIONS.has(token) || token.endsWith("n't");
/** "No deaths" and "not a success": look this many words back. */
const NEGATION_REACH = 2;

const tokenise = (text: string) => text.toLowerCase().replace(/’/g, "'").match(/[a-z]+(?:['-][a-z]+)*/g) ?? [];

/**
 * Reads the wording of the headline and summary, not the event itself.
 * Every counted word is returned so the reader can judge the result.
 */
export function readTone(story: Pick<Story, "title" | "description">): ToneReading {
  let score = 0;
  const positiveWords = new Set<string>();
  const negativeWords = new Set<string>();

  const read = (text: string, multiplier: number) => {
    const tokens = tokenise(text);
    tokens.forEach((token, i) => {
      const weight = WEIGHTS.get(token);
      if (!weight) return;
      const before = tokens.slice(Math.max(0, i - NEGATION_REACH), i);
      const negation = before.findLast(isNegation);
      const value = negation ? -weight : weight;
      const label = negation ? `${negation} … ${token}` : token;
      score += value * multiplier;
      (value > 0 ? positiveWords : negativeWords).add(label);
    });
  };
  read(story.title, 1.5);
  read(story.description ?? "", 1);

  const tone: Tone = score >= 1 ? "positive" : score <= -1 ? "negative" : "neutral";
  return { tone, score, positiveWords: [...positiveWords], negativeWords: [...negativeWords] };
}
