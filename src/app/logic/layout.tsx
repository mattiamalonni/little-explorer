import type { Metadata } from "next";
import "@/styles/math.css";
import "@/styles/logic.css";
import { AppShell } from "@/features/logic/components/logic-app";

export const metadata: Metadata = {
  title: "Little Logica | Guarda, pensa, scopri",
  description:
    "Sequenze, intrusi, quadrati magici, indovinelli con indizi, un robot da programmare e bilance: giochi di logica per bambini, con sfide sempre nuove.",
};

export default function LogicLayout({ children }: LayoutProps<"/logic">) {
  return (
    <div className="subject subject-math subject-logic">
      <AppShell>{children}</AppShell>
    </div>
  );
}
