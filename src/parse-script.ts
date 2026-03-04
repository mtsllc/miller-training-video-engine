/**
 * parse-script.ts
 *
 * Reads a script.md file and extracts structured content into ScriptJSON.
 * Handles the four-section format: Hook, Key Point, Demo Tip, CTA.
 *
 * Usage:
 *   npx ts-node src/parse-script.ts <path-to-script.md> <topic-slug>
 *
 * Outputs ScriptJSON to stdout (or to --output <file> if specified).
 */

import * as fs from "fs";
import * as path from "path";
import type { ScriptJSON, ScriptMetadata, ScriptSection, ScreenCallout } from "./types/script";

const SECTION_MAP: Record<string, ScriptSection["id"]> = {
  "hook": "hook",
  "key point": "keyPoint",
  "demo tip": "demoTip",
  "cta": "cta",
};

const SECTION_NAMES: Record<ScriptSection["id"], string> = {
  hook: "🪝 Hook",
  keyPoint: "💡 Key Point",
  demoTip: "🛠️ Demo Tip",
  cta: "📣 CTA",
};

/** Strip [SCREEN: ...] callouts from spoken text */
function stripScreenCallouts(text: string): string {
  return text.replace(/\[SCREEN:[^\]]*\]/gi, "").replace(/\s{2,}/g, " ").trim();
}

/** Extract all [SCREEN: ...] callouts from text */
function extractScreenCallouts(text: string): ScreenCallout[] {
  const callouts: ScreenCallout[] = [];
  const re = /\[SCREEN:\s*([^\]]+)\]/gi;
  let match: RegExpExecArray | null;
  let index = 0;
  while ((match = re.exec(text)) !== null) {
    callouts.push({ index: index++, description: match[1].trim() });
  }
  return callouts;
}

/** Parse the ## Script Metadata block */
function parseMetadata(content: string): ScriptMetadata {
  const meta: Partial<ScriptMetadata> = {};
  const section = content.match(/##\s+Script Metadata([\s\S]*?)(?=\n##|\n---|\z)/i)?.[1] ?? "";
  const field = (key: string): string => {
    const m = section.match(new RegExp(`\\*\\*${key}:\\*\\*\\s*(.+)`, "i"));
    return m ? m[1].trim().replace(/^\[|\]$/g, "") : "";
  };
  meta.title = field("Title");
  meta.topic = field("Topic");
  meta.platform = field("Platform");
  meta.targetDuration = field("Target Duration");
  meta.level = field("Level");
  meta.ctaStyle = field("CTA Style");
  meta.estimatedWordCount = parseInt(field("Estimated Word Count"), 10) || 0;
  return meta as ScriptMetadata;
}

/** Parse the four script sections from ## Script block */
function parseSections(content: string): ScriptSection[] {
  const scriptBlock = content.match(/##\s+Script([\s\S]*?)(?=\n##\s+Production Notes|\n##\s+Timing Check|$)/i)?.[1] ?? content;

  const sections: ScriptSection[] = [];

  const headingRe = /#{2,6}\s+[^\n]*?(Hook|Key Point|Demo Tip|CTA)[^\n]*/gi;
  const matches: Array<{ id: ScriptSection["id"]; headingStart: number; contentStart: number }> = [];

  let m: RegExpExecArray | null;
  while ((m = headingRe.exec(scriptBlock)) !== null) {
    const heading = m[0].toLowerCase();
    for (const [key, id] of Object.entries(SECTION_MAP)) {
      if (heading.includes(key)) {
        matches.push({ id, headingStart: m.index, contentStart: m.index + m[0].length });
        break;
      }
    }
  }

  // Ensure all sections are present
  const foundIds = new Set(matches.map(m => m.id));
  const missing = Object.values(SECTION_MAP).filter(id => !foundIds.has(id));
  if (missing.length > 0) {
    throw new Error(`Missing required sections: ${missing.map(id => SECTION_NAMES[id]).join(", ")}`);
  }

  for (let i = 0; i < matches.length; i++) {
    const { id, contentStart } = matches[i];
    const end = i + 1 < matches.length ? matches[i + 1].headingStart : scriptBlock.length;
    const chunk = scriptBlock.slice(contentStart, end);

    // Extract spoken text from blockquote lines (> ...)
    // Allow optional space after >
    const blockquoteLines = (chunk.match(/^>\s*.+/gm) ?? [])
      .map((l) => l.replace(/^>\s*/, "").trim());
    const rawSpoken = blockquoteLines.join(" ");
    
    if (!rawSpoken.trim()) {
      throw new Error(`Missing spoken text for section: ${SECTION_NAMES[id]}`);
    }

    // Extract on-screen text
    const onScreenMatch = chunk.match(/\*\*On-screen text:\*\*\s*(.+)/i);
    const onScreenText = onScreenMatch ? onScreenMatch[1].trim().replace(/^\[|\]$/g, "") : "";

    // Search for screen callouts in the entire chunk, not just spoken text
    // This allows [SCREEN: ...] to be on its own line outside blockquotes
    const screenCallouts = extractScreenCallouts(chunk);
    const spokenText = stripScreenCallouts(rawSpoken);

    sections.push({
      id,
      name: SECTION_NAMES[id],
      spokenText,
      onScreenText,
      screenCallouts,
    });
  }

  return sections;
}

export function parseScript(scriptPath: string, topicSlug: string): ScriptJSON {
  const content = fs.readFileSync(scriptPath, "utf-8");
  const metadata = parseMetadata(content);
  const sections = parseSections(content);

  return {
    topicSlug,
    metadata,
    sections,
  };
}

// CLI entry point
if (require.main === module) {
  const args = process.argv.slice(2);
  const scriptPath = args[0];
  const topicSlug = args[1] ?? path.basename(path.dirname(scriptPath));

  if (!scriptPath) {
    console.error("Usage: ts-node src/parse-script.ts <path-to-script.md> [topic-slug]");
    process.exit(1);
  }

  const result = parseScript(scriptPath, topicSlug);
  console.log(JSON.stringify(result, null, 2));
}
