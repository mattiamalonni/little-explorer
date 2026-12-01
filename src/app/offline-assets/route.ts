import { readdir } from "node:fs/promises";
import path from "node:path";
import { games as englishGames } from "@/features/english/data/games";
import { games as geographyGames } from "@/features/geography/data/games";
import { games as italianGames } from "@/features/italian/data/games";
import { games as logicGames } from "@/features/logic/data/games";
import { games as mathGames } from "@/features/math/data/games";
import { games as timeGames } from "@/features/time/data/games";

const WORLD_GAMES = {
  english: englishGames,
  math: mathGames,
  italian: italianGames,
  time: timeGames,
  logic: logicGames,
  geography: geographyGames,
} as const;

async function publicFiles(folder: string): Promise<string[]> {
  try {
    const entries = await readdir(path.join(process.cwd(), "public", folder), { recursive: true, withFileTypes: true });
    return entries
      .filter((entry) => entry.isFile() && !entry.name.startsWith("."))
      .map((entry) => {
        const relative = path.relative(path.join(process.cwd(), "public"), path.join(entry.parentPath, entry.name));
        return `/${relative.split(path.sep).join("/")}`;
      })
      .filter((file) => !file.endsWith(".md"));
  } catch {
    return [];
  }
}

/**
 * Cosa scaricare per giocare offline (lo usa "Gioca offline" nei traguardi): tutte le pagine dei giochi,
 * le illustrazioni e l'audio. Calcolato una volta sola: dipende solo dai file del progetto.
 */
async function offlineAssets() {
  "use cache";
  const pages = [
    "/",
    ...Object.entries(WORLD_GAMES).flatMap(([world, list]) => [
      `/${world}`,
      ...list.flatMap((game) => [`/${world}/play/${game.id}`, `/${world}/play/${game.id}/result`]),
    ]),
  ];
  const assets = [
    "/icon/192",
    "/icon/512",
    "/apple-icon",
    "/manifest.webmanifest",
    ...(await publicFiles("illustrations")),
    ...(await publicFiles("audio")),
  ];
  return { pages, assets };
}

export async function GET() {
  return Response.json(await offlineAssets());
}
