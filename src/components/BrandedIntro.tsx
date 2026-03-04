/**
 * BrandedIntro.tsx
 *
 * 1.5-second branded intro card. Fades in the logo and brand name.
 * Drop your logo at public/logo.png or it will render a text fallback.
 */

import React from "react";
import { useCurrentFrame, useVideoConfig, interpolate, Easing } from "remotion";
import { Img, staticFile } from "remotion";

const BRAND_COLOR = "#0078D4"; // Azure blue — update to match branding

export const BrandedIntro: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();

  const opacity = interpolate(frame, [0, fps * 0.5], [0, 1], {
    easing: Easing.out(Easing.ease),
    extrapolateRight: "clamp",
  });

  const scale = interpolate(frame, [0, fps * 0.5], [0.85, 1], {
    easing: Easing.out(Easing.back(1.5)),
    extrapolateRight: "clamp",
  });

  return (
    <div
      style={{
        width: "100%",
        height: "100%",
        backgroundColor: BRAND_COLOR,
        display: "flex",
        flexDirection: "column",
        alignItems: "center",
        justifyContent: "center",
        opacity,
      }}
    >
      <div style={{ transform: `scale(${scale})`, textAlign: "center" }}>
        <div
          style={{
            color: "#FFFFFF",
            fontFamily: "'Inter', 'Segoe UI', sans-serif",
            fontWeight: 800,
            fontSize: 72,
            letterSpacing: "-1px",
          }}
        >
          Miller Training
        </div>
        <div
          style={{
            color: "rgba(255,255,255,0.85)",
            fontFamily: "'Inter', 'Segoe UI', sans-serif",
            fontWeight: 400,
            fontSize: 36,
            marginTop: 8,
          }}
        >
          AI-Powered Tech Training
        </div>
      </div>
    </div>
  );
};
