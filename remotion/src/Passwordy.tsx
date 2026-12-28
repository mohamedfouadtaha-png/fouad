import type { CSSProperties, ReactNode } from "react";
import { loadFont } from "@remotion/fonts";
import {
  AbsoluteFill,
  Easing,
  Img,
  Sequence,
  interpolate,
  spring,
  staticFile,
  useCurrentFrame,
  useVideoConfig,
} from "remotion";

const asset = (name: string) => staticFile(`passwordy/${name}`);
const FONT = "PasswordyArabic";
loadFont({ family: FONT, url: asset("NotoSansArabic-Regular.ttf"), weight: "400" });
loadFont({ family: FONT, url: asset("NotoSansArabic-Bold.ttf"), weight: "700" });

const GRADIENT = "linear-gradient(145deg, #2c3bb8, #6a3fd1 55%, #00a6b8)";
const DARK = "#0f1124";
const TEAL = "#19c3d6";

// A crop of the screenshot (in its own 1320x2868 pixels) that lifts out of the phone.
type Crop = { x: number; y: number; w: number; h: number; dy?: number };
type Feature = { title: string; sub: string; image: string; crops: Crop[] };

const FEATURES: Feature[] = [
  {
    title: "افتحه بوشّك أو ببصمتك",
    sub: "ومن غيرك محدش يدخل",
    image: "05-lock.png",
    crops: [{ x: 132, y: 1949, w: 1057, h: 159, dy: -60 }],
  },
  {
    title: "كل حساباتك في خزنة واحدة",
    sub: "حسابات وبطاقات وملاحظات سرية",
    image: "01-home.png",
    crops: [
      { x: 47, y: 902, w: 1226, h: 215, dy: -50 },
      { x: 47, y: 1146, w: 1226, h: 213 },
      { x: 47, y: 1388, w: 1226, h: 213, dy: 50 },
    ],
  },
  {
    title: "كود التحقق جوّه التطبيق",
    sub: "من غير ما تحتاج تطبيق تاني",
    image: "02-item-2fa.png",
    crops: [{ x: 47, y: 1554, w: 1226, h: 208 }],
  },
  {
    title: "اكشف كلمات السر الضعيفة",
    sub: "والمتكررة كمان",
    image: "03-health.png",
    crops: [{ x: 47, y: 353, w: 1226, h: 409, dy: 40 }],
  },
  {
    title: "كلمة سر قوية بضغطة",
    sub: "والتطبيق يحفظها لك",
    image: "04-generator-passphrase.png",
    crops: [{ x: 47, y: 592, w: 1226, h: 479 }],
  },
];

const HOOK = 88;
const LOGO_AT = 76;
const FEATURES_AT = 155;
const FEATURE_LEN = 92;
const OFFLINE_AT = FEATURES_AT + FEATURES.length * FEATURE_LEN;
const END_AT = OFFLINE_AT + 108;
export const DURATION = END_AT + 100;

const clamp = { extrapolateLeft: "clamp", extrapolateRight: "clamp" } as const;
const ease = Easing.bezier(0.22, 1, 0.36, 1);
const text: CSSProperties = {
  fontFamily: `${FONT}, sans-serif`,
  direction: "rtl",
  textAlign: "center",
  color: "white",
};

const Rise = ({ delay = 0, children, style }: { delay?: number; children: ReactNode; style?: CSSProperties }) => {
  const p = interpolate(useCurrentFrame() - delay, [0, 18], [0, 1], { ...clamp, easing: ease });
  return (
    <div style={{ ...style, opacity: p, transform: `translateY(${(1 - p) * 60}px)` }}>{children}</div>
  );
};

/** Reveals its children through a growing circle. */
const Iris = ({ y = 960, children }: { y?: number; children: ReactNode }) => {
  const r = interpolate(useCurrentFrame(), [0, 20], [0, 1700], {
    ...clamp,
    easing: Easing.inOut(Easing.cubic),
  });
  return <AbsoluteFill style={{ clipPath: `circle(${r}px at 540px ${y}px)` }}>{children}</AbsoluteFill>;
};

