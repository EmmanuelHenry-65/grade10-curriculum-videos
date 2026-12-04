# Grade 10 Curriculum Videos

A small Vite + React app that maps Grade 10 (Kenya CBC / KICD) topics to curated YouTube videos, with a simple player component. The included curriculum is a **sample** (6 topics) so you can check the data format before swapping in your real topic list.

## Run

```bash
bun install
bun run dev        # http://localhost:5173
bun run build
bun run preview
```

(`npm` works too.)

## Data file

All content lives in `src/data/curriculum-videos.json`:

```json
{
  "curriculum": "Kenya CBC — Grade 10 sample (KICD)",
  "generated": "2026-12-04",
  "topics": [
    {
      "id": "math-quadratics",
      "subject": "Core Mathematics",
      "strand": "Numbers and Algebra",
      "subStrand": "Quadratic Expressions and Equations",
      "learningObjective": "...",
      "videos": [
        {
          "videoId": "z-aP8HQA-dk",
          "title": "Quadratic Equations Grade 10",
          "channel": "Kevinmathscience",
          "thumbnail": "https://i.ytimg.com/vi/z-aP8HQA-dk/hqdefault.jpg",
          "embeddable": true,
          "verifiedAt": "2026-12-04"
        }
      ]
    }
  ]
}
```

To use your real curriculum, keep this shape and replace the entries in `topics`. Embeds use `https://www.youtube-nocookie.com/embed/<id>?rel=0` (no cookies until play).

## Verify embeds

Re-check every video against YouTube oEmbed and both embed endpoints:

```bash
bun run verify:embeds          # report only; exits 1 on any failure
bun run verify:embeds -- --update   # also refresh verifiedAt / embeddable flags
```

Note: this confirms a video exists and is embeddable. It does **not** confirm the content matches the learning objective.

## Caveats

- Two picks are Cognito "GCSE" videos (same concepts, UK framing).
- Relevance was judged from titles/channels only — videos were not watched.
- YouTube can still block playback later via Content ID even when `embeddable` is true.