/* The fire at Pedrógão Grande, played by scroll after §6's copy. All staging
 * lives in globals.css ("Pedrógão fire scene"). */
import type { CSSProperties } from "react";
import type { Section } from "@/lib/narrative";
import { getDictionary, localize, type Locale } from "@/lib/i18n";
import { EmberField } from "./forest-parts";
import { SourceMarks } from "./SourceMarks";

const VIEW = { width: 1600, height: 900 };
const GROUND = 868;
const TREE = { width: 200, height: 700 };

type Row = { name: "far" | "mid" | "near"; step: number; height: number; clearing: number };

// Even spacing is the point: this is a plantation. `clearing` is the half-width
// kept free around the cork oak at the centre.
const ROWS: readonly Row[] = [
  { name: "far", step: 74, height: 380, clearing: 0 },
  { name: "mid", step: 128, height: 480, clearing: 100 },
  { name: "near", step: 212, height: 610, clearing: 250 },
];

const CENTRE = VIEW.width / 2;

function rowPositions({ step, clearing }: Row): number[] {
  const perSide = Math.ceil(CENTRE / step) + 1;
  return Array.from({ length: perSide * 2 }, (_, i) => CENTRE + (i - perSide + 0.5) * step).filter(
    (x) => Math.abs(x - CENTRE) >= clearing,
  );
}

/** Landing points in viewBox units, in the order the bark arrives. */
const SPOT_FIRES = [
  { x: 610, size: 1 },
  { x: 1010, size: 0.8 },
  { x: 1190, size: 1.15 },
  { x: 940, size: 0.65 },
  { x: 1400, size: 1.25 },
  { x: 1545, size: 0.9 },
];

function TreeRows({ state }: { state: "living" | "burnt" }) {
  return (
    <svg
      viewBox={`0 0 ${VIEW.width} ${VIEW.height}`}
      preserveAspectRatio="xMidYMax slice"
      className={`pedrogao-layer pedrogao-${state}`}
      fill="currentColor"
    >
      {ROWS.map((row) => {
        const width = (row.height * TREE.width) / TREE.height;
        return (
          <g key={row.name} className={`pedrogao-${row.name}`}>
            {rowPositions(row).map((x) => (
              <use
                key={x}
                href={`#eucalyptus-${state}`}
                x={x - width / 2}
                y={GROUND - row.height}
                width={width}
                height={row.height}
              />
            ))}
          </g>
        );
      })}
    </svg>
  );
}

// Sparse, drooping tufts with sky between them: [cx, cy, rx, ry, tilt].
const CROWN_CLUMPS = [
  [100, 40, 34, 26, -8],
  [70, 66, 28, 19, -24],
  [134, 74, 32, 20, 20],
  [150, 112, 34, 20, 26],
  [46, 118, 34, 20, -22],
  [92, 104, 30, 20, 6],
  [40, 158, 30, 17, -30],
  [118, 150, 26, 16, 14],
  [168, 178, 26, 15, 34],
  [78, 190, 24, 14, -12],
  [160, 226, 32, 18, 24],
  [34, 252, 32, 18, -26],
  [64, 276, 20, 11, -34],
  [134, 262, 20, 11, 30],
] as const;

function EucalyptusSymbols() {
  const trunk = "M91 700 L95 330 L97 120 L103 120 L105 330 L111 700 Z";
  return (
    <svg width="0" height="0" className="absolute">
      <symbol id="eucalyptus-living" viewBox={`0 0 ${TREE.width} ${TREE.height}`}>
        <path d={trunk} />
        <g fill="none" stroke="currentColor" strokeLinecap="round">
          <path strokeWidth="6" d="M100 360 Q80 300 40 262 M101 320 Q122 262 164 226 M100 250 Q84 196 52 152 M100 210 Q118 160 146 118 M100 130 L98 60" />
          <path strokeWidth="2.5" d="M94 420 Q84 470 88 520 M107 400 Q117 450 111 496" />
        </g>
        {CROWN_CLUMPS.map(([cx, cy, rx, ry, tilt]) => (
          <ellipse
            key={`${cx}-${cy}`}
            cx={cx}
            cy={cy}
            rx={rx}
            ry={ry}
            transform={`rotate(${tilt} ${cx} ${cy})`}
          />
        ))}
      </symbol>
      <symbol id="eucalyptus-burnt" viewBox={`0 0 ${TREE.width} ${TREE.height}`}>
        <path d={trunk} />
        <g fill="none" stroke="currentColor" strokeLinecap="round">
          <path strokeWidth="5" d="M100 360 Q80 300 44 266 M101 320 Q122 262 156 232 M100 250 Q84 196 58 160 M100 210 Q118 160 142 124 M100 130 L98 62" />
          <path strokeWidth="2.5" d="M66 284 L42 288 M136 252 L140 212 M76 184 L48 188 M126 146 L130 108 M99 96 L82 74" />
        </g>
      </symbol>
    </svg>
  );
}