const Hook = () => {
  const frame = useCurrentFrame();
  const dots = Math.floor(interpolate(frame, [22, 44], [0, 8], clamp));
  const wrong = frame >= 50;
  const shake = wrong ? Math.sin((frame - 50) * 1.5) * 26 * Math.exp(-(frame - 50) / 6) : 0;
  return (
    <AbsoluteFill style={{ background: DARK, alignItems: "center", justifyContent: "center" }}>
      <Rise delay={-20} style={{ ...text, fontSize: 104, fontWeight: 700, lineHeight: 1.5 }}>
        نسيت كلمة السر
        <br />
        تاني؟
      </Rise>
      <Rise delay={-20} style={{ marginTop: 90 }}>
        <div
          style={{
            width: 820,
            height: 170,
            borderRadius: 44,
            background: "#1a1d38",
            border: `5px solid ${wrong ? "#ff5a6e" : "#4a55a8"}`,
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
            gap: 30,
            transform: `translateX(${shake}px)`,
          }}
        >
          {Array.from({ length: 8 }, (_, i) => (
            <div
              key={i}
              style={{
                width: 34,
                height: 34,
                borderRadius: 17,
                background: wrong ? "#ff5a6e" : "white",
                opacity: i < dots ? 1 : 0,
              }}
            />
          ))}
        </div>
      </Rise>
      <div style={{ ...text, height: 90, marginTop: 36, fontSize: 52, color: "#ff8492", opacity: wrong ? 1 : 0 }}>
        كلمة السر غلط
      </div>
    </AbsoluteFill>
  );
};

const Icon = ({ size, delay = 0 }: { size: number; delay?: number }) => {
  const { fps } = useVideoConfig();
  const s = spring({ frame: useCurrentFrame() - delay, fps, config: { damping: 13, stiffness: 120 } });
  return (
    <Img
      src={asset("icon.png")}
      style={{
        width: size,
        height: size,
        borderRadius: size * 0.225,
        boxShadow: "0 40px 90px rgba(10,12,50,.45)",
        transform: `scale(${s})`,
      }}
    />
  );
};

const Logo = () => (
  <Iris y={1040}>
    <AbsoluteFill style={{ background: GRADIENT, alignItems: "center", justifyContent: "center" }}>
      <Icon size={400} delay={8} />
      <Rise delay={18} style={{ ...text, fontSize: 170, fontWeight: 700, lineHeight: 1.5, marginTop: 40 }}>
        باسوردى
      </Rise>
      <Rise delay={26} style={{ ...text, fontSize: 60 }}>
        مدير كلمات سر من غير إنترنت
      </Rise>
    </AbsoluteFill>
  </Iris>
);

const PHONE_W = 760;
const PHONE_X = (1080 - PHONE_W) / 2;
const PHONE_Y = 590;
const K = PHONE_W / 1320;
const PHONE_H = 2868 * K;

const Lifted = ({ image, crop, delay }: { image: string; crop: Crop; delay: number }) => {
  const { fps } = useVideoConfig();
  const frame = useCurrentFrame();
  const inP = spring({ frame: frame - delay, fps, config: { damping: 15, stiffness: 110 } });
  const outP = interpolate(frame, [FEATURE_LEN - 14, FEATURE_LEN - 4], [1, 0], { ...clamp, easing: Easing.inOut(Easing.quad) });
  const p = inP * outP;
  if (frame < delay || outP === 0) return null;
  return (
    <div
      style={{
        position: "absolute",
        left: PHONE_X + crop.x * K,
        top: PHONE_Y + crop.y * K,
        width: crop.w * K,
        height: crop.h * K,
        borderRadius: Math.min(36, (crop.h * K) / 2),
        overflow: "hidden",
        transform: `translateY(${(crop.dy ?? 0) * p}px) scale(${1 + 0.36 * p})`,
        boxShadow: `0 ${30 * p}px ${70 * p}px rgba(10,12,50,${0.45 * p})`,
      }}
    >
      <Img
        src={asset(image)}
        style={{ position: "absolute", width: PHONE_W, maxWidth: "none", left: -crop.x * K, top: -crop.y * K }}
      />
    </div>
  );
};

const FeatureText = ({ feature }: { feature: Feature }) => {
  const out = interpolate(useCurrentFrame(), [FEATURE_LEN - 9, FEATURE_LEN], [1, 0], clamp);
  return (
    <div style={{ position: "absolute", top: 210, width: "100%", opacity: out }}>
      <Rise delay={4} style={{ ...text, fontSize: 82, fontWeight: 700, lineHeight: 1.5 }}>
        {feature.title}
      </Rise>
      <Rise delay={11} style={{ ...text, fontSize: 52, marginTop: 14, opacity: 0.9 }}>
        {feature.sub}
      </Rise>
    </div>
  );
};

