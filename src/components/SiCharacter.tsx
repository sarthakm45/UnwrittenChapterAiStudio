import { memo, useId } from "react";

export type Age = 0 | 1 | 2 | 3;
export type Mood = "idle" | "wave" | "laugh" | "curious" | "walk" | "shy" | "think";
export type Tone = "full" | "dim" | "silhouette";

export const AGE_LABELS = ["4–5", "8", "12", "Today"] as const;
export const AGE_NAMES = ["Little one", "Eight", "Twelve", "Present day"] as const;

const G = 430;
const CX = 120;

interface Cfg {
  H: number; hw: number; hh: number; sw: number; hipw: number; tl: number;
  legW: number; armL: number; aw: number; eRx: number; eRy: number;
}
const CFG: Cfg[] = [
  { H: 236, hw: 49, hh: 44, sw: 21, hipw: 19, tl: 56, legW: 11, armL: 50, aw: 10, eRx: 11.5, eRy: 14.5 },
  { H: 300, hw: 44, hh: 41, sw: 24, hipw: 21, tl: 64, legW: 12, armL: 66, aw: 10, eRx: 10.5, eRy: 13.5 },
  { H: 350, hw: 40, hh: 38, sw: 27, hipw: 25, tl: 78, legW: 13, armL: 80, aw: 11, eRx: 9.5, eRy: 12 },
  { H: 396, hw: 36, hh: 36, sw: 30, hipw: 29, tl: 92, legW: 14, armL: 100, aw: 11, eRx: 9, eRy: 11 },
];

const SKIN = "#f0c8a4";
const SKIN_D = "#dba984";
const HAIR = "#1c1417";
const HAIR_L = "#5b4452";
const INK = "#150d10";

interface Props {
  age: Age;
  mood?: Mood;
  look?: { x: number; y: number };
  outfit?: "default" | "traditional";
  tone?: Tone;
  /** 0..1 — soft light bloom over the face (face not fully revealed) */
  veil?: number;
  shadow?: boolean;
  flip?: boolean;
  className?: string;
  title?: string;
}

function fringe(xl: number, xr: number, fy: number, depths: number[]) {
  const n = depths.length;
  const w = (xr - xl) / n;
  let d = "";
  for (let i = 0; i < n; i++) {
    const x0 = xl + i * w;
    d += ` Q ${x0 + w * 0.45} ${fy + depths[i] * 1.5} ${x0 + w} ${fy - depths[i] * 0.05}`;
  }
  return d;
}

