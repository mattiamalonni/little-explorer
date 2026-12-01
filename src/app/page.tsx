import Image from "next/image";
import Link from "next/link";
import { ArrowRight, BookOpen, Clock3, Heart, Sparkles, Sprout, Star } from "lucide-react";
import {
  HubContinue,
  HubGreeting,
  HubStartHint,
  HubWorldProgress,
  type HubCatalog,
} from "@/features/gamification/components/hub-personal";
import { games as englishGames } from "@/features/english/data/games";
import { games as mathGames } from "@/features/math/data/games";
import { games as italianGames } from "@/features/italian/data/games";
import { games as timeGames } from "@/features/time/data/games";
import { games as logicGames } from "@/features/logic/data/games";
import { games as geographyGames } from "@/features/geography/data/games";
import { LogicShape } from "@/features/logic/components/logic-shape";

// La home sta direttamente sotto il root layout, che legge la sessione dietro un <Suspense>
// (tutta l'app richiede il login): entrarci da fuori non può essere istantaneo, e la
// validazione di Next non riesce a renderizzare questo segmento. Le navigazioni tra i mondi,
// con il root layout già montato, restano validate.
export const instant = false;

const totalGames =
  englishGames.length + mathGames.length + italianGames.length + timeGames.length + logicGames.length + geographyGames.length;

const catalog: HubCatalog = Object.fromEntries(
  (
    [
      ["english", "English", englishGames],
      ["math", "Math", mathGames],
      ["italian", "Italiano", italianGames],
      ["time", "Orologio", timeGames],
      ["logic", "Logica", logicGames],
      ["geography", "Geografia", geographyGames],
    ] as const
  ).flatMap(([world, worldLabel, list]) =>
    list.map((game) => [`${world}:${game.id}`, { title: game.title, worldLabel, href: `/${world}/play/${game.id}` }]),
  ),
);

const worlds = [
  {
    id: "english",
    href: "/english",
    kicker: "ENGLISH",
    title: "English in festa",
    description:
      "Colori, animali, corpo, famiglia, classe, frasi, preposizioni, contrari, giorni, mesi e tanto ascolto: le prime parole inglesi con illustrazioni e pronuncia.",
    total: englishGames.length,
  },
  {
    id: "math",
    href: "/math",
    kicker: "MATH",
    title: "Numeri in gioco",
    description:
      "Addizioni, sottrazioni, moltiplicazioni, divisioni, doppio e metà fino a 100, con blocchi da contare e passaggi spiegati un pezzetto alla volta.",
    total: mathGames.length,
  },
  {
    id: "italian",
    href: "/italian",
    kicker: "ITALIANO",
    title: "Caccia ai suoni",
    description:
      "GN, GLI, SC, CH, CU, MP, MB, doppie, accenti e apostrofo: i suoni dell'italiano diventano piccoli giochi da scoprire, con qualche tranello da smascherare.",
    total: italianGames.length,
  },
  {
    id: "time",
    href: "/time",
    kicker: "OROLOGIO",
    title: "Tic tac, che ora è?",
    description:
      "In punto, e un quarto, e mezza e meno un quarto: lancette da leggere, orologi da scegliere e ore da ascoltare, un quarto alla volta.",
    total: timeGames.length,
  },
  {
    id: "logic",
    href: "/logic",
    kicker: "LOGICA",
    title: "Detective delle forme",
    description:
      "Sequenze, griglie magiche, indovinelli con indizi, un robot da programmare e bilance da far pendere: sfide sempre nuove per allenare il pensiero.",
    total: logicGames.length,
  },
  {
    id: "geography",
    href: "/geography",
    kicker: "GEOGRAFIA",
    title: "Il giro del mondo",
    description:
      "Bandiere e capitali, continenti e oceani, la cartina d'Italia, le parole del paesaggio e una mappa da leggere con la bussola.",
    total: geographyGames.length,
  },
] as const;

