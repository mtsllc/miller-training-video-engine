#!/usr/bin/env bash
# run-pipeline.sh
#
# Full pipeline: parse script.md → generate Fish.audio narration → render MP4 via Remotion
#
# Usage:
#   ./scripts/run-pipeline.sh <topic-slug> <path-to-ai-core-repo>
#
# Example:
#   ./scripts/run-pipeline.sh github-copilot-first-commit /path/to/miller-training-ai-core
#
# Required env vars:
#   FISH_AUDIO_API_KEY
#   FISH_AUDIO_VOICE_ID

set -euo pipefail

TOPIC_SLUG="${1:?Usage: run-pipeline.sh <topic-slug> <ai-core-repo-path>}"
AI_CORE_REPO="${2:?Usage: run-pipeline.sh <topic-slug> <ai-core-repo-path>}"

SCRIPT_MD="${AI_CORE_REPO}/generated-shorts/${TOPIC_SLUG}/script.md"
SCREEN_RECORDINGS_DIR="${AI_CORE_REPO}/generated-shorts/${TOPIC_SLUG}/screen-recordings"
AUDIO_DIR="./tmp/${TOPIC_SLUG}/audio"
OUTPUT_DIR="./output"

echo "==> Pipeline: ${TOPIC_SLUG}"
echo "    Script:  ${SCRIPT_MD}"

if [[ ! -f "${SCRIPT_MD}" ]]; then
  echo "ERROR: script.md not found at ${SCRIPT_MD}"
  exit 1
fi

mkdir -p "${AUDIO_DIR}" "${OUTPUT_DIR}"

# Step 1: Parse script.md → ScriptJSON
echo ""
echo "==> Step 1: Parsing script.md..."
npx ts-node src/parse-script.ts "${SCRIPT_MD}" "${TOPIC_SLUG}" > "${AUDIO_DIR}/script-parsed.json"
echo "    Parsed → ${AUDIO_DIR}/script-parsed.json"

# Step 2: Generate audio via Fish.audio
echo ""
echo "==> Step 2: Generating narration audio (Fish.audio)..."
npx ts-node src/generate-audio.ts "${SCRIPT_MD}" "${AUDIO_DIR}" "${TOPIC_SLUG}"
echo "    Audio → ${AUDIO_DIR}/"

# Step 3: Inject screen recording paths into script.json (if recordings exist)
echo ""
echo "==> Step 3: Resolving screen recordings..."
SCRIPT_JSON="${AUDIO_DIR}/script.json"
if [[ -d "${SCREEN_RECORDINGS_DIR}" ]]; then
  # Use Node to inject recording file paths into the demoTip screenCallouts
  node - <<'EOF'
const fs = require('fs');
const scriptJson = JSON.parse(fs.readFileSync(process.env.SCRIPT_JSON, 'utf-8'));
const recordingsDir = process.env.SCREEN_RECORDINGS_DIR;
const demoTip = scriptJson.sections.find(s => s.id === 'demoTip');
if (demoTip) {
  demoTip.screenCallouts = demoTip.screenCallouts.map((c, i) => {
    const candidate = `${recordingsDir}/demo-${i + 1}.mp4`;
    if (fs.existsSync(candidate)) {
      console.log(`  Matched recording: demo-${i + 1}.mp4 → callout [${i}]`);
      return { ...c, file: candidate };
    }
    console.log(`  No recording found for callout [${i}] — using placeholder`);
    return c;
  });
}
fs.writeFileSync(process.env.SCRIPT_JSON, JSON.stringify(scriptJson, null, 2));
EOF
  SCRIPT_JSON="${AUDIO_DIR}/script.json" SCREEN_RECORDINGS_DIR="${SCREEN_RECORDINGS_DIR}" node -e "
    const fs = require('fs');
    const s = JSON.parse(fs.readFileSync('${SCRIPT_JSON}', 'utf-8'));
    const dir = '${SCREEN_RECORDINGS_DIR}';
    const dt = s.sections.find(x => x.id === 'demoTip');
    if (dt) {
      dt.screenCallouts = dt.screenCallouts.map((c, i) => {
        const f = dir + '/demo-' + (i+1) + '.mp4';
        if (fs.existsSync(f)) { console.log('  Matched: demo-' + (i+1) + '.mp4'); return {...c, file: f}; }
        return c;
      });
    }
    fs.writeFileSync('${SCRIPT_JSON}', JSON.stringify(s, null, 2));
  "
else
  echo "    No screen-recordings/ folder found — Demo Tip will use placeholder"
fi

# Step 4: Render via Remotion
echo ""
echo "==> Step 4: Rendering video with Remotion..."
OUTPUT_FILE="${OUTPUT_DIR}/${TOPIC_SLUG}.mp4"
npx remotion render \
  src/index.tsx \
  ShortVideo \
  "${OUTPUT_FILE}" \
  --props "${SCRIPT_JSON}"

echo ""
echo "==> Done! Output: ${OUTPUT_FILE}"
