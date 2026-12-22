import { useEffect, useId, useRef, useState, type CSSProperties } from "react";
import type { Drink, LayerKind, Vessel } from "../home/drinks";

/**
 * A drink drawn to scale, bottom to top: the 10 ml of PRESSO really is that thin dark band.
 * Each vessel is an outline, the liquid an inner shape the layers are clipped to.
 * When it scrolls into view the drink pours itself, layer by layer; tap it to pour it again.
 */

/** seconds each layer takes to pour */
const STEP = 0.55;

type Shape = {
  outline: string;
  inner: string;
  top: number;
  bottom: number;
  cap: number;
  handle?: string;
  steam?: boolean;
};

const SHAPES: Record<Vessel, Shape> = {
  // a tumbler, slightly tapered: 200 ml to the brim
  tall: {
    outline:
      "M28 22 L132 22 L122 192 Q121 196 116 196 L44 196 Q39 196 38 192 Z",
    inner: "M33 22 L127 22 L118 186 L42 186 Z",
    top: 26,
    bottom: 186,
    cap: 200,
  },
  // a mug, with a handle and steam
  cup: {
    outline:
      "M26 74 L124 74 L118 182 Q117 194 104 194 L46 194 Q33 194 32 182 Z",
    inner: "M31 74 L119 74 L113 184 Q112 188 104 188 L46 188 Q38 188 37 184 Z",
    top: 80,
    bottom: 188,
    cap: 200,
    handle: "M122 98 Q150 98 148 126 Q146 152 116 156",
    steam: true,
  },
  // a short glass for the cortado
  small: {
    outline:
      "M42 112 L118 112 L112 192 Q111 196 106 196 L54 196 Q49 196 48 192 Z",
    inner: "M47 112 L113 112 L108 188 L52 188 Z",
    top: 116,
    bottom: 188,
    cap: 80,
  },
  // a low bowl for the affogato
  bowl: {
    outline: "M18 118 L142 118 Q140 176 106 190 L54 190 Q20 176 18 118 Z",
    inner: "M23 118 L137 118 Q135 172 104 184 L56 184 Q25 172 23 118 Z",
    top: 122,
    bottom: 184,
    cap: 110,
  },
};

const FILL: Record<LayerKind, string> = {
  presso: "#3a1809",
  milk: "#efe4d2",
  water: "rgb(196 214 218 / 0.2)",
  tonic: "rgb(226 238 222 / 0.24)",
  shaken: "#8f5c34",
  foam: "#e6cba6",
  scoop: "#f2e7d0",
};

