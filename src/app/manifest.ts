import type { MetadataRoute } from "next";

/** Rende l'app installabile su tablet e telefono, con la sua icona e senza barra del browser. */
export default function manifest(): MetadataRoute.Manifest {
  return {
    id: "/",
    name: "Little Explorer",
    short_name: "Little Explorer",
    description: "Sei mondi di piccole scoperte: inglese, matematica, italiano, orologio, logica e geografia.",
    lang: "it",
    start_url: "/",
    scope: "/",
    display: "standalone",
    orientation: "any",
    background_color: "#fbfcfa",
    theme_color: "#28775b",
    categories: ["education", "kids"],
    icons: [
      { src: "/icon/192", sizes: "192x192", type: "image/png", purpose: "any" },
      { src: "/icon/512", sizes: "512x512", type: "image/png", purpose: "any" },
      { src: "/icon/512", sizes: "512x512", type: "image/png", purpose: "maskable" },
    ],
  };
}
