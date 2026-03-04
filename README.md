# miller-training-video-engine

Automated short-form video rendering pipeline for [Miller Training AI](https://github.com/mtsllc/miller-training-ai-core).

Reads `script.md` files → generates Fish.audio narration → renders 9:16 MP4s using [Remotion](https://www.remotion.dev/).

---

## How It Works

```
script.md  →  parse-script.ts  →  ScriptJSON
                                       ↓
                             generate-audio.ts (Fish.audio)
                                       ↓
                             Remotion render (ShortVideo)
                                       ↓
                                  output.mp4
```

1. **`parse-script.ts`** — Reads a `script.md` and extracts sections (Hook, Key Point, Demo Tip, CTA), spoken text, on-screen text overlays, and `[SCREEN: ...]` callout markers into a typed `ScriptJSON`.
2. **`generate-audio.ts`** — Calls the Fish.audio TTS API with your cloned voice to produce per-section `.mp3` files and returns audio durations for Remotion timing.
3. **Remotion compositions** — A `ShortVideo` root composition sequences BrandedIntro → HookScene → KeyPointScene → DemoTipScene → CTAScene → BrandedOutro, timed to audio durations.
4. **`render.yml`** — GitHub Actions workflow triggered manually (or via `repository_dispatch`) that runs the full pipeline and uploads the rendered MP4 as an artifact.

---

## Project Structure

```
src/
├── types/script.ts          ← ScriptJSON types
├── parse-script.ts          ← script.md → ScriptJSON
├── generate-audio.ts        ← Fish.audio TTS integration
├── index.tsx                ← Remotion entry point
├── compositions/
│   ├── ShortVideo.tsx       ← Root composition
│   ├── HookScene.tsx
│   ├── KeyPointScene.tsx
│   ├── DemoTipScene.tsx     ← Screen recording slot
│   └── CTAScene.tsx
└── components/
    ├── OnScreenText.tsx
    ├── BrandedIntro.tsx
    └── BrandedOutro.tsx
scripts/
└── run-pipeline.sh          ← Local render orchestrator
.github/workflows/
└── render.yml               ← CI/CD render pipeline
```

---

## Secrets Required

Set these in GitHub repo Settings → Secrets → Actions:

| Secret | Purpose |
|---|---|
| `FISH_AUDIO_API_KEY` | Fish.audio API authentication |
| `FISH_AUDIO_VOICE_ID` | Your cloned voice model reference ID |

---

## Running Locally

```bash
# Install dependencies
npm install

# Parse a script.md
npx ts-node src/parse-script.ts \
  ../miller-training-ai-core/generated-shorts/github-copilot-first-commit/script.md \
  github-copilot-first-commit

# Generate audio (requires FISH_AUDIO_API_KEY + FISH_AUDIO_VOICE_ID)
export FISH_AUDIO_API_KEY=your_key
export FISH_AUDIO_VOICE_ID=your_voice_id
npx ts-node src/generate-audio.ts \
  ../miller-training-ai-core/generated-shorts/github-copilot-first-commit/script.md \
  tmp/github-copilot-first-commit/audio \
  github-copilot-first-commit

# Open Remotion Studio for live preview
npx remotion studio src/index.tsx

# Run full pipeline
./scripts/run-pipeline.sh github-copilot-first-commit ../miller-training-ai-core
```

---

## Adding Demo Screen Recordings

Place `.mp4` screen recordings in the topic's `screen-recordings/` folder in `miller-training-ai-core`:

```
generated-shorts/
└── github-copilot-first-commit/
    ├── script.md
    └── screen-recordings/
        ├── demo-1.mp4    ← maps to first [SCREEN: ...] callout
        └── demo-2.mp4    ← maps to second [SCREEN: ...] callout
```

The pipeline automatically matches recordings by index. If no recording exists for a slot, a placeholder is shown.

---

## Triggering a Render via GitHub Actions

**Manual (UI):** Actions → Render Short Video → Run workflow → enter topic slug.

**Via API (from ai-core or other automation):**

```bash
gh api \
  -X POST \
  /repos/mtsllc/miller-training-video-engine/dispatches \
  -f event_type=render-short \
  -f client_payload[topic_slug]=github-copilot-first-commit \
  -f client_payload[ai_core_ref]=main
```

---

## Related

- [miller-training-ai-core](https://github.com/mtsllc/miller-training-ai-core) — Script generation and content system
- [Remotion docs](https://www.remotion.dev/docs)
- [Fish.audio API](https://docs.fish.audio)