const Features = () => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const enter = spring({ frame, fps, config: { damping: 18, stiffness: 90 } });
  // The phone stays put; its screens slide by like navigating the app.
  const position = FEATURES.slice(1).reduce(
    (sum, _, i) =>
      sum +
      interpolate(frame, [(i + 1) * FEATURE_LEN - 6, (i + 1) * FEATURE_LEN + 12], [0, 1], {
        ...clamp,
        easing: Easing.inOut(Easing.cubic),
      }),
    0,
  );
  return (
    <AbsoluteFill style={{ background: GRADIENT }}>
      <div
        style={{
          position: "absolute",
          left: PHONE_X - 18,
          top: PHONE_Y - 18,
          width: PHONE_W + 36,
          height: PHONE_H + 36,
          borderRadius: 108,
          background: "#0b0d1c",
          boxShadow: "0 50px 120px rgba(10,12,50,.5)",
          transform: `translateY(${(1 - enter) * 1400}px)`,
        }}
      >
        <div style={{ position: "absolute", inset: 18, borderRadius: 90, overflow: "hidden", background: "#f4f5fb" }}>
          {FEATURES.map((f, i) => (
            <Img
              key={f.image}
              src={asset(f.image)}
              style={{
                position: "absolute",
                width: PHONE_W,
                // RTL navigation: the next screen comes in from the left.
                transform: `translateX(${(position - i) * PHONE_W}px)`,
              }}
            />
          ))}
        </div>
      </div>
      {FEATURES.map((f, i) => (
        <Sequence key={f.image} from={i * FEATURE_LEN} durationInFrames={FEATURE_LEN}>
          <FeatureText feature={f} />
          {f.crops.map((c, j) => (
            <Lifted key={c.y} image={f.image} crop={c} delay={24 + j * 5} />
          ))}
        </Sequence>
      ))}
    </AbsoluteFill>
  );
};

const Offline = () => {
  const frame = useCurrentFrame();
  return (
    <Iris>
      <AbsoluteFill style={{ background: DARK, justifyContent: "center" }}>
        {["إنترنت", "حسابات", "إعلانات", "تتبّع"].map((word, i) => {
          const at = 14 + i * 14;
          const strike = interpolate(frame, [at + 8, at + 18], [0, 1], { ...clamp, easing: ease });
          return (
            <Rise key={word} delay={at} style={{ ...text, fontSize: 124, fontWeight: 700, lineHeight: 1.75 }}>
              <span style={{ color: TEAL }}>من غير </span>
              <span style={{ position: "relative", display: "inline-block" }}>
                <span style={{ opacity: 1 - 0.45 * strike }}>{word}</span>
                <span
                  style={{
                    position: "absolute",
                    right: -10,
                    top: "54%",
                    height: 10,
                    borderRadius: 5,
                    width: `calc(${strike * 100}% + ${strike * 20}px)`,
                    background: "#ff5a6e",
                  }}
                />
              </span>
            </Rise>
          );
        })}
      </AbsoluteFill>
    </Iris>
  );
};

const End = () => (
  <Iris>
    <AbsoluteFill style={{ background: GRADIENT, alignItems: "center", justifyContent: "center" }}>
      <Icon size={340} delay={8} />
      <Rise delay={16} style={{ ...text, fontSize: 160, fontWeight: 700, lineHeight: 1.5, marginTop: 30 }}>
        باسوردى
      </Rise>
      <Rise delay={20} style={{ ...text, direction: "ltr", fontSize: 58, letterSpacing: 2 }}>
        Passwordy
      </Rise>
      <Rise delay={30} style={{ ...text, fontSize: 66, fontWeight: 700, lineHeight: 1.6, marginTop: 90 }}>
        كلمات سرّك عمرها
        <br />
        ما بتخرج من موبايلك
      </Rise>
    </AbsoluteFill>
  </Iris>
);

export const Passwordy = () => (
  <AbsoluteFill style={{ background: DARK }}>
    <Sequence durationInFrames={HOOK + 10}>
      <Hook />
    </Sequence>
    <Sequence from={LOGO_AT} durationInFrames={FEATURES_AT - LOGO_AT}>
      <Logo />
    </Sequence>
    <Sequence from={FEATURES_AT} durationInFrames={OFFLINE_AT - FEATURES_AT + 21}>
      <Features />
    </Sequence>
    <Sequence from={OFFLINE_AT} durationInFrames={END_AT - OFFLINE_AT + 21}>
      <Offline />
    </Sequence>
    <Sequence from={END_AT}>
      <End />
    </Sequence>
  </AbsoluteFill>
);