function SpotFires() {
  return (
    <svg
      viewBox={`0 0 ${VIEW.width} ${VIEW.height}`}
      preserveAspectRatio="xMidYMax slice"
      className="pedrogao-layer"
    >
      <defs>
        <linearGradient id="pedrogao-flame-fill" x1="0" y1="1" x2="0" y2="0">
          <stop offset="0" className="pedrogao-flame-root" />
          <stop offset="0.14" className="pedrogao-flame-base" />
          <stop offset="0.4" className="pedrogao-flame-body" />
          <stop offset="1" className="pedrogao-flame-tip" />
        </linearGradient>
        <radialGradient id="pedrogao-spot-glow">
          <stop offset="0" className="pedrogao-flame-body" />
          <stop offset="1" className="pedrogao-flame-tip" />
        </radialGradient>
      </defs>
      {SPOT_FIRES.map(({ x, size }, i) => (
        <g
          key={x}
          transform={`translate(${x} ${GROUND}) scale(${size})`}
          style={{ "--i": i, "--from-x": `${-x / size}px` } as CSSProperties}
        >
          <g className="pedrogao-spot">
            <ellipse cy="-14" rx="150" ry="74" fill="url(#pedrogao-spot-glow)" />
            <path
              className="pedrogao-flame"
              fill="url(#pedrogao-flame-fill)"
              d="M-78 0 C-84 -24 -66 -34 -70 -60 C-54 -48 -52 -34 -46 -26 C-48 -62 -26 -78 -34 -118 C-12 -96 -14 -66 -8 -50 C-4 -92 18 -108 10 -156 C36 -122 28 -84 30 -56 C36 -70 48 -78 46 -98 C62 -74 54 -50 56 -30 C64 -36 70 -44 70 -54 C82 -34 80 -14 76 0 Z"
            />
          </g>
          <path className="pedrogao-bark" d="M-42 -6 Q-14 -22 10 -10 T44 -14 Q22 3 1 1 T-42 -6 Z" />
        </g>
      ))}
    </svg>
  );
}

export function PedrogaoScene({
  beats,
  locale,
}: {
  beats: NonNullable<Section["fireBeats"]>;
  locale: Locale;
}) {
  return (
    <div className="pedrogao-scene scene-seam">
      <div className="pedrogao-stage">
        <div aria-hidden>
          <EucalyptusSymbols />
          <div className="pedrogao-layer pedrogao-sky">
            <div className="pedrogao-layer pedrogao-glow" />
          </div>
          <TreeRows state="burnt" />
          <TreeRows state="living" />
          <div className="pedrogao-layer pedrogao-front" />
          <img src="/trees/sobreiro.webp" alt="" draggable={false} className="pedrogao-oak" />
          <div className="pedrogao-layer pedrogao-ground" />
          <div className="pedrogao-layer pedrogao-sparks">
            <SpotFires />
            <EmberField />
          </div>
          <div className="pedrogao-layer pedrogao-blackout" />
        </div>
        <div className="pedrogao-captions">
          <p className="pedrogao-caption">{localize(locale, beats.rows)}</p>
          <p className="pedrogao-caption">{localize(locale, beats.spotting)}</p>
          <div className="pedrogao-caption pedrogao-caption--cited">
            <p>{localize(locale, beats.standing)}</p>
            <SourceMarks sources={beats.standing.sources} label={getDictionary(locale).sources} />
          </div>
        </div>
      </div>
    </div>
  );
}
