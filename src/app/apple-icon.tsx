import { brandIcon } from "@/features/pwa/brand-icon";

export const size = { width: 180, height: 180 };
export const contentType = "image/png";

/** L'icona sulla schermata Home di iPhone e iPad. */
export default function AppleIcon() {
  return brandIcon(180, { padding: 0.2 });
}
