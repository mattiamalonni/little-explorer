"use client";

import type { ReactNode } from "react";
import { useGamification } from "@/features/gamification/components/gamification-context";

/** Il nome dell'account con l'iniziale maiuscola, o null se non c'è. */
export function displayName(name: string | undefined): string | null {
  const trimmed = name?.trim();
  if (!trimmed) return null;
  return trimmed.charAt(0).toLocaleUpperCase("it") + trimmed.slice(1);
}

type Props = {
  /** "Ciao" o, nel mondo inglese, "Hello". */
  hello?: string;
  /** Il soprannome del mondo: "esploratore", "geografo"… */
  nickname?: string;
  /** Le decorazioni dopo il titolo (fiore, stella…). */
  children?: ReactNode;
};

/** Il titolo di benvenuto delle dashboard: "Ciao, Sofia, piccolo geografo!" o, senza nome, "Ciao, piccolo geografo!". */
export function WorldGreeting({ hello = "Ciao", nickname = "esploratore", children }: Props) {
  const { user } = useGamification();
  const name = displayName(user?.name);

  return (
    <h1 id="welcome-title">
      {name ? `${hello}, ${name},` : `${hello}, piccolo`}
      <br />
      <span>{name ? `piccolo ${nickname}!` : `${nickname}!`}</span>
      {children}
    </h1>
  );
}
