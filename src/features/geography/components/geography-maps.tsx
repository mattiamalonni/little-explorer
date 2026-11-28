import Image from "next/image";
import { PLACES, type RiverPart, type TownMap } from "@/features/geography/data/games";
import { ITALY_PATHS, ITALY_VIEWBOX, LAKES, project, RIVER_PATHS, type ItalyMapScene } from "@/features/geography/data/italy";

const CARDINALS = [
  { letter: "N", x: 100, y: 22, arm: "100,30 112,100 88,100" },
  { letter: "E", x: 178, y: 106, arm: "170,100 100,112 100,88" },
  { letter: "S", x: 100, y: 190, arm: "100,170 88,100 112,100" },
  { letter: "O", x: 22, y: 106, arm: "30,100 100,88 100,112" },
];

const DIAGONALS = ["100,100 150,50 112,94", "100,100 150,150 106,112", "100,100 50,150 88,106", "100,100 50,50 94,88"];

/** La rosa dei venti con i quattro punti cardinali e, più piccole, le direzioni di mezzo. */
export function CompassRose({ size = 190 }: { size?: number }) {
  return (
    <svg
      className="compass-rose"
      viewBox="0 0 200 200"
      width={size}
      height={size}
      role="img"
      aria-label="Rosa dei venti: Nord in alto, Est a destra, Sud in basso, Ovest a sinistra"
    >
      <circle cx="100" cy="100" r="78" className="compass-ring" />
      <circle cx="100" cy="100" r="58" className="compass-ring-inner" />
      {DIAGONALS.map((points) => (
        <polygon key={points} points={points} className="compass-arm compass-arm-minor" />
      ))}
      {CARDINALS.map((point) => (
        <polygon
          key={point.letter}
          points={point.arm}
          className={point.letter === "N" ? "compass-arm is-north" : "compass-arm"}
        />
      ))}
      <circle cx="100" cy="100" r="7" className="compass-center" />
      {CARDINALS.map((point) => (
        <text key={point.letter} x={point.x} y={point.y} textAnchor="middle" dominantBaseline="middle" className="compass-letter">
          {point.letter}
        </text>
      ))}
    </svg>
  );
}

function sceneLabel(scene: ItalyMapScene): string {
  if (scene.island) return "Cartina dell'Italia con un'isola colorata";
  if (scene.river) return "Cartina dell'Italia con un fiume colorato";
  if (scene.lake) return "Cartina dell'Italia con un lago colorato";
  if (scene.marker) return "Cartina dell'Italia con un puntino rosso";
  return "Cartina dell'Italia";
}

/** La cartina d'Italia: un puntino, un'isola, un fiume o un lago colorati indicano la domanda. */
export function ItalyMap({ scene, size = 260 }: { scene: ItalyMapScene; size?: number }) {
  const marker = scene.marker ? project(scene.marker) : null;
  const small = size < 100;
  return (
    <svg
      className="italy-map"
      viewBox={`0 0 ${ITALY_VIEWBOX.width} ${ITALY_VIEWBOX.height}`}
      width={size}
      height={(size * ITALY_VIEWBOX.height) / ITALY_VIEWBOX.width}
      role="img"
      aria-label={sceneLabel(scene)}
    >
      <rect width={ITALY_VIEWBOX.width} height={ITALY_VIEWBOX.height} rx="14" className="italy-sea" />
      <path d={ITALY_PATHS.corsica} className="italy-foreign" />
      <path d={ITALY_PATHS.mainland} className="italy-land" />
      <path d={ITALY_PATHS.sicilia} className={scene.island === "sicilia" ? "italy-land is-highlight" : "italy-land"} />
      <path d={ITALY_PATHS.sardegna} className={scene.island === "sardegna" ? "italy-land is-highlight" : "italy-land"} />
      {scene.river && (
        <>
          <path d={RIVER_PATHS[scene.river]} className="italy-river-casing" />
          <path d={RIVER_PATHS[scene.river]} className="italy-river" />
        </>
      )}
      {Object.entries(LAKES).map(([id, lake]) => {
        const [cx, cy] = project(lake.center);
        const highlight = scene.lake === id;
        return (
          <ellipse
            key={id}
            cx={cx}
            cy={cy}
            rx={highlight ? lake.rx * 1.4 : lake.rx}
            ry={highlight ? lake.ry * 1.2 : lake.ry}
            className={highlight ? "italy-lake is-highlight" : "italy-lake"}
          />
        );
      })}
      {marker && (
        <g className="italy-marker">
          {!small && <circle cx={marker[0]} cy={marker[1]} r="9" className="italy-marker-ring" />}
          <circle cx={marker[0]} cy={marker[1]} r={small ? 6 : 4.5} className="italy-marker-dot" />
        </g>
      )}
    </svg>
  );
}