export function DrinkGlass({ drink }: { drink: Drink }) {
  const id = useId().replace(/:/g, "");
  const s = SHAPES[drink.vessel];
  const span = s.bottom - s.top;
  let y = s.bottom;
  const bands = drink.layers.map((l, i) => {
    const h = (l.ml / s.cap) * span;
    y -= h;
    return { ...l, y, h, key: i };
  });
  const surface = bands.length ? bands[bands.length - 1].y : s.bottom;
  const after = bands.length * STEP;
  const overScoop = drink.layers[0]?.kind === "scoop";

  // pour once it's on screen; a tap pours it again
  const ref = useRef<SVGSVGElement>(null);
  const [round, setRound] = useState(0);
  useEffect(() => {
    const el = ref.current!;
    const io = new IntersectionObserver(
      ([e]) => {
        if (e.isIntersecting) {
          setRound((r) => r || 1);
          io.disconnect();
        }
      },
      { rootMargin: "0px 0px -18% 0px" },
    );
    io.observe(el);
    return () => io.disconnect();
  }, []);
  const at = (t: number) => ({ "--t": `${t}s` }) as CSSProperties;

  return (
    <svg
      ref={ref}
      key={round}
      className={`glass-svg${round ? " is-poured" : ""}`}
      viewBox="0 0 160 200"
      role="img"
      aria-label={describe(drink)}
      onClick={() => round && setRound((r) => r + 1)}
    >
      <defs>
        <clipPath id={`in-${id}`}>
          <path d={s.inner} />
        </clipPath>
      </defs>

      {s.steam && (
        <g
          className="glass-steam"
          fill="none"
          strokeWidth="2.5"
          strokeLinecap="round"
          style={at(after)}
        >
          <path d="M60 60 q-8 -10 0 -20 q8 -10 0 -20" />
          <path d="M80 56 q-8 -10 0 -20 q8 -10 0 -20" />
          <path d="M100 60 q-8 -10 0 -20 q8 -10 0 -20" />
        </g>
      )}

      {bands.map((b, i) =>
        b.kind === "scoop" ? null : (
          <rect
            key={`s${b.key}`}
            className="glass-stream"
            x="78.5"
            y="0"
            width="3"
            height={overScoop ? s.bottom - 52 : b.y + b.h}
            fill={
              b.kind === "water" || b.kind === "tonic"
                ? "rgb(214 230 234 / 0.45)"
                : FILL[b.kind]
            }
            style={at(i * STEP)}
          />
        ),
      )}

      <g clipPath={`url(#in-${id})`}>
        {bands.map((b, i) =>
          b.kind === "scoop" ? (
            <circle
              key={b.key}
              className="glass-drop"
              cx="80"
              cy={s.bottom - 26}
              r="30"
              fill={FILL.scoop}
              style={at(i * STEP)}
            />
          ) : b.kind === "presso" && drink.layers[0].kind === "scoop" ? (
            // poured over the scoop: a dark cap running down its sides
            <path
              key={b.key}
              className="glass-cap"
              style={at(i * STEP + 0.2)}
              d={`M50 ${s.bottom - 30} Q52 ${s.bottom - 62} 80 ${s.bottom - 58} Q108 ${s.bottom - 62} 110 ${s.bottom - 30} Q96 ${s.bottom - 44} 80 ${s.bottom - 42} Q64 ${s.bottom - 44} 50 ${s.bottom - 30} Z`}
              fill={FILL.presso}
            />
          ) : (
            <g key={b.key} className="glass-layer" style={at(i * STEP)}>
              <rect
                x="0"
                y={b.y}
                width="160"
                height={b.h + 0.5}
                fill={FILL[b.kind]}
              />
              {b.kind === "presso" && (
                <rect x="0" y={b.y} width="160" height="1.6" fill="#b8763a" />
              )}
            </g>
          ),
        )}
        {drink.layers.some((l) => l.kind === "tonic") &&
          [
            [56, 170],
            [72, 150],
            [96, 165],
            [104, 130],
            [64, 118],
            [88, 104],
          ].map(([cx, cy], i) => (
            <circle
              key={i}
              className="glass-bubble"
              cx={cx}
              cy={cy}
              r="1.8"
              fill="rgb(255 255 255 / 0.5)"
              style={at(STEP + i * 0.12)}
            />
          ))}
        {drink.ice &&
          [
            [46, surface + 6, -8],
            [78, surface + 14, 6],
            [98, surface - 4, -4],
          ].map(([x, yy, r], i) => (
            // a group, so the drop's css transform doesn't replace the cube's rotation
            <g key={i} className="glass-ice" style={at(after + i * 0.12)}>
              <rect
                x={x}
                y={yy}
                width="26"
                height="26"
                rx="5"
                fill="rgb(255 255 255 / 0.14)"
                stroke="rgb(255 255 255 / 0.5)"
                strokeWidth="1.5"
                transform={`rotate(${r} ${x + 13} ${yy + 13})`}
              />
            </g>
          ))}
      </g>

      <path
        className="glass-line"
        d={s.outline}
        fill="none"
        strokeWidth="2.5"
        strokeLinejoin="round"
      />
      {s.handle && (
        <path
          className="glass-line"
          d={s.handle}
          fill="none"
          strokeWidth="5"
          strokeLinecap="round"
        />
      )}
      {drink.orange && (
        <path
          className="glass-orange"
          style={at(after + 0.4)}
          d="M112 22 a14 14 0 0 1 28 0 Z"
          fill="#e8892b"
          stroke="#f6c27a"
          strokeWidth="1.5"
        />
      )}
    </svg>
  );
}

const NAMES: Record<LayerKind, string> = {
  presso: "PRESSO",
  milk: "milk",
  water: "water",
  tonic: "tonic",
  shaken: "PRESSO shaken with milk",
  foam: "foam",
  scoop: "a scoop of ice cream",
};

function describe(d: Drink) {
  const parts = d.layers.map((l) =>
    l.kind === "scoop" || l.kind === "foam" || l.kind === "shaken"
      ? NAMES[l.kind]
      : `${l.ml} ml ${NAMES[l.kind]}`,
  );
  if (d.ice) parts.push("ice");
  return `${d.name}: ${parts.join(", ")}`;
}
