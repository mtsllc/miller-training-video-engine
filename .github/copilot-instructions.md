# Copilot Instructions

This repo automates short-form video rendering: it parses `script.md`, calls Fish.audio TTS, and feeds the audio into Remotion compositions (ShortVideo → HookScene/KeyPointScene/etc.) to output 9:16 MP4s. The stack is Node + TypeScript + Remotion, with per-topic orchestration handled by `parse-script.ts`, `generate-audio.ts`, and the `ShortVideo` composition under `src/`.

Key local commands:
- `npm install` to sync deps (Remotion likes a clean `node_modules`).
- `npx ts-node src/parse-script.ts <script.md> <topic-slug>` to exercise the parser.
- `npx ts-node src/generate-audio.ts <script.md> tmp/<slug>/audio <slug>` (requires `FISH_AUDIO_API_KEY` + `FISH_AUDIO_VOICE_ID`).
- `npx remotion studio src/index.tsx` for live previews.
- `npm run render -- <topic-slug> ../miller-training-ai-core` to run the full pipeline (use `SKIP_AUDIO=1` for a quick smoke test without Fish.audio).
- `scripts/run-pipeline.sh` wraps the above if you prefer bash automation.
- For orchestrated renders, GitHub Actions `render.yml` or `gh api .../dispatches` triggers the workflow.

Branching & review policy:
- Never approve pull requests.
- Always create a new branch when currently on `main` and asked to do work, even for utility tweaks.
