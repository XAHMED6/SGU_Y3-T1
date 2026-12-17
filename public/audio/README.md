# Recorded narration audio (صوت البنت المصرية)

Drop the generated narration MP3s here so they deploy with the site:

```
public/audio/
  manifest.json
  cs301/0/0.mp3        <- subjectId / lectureIndex / sectionIndex
  cs301/0/1.mp3
  ...
```

`manifest.json` contract:

```json
{
  "version": 1,
  "sections": {
    "cs301/0/0": { "src": "audio/cs301/0/0.mp3", "duration": 94.3 }
  }
}
```

- Keys are `<subjectId>/<lectureIndex>/<sectionIndex>`, zero-based, in the
  same order lessons/sections render on the site.
- `src` is relative to the site root (works under a GitHub Pages subpath too).
- When a section has recorded audio, the player uses it and highlights
  sentences proportionally across the duration. Sections without recorded
  audio fall back to device text-to-speech (female Arabic voice preferred).
- Audio generation runs separately on the final, verified explanation text;
  until files land here, narration uses the device voice.
