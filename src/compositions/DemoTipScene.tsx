/**
 * DemoTipScene.tsx
 *
 * Renders the Demo Tip section. When a screen recording is supplied (via
 * section.screenCallouts[].file), it plays as the background video.
 * Falls back to a dark placeholder with the spoken text if no recording exists.
 *
 * Screen recordings should be placed at:
 *   generated-shorts/<topic-slug>/screen-recordings/demo-<index>.mp4
 * and passed in as section.screenCallouts[n].file before rendering.
 */

import React from "react";
import {
  Audio,
  Video,
  useCurrentFrame,
  useVideoConfig,
  interpolate,
  Easing,
} from "remotion";
import { OnScreenText } from "../components/OnScreenText";
import type { ScriptSection } from "../types/script";

interface Props {
  section: ScriptSection;
}

export const DemoTipScene: React.FC<Props> = ({ section }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();

  const opacity = interpolate(frame, [0, fps * 0.3], [0, 1], {
    easing: Easing.out(Easing.ease),
    extrapolateRight: "clamp",
  });

  // Use the first supplied screen recording as the background, if available
  const primaryRecording = section.screenCallouts.find((c) => c.file);

  return (
    <div
      style={{
        width: "100%",
        height: "100%",
        backgroundColor: "#0F172A",
        display: "flex",
        alignItems: "center",
        justifyContent: "center",
        position: "relative",
        overflow: "hidden",
      }}
    >
      {section.audioFile && <Audio src={section.audioFile} />}

      {primaryRecording?.file ? (
        // Screen recording fills the frame
        <Video
          src={primaryRecording.file}
          style={{
            width: "100%",
            height: "100%",
            objectFit: "contain",
            opacity,
          }}
        />
      ) : (
        // Placeholder when no screen recording is supplied
        <div
          style={{
            opacity,
            display: "flex",
            flexDirection: "column",
            alignItems: "center",
            gap: 24,
            padding: "0 80px",
            textAlign: "center",
          }}
        >
          <div
            style={{
              color: "#94A3B8",
              fontFamily: "monospace",
              fontSize: 28,
              backgroundColor: "#1E293B",
              padding: "16px 32px",
              borderRadius: 8,
              border: "1px solid #334155",
            }}
          >
            [SCREEN RECORDING PLACEHOLDER]
          </div>
          <div
            style={{
              color: "#F1F5F9",
              fontFamily: "'Inter', 'Segoe UI', sans-serif",
              fontWeight: 600,
              fontSize: 44,
              lineHeight: 1.4,
              maxWidth: 860,
            }}
          >
            {section.spokenText}
          </div>
        </div>
      )}

      <OnScreenText text={section.onScreenText} position="bottom" />
    </div>
  );
};
