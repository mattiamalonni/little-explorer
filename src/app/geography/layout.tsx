import type { Metadata } from "next";
import "@/styles/language.css";
import "@/styles/geography.css";
import { AppShell } from "@/features/geography/components/geography-app";

export const metadata: Metadata = {
  title: "Little Geografia | Bandiere, continenti, Italia e mappe",
  description:
    "Bandiere e capitali, continenti e oceani, la cartina d'Italia, le parole del paesaggio e una mappa da leggere con i punti cardinali: giochi di geografia per bambini, con spiegazioni semplici.",
};

export default function GeographyLayout({ children }: LayoutProps<"/geography">) {
  return (
    <div className="subject subject-language subject-geography">
      <AppShell>{children}</AppShell>
    </div>
  );
}
