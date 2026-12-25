# News 24/7

The latest news for any city in India, with its topics, tone, timing and sources laid out.

Built with Next.js 16, React 19, TypeScript and Tailwind CSS 4.

## Run it

```bash
npm install
cp .env.example .env.local   # then add your keys
npm run dev
```

Open http://localhost:3000. Without a news key, development shows invented sample stories with a notice saying so.
Production never does this unless `USE_SAMPLE_NEWS=1`.

| Variable | Needed | What it does |
| --- | --- | --- |
| `SECRET_API_KEY` | Yes | Loads stories from [NewsData.io](https://newsdata.io) |
| `GEO_API_KEY` | No | Turns coordinates into a district with [OpenCage](https://opencagedata.com). Without it, the nearest listed city is used |
| `USE_SAMPLE_NEWS` | No | Set to `1` to allow sample stories in production |

Both keys stay on the server. The old name `NEXT_PUBLIC_GEO_API_KEY` still works.

## How it works

1. `/` takes a city name or your location. `/news?city=Pune` shows the report. `/news` alone finds your city, or falls back to Delhi.
2. `src/lib/news.ts` fetches up to 30 stories (3 pages, so 3 API credits) and keeps them for 30 minutes.
3. Every story gets a picture: the outlet's photo from NewsData.io, else the link-preview photo from the article page
   (`src/lib/pictures.ts`), else a drawing of its topic (`src/components/topic-art.tsx`).
4. `src/lib/analysis` works out the report. It runs on the server with no outside service:
   - `topics.ts` sorts stories by keywords and the outlet's own section
   - `tone.ts` counts positive and negative words, and keeps them so readers can check
   - `clusters.ts` groups reports of the same event
   - `names.ts` finds people, places and organisations in two or more stories
   - `index.ts` combines these and writes the summary

To tune the results, edit the word lists in `topics.ts` and `tone.ts`. To add a city to the list, edit `src/lib/cities.ts`.

## Checks

```bash
npm test
npm run lint
npm run build
```
