/**
 * BrandedOutro.tsx
 *
 * 2-second branded outro with CTA overlay and follow prompt.
 */

import React from "react";
import { useCurrentFrame, useVideoConfig, interpolate, Easing } from "remotion";

const BRAND_COLOR = "#0078D4";

interface Props {
  ctaText: string;
}

export const BrandedOutro: React.FC<Props> = ({ ctaText }) => {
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
        backgroundColor: "#000000",
        display: "flex",
        flexDirection: "column",
        alignItems: "center",
        justifyContent: "center",
        opacity,
        gap: 32,
      }}
    >
      <div
        style={{
          color: "#FFFFFF",
          fontFamily: "'Inter', 'Segoe UI', sans-serif",
          fontWeight: 800,
          fontSize: 56,
          textAlign: "center",
          padding: "0 60px",
          lineHeight: 1.2,
        }}
      >
        {ctaText}
      </div>
      <div
        style={{
          color: BRAND_COLOR,
          fontFamily: "'Inter', 'Segoe UI', sans-serif",
          fontWeight: 600,
          fontSize: 36,
        }}
      >
        @MillerTraining
      </div>
    </div>
  );
};
