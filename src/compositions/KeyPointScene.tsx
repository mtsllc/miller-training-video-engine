/**
 * KeyPointScene.tsx
 *
 * Renders the Key Point section with spoken text and on-screen overlay.
 * Uses a slightly lighter background to visually differentiate from the Hook.
 */

import React from "react";
import { Audio, useCurrentFrame, useVideoConfig, interpolate, Easing } from "remotion";
import { OnScreenText } from "../components/OnScreenText";
import type { ScriptSection } from "../types/script";

interface Props {
  section: ScriptSection;
}

export const KeyPointScene: React.FC<Props> = ({ section }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();

  const opacity = interpolate(frame, [0, fps * 0.3], [0, 1], {
    easing: Easing.out(Easing.ease),
    extrapolateRight: "clamp",
  });

  return (
    <div
      style={{
        width: "100%",
        height: "100%",
        backgroundColor: "#111827",
        display: "flex",
        alignItems: "center",
        justifyContent: "center",
        position: "relative",
      }}
    >
      {section.audioFile && <Audio src={section.audioFile} />}

      <div
        style={{
          opacity,
          color: "#F9FAFB",
          fontFamily: "'Inter', 'Segoe UI', sans-serif",
          fontWeight: 600,
          fontSize: 52,
          textAlign: "center",
          padding: "0 80px",
          lineHeight: 1.4,
          maxWidth: 900,
        }}
      >
        {section.spokenText}
      </div>

      <OnScreenText text={section.onScreenText} position="bottom" />
    </div>
  );
};
