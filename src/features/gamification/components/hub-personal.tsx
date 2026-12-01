"use client";

import Link from "next/link";
import { ArrowRight, Clock3, Compass, Dices } from "lucide-react";
import { useGamification } from "@/features/gamification/components/gamification-context";
import { AUTO_START_PARAM } from "@/features/gamification/components/game-setup";
import { displayName } from "@/features/gamification/components/greeting";
import type { World } from "@/features/gamification/lib/progress";

export type HubGameEntry = {
  title: string;
  worldLabel: string;
  href: string;
};

/** I giochi di tutti i mondi, per chiave `mondo:gioco` come in `progress.games`. */
export type HubCatalog = Readonly<Record<string, HubGameEntry>>;

export function HubGreeting() {
  const { user } = useGamification();
  const name = displayName(user?.name);

  if (!name) {
    return (
      <h1 id="hub-title">
        Ciao, piccolo
        <br />
        <span>esploratore!</span>
      </h1>
    );
  }

  return (
    <h1 id="hub-title" className="hub-title-named">
      Ciao,
      <br />
      <span>{name}!</span>
    </h1>
  );
}

/** Quanti giochi del mondo sono già stati provati, al posto del semplice totale. */
export function HubWorldProgress({ world, total }: { world: World; total: number }) {
  const { progress } = useGamification();
  const played = progress.games.filter((key) => key.startsWith(`${world}:`)).length;
  const tried = Math.min(played, total);

  if (tried === 0) {
    return (
      <>
        <Clock3 size={14} /> {total} giochi
      </>
    );
  }

  return (
    <>
      <span
        className="hub-world-progress"
        role="img"
        aria-label={`${tried} giochi provati su ${total}`}
        style={{ "--tried": `${(tried / total) * 100}%` } as React.CSSProperties}
      />
      <span aria-hidden="true">
        {tried}/{total} provati
      </span>
    </>
  );
}

function lastGame(games: readonly string[], catalog: HubCatalog): HubGameEntry | null {
  // `progress.games` tiene in fondo l'ultimo gioco giocato.
  const key = [...games].reverse().find((entry) => entry in catalog);
  return key ? catalog[key] : null;
}

/** Ripropone l'ultimo gioco in cima alla home. Prima della prima partita non mostra nulla. */
export function HubContinue({ catalog }: { catalog: HubCatalog }) {
  const { progress } = useGamification();
  const last = lastGame(progress.games, catalog);
  if (!last) return null;

  return (
    <section className="hub-cta hub-cta-continue" aria-labelledby="hub-continue-title">
      <span className="hub-cta-icon">
        <Compass size={29} strokeWidth={1.8} />
      </span>
      <div>
        <span className="hub-cta-kicker">Riprendi da dove eri rimasto · {last.worldLabel}</span>
        <h2 id="hub-continue-title">{last.title}</h2>
        <p>Si riparte con le stesse impostazioni dell&apos;ultima volta.</p>
      </div>
      <Link className="hub-button" href={`${last.href}?${AUTO_START_PARAM}=1`}>
        Gioca subito <ArrowRight size={17} />
      </Link>
    </section>
  );
}

/** Il suggerimento per chi non ha ancora giocato: sparisce dopo la prima partita. */
export function HubStartHint({ catalog }: { catalog: HubCatalog }) {
  const { progress } = useGamification();
  if (lastGame(progress.games, catalog)) return null;

  return (
    <section className="hub-cta" aria-labelledby="hub-cta-title">
      <span className="hub-cta-icon">
        <Dices size={29} strokeWidth={1.8} />
      </span>
      <div>
        <h2 id="hub-cta-title">Non sai da dove iniziare?</h2>
        <p>Little English è un buon primo passo: una parola tira l&apos;altra.</p>
      </div>
      <Link className="hub-button" href="/english">
        Inizia da English <ArrowRight size={17} />
      </Link>
    </section>
  );
}
