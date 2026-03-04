/**
 * HookScene.tsx
 *
 * Renders the Hook section: bold hook text centered on a dark background
 * with the on-screen text overlay at the bottom.
 */

import React from "react";
import { Audio, useCurrentFrame, useVideoConfig, interpolate, Easing } from "remotion";
import { OnScreenText } from "../components/OnScreenText";
import type { ScriptSection } from "../types/script";

interface Props {
  section: ScriptSection;
}

export const HookScene: React.FC<Props> = ({ section }) => {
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
        backgroundColor: "#0A0A0A",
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
          color: "#FFFFFF",
          fontFamily: "'Inter', 'Segoe UI', sans-serif",
          fontWeight: 800,
          fontSize: 72,
          textAlign: "center",
          padding: "0 80px",
          lineHeight: 1.2,
          maxWidth: 900,
        }}
      >
        {section.spokenText}
      </div>

      <OnScreenText text={section.onScreenText} position="bottom" />
    </div>
  );
};