function WorldArt({ id }: { id: (typeof worlds)[number]["id"] }) {
  if (id === "english") {
    return (
      <div className="hub-world-art" aria-hidden="true">
        <Image className="art-lion" src="/illustrations/lion.svg" alt="" width={104} height={104} loading="eager" unoptimized />
        <span className="hub-world-glyph">Aa</span>
        <Image className="art-book" src="/illustrations/book.svg" alt="" width={73} height={73} unoptimized />
        <span className="hub-world-sticker">hello, explorer!</span>
      </div>
    );
  }

  if (id === "math") {
    return (
      <div className="hub-world-art" aria-hidden="true">
        <span className="hub-world-glyph">
          12 <small>+ 3</small>
        </span>
        <div className="art-blocks">
          <span>4</span>
          <span>7</span>
          <span>9</span>
        </div>
        <span className="hub-world-sticker">un passo alla volta</span>
      </div>
    );
  }

  if (id === "italian") {
    return (
      <div className="hub-world-art" aria-hidden="true">
        <Image className="art-spider" src="/illustrations/spider.svg" alt="" width={92} height={92} loading="eager" unoptimized />
        <span className="hub-world-glyph">gn</span>
        <span className="hub-world-glyph glyph-two">gl</span>
        <Image className="art-mountain" src="/illustrations/mountain.svg" alt="" width={82} height={82} unoptimized />
        <span className="hub-world-sticker">suoni e lettere</span>
      </div>
    );
  }

  if (id === "time") {
    return (
      <div className="hub-world-art" aria-hidden="true">
        <span className="hub-clock">
          <span className="hub-clock-hand is-hour" />
          <span className="hub-clock-hand is-minute" />
          <span className="hub-clock-center" />
        </span>
        <span className="hub-time-chips">
          <span>in punto</span>
          <span>e un quarto</span>
          <span>e mezza</span>
          <span>meno un quarto</span>
        </span>
        <span className="hub-world-sticker">un quarto alla volta</span>
      </div>
    );
  }

  if (id === "geography") {
    return (
      <div className="hub-world-art" aria-hidden="true">
        <Image className="art-globe" src="/illustrations/globe.svg" alt="" width={98} height={98} unoptimized />
        <span className="hub-world-glyph hub-geography-glyph">N</span>
        <Image className="art-flag" src="/illustrations/italy.svg" alt="" width={70} height={70} unoptimized />
        <span className="hub-world-sticker">il mondo da scoprire</span>
      </div>
    );
  }

  return (
    <div className="hub-world-art" aria-hidden="true">
      <LogicShape className="hub-shape hub-shape-a" token={{ kind: "circle", color: "sun", size: "large" }} size={62} />
      <LogicShape className="hub-shape hub-shape-b" token={{ kind: "star", color: "coral", size: "medium" }} size={54} />
      <LogicShape className="hub-shape hub-shape-c" token={{ kind: "triangle", color: "green", size: "medium" }} size={46} />
      <span className="hub-world-glyph hub-logic-glyph">?</span>
      <span className="hub-world-sticker">guarda e scopri</span>
    </div>
  );
}

export default function HubPage() {
  return (
    <div className="hub">
      <main className="hub-main" id="main">
        <section className="hub-hero" aria-labelledby="hub-title">
          <div className="hub-hero-copy">
            <span className="hub-eyebrow">
              <Sparkles size={15} /> SEI MONDI, UN ESPLORATORE
            </span>
            <HubGreeting />
            <p>
              Scegli un mondo e comincia a scoprire. Parole, numeri, suoni, ore, forme e paesi lontani ti aspettano, un piccolo
              passo alla volta.
            </p>
            <div className="hub-hero-meta">
              <span>
                <BookOpen size={15} /> {totalGames} giochi
              </span>
              <span>
                <Heart size={15} /> Progressi salvati
              </span>
              <span>
                <Clock3 size={15} /> Al tuo ritmo
              </span>
            </div>
          </div>
          <div className="hub-hero-art" aria-hidden="true">
            <span className="hub-orbit" />
            <span className="hub-bubble">Pronto a esplorare?</span>
            <Image
              className="hub-rocket"
              src="/illustrations/rocket.svg"
              alt=""
              width={172}
              height={172}
              loading="eager"
              fetchPriority="high"
              unoptimized
            />
            <span className="hub-tile hub-tile-a">A</span>
            <span className="hub-tile hub-tile-b">1</span>
            <span className="hub-tile hub-tile-c">gn</span>
            <Star className="hub-star" size={26} fill="currentColor" />
            <Star className="hub-star-small" size={17} fill="currentColor" />
          </div>
        </section>

        <HubContinue catalog={catalog} />

        <section aria-labelledby="worlds-title">
          <div className="hub-section-heading">
            <div>
              <span className="hub-eyebrow">DA DOVE VUOI PARTIRE?</span>
              <h2 id="worlds-title">Sei mondi da scoprire</h2>
            </div>
            <span className="hub-note">
              <Sprout size={16} /> Nessuna fretta, solo curiosità
            </span>
          </div>
          <div className="hub-grid">
            {worlds.map((world) => (
              <Link key={world.id} href={world.href} className={`hub-world hub-world-${world.id}`}>
                <WorldArt id={world.id} />
                <div className="hub-world-body">
                  <span className="hub-world-kicker">{world.kicker}</span>
                  <h3>{world.title}</h3>
                  <p>{world.description}</p>
                  <span className="hub-world-meta">
                    <HubWorldProgress world={world.id} total={world.total} />
                    <span className="hub-world-arrow">
                      <ArrowRight size={20} />
                    </span>
                  </span>
                </div>
              </Link>
            ))}
          </div>
        </section>

        <HubStartHint catalog={catalog} />
      </main>

      <footer className="hub-footer">
        <span>
          <Sprout size={16} /> Sei mondi, un piccolo esploratore.
        </span>
        <span>
          Fatto per imparare, con <Heart size={13} /> /{" "}
          <a href="https://github.com/jdecked/twemoji" target="_blank" rel="noreferrer">
            Twemoji
          </a>{" "}
          e {/* oxlint-disable-next-line nextjs/no-html-link-for-pages */}
          <a href="/illustrations/ATTRIBUTION.md">illustrazioni originali</a> /{" "}
          <a href="https://elevenlabs.io" target="_blank" rel="noreferrer">
            Audio: elevenlabs.io
          </a>
        </span>
      </footer>
    </div>
  );
}
