import { shapeColors, type ShapeSize, type ShapeToken } from "@/features/logic/data/games";

const sizePixels: Record<ShapeSize, number> = {
  small: 38,
  medium: 58,
  large: 78,
  xlarge: 98,
};

/** Pallini disposti come sui dadi, fino a dieci. */
function dotPositions(count: number): [number, number][] {
  const layouts: Record<number, [number, number][]> = {
    1: [[50, 50]],
    2: [
      [30, 30],
      [70, 70],
    ],
    3: [
      [28, 28],
      [50, 50],
      [72, 72],
    ],
    4: [
      [30, 30],
      [70, 30],
      [30, 70],
      [70, 70],
    ],
    5: [
      [28, 28],
      [72, 28],
      [50, 50],
      [28, 72],
      [72, 72],
    ],
    6: [
      [30, 26],
      [70, 26],
      [30, 50],
      [70, 50],
      [30, 74],
      [70, 74],
    ],
  };
  if (layouts[count]) return layouts[count];
  // Da sette a dieci: due colonne da cinque, riempite dall'alto.
  return Array.from({ length: count }, (_, index) => [index < 5 ? 33 : 67, 18 + (index % 5) * 16] as [number, number]);
}

type Props = {
  token: ShapeToken;
  size?: number;
  className?: string;
  label?: string;
};

export function LogicShape({ token, size, className = "", label }: Props) {
  const dimension = size ?? sizePixels[token.size];
  const fill = shapeColors[token.color];
  const common = {
    fill,
    stroke: "#0000001f",
    strokeWidth: 2,
    strokeLinejoin: "round" as const,
    strokeLinecap: "round" as const,
  };

  return (
    <svg
      className={`logic-shape ${className}`.trim()}
      width={dimension}
      height={dimension}
      viewBox="0 0 100 100"
      role="img"
      aria-label={label ?? undefined}
      aria-hidden={label ? undefined : true}
      focusable={false}
    >
      {token.kind === "circle" && <circle cx="50" cy="50" r="43" {...common} />}
      {token.kind === "square" && <rect x="9" y="9" width="82" height="82" rx="13" {...common} />}
      {token.kind === "triangle" && <polygon points="50,7 95,89 5,89" {...common} />}
      {token.kind === "star" && (
        <polygon points="50,4 61.2,37.8 96.8,38.2 68.5,59 79.4,93 50,72.2 20.6,93 31.5,59 3.2,38.2 38.8,37.8" {...common} />
      )}
      {token.kind === "diamond" && <polygon points="50,4 95,50 50,96 5,50" {...common} />}
      {token.kind === "arrow" && (
        <g transform={`rotate(${token.rotation ?? 0} 50 50)`}>
          <path d="M50 6 L84 44 L62 44 L62 92 L38 92 L38 44 L16 44 Z" {...common} />
        </g>
      )}
      {token.kind === "dots" && (
        <>
          <rect x="5" y="5" width="90" height="90" rx="18" fill="#fff" stroke="#0000001a" strokeWidth={2} />
          {dotPositions(token.count ?? 0).map(([cx, cy], index) => (
            <circle key={index} cx={cx} cy={cy} r={(token.count ?? 0) > 6 ? 8.5 : 10} fill={fill} />
          ))}
        </>
      )}
      {token.kind === "heart" && (
        <path
          d="M50 91 C19 68 7 48 7 31 C7 15 20 7 32 7 C41 7 47 12 50 19 C53 12 59 7 68 7 C80 7 93 15 93 31 C93 48 81 68 50 91 Z"
          {...common}
        />
      )}
    </svg>
  );
}
