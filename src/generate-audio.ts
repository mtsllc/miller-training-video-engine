/**
 * generate-audio.ts
 *
 * Calls the Fish.audio TTS API to generate per-section narration audio using
 * a cloned voice. Saves .mp3 files alongside the script and returns the
 * audio duration per section for use in Remotion timing.
 *
 * Required env vars:
 *   FISH_AUDIO_API_KEY   — Fish.audio API key
 *   FISH_AUDIO_VOICE_ID  — Reference ID of your cloned voice model
 *
 * Usage:
 *   npx ts-node src/generate-audio.ts <path-to-script.md> <output-dir> [topic-slug]
 */

import * as fs from "fs";
import * as path from "path";
import { parseScript } from "./parse-script";
import type { ScriptJSON, ScriptSection } from "./types/script";

const FISH_AUDIO_API = "https://api.fish.audio/v1/tts";

interface GeneratedAudio {
  sectionId: string;
  audioFile: string;
  durationSec: number;
}

/** Estimate audio duration from mp3 byte length (rough: ~128kbps CBR) */
function estimateDurationFromBytes(bytes: number): number {
  const BITRATE_KBPS = 128;
  return (bytes * 8) / (BITRATE_KBPS * 1000);
}

async function synthesize(text: string, outputPath: string): Promise<number> {
  const apiKey = process.env.FISH_AUDIO_API_KEY;
  const voiceId = process.env.FISH_AUDIO_VOICE_ID;

  if (!apiKey || !voiceId) {
    throw new Error("FISH_AUDIO_API_KEY and FISH_AUDIO_VOICE_ID must be set in environment");
  }

  const response = await fetch(FISH_AUDIO_API, {
    method: "POST",
    headers: {
      Authorization: `Bearer ${apiKey}`,
      "Content-Type": "application/json",
    },
    body: JSON.stringify({
      text,
      reference_id: voiceId,
      format: "mp3",
      mp3_bitrate: 128,
      normalize: true,
      latency: "normal",
    }),
  });

  if (!response.ok) {
    const err = await response.text();
    throw new Error(`Fish.audio API error ${response.status}: ${err}`);
  }

  const buffer = await response.arrayBuffer();
  const bytes = new Uint8Array(buffer);
  fs.writeFileSync(outputPath, bytes);

  return estimateDurationFromBytes(bytes.byteLength);
}

export async function generateAudio(
  scriptJSON: ScriptJSON,
  outputDir: string
): Promise<ScriptJSON> {
  fs.mkdirSync(outputDir, { recursive: true });

  const updatedSections: ScriptSection[] = [];

  for (const section of scriptJSON.sections) {
    const fileName = `${section.id}.mp3`;
    const outputPath = path.join(outputDir, fileName);

    console.log(`Generating audio for section: ${section.name}`);
    const durationSec = await synthesize(section.spokenText, outputPath);

    updatedSections.push({
      ...section,
      audioFile: outputPath,
      audioDurationSec: durationSec,
    });

    console.log(`  → saved ${outputPath} (~${durationSec.toFixed(1)}s)`);
  }

  return { ...scriptJSON, sections: updatedSections };
}

// CLI entry point
if (require.main === module) {
  const args = process.argv.slice(2);
  const scriptPath = args[0];
  const outputDir = args[1];
  const topicSlug = args[2] ?? path.basename(path.dirname(scriptPath));

  if (!scriptPath || !outputDir) {
    console.error("Usage: ts-node src/generate-audio.ts <script.md> <output-dir> [topic-slug]");
    process.exit(1);
  }

  const parsed = parseScript(scriptPath, topicSlug);
  generateAudio(parsed, outputDir)
    .then((result) => {
      const jsonPath = path.join(outputDir, "script.json");
      fs.writeFileSync(jsonPath, JSON.stringify(result, null, 2));
      console.log(`\nScript JSON with audio metadata written to ${jsonPath}`);
    })
    .catch((err) => {
      console.error(err.message);
      process.exit(1);
    });
}
