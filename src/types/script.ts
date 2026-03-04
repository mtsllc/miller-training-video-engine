/**
 * Typed representation of a parsed script.md file.
 * Produced by parse-script.ts, consumed by Remotion compositions and generate-audio.ts.
 */

export interface ScreenCallout {
  /** Zero-based index matching the order [SCREEN: ...] appears in the section */
  index: number;
  /** The text inside [SCREEN: ...] */
  description: string;
  /** Filename of the supplied screen recording (e.g. demo-1.mp4), resolved at render time */
  file?: string;
}

export interface ScriptSection {
  /** Section identifier */
  id: "hook" | "keyPoint" | "demoTip" | "cta";
  /** Human-readable section name */
  name: string;
  /** Narration text to send to Fish.audio (SCREEN callouts stripped out) */
  spokenText: string;
  /** Short overlay text to display on screen */
  onScreenText: string;
  /** Screen recording callouts found in this section */
  screenCallouts: ScreenCallout[];
  /** Duration in seconds — populated after audio generation */
  audioDurationSec?: number;
  /** Relative path to the generated audio file */
  audioFile?: string;
}

export interface ScriptMetadata {
  title: string;
  topic: string;
  platform: string;
  targetDuration: string;
  level: string;
  ctaStyle: string;
  estimatedWordCount: number;
}

/** Root type output by parse-script.ts — used as Remotion composition props */
export interface ScriptJSON {
  topicSlug: string;
  metadata: ScriptMetadata;
  sections: ScriptSection[];
}
