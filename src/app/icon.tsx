import { brandIcon } from "@/features/pwa/brand-icon";

// Una per la scheda del browser, due per l'app installata (vedi manifest.ts): /icon/32, /icon/192, /icon/512.
const SIZES = [32, 192, 512] as const;

export function generateImageMetadata() {
  return SIZES.map((size) => ({
    id: String(size),
    size: { width: size, height: size },
    contentType: "image/png",
  }));
}

export default async function Icon({ id }: { id: Promise<string | number> }) {
  const size = Number(await id);
  // Nella favicon il germoglio occupa più spazio, altrimenti a 32px non si legge.
  return brandIcon(size, { padding: size <= 32 ? 0.1 : 0.18 });
}
