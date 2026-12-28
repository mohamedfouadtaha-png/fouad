import { AbsoluteFill, interpolate, spring, useCurrentFrame, useVideoConfig } from "remotion";

export const Hello = ({ text }: { text: string }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const scale = spring({ frame, fps, config: { damping: 12 } });
  const opacity = interpolate(frame, [0, 15], [0, 1], { extrapolateRight: "clamp" });

  return (
    <AbsoluteFill
      style={{ background: "#0f172a", alignItems: "center", justifyContent: "center" }}
    >
      <div
        dir="rtl"
        style={{
          color: "white",
          fontFamily: "sans-serif",
          fontSize: 100,
          fontWeight: 700,
          textAlign: "center",
          padding: 80,
          opacity,
          transform: `scale(${scale})`,
        }}
      >
        {text}
      </div>
    </AbsoluteFill>
  );
};
