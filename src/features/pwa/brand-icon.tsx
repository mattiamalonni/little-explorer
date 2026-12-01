import { ImageResponse } from "next/og";

/**
 * L'icona dell'app (il germoglio del logo su fondo verde), generata come PNG.
 * `padding` lascia il margine richiesto dalle icone "maskable" di Android, che vengono ritagliate.
 */
export function brandIcon(size: number, { padding = 0.18 }: { padding?: number } = {}) {
  const glyph = Math.round(size * (1 - padding * 2));
  return new ImageResponse(
    <div
      style={{
        width: "100%",
        height: "100%",
        display: "flex",
        alignItems: "center",
        justifyContent: "center",
        background: "#28775b",
      }}
    >
      {/* Lo stesso disegno dell'icona Sprout di lucide usata nell'header. */}
      <svg
        width={glyph}
        height={glyph}
        viewBox="0 0 24 24"
        fill="none"
        stroke="#ffffff"
        strokeWidth={2.2}
        strokeLinecap="round"
        strokeLinejoin="round"
      >
        <path d="M14 9.536V7a4 4 0 0 1 4-4h1.5a.5.5 0 0 1 .5.5V5a4 4 0 0 1-4 4 4 4 0 0 0-4 4c0 2 1 3 1 5a5 5 0 0 1-1 3" />
        <path d="M4 9a5 5 0 0 1 8 4 5 5 0 0 1-8-4" />
        <path d="M5 21h14" />
      </svg>
    </div>,
    { width: size, height: size },
  );
}