const RIVER_SPOTS: Record<RiverPart, { x: number; y: number }> = {
  sorgente: { x: 40, y: 40 },
  affluente: { x: 146, y: 54 },
  foce: { x: 168, y: 121 },
};

/** Un fiume dalla sorgente alla foce, con un affluente: il cerchio indica la parte da riconoscere. */
export function RiverDiagram({ part, size = 260 }: { part: RiverPart; size?: number }) {
  const spot = RIVER_SPOTS[part];
  return (
    <svg
      className="river-diagram"
      viewBox="0 0 200 140"
      width={size}
      height={(size * 140) / 200}
      role="img"
      aria-label="Disegno di un fiume, dalla montagna al mare, con una parte cerchiata"
    >
      <rect width="200" height="140" rx="14" className="river-sky" />
      <path d="M0 70 L30 20 L58 62 L80 30 L112 78 L0 92 Z" className="river-mountain" />
      <path d="M30 20 L38 33 L31 30 L24 32 Z M80 30 L88 42 L80 39 L73 41 Z" className="river-snow" />
      <path d="M112 66 C130 48 158 40 200 44 L200 140 L0 140 L0 86 C40 80 80 74 112 66 Z" className="river-land" />
      <path d="M150 140 C162 118 178 104 200 98 L200 140 Z" className="river-sea" />
      <path d="M40 40 C44 60 30 72 46 86 C62 100 92 86 112 92 C134 98 150 112 160 128" className="river-water" />
      <path d="M182 40 C166 46 150 52 140 64 C130 76 122 84 114 91" className="river-water river-tributary" />
      <circle cx="40" cy="40" r="3.6" className="river-spring" />
      <circle cx={spot.x} cy={spot.y} r="15" className="river-spot" />
      <text x={spot.x} y={spot.y - 21} textAnchor="middle" className="river-spot-label">
        ?
      </text>
    </svg>
  );
}

/** La mappa a quadretti: il luogo di partenza ha il bordo colorato, la rosa dei venti sta nell'angolo. */
export function TownMapView({ map, from, compact = false }: { map: TownMap; from: number; compact?: boolean }) {
  const cells = Array.from({ length: map.cols * map.rows }, (_, index) => index);
  const start = map.places.find((entry) => entry.cell === from);
  const description = map.places
    .map(
      (entry) =>
        `${PLACES[entry.place].label} in riga ${Math.floor(entry.cell / map.cols) + 1}, colonna ${(entry.cell % map.cols) + 1}`,
    )
    .join("; ");
  return (
    <div className={`town-map ${compact ? "is-compact" : ""}`}>
      <div
        className="town-map-grid"
        style={{ gridTemplateColumns: `repeat(${map.cols}, minmax(0, 1fr))` }}
        role="img"
        aria-label={`Mappa con il Nord in alto. Si parte da ${start ? PLACES[start.place].label : "un luogo"}. ${description}.`}
      >
        {cells.map((cell) => {
          const entry = map.places.find((place) => place.cell === cell);
          return (
            <span key={cell} className={`town-map-cell ${cell === from ? "is-from" : ""}`}>
              {entry && (
                <Image src={`/illustrations/${PLACES[entry.place].image}.svg`} alt="" width={40} height={40} unoptimized />
              )}
            </span>
          );
        })}
      </div>
      {!compact && (
        <div className="town-map-compass" aria-hidden="true">
          <CompassRose size={84} />
        </div>
      )}
      {!compact && start && <span className="town-map-start">Si parte da {PLACES[start.place].label}</span>}
    </div>
  );
}
