import type { Story } from "../types";

interface TopicDefinition {
  id: string;
  label: string;
  /** A trailing * matches any ending: "flood*" covers floods, flooded, flooding. */
  words: string[];
  /** NewsData.io categories that point to this topic. */
  categories?: string[];
}

const DEFINITIONS = [
  {
    id: "crime",
    label: "Crime and courts",
    words: ["police", "arrest*", "murder*", "theft", "thief", "thieves", "robber*", "burglar*", "fraud*", "scam*", "accused", "court", "bail", "fir", "cbi", "custody", "assault*", "smuggl*", "kidnap*", "convict*", "chargesheet*", "stabb*", "extort*", "cybercrime", "tribunal", "verdict"],
    categories: ["crime"],
  },
  {
    id: "transport",
    label: "Transport",
    words: ["metro", "traffic", "railway*", "train", "trains", "bus", "buses", "airport", "flight*", "highway*", "expressway*", "flyover*", "commut*", "vande bharat", "station", "parking", "toll", "autorickshaw*", "e-bus*", "potholes", "pothole", "ring road", "road accident"],
  },
  {
    id: "weather",
    label: "Weather and environment",
    words: ["rain*", "monsoon", "imd", "heatwave*", "cold wave", "fog", "cyclone*", "flood*", "waterlog*", "temperature*", "aqi", "smog", "pollut*", "air quality", "thunderstorm*", "forecast*", "climate", "lake", "lakes", "wildlife", "forest*"],
    categories: ["environment"],
  },
  {
    id: "politics",
    label: "Politics",
    words: ["election*", "poll", "polls", "bjp", "congress", "aap", "minister*", "mla", "mlas", "mp", "mps", "assembly", "parliament", "cabinet", "chief minister", "governor", "opposition", "campaign*", "vote*", "party", "alliance", "manifesto"],
    categories: ["politics"],
  },
  {
    id: "civic",
    label: "City services",
    words: ["municipal*", "corporation", "civic", "water supply", "sewage", "sewer*", "garbage", "waste", "power cut*", "electricity", "property tax", "encroach*", "demolit*", "slum*", "drain*", "mayor", "ward", "wards", "streetlight*", "bbmp", "bmc", "pmc", "mcd", "ghmc", "smart city", "housing"],
  },
  {
    id: "business",
    label: "Business and jobs",
    words: ["startup*", "invest*", "crore", "revenue", "profit*", "market*", "company", "companies", "factory", "factories", "industr*", "real estate", "ipo", "shares", "export*", "retail*", "hiring", "jobs", "layoff*", "economy", "gst", "bank", "banks", "tech park"],
    categories: ["business"],
  },
  {
    id: "health",
    label: "Health",
    words: ["hospital*", "doctor*", "patient*", "health*", "disease*", "dengue", "malaria", "virus", "vaccin*", "medical", "surgery", "surgeon*", "clinic*", "outbreak*", "aiims", "cancer", "ambulance*"],
    categories: ["health"],
  },
  {
    id: "education",
    label: "Education",
    words: ["school*", "student*", "university", "universities", "college*", "exam*", "teacher*", "admission*", "syllabus", "campus", "iit", "iim", "neet", "jee", "cbse", "scholarship*", "classroom*"],
    categories: ["education"],
  },
  {
    id: "sport",
    label: "Sport",
    words: ["cricket*", "match", "ipl", "football*", "hockey", "kabaddi", "badminton", "tournament*", "wicket*", "innings", "coach", "stadium", "medal*", "marathon", "athlete*", "ranji", "league", "champion*"],
    categories: ["sports"],
  },
  {
    id: "culture",
    label: "Culture and food",
    words: ["festival*", "film*", "music*", "concert*", "theatre", "exhibition*", "museum*", "temple*", "food", "restaurant*", "heritage", "artist*", "dance*", "actor*", "bollywood", "diwali", "christmas", "eid", "navratri", "literature"],
    categories: ["entertainment", "food", "lifestyle", "tourism"],
  },
  {
    id: "technology",
    label: "Science and technology",
    words: ["technolog*", "ai", "artificial intelligence", "software", "app", "isro", "satellite*", "scientist*", "research*", "robot*", "semiconductor*", "data centre*"],
    categories: ["technology", "science"],
  },
] as const satisfies readonly TopicDefinition[];

export type TopicId = (typeof DEFINITIONS)[number]["id"] | "other";

const LABELS = Object.fromEntries([...DEFINITIONS.map((t) => [t.id, t.label]), ["other", "Other news"]]) as Record<TopicId, string>;

export const topicLabel = (id: TopicId): string => LABELS[id];

function toPattern(words: readonly string[]): RegExp {
  const alternatives = words.map((word) => (word.endsWith("*") ? `${word.slice(0, -1)}[a-z]*` : word));
  return new RegExp(`(?<![a-z0-9])(?:${alternatives.join("|")})(?![a-z0-9])`, "g");
}

const MATCHERS = DEFINITIONS.map((topic: TopicDefinition & { id: TopicId }) => ({
  id: topic.id,
  pattern: toPattern(topic.words),
  categories: topic.categories ?? [],
}));

const distinctMatches = (text: string, pattern: RegExp) => new Set(text.match(pattern) ?? []).size;

/** The headline says what a story is about, so it counts double. The outlet's own section breaks near ties. */
export function classifyTopic(story: Pick<Story, "title" | "description" | "categories">): TopicId {
  const title = story.title.toLowerCase();
  const description = (story.description ?? "").toLowerCase();
  let best: TopicId = "other";
  let bestScore = 0;

  for (const { id, pattern, categories } of MATCHERS) {
    const score =
      distinctMatches(title, pattern) * 2 +
      distinctMatches(description, pattern) +
      (categories.some((c) => story.categories.includes(c)) ? 1.5 : 0);
    if (score > bestScore) {
      best = id;
      bestScore = score;
    }
  }
  return best;
}
