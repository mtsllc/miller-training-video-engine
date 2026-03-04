/**
 * ShortVideo.tsx
 *
 * Root Remotion composition for a short-form training video.
 * Sequences: BrandedIntro → Hook → Key Point → Demo Tip → CTA → BrandedOutro
 *
 * Each scene duration is driven by its audio duration (from Fish.audio).
 * Falls back to DEFAULT_SECTION_DURATIONS if no audio has been generated yet.
 */

import React from "react";
import { AbsoluteFill, Sequence, useVideoConfig } from "remotion";
import { BrandedIntro } from "../components/BrandedIntro";
import { BrandedOutro } from "../components/BrandedOutro";
import { HookScene } from "./HookScene";
import { KeyPointScene } from "./KeyPointScene";
import { DemoTipScene } from "./DemoTipScene";
import { CTAScene } from "./CTAScene";
import type { ScriptJSON, ScriptSection } from "../types/script";

/** Fallback durations (seconds) used when no audio has been generated */
const DEFAULT_SECTION_DURATIONS: Record<ScriptSection["id"], number> = {
  hook: 7,
  keyPoint: 23,
  demoTip: 23,
  cta: 8,
};

const INTRO_DURATION_SEC = 1.5;
const OUTRO_DURATION_SEC = 2.0;

function sectionDuration(section: ScriptSection, fps: number): number {
  const sec = section.audioDurationSec ?? DEFAULT_SECTION_DURATIONS[section.id];
  // Add a 0.5s buffer after each section for natural breathing room
  return Math.round((sec + 0.5) * fps);
}

export interface ShortVideoProps extends ScriptJSON {}

export const ShortVideo: React.FC<ShortVideoProps> = (props) => {
  const { fps } = useVideoConfig();
  const { sections } = props;

  const introDuration = Math.round(INTRO_DURATION_SEC * fps);
  const outroDuration = Math.round(OUTRO_DURATION_SEC * fps);

  const hook = sections.find((s) => s.id === "hook")!;
  const keyPoint = sections.find((s) => s.id === "keyPoint")!;
  const demoTip = sections.find((s) => s.id === "demoTip")!;
  const cta = sections.find((s) => s.id === "cta")!;

  const hookDur = sectionDuration(hook, fps);
  const keyPointDur = sectionDuration(keyPoint, fps);
  const demoTipDur = sectionDuration(demoTip, fps);
  const ctaDur = sectionDuration(cta, fps);

  let cursor = 0;
  const intro = { from: cursor, duration: introDuration };
  cursor += introDuration;
  const hookSeq = { from: cursor, duration: hookDur };
  cursor += hookDur;
  const keyPointSeq = { from: cursor, duration: keyPointDur };
  cursor += keyPointDur;
  const demoTipSeq = { from: cursor, duration: demoTipDur };
  cursor += demoTipDur;
  const ctaSeq = { from: cursor, duration: ctaDur };
  cursor += ctaDur;
  const outro = { from: cursor, duration: outroDuration };

  const ctaSection = sections.find((s) => s.id === "cta");
  const outroCtaText = ctaSection?.onScreenText ?? "Follow for more tips ↑";

  return (
    <AbsoluteFill style={{ backgroundColor: "#000000" }}>
      <Sequence from={intro.from} durationInFrames={intro.duration} name="Intro">
        <BrandedIntro />
      </Sequence>

      <Sequence from={hookSeq.from} durationInFrames={hookSeq.duration} name="Hook">
        <HookScene section={hook} />
      </Sequence>

      <Sequence from={keyPointSeq.from} durationInFrames={keyPointSeq.duration} name="Key Point">
        <KeyPointScene section={keyPoint} />
      </Sequence>

      <Sequence from={demoTipSeq.from} durationInFrames={demoTipSeq.duration} name="Demo Tip">
        <DemoTipScene section={demoTip} />
      </Sequence>

      <Sequence from={ctaSeq.from} durationInFrames={ctaSeq.duration} name="CTA">
        <CTAScene section={cta} />
      </Sequence>

      <Sequence from={outro.from} durationInFrames={outro.duration} name="Outro">
        <BrandedOutro ctaText={outroCtaText} />
      </Sequence>
    </AbsoluteFill>
  );
};
