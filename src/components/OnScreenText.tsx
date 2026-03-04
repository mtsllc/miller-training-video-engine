/**
 * OnScreenText.tsx
 *
 * Animated text overlay that fades in over the first 15 frames.
 * Used in every scene to display the on-screen text from the script.
 */

import React from "react";
import { useCurrentFrame, useVideoConfig, interpolate, Easing } from "remotion";

interface Props {
  text: string;
  position?: "top" | "bottom" | "center";
}

export const OnScreenText: React.FC<Props> = ({ text, position = "bottom" }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();

  const opacity = interpolate(frame, [0, fps * 0.5], [0, 1], {
    easing: Easing.out(Easing.ease),
    extrapolateRight: "clamp",
  });

  const positionStyle: React.CSSProperties =
    position === "top"
      ? { top: 80 }
      : position === "center"
      ? { top: "50%", transform: "translate(-50%, -50%)" }
      : { bottom: 140 };

  return (
    <div
      style={{
        position: "absolute",
        left: "50%",
        transform: positionStyle.transform ?? "translateX(-50%)",
        ...positionStyle,
        opacity,
        backgroundColor: "rgba(0,0,0,0.75)",
        color: "#FFFFFF",
        fontFamily: "'Inter', 'Segoe UI', sans-serif",
        fontWeight: 700,
        fontSize: 48,
        padding: "16px 32px",
        borderRadius: 12,
        textAlign: "center",
        maxWidth: 900,
        lineHeight: 1.3,
        backdropFilter: "blur(4px)",
      }}
    >
      {text}
    </div>
  );
};
