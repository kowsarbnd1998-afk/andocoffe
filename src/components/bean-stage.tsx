import { motion, useReducedMotion } from "motion/react";

/** A little bean glyph, centred on 0,0. */
function Bean({ size = 8, fill = "#8a4a24" }: { size?: number; fill?: string }) {
  return (
    <g>
      <ellipse rx={size * 0.62} ry={size} fill={fill} />
      <ellipse rx={size * 0.62} ry={size} fill="url(#beanShade)" />
      <path
        d={`M0 ${-size * 0.85}C${size * 0.28} ${-size * 0.3} ${-size * 0.28} ${size * 0.3} 0 ${size * 0.85}`}
        fill="none"
        stroke="#3a1c0c"
        strokeOpacity={0.55}
        strokeWidth={size * 0.14}
        strokeLinecap="round"
      />
      <ellipse cx={-size * 0.22} cy={-size * 0.35} rx={size * 0.16} ry={size * 0.34} fill="#fff" fillOpacity={0.18} />
    </g>
  );
}

const BEANS = [
  { x: 128, delay: 0, drift: -6, rot: -140, size: 7.5 },
  { x: 160, delay: 0.55, drift: 4, rot: 120, size: 8.5 },
  { x: 190, delay: 1.1, drift: 7, rot: 180, size: 7 },
  { x: 146, delay: 1.65, drift: -3, rot: -90, size: 6.5 },
];