function SiCharacterBase({ age, mood = "idle", look = { x: 0, y: 0 }, outfit = "default", tone = "full", veil = 0, shadow = true, flip, className, title }: Props) {
  const uid = useId().replace(/:/g, "");
  const c = CFG[age];
  const { hw, hh, sw, hipw, tl, legW, armL, aw, eRx, eRy } = c;
  const top = G - c.H;
  const cy = top + hh + 8;
  const chin = cy + hh;
  const sh = chin + 8;
  const hip = sh + tl;
  const trad = age === 3 && outfit === "traditional";
  const eyeY = cy + hh * (age === 0 ? 0.22 : 0.28);
  const eyeDx = hw * 0.46;
  const mouthY = cy + hh * 0.78;
  const L = CX - hw - 5;
  const R = CX + hw + 5;
  const laugh = mood === "laugh";
  const shy = mood === "shy";
  const curious = mood === "curious";
  const legTop = hip - 4;
  const legH = 418 - legTop;

  // palette per age
  const dress = ["#d6a043", "#3e4b69", "#3e4b69", trad ? "#7a2234" : "#2f5d62"][age];
  const shirt = "#efe6d2";
  const ribbon = "#b9423d";

  const fy = cy - hh * 0.06;
  const depths = [[13, 11, 10, 10, 11, 13], [17, 12, 9, 9, 12, 17], [24, 17, 10, 6, 12, 19], [28, 19, 11, 5, 11, 21]][age];
  const lockY = cy + hh * [0.6, 0.78, 1.0, 1.22][age];
  const hairFront =
    `M ${L + 3} ${lockY} L ${L + 9} ${fy} ` +
    fringe(L + 9, R - 9, fy, depths).replace(/^/, "") +
    ` L ${R - 3} ${lockY} L ${R} ${lockY - 8} L ${R} ${cy + hh * 0.1} ` +
    `C ${R + 7} ${cy - hh * 1.65}, ${L - 7} ${cy - hh * 1.65}, ${L} ${cy + hh * 0.1} L ${L} ${lockY - 8} Z`;

  const face = `M ${CX - hw} ${cy - hh * 0.2} C ${CX - hw} ${cy - hh * 1.35}, ${CX + hw} ${cy - hh * 1.35}, ${CX + hw} ${cy - hh * 0.2} C ${CX + hw} ${cy + hh * 0.55}, ${CX + hw * 0.45} ${cy + hh}, ${CX} ${cy + hh} C ${CX - hw * 0.45} ${cy + hh}, ${CX - hw} ${cy + hh * 0.55}, ${CX - hw} ${cy - hh * 0.2} Z`;

  const filter =
    tone === "silhouette"
      ? "brightness(0.09) contrast(1.15) drop-shadow(0 0 2px rgba(255,214,150,0.75)) drop-shadow(0 0 14px rgba(255,190,110,0.28))"
      : tone === "dim"
        ? "brightness(0.5) saturate(0.85)"
        : "none";

  const eye = (side: -1 | 1) => {
    const x = CX + side * eyeDx;
    const clip = `${uid}c${side}`;
    const wing = side * (eRx + 1);
    return (
      <g key={side}>
        {laugh ? (
          <path d={`M ${x - eRx} ${eyeY + 3} Q ${x} ${eyeY - eRy * 0.95} ${x + eRx} ${eyeY + 3}`} stroke={INK} strokeWidth="3.4" fill="none" strokeLinecap="round" />
        ) : (
          <g className={`blink pv-ctr ${side === 1 ? "blink-2" : ""}`}>
            <defs>
              <clipPath id={clip}>
                <ellipse cx={x} cy={eyeY} rx={eRx} ry={eRy} />
              </clipPath>
            </defs>
            <ellipse cx={x} cy={eyeY} rx={eRx} ry={eRy} fill="#fffaf0" />
            <g clipPath={`url(#${clip})`}>
              <g className="eye-look" style={{ transform: `translate(${look.x * 3.2}px, ${look.y * 2.6}px)` }}>
                <ellipse cx={x} cy={eyeY + 1} rx={eRx * 0.8} ry={eRy * 0.98} fill={`url(#${uid}iris)`} />
                <ellipse cx={x} cy={eyeY + 1} rx={eRx * 0.42} ry={eRy * 0.5} fill="#120a0d" />
                <circle cx={x - eRx * 0.28} cy={eyeY - eRy * 0.3} r={eRx * 0.27} fill="#fff" />
                <circle cx={x + eRx * 0.3} cy={eyeY + eRy * 0.38} r={eRx * 0.12} fill="#fff" opacity="0.9" />
              </g>
              <ellipse cx={x} cy={eyeY - eRy * 0.95} rx={eRx * 1.05} ry={eRy * 0.38} fill="#000" opacity="0.18" />
            </g>
            <path d={`M ${x - eRx - 1} ${eyeY - 1} Q ${x} ${eyeY - eRy * 1.42} ${x + eRx + 1} ${eyeY - 1}`} stroke={INK} strokeWidth="3.4" fill="none" strokeLinecap="round" />
            <path d={`M ${x + wing} ${eyeY - 1} l ${side * 3.2} -3.2`} stroke={INK} strokeWidth="2.2" strokeLinecap="round" />
          </g>
        )}
        <path
          d={`M ${x - eRx} ${eyeY - eRy - 6 - (curious && side === 1 ? 4 : 0)} Q ${x} ${eyeY - eRy - 9 - (curious && side === 1 ? 5 : 0)} ${x + eRx} ${eyeY - eRy - 5 - (curious && side === 1 ? 3 : 0)}`}
          stroke={HAIR}
          strokeWidth="2"
          fill="none"
          strokeLinecap="round"
          opacity="0.75"
          style={{ transition: "all .4s" }}
        />
      </g>
    );
  };

  const mouth = () => {
    const mx = CX;
    const my = mouthY;
    if (laugh)
      return (
        <g>
          <path d={`M ${mx - 10} ${my - 2} Q ${mx} ${my + 17} ${mx + 10} ${my - 2} Z`} fill="#6a2230" />
          <ellipse cx={mx} cy={my + 8} rx="5" ry="3" fill="#e17a84" />
        </g>
      );
    if (mood === "wave")
      return <path d={`M ${mx - 8} ${my - 1} Q ${mx} ${my + 11} ${mx + 8} ${my - 1} Z`} fill="#6a2230" stroke="#6a2230" strokeWidth="1" strokeLinejoin="round" />;
    if (curious) return <ellipse cx={mx + 3} cy={my + 2} rx="3.4" ry="4.4" fill="#6a2230" />;
    if (shy) return <path d={`M ${mx - 5} ${my + 1} q 2.5 -3 5 0 t 5 0`} stroke="#8a3b3f" strokeWidth="2" fill="none" strokeLinecap="round" />;
    if (mood === "think") return <path d={`M ${mx - 4} ${my + 1} L ${mx + 5} ${my - 1}`} stroke="#8a3b3f" strokeWidth="2" strokeLinecap="round" />;
    return <path d={`M ${mx - 6} ${my} Q ${mx} ${my + 6} ${mx + 6} ${my}`} stroke="#8a3b3f" strokeWidth="2.2" fill="none" strokeLinecap="round" />;
  };

  // ---------- back hair ----------
  const backCap = <ellipse cx={CX} cy={cy - 2} rx={hw + 5} ry={hh + 7} fill={HAIR} />;
  const hairBack = () => {
    if (age === 0)
      return (
        <g>
          {[-1, 1].map((s) => (
            <g key={s}>
              <ellipse cx={CX + s * (hw + 11)} cy={cy + hh * 0.75} rx="12" ry="30" fill={HAIR} transform={`rotate(${s * -10} ${CX + s * (hw + 11)} ${cy + hh * 0.75})`} />
            </g>
          ))}
          {backCap}
        </g>
      );
    if (age === 1)
      return (
        <g>
          {[-1, 1].map((s) => (
            <g key={s}>
              {[0, 1, 2, 3, 4].map((i) => (
                <ellipse key={i} cx={CX + s * (hw + 2 + i * 1.5)} cy={cy + hh * 0.7 + i * 15} rx={9 - i * 0.6} ry="11" fill={HAIR} />
              ))}
              <circle cx={CX + s * (hw + 8)} cy={cy + hh * 0.7 + 4 * 15 + 12} r="4.5" fill={ribbon} />
            </g>
          ))}
          {backCap}
        </g>
      );
    if (age === 2)
      return (
        <g>
          <path d={`M ${CX - hw - 6} ${cy} C ${CX - hw - 16} ${cy + hh * 2.2}, ${CX - hw - 6} ${hip - 6}, ${CX - hw + 6} ${hip + 8} L ${CX + hw - 6} ${hip + 8} C ${CX + hw + 6} ${hip - 6}, ${CX + hw + 16} ${cy + hh * 2.2}, ${CX + hw + 6} ${cy} Z`} fill={HAIR} />
          {backCap}
        </g>
      );
    return (
      <g>
        <path
          d={`M ${CX - hw - 7} ${cy} C ${CX - hw - 26} ${cy + hh * 2.2}, ${CX - hw - 20} ${hip - 20}, ${CX - hw - 8} ${hip + 22} Q ${CX - hw * 0.5} ${hip + 36} ${CX - 8} ${hip + 20} Q ${CX + 6} ${hip + 40} ${CX + hw * 0.5} ${hip + 22} Q ${CX + hw + 4} ${hip + 34} ${CX + hw + 10} ${hip + 14} C ${CX + hw + 22} ${hip - 22}, ${CX + hw + 24} ${cy + hh * 2.2}, ${CX + hw + 7} ${cy} Z`}
          fill={HAIR}
        />
        <path d={`M ${CX - hw - 12} ${cy + hh * 1.8} C ${CX - hw - 18} ${hip - 30}, ${CX - hw - 12} ${hip}, ${CX - hw - 6} ${hip + 14}`} stroke={HAIR_L} strokeWidth="2.4" fill="none" opacity="0.5" strokeLinecap="round" />
        <path d={`M ${CX + hw + 13} ${cy + hh * 1.8} C ${CX + hw + 19} ${hip - 30}, ${CX + hw + 14} ${hip}, ${CX + hw + 8} ${hip + 14}`} stroke={HAIR_L} strokeWidth="2.4" fill="none" opacity="0.5" strokeLinecap="round" />
        {backCap}
        {trad &&
          Array.from({ length: 9 }).map((_, i) => (
            <circle key={i} cx={CX + hw + 10 - i * 0.6} cy={cy + hh * 0.5 + i * 11} r="3.2" fill="#fff6e2" />
          ))}
      </g>
    );
  };

  // ---------- body ----------
  const legX = [-1, 1].map((s) => CX + s * hipw * 0.5);
  const sock = age === 1 || age === 2 || age === 0;
  const legs = (
    <g>
      {legX.map((x, i) => (
        <g key={i} className={`${i === 0 ? "leg-l" : "leg-r"} pv-top`}>
          <rect x={x - legW / 2} y={legTop} width={legW} height={legH} rx={legW / 2} fill={age === 3 && !trad ? "#d8ccb1" : SKIN} />
          {sock && <rect x={x - legW / 2} y={398} width={legW} height={22} fill="#f5efe2" />}
          {age === 3 && trad && <rect x={x - legW / 2} y={400} width={legW} height={18} fill="#d8ccb1" opacity="0" />}
          <path
            d={`M ${x - legW / 2 - 2} 417 h ${legW + 7} q 5 0 5 6 v 7 h ${-(legW + 14)} v -7 q 0 -6 ${3} -6 z`}
            fill={age === 3 ? (trad ? "#b99a5b" : "#7a4a3a") : age === 0 ? "#8a4b3a" : "#1f1b22"}
            transform={`translate(${(i === 0 ? -1 : 1) * -1} 0)`}
          />
        </g>
      ))}
    </g>
  );

  const sleeveLen = [14, 24, 26, trad ? 30 : 62][age];
  const sleeveColor = [dress, shirt, shirt, trad ? "#264f4a" : dress][age];
  const arm = (s: -1 | 1) => (
    <g key={s} transform={`translate(${CX + s * (sw - 1)} ${sh + 5})`}>
      <g className={`${s === -1 ? "arm-l" : "arm-r"} pv-top`}>
        <rect x={-aw / 2} y="0" width={aw} height={armL} rx={aw / 2} fill={SKIN} />
        <rect x={-aw / 2} y={armL - 12} width={aw} height="12" rx={aw / 2} fill={SKIN_D} opacity="0.0" />
        <rect x={-aw / 2 - 1.5} y="0" width={aw + 3} height={sleeveLen} rx={aw / 2} fill={sleeveColor} />
        {trad && [0, 1, 2, 3].map((i) => <rect key={i} x={-aw / 2 - 0.6} y={armL - 15 + i * 3.2} width={aw + 1.2} height="1.7" rx="0.8" fill="#d9b24f" />)}
        <circle cx="0" cy={armL - 1} r={aw * 0.62} fill={SKIN} />
      </g>
    </g>
  );

  const hemY = [388, 350, 336, trad ? 420 : 334][age];
  let outfitBody: React.ReactNode;
  if (age === 0) {
    outfitBody = (
      <g>
        <path d={`M ${CX - sw} ${sh} L ${CX + sw} ${sh} L ${CX + hipw + 2} ${hip - 6} Q ${CX + hipw + 26} ${hemY - 18} ${CX + hipw + 30} ${hemY} Q ${CX} ${hemY + 8} ${CX - hipw - 30} ${hemY} Q ${CX - hipw - 26} ${hemY - 18} ${CX - hipw - 2} ${hip - 6} Z`} fill={dress} />
        {[[-12, 18], [8, 30], [-2, 8], [18, 12], [-22, 32], [24, 34]].map(([dx, dy], i) => <circle key={i} cx={CX + dx} cy={hip + dy} r="2.6" fill="#f5e7c0" opacity="0.85" />)}
        <path d={`M ${CX - sw + 2} ${sh} Q ${CX} ${sh + 15} ${CX + sw - 2} ${sh} Z`} fill="#f5efe2" />
        <rect x={CX - sw - 2} y={hip - 10} width={sw * 2 + 4} height="5" fill="#b9423d" opacity="0.9" />
        <circle cx={CX - sw} cy={sh + 8} r="12" fill={dress} />
        <circle cx={CX + sw} cy={sh + 8} r="12" fill={dress} />
      </g>
    );
  } else if (age === 1 || age === 2) {
    const hipY = age === 1 ? hip - 14 : hip - 16;
    outfitBody = (
      <g>
        <path d={`M ${CX - sw} ${sh} L ${CX + sw} ${sh} L ${CX + hipw} ${hip} L ${CX - hipw} ${hip} Z`} fill={shirt} />
        <path d={`M ${CX - sw + 4} ${sh} L ${CX - sw + 12} ${hipY} L ${CX + sw - 12} ${hipY} L ${CX + sw - 4} ${sh} L ${CX + sw - 10} ${sh} L ${CX + sw - 17} ${sh + 20} L ${CX - sw + 17} ${sh + 20} L ${CX - sw + 10} ${sh} Z`} fill={dress} />
        <path d={`M ${CX - hipw - 2} ${hipY} L ${CX + hipw + 2} ${hipY} L ${CX + hipw + 22} ${hemY} Q ${CX} ${hemY + 7} ${CX - hipw - 22} ${hemY} Z`} fill={dress} />
        {[-3, -2, -1, 0, 1, 2, 3].map((k) => <path key={k} d={`M ${CX + k * 7} ${hipY + 4} L ${CX + k * 10.5} ${hemY + 3}`} stroke="#000" strokeOpacity="0.2" strokeWidth="1.4" />)}
        {age === 1 ? (
          <g>
            <path d={`M ${CX - 10} ${sh} L ${CX} ${sh + 10} L ${CX + 10} ${sh} Z`} fill="#f5efe2" />
            <circle cx={CX} cy={sh + 10} r="4" fill={ribbon} />
            <path d={`M ${CX} ${sh + 10} l -9 -3 v 7 z M ${CX} ${sh + 10} l 9 -3 v 7 z`} fill={ribbon} />
          </g>
        ) : (
          <g>
            <path d={`M ${CX - 11} ${sh} L ${CX} ${sh + 12} L ${CX + 11} ${sh} Z`} fill="#f5efe2" />
            <path d={`M ${CX - 3} ${sh + 11} L ${CX + 3} ${sh + 11} L ${CX + 5} ${sh + 38} L ${CX} ${sh + 44} L ${CX - 5} ${sh + 38} Z`} fill={ribbon} />
          </g>
        )}
      </g>
    );
  } else if (!trad) {
    outfitBody = (
      <g>
        <path d={`M ${CX - sw} ${sh} L ${CX + sw} ${sh} L ${CX + hipw + 3} ${hip} L ${CX + hipw + 11} ${hemY} L ${CX - hipw - 11} ${hemY} L ${CX - hipw - 3} ${hip} Z`} fill={dress} />
        <path d={`M ${CX - 12} ${sh} L ${CX} ${sh + 22} L ${CX + 12} ${sh}`} stroke="#d9b868" strokeWidth="2" fill="none" />
        <path d={`M ${CX - hipw - 11} ${hemY - 5} L ${CX + hipw + 11} ${hemY - 5}`} stroke="#d9b868" strokeWidth="3" />
        {[-2, -1, 0, 1, 2].map((k) => <circle key={k} cx={CX + k * 6} cy={sh + 40 + Math.abs(k) * 2} r="1.6" fill="#d9b868" opacity="0.8" />)}
        <path d={`M ${CX} ${hemY - 5} L ${CX} ${hemY}`} stroke="#000" strokeOpacity="0.2" />
      </g>
    );
  } else {
    // traditional: saree with blouse and pallu
    outfitBody = (
      <g>
        <path d={`M ${CX - hipw - 2} ${hip - 18} L ${CX + hipw + 2} ${hip - 18} L ${CX + hipw + 20} 420 Q ${CX} 428 ${CX - hipw - 20} 420 Z`} fill={dress} />
        {[-3, -2, -1, 0, 1, 2, 3].map((k) => <path key={k} d={`M ${CX + k * 5} ${hip + 2} Q ${CX + k * 8} 330 ${CX + k * 9.5} 420`} stroke="#000" strokeOpacity="0.22" strokeWidth="1.3" fill="none" />)}
        <path d={`M ${CX - hipw - 20} 410 Q ${CX} 420 ${CX + hipw + 20} 410 L ${CX + hipw + 20} 420 Q ${CX} 428 ${CX - hipw - 20} 420 Z`} fill="#c9a24c" />
        <path d={`M ${CX - sw} ${sh} L ${CX + sw} ${sh} L ${CX + hipw} ${sh + 36} L ${CX - hipw} ${sh + 36} Z`} fill="#264f4a" />
        <path d={`M ${CX - hipw} ${sh + 36} L ${CX + hipw} ${sh + 36} L ${CX + hipw} ${hip - 16} L ${CX - hipw} ${hip - 16} Z`} fill={SKIN} />
        <path d={`M ${CX - 10} ${sh} Q ${CX} ${sh + 16} ${CX + 10} ${sh}`} stroke="#c9a24c" strokeWidth="2" fill="none" />
        {/* pallu */}
        <path d={`M ${CX - sw + 2} ${sh - 2} L ${CX - sw + 14} ${sh - 2} L ${CX + hipw + 16} ${hip + 70} L ${CX + hipw - 8} ${hip + 76} Z`} fill={dress} />
        <path d={`M ${CX - sw + 14} ${sh - 2} L ${CX + hipw + 16} ${hip + 70} L ${CX + hipw + 8} ${hip + 72} L ${CX - sw + 8} ${sh - 2} Z`} fill="#c9a24c" />
        <path d={`M ${CX + hipw - 8} ${hip + 76} L ${CX + hipw + 16} ${hip + 70} L ${CX + hipw + 22} ${hip + 130} L ${CX + hipw - 6} ${hip + 132} Z`} fill={dress} />
        <path d={`M ${CX + hipw - 6} ${hip + 128} L ${CX + hipw + 22} ${hip + 126} L ${CX + hipw + 22} ${hip + 134} L ${CX + hipw - 6} ${hip + 136} Z`} fill="#c9a24c" />
      </g>
    );
  }

  const earY = eyeY + 6;
  const trailLen = trad ? 0 : 0;
  void trailLen;

  const content = (
    <g className="bob">
      {hairBackWrap(hairBack())}
      {legs}
      {outfitBody}
      <rect x={CX - 5.5} y={chin - 8} width="11" height="20" rx="4" fill={SKIN_D} />
      {arm(-1)}
      {arm(1)}
      <g className="head pv-bot">
        <circle cx={CX - hw} cy={earY} r="6" fill={SKIN} />
        <circle cx={CX + hw} cy={earY} r="6" fill={SKIN} />
        {trad && (
          <g>
            <circle cx={CX - hw - 1} cy={earY + 9} r="3" fill="#d9b24f" />
            <circle cx={CX + hw + 1} cy={earY + 9} r="3" fill="#d9b24f" />
            <path d={`M ${CX - hw - 4} ${earY + 12} h 6 l -3 7 z M ${CX + hw - 2} ${earY + 12} h 6 l -3 7 z`} fill="#d9b24f" />
          </g>
        )}
        <path d={face} fill={SKIN} />
        <ellipse cx={CX} cy={cy + hh * 0.9} rx={hw * 0.5} ry="3" fill={SKIN_D} opacity="0.35" />
        <g className="blush" opacity={shy ? 0.85 : 0.5}>
          <ellipse cx={CX - hw * 0.62} cy={eyeY + eRy + 4} rx="9" ry="5" fill="#ee8a8f" opacity="0.65" />
          <ellipse cx={CX + hw * 0.62} cy={eyeY + eRy + 4} rx="9" ry="5" fill="#ee8a8f" opacity="0.65" />
        </g>
        {eye(-1)}
        {eye(1)}
        <path d={`M ${CX - 1.5} ${eyeY + eRy + 3} q 1.5 2.2 3 0`} stroke={SKIN_D} strokeWidth="1.6" fill="none" strokeLinecap="round" />
        {mouth()}
        {trad && <circle cx={CX} cy={eyeY - eRy * 0.7} r="2.3" fill="#b3262e" />}
        <g className="hair-front pv-top">
          <path d={hairFront} fill={HAIR} />
          <path d={`M ${CX - hw * 0.55} ${cy - hh * 0.95} Q ${CX - hw * 0.1} ${cy - hh * 1.28} ${CX + hw * 0.45} ${cy - hh * 1.02}`} stroke={HAIR_L} strokeWidth="3" fill="none" opacity="0.5" strokeLinecap="round" />
          {age === 0 && [-1, 1].map((s) => <circle key={s} cx={CX + s * (hw + 4)} cy={cy - hh * 0.05} r="5.5" fill={ribbon} />)}
          {age === 2 && <path d={`M ${L + 6} ${cy - hh * 0.35} C ${CX - hw * 0.5} ${cy - hh * 1.4}, ${CX + hw * 0.5} ${cy - hh * 1.4}, ${R - 6} ${cy - hh * 0.35}`} stroke={ribbon} strokeWidth="4.5" fill="none" strokeLinecap="round" />}
          {age === 1 && <path d={`M ${CX + hw * 0.55} ${cy - hh * 0.92} l 9 -6 v 12 z M ${CX + hw * 0.55} ${cy - hh * 0.92} l -9 -6 v 12 z`} fill={ribbon} transform="translate(0 2)" />}
          {age === 3 && !trad && <circle cx={CX + hw * 0.7} cy={cy - hh * 0.75} r="3" fill="#d9b868" />}
        </g>
        {veil > 0 && (
          <g opacity={veil} style={{ transition: "opacity 1.6s ease" }}>
            <ellipse cx={CX} cy={cy + hh * 0.25} rx={hw * 1.1} ry={hh * 0.95} fill={`url(#${uid}veil)`} />
          </g>
        )}
      </g>
    </g>
  );

  function hairBackWrap(n: React.ReactNode) {
    return <g className="hair-back pv-top">{n}</g>;
  }

  return (
    <svg
      viewBox="0 0 240 440"
      className={`si ${className ?? ""}`}
      data-mood={mood}
      role="img"
      aria-label={title ?? "Si AI"}
      style={{ filter, transition: "filter 2.4s ease", transform: flip ? "scaleX(-1)" : undefined, overflow: "visible" }}
    >
      <defs>
        <radialGradient id={`${uid}iris`} cx="50%" cy="35%" r="75%">
          <stop offset="0" stopColor="#6b4129" />
          <stop offset="0.55" stopColor="#3a2118" />
          <stop offset="1" stopColor="#231210" />
        </radialGradient>
        <radialGradient id={`${uid}veil`}>
          <stop offset="0" stopColor="#fff4da" stopOpacity="1" />
          <stop offset="0.6" stopColor="#ffe9bd" stopOpacity="0.92" />
          <stop offset="1" stopColor="#ffe9bd" stopOpacity="0" />
        </radialGradient>
      </defs>
      {shadow && <ellipse cx={CX} cy="430" rx={52 + age * 4} ry="6" fill="#000" opacity="0.35" />}
      {content}
    </svg>
  );
}

export const SiCharacter = memo(SiCharacterBase);