export function BeanStage({ drink }: { drink: { id: string; name: string } }) {
  const reduce = useReducedMotion() ?? false;
  const fillH = drink.id === "latte" ? 48 : drink.id === "americano" ? 44 : drink.id === "cappuccino" ? 40 : 34;
  const fillTop = 352 - fillH;

  return (
    <div className="glass relative overflow-hidden rounded-[32px] p-5 sm:p-6">
      <div className="pointer-events-none absolute -top-24 left-1/2 h-56 w-56 -translate-x-1/2 rounded-full bg-[#ff7a18]/20 blur-3xl" />

      <div className="relative flex items-center justify-between gap-3">
        <div className="flex items-center gap-2 text-[13px] text-[#ffd9b8]">
          <span className="live-dot" />
          عصاره‌گیری زنده
        </div>
        <span className="rounded-full border border-[#ff7a18]/25 bg-[#ff7a18]/8 px-2.5 py-1 text-[11px] text-[#ffb067]">
          ۹ بار · ۹۳°
        </span>
      </div>

      <div className="relative mx-auto mt-1 w-full max-w-[320px]">
        <svg viewBox="0 0 320 400" className="h-auto w-full" role="img" aria-label={`عصاره‌گیری ${drink.name}`}>
          <defs>
            <linearGradient id="hopperGlass" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0" stopColor="#ffb27a" stopOpacity="0.22" />
              <stop offset="1" stopColor="#ff9a4d" stopOpacity="0.06" />
            </linearGradient>
            <linearGradient id="steel" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0" stopColor="#4a4340" />
              <stop offset="0.4" stopColor="#242022" />
              <stop offset="1" stopColor="#121114" />
            </linearGradient>
            <linearGradient id="cupGlass" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0" stopColor="#ffd0a1" stopOpacity="0.16" />
              <stop offset="1" stopColor="#ff7a18" stopOpacity="0.03" />
            </linearGradient>
            <linearGradient id="coffeeFill" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0" stopColor="#c07c3f" />
              <stop offset="0.35" stopColor="#8a4a22" />
              <stop offset="1" stopColor="#3a1a0a" />
            </linearGradient>
            <linearGradient id="stream" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0" stopColor="#7d431f" />
              <stop offset="1" stopColor="#4a2410" />
            </linearGradient>
            <radialGradient id="beanShade" cx="0.3" cy="0.3" r="0.8">
              <stop offset="0" stopColor="#b9743c" stopOpacity="0.55" />
              <stop offset="1" stopColor="#3a1c0c" stopOpacity="0.55" />
            </radialGradient>
            <radialGradient id="stageGlow" cx="0.5" cy="0.5" r="0.5">
              <stop offset="0" stopColor="#ff7a18" stopOpacity="0.35" />
              <stop offset="1" stopColor="#ff7a18" stopOpacity="0" />
            </radialGradient>
            <clipPath id="cupInner">
              <path d="M108 300 L116 350 Q160 364 204 350 L212 300 Z" />
            </clipPath>
          </defs>

          <ellipse cx="160" cy="330" rx="120" ry="52" fill="url(#stageGlow)" />

          {/* hopper */}
          <path d="M98 38 H222 L204 106 H116 Z" fill="url(#hopperGlass)" stroke="#ff9a4d" strokeOpacity="0.28" />
          <path d="M110 52 H210" stroke="#ff9a4d" strokeOpacity="0.12" strokeWidth="1" />
          {/* beans falling into the hopper */}
          {BEANS.map((b, i) => (
            <motion.g
              key={i}
              initial={reduce ? { x: b.x, y: 62, opacity: 1, rotate: b.rot } : { x: b.x, y: -20, opacity: 0, rotate: 0 }}
              animate={
                reduce
                  ? { opacity: 1 }
                  : { y: [-20, 74], x: [b.x, b.x + b.drift], rotate: [0, b.rot], opacity: [0, 1, 1, 0] }
              }
              transition={
                reduce
                  ? { duration: 0 }
                  : { duration: 2.1, delay: b.delay, repeat: Infinity, repeatDelay: 0.5, ease: "easeIn" }
              }
            >
              <Bean size={b.size} fill="#9a5427" />
            </motion.g>
          ))}

          {/* grinder body */}
          <rect x="112" y="104" width="96" height="48" rx="14" fill="url(#steel)" stroke="#ff9a4d" strokeOpacity="0.2" />
          <motion.g
            style={{ originX: "160px", originY: "128px" }}
            animate={reduce ? {} : { rotate: 360 }}
            transition={reduce ? {} : { duration: 7, repeat: Infinity, ease: "linear" }}
          >
            {Array.from({ length: 8 }).map((_, i) => (
              <rect
                key={i}
                x="157.5"
                y="114"
                width="5"
                height="9"
                rx="1.5"
                fill="#ff9a4d"
                fillOpacity="0.6"
                transform={`rotate(${i * 45} 160 128)`}
              />
            ))}
            <circle cx="160" cy="128" r="6" fill="#1a110b" stroke="#ffb067" strokeOpacity="0.6" />
          </motion.g>
          {/* group head + spout */}
          <rect x="138" y="150" width="44" height="12" rx="4" fill="#2a1d15" stroke="#ff9a4d" strokeOpacity="0.18" />
          <path d="M152 162 H168 L172 178 H148 Z" fill="url(#steel)" stroke="#ff9a4d" strokeOpacity="0.2" />
          <rect x="152" y="178" width="16" height="5" rx="2" fill="#ffb067" fillOpacity="0.55" />

          {/* stream + fill replay whenever the drink changes */}
          <g key={drink.id}>
            <motion.g
              initial={{ opacity: 0 }}
              animate={reduce ? { opacity: 1 } : { opacity: [0, 1, 1, 0.85] }}
              transition={{ delay: 0.75, duration: reduce ? 0 : 0.5 }}
            >
              <motion.rect
                x="157"
                y="183"
                width="7"
                rx="3.5"
                fill="url(#stream)"
                initial={{ height: 0 }}
                animate={{ height: 117 }}
                transition={{ delay: 0.8, duration: reduce ? 0 : 0.55, ease: "easeIn" }}
              />
              <motion.rect
                x="158.5"
                y="183"
                width="2"
                rx="1"
                fill="#fff"
                fillOpacity="0.35"
                initial={{ height: 0 }}
                animate={{ height: 117 }}
                transition={{ delay: 0.85, duration: reduce ? 0 : 0.55, ease: "easeIn" }}
              />
            </motion.g>

            <g clipPath="url(#cupInner)">
              <motion.rect
                x="104"
                width="112"
                fill="url(#coffeeFill)"
                initial={{ y: 352, height: 0 }}
                animate={{ y: fillTop, height: fillH }}
                transition={{ delay: 0.95, duration: reduce ? 0 : 1.6, ease: "easeOut" }}
              />
              <motion.ellipse
                cx="160"
                rx="26"
                ry="5"
                fill="#e0ab6c"
                initial={{ cy: 352, opacity: 0 }}
                animate={{ cy: fillTop, opacity: 1 }}
                transition={{ delay: 0.98, duration: reduce ? 0 : 1.55, ease: "easeOut" }}
              />
            </g>
          </g>

          {/* cup */}
          <path
            d="M108 300 L116 350 Q160 364 204 350 L212 300 Z"
            fill="url(#cupGlass)"
            stroke="#ffc38a"
            strokeOpacity="0.5"
            strokeWidth="1.5"
          />
          <ellipse cx="160" cy="300" rx="52" ry="9" fill="none" stroke="#ffc38a" strokeOpacity="0.75" strokeWidth="1.5" />
          <path d="M212 312 C238 312 240 332 214 338" fill="none" stroke="#ffc38a" strokeOpacity="0.4" strokeWidth="5" strokeLinecap="round" />
          <path d="M212 312 C236 313 238 330 214 335" fill="none" stroke="#fff" strokeOpacity="0.5" strokeWidth="1.4" strokeLinecap="round" />
          <path d="M114 316 L120 346" stroke="#fff" strokeOpacity="0.42" strokeWidth="2.5" strokeLinecap="round" />
          <path d="M204 316 L198 346" stroke="#fff" strokeOpacity="0.16" strokeWidth="2" strokeLinecap="round" />
          <ellipse cx="160" cy="360" rx="62" ry="9" fill="#ff7a18" fillOpacity="0.12" />

          {/* steam */}
          {[0, 1, 2].map((i) => (
            <motion.path
              key={i}
              d={`M${146 + i * 14} 292 C${136 + i * 14} 274 ${156 + i * 14} 262 ${146 + i * 14} 244`}
              fill="none"
              stroke="#ffc38a"
              strokeOpacity="0.35"
              strokeWidth="2"
              strokeLinecap="round"
              animate={reduce ? { opacity: 0.3 } : { opacity: [0, 0.5, 0], y: [4, -10, -18] }}
              transition={{ duration: 3.6, repeat: Infinity, delay: 1.9 + i * 0.5, ease: "easeOut" }}
            />
          ))}
        </svg>
      </div>

      <div className="relative mt-2 flex items-end justify-between gap-3 border-t border-[#ff7a18]/18 pt-4">
        <div>
          <p className="text-[11px] tracking-wide text-[#a08d7d]">در حال آماده‌سازی</p>
          <p className="mt-0.5 text-lg font-semibold text-[#fff3e6]">{drink.name}</p>
        </div>
        <p className="max-w-[9rem] text-left text-[11px] leading-relaxed text-[#b1a094]">
          دانه‌های تازه آسیاب می‌شوند و عصاره مستقیم در فنجان می‌نشیند.
        </p>
      </div>
    </div>
  );
}
