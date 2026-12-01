"use client";

import Image from "next/image";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { createContext, useContext, useEffect, useRef, useState } from "react";
import {
  ArrowDown,
  ArrowLeft,
  ArrowRight,
  ArrowUp,
  Bot,
  Check,
  Dices,
  Flower2,
  Heart,
  House,
  Puzzle,
  RotateCcw,
  Search,
  Sparkles,
  Sprout,
  Star,
  Trophy,
  Volume2,
  X,
} from "lucide-react";
import { LogicShape } from "@/features/logic/components/logic-shape";
import {
  directionLabel,
  createRound,
  games,
  optionById,
  scoreRound,
  selectedOptionLabel,
  type Board,
  type Direction,
  type Game,
  type LogicGameId,
  type Option,
  type Question,
  type Round,
  type RoundConfig,
  type Scale,
  type Step,
  type Tile,
} from "@/features/logic/data/games";
import { ProgressBanner } from "@/features/gamification/components/progress-banner";
import { RoundRewards } from "@/features/gamification/components/round-rewards";
import { GameSetup } from "@/features/gamification/components/game-setup";
import { useRoundReward } from "@/features/gamification/components/use-round-reward";
import { ProgressTrack } from "@/features/gamification/components/progress-track";
import { useRoundController } from "@/features/gamification/hooks/use-round-controller";
import { ReviewButton, ReviewGarden, ReviewTag, reviewCopy } from "@/features/gamification/components/review";
import { canReview, createReviewRound } from "@/features/gamification/lib/review";
import { speakItalian, stopSpeech } from "@/features/gamification/lib/speech";
import { useSound } from "@/features/gamification/components/sound-context";

/** Nel gioco misto si scelgono i tipi di sfida da mescolare. */
const kindIcons: Record<Exclude<LogicGameId, "mixed">, Tile> = {
  patterns: { shape: { kind: "arrow", color: "coral", size: "medium", rotation: 90 } },
  "odd-one-out": { image: "bee" },
  matrices: { shape: { kind: "square", color: "violet", size: "medium" } },
  riddles: { shape: { kind: "star", color: "sun", size: "medium" } },
  robot: { shape: { kind: "arrow", color: "green", size: "medium", rotation: 0 } },
  scales: { shape: { kind: "circle", color: "sky", size: "medium" } },
};
const kindItems = games
  .filter((entry): entry is Game & { id: Exclude<LogicGameId, "mixed"> } => entry.id !== "mixed")
  .map((entry) => ({
    id: entry.id,
    label: entry.subtitle,
    hint: entry.title,
    icon: <TileView tile={kindIcons[entry.id]} size={30} />,
  }));

type PlayContext = {
  round: Round | null;
  start: (gameId: LogicGameId, config?: RoundConfig) => void;
  answer: (selected: string) => void;
  review: () => void;
  speak: (text: string) => void;
  sound: boolean;
};

const PlayContext = createContext<PlayContext | null>(null);

function usePlay() {
  const context = useContext(PlayContext);
  if (!context) throw new Error("I giochi hanno bisogno di AppShell");
  return context;
}

export function AppShell({ children }: { children: React.ReactNode }) {
  const { round, start, answer, replace } = useRoundController<Round, [LogicGameId, RoundConfig?], [string]>({
    create: (previous, gameId, config) => createRound(gameId, config ?? {}, previous ?? undefined),
    record: (current, selected) => {
      if (current.answers.length >= current.questions.length) return current;
      const question = current.questions[current.answers.length];
      return {
        ...current,
        answers: [...current.answers, { question, selected, correct: selected === question.answer }],
      };
    },
  });
  function review() {
    replace((current) => createReviewRound(current, (answer) => !answer.correct));
  }

  const { sound } = useSound();
  const [audioError, setAudioError] = useState("");
  const pathname = usePathname();

  useEffect(() => stopSpeech, [pathname]);

  useEffect(() => {
    if (!sound) stopSpeech();
  }, [sound]);

  function speak(text: string) {
    if (!sound) return;
    setAudioError("");
    speakItalian(text, {
      rate: 0.9,
      unavailableMessage: "Audio non disponibile in questo browser. Puoi continuare con le parole scritte.",
      errorMessage: "La voce del dispositivo non risponde. Puoi continuare con le parole scritte.",
      onError: setAudioError,
    });
  }

  return (
    <PlayContext.Provider value={{ round, start, answer, review, speak, sound }}>
      {audioError && (
        <div className="audio-notice" role="status">
          {audioError}
          <button className="icon-button" onClick={() => setAudioError("")} aria-label="Chiudi avviso">
            <X size={18} />
          </button>
        </div>
      )}
      {children}
      <footer className="site-footer">
        <span>
          <Sprout size={16} /> Piccoli indizi, grandi scoperte.
        </span>
        <span>
          Fatto per imparare, con <Heart size={13} />
        </span>
      </footer>
    </PlayContext.Provider>
  );
}

/* ------------------------------------------------------------------ */
/* Pezzi grafici                                                      */
/* ------------------------------------------------------------------ */

function TileView({ tile, size }: { tile: Tile; size?: number }) {
  if (tile.shape) return <LogicShape token={tile.shape} size={size} />;
  if (tile.image) {
    const dimension = size ?? 64;
    return (
      <Image
        className="logic-tile-image"
        src={`/illustrations/${tile.image}.svg`}
        alt=""
        width={dimension}
        height={dimension}
        unoptimized
      />
    );
  }
  return (
    <span className="logic-text-tile" style={size ? { fontSize: Math.max(14, size * 0.5) } : undefined}>
      {tile.text}
    </span>
  );
}

function DirectionGlyph({ direction, size = 22 }: { direction: Direction; size?: number }) {
  if (direction === "up") return <ArrowUp size={size} aria-hidden="true" />;
  if (direction === "down") return <ArrowDown size={size} aria-hidden="true" />;
  if (direction === "left") return <ArrowLeft size={size} aria-hidden="true" />;
  return <ArrowRight size={size} aria-hidden="true" />;
}

function StepChip({ step, blank = false, size = 22 }: { step: Step; blank?: boolean; size?: number }) {
  return (
    <span className={`logic-step ${blank ? "is-blank" : ""}`}>
      {blank ? <span className="logic-step-question">?</span> : <DirectionGlyph direction={step.direction} size={size} />}
      <span className="logic-step-times">× {step.times}</span>
    </span>
  );
}

function ProgramStrip({ program, blank, size }: { program: readonly Step[]; blank?: number; size?: number }) {
  return (
    <span className="logic-program" aria-hidden="true">
      {program.map((step, index) => (
        <StepChip key={index} step={step} blank={index === blank} size={size} />
      ))}
    </span>
  );
}

function BoardView({ board, compact = false }: { board: Board; compact?: boolean }) {
  const cells = Array.from({ length: board.cols * board.rows }, (_, index) => index);
  const position = (cell: number) => `riga ${Math.floor(cell / board.cols) + 1}, colonna ${(cell % board.cols) + 1}`;
  const parts = [`robot in ${position(board.start)}`];
  if (board.target !== undefined) parts.push(`stella in ${position(board.target)}`);
  parts.push(`sassi in ${board.rocks.map(position).join("; ")}`);
  for (const mark of board.marks ?? []) parts.push(`casella ${mark.letter} in ${position(mark.cell)}`);
  return (
    <div
      className={`logic-board ${compact ? "is-compact" : ""}`}
      style={{ gridTemplateColumns: `repeat(${board.cols}, minmax(0, 1fr))` }}
      role="img"
      aria-label={`Griglia di ${board.cols} colonne e ${board.rows} righe: ${parts.join("; ")}.`}
    >
      {cells.map((cell) => {
        const mark = board.marks?.find((entry) => entry.cell === cell);
        return (
          <span
            key={cell}
            className={`logic-board-cell ${cell === board.start ? "is-start" : ""} ${cell === board.target ? "is-target" : ""} ${board.rocks.includes(cell) ? "is-rock" : ""}`}
          >
            {cell === board.start && <Bot size={compact ? 10 : 26} aria-hidden="true" />}
            {cell === board.target && <Star size={compact ? 10 : 24} fill="currentColor" aria-hidden="true" />}
            {board.rocks.includes(cell) && !compact && (
              <Image src="/illustrations/rock.svg" alt="" width={34} height={34} unoptimized />
            )}
            {mark && <span className="logic-board-mark">{mark.letter}</span>}
          </span>
        );
      })}
    </div>
  );
}

function scaleLabel(scale: Scale): string {
  const side = (tiles: Tile[]) => `${tiles.length} ${tiles.length === 1 ? "forma" : "forme"}`;
  if (scale.tilt === "even") return `Bilancia in equilibrio: ${side(scale.left)} a sinistra, ${side(scale.right)} a destra`;
  return `Bilancia: il piatto ${scale.tilt === "left" ? "di sinistra" : "di destra"} è più in basso, quindi pesa di più`;
}

/** Una bilancia a due piatti: il piatto più pesante scende. */
function ScaleView({ scale, compact = false }: { scale: Scale; compact?: boolean }) {
  const angle = scale.tilt === "left" ? -11 : scale.tilt === "right" ? 11 : 0;
  const radians = (angle * Math.PI) / 180;
  const arm = 78;
  const pivot = { x: 110, y: 46 };
  const ends = [-1, 1].map((sign) => ({
    x: pivot.x + sign * arm * Math.cos(radians),
    y: pivot.y + sign * arm * Math.sin(radians),
  }));
  const item = 26;
  const pan = (tiles: Tile[], end: { x: number; y: number }, key: string) => {
    const dishY = end.y + 46;
    const width = tiles.length * (item + 3) - 3;
    return (
      <g key={key}>
        <line x1={end.x} y1={end.y} x2={end.x - 26} y2={dishY} className="scale-string" />
        <line x1={end.x} y1={end.y} x2={end.x + 26} y2={dishY} className="scale-string" />
        <path d={`M${end.x - 34} ${dishY} Q${end.x} ${dishY + 16} ${end.x + 34} ${dishY} Z`} className="scale-dish" />
        {tiles.map((tile, index) => (
          <g key={index} transform={`translate(${end.x - width / 2 + index * (item + 3)} ${dishY - item + 2})`}>
            <TileView tile={tile} size={item} />
          </g>
        ))}
      </g>
    );
  };
  return (
    <svg className={`logic-scale ${compact ? "is-compact" : ""}`} viewBox="0 0 220 140" role="img" aria-label={scaleLabel(scale)}>
      <path d="M110 46 L96 128 L124 128 Z" className="scale-stand" />
      <rect x="82" y="126" width="56" height="8" rx="4" className="scale-stand" />
      <line x1={ends[0].x} y1={ends[0].y} x2={ends[1].x} y2={ends[1].y} className="scale-beam" />
      <circle cx={pivot.x} cy={pivot.y} r="6" className="scale-pivot" />
      {pan(scale.left, ends[0], "left")}
      {pan(scale.right, ends[1], "right")}
    </svg>
  );
}

const artTokens: Partial<Record<LogicGameId, Tile[]>> = {
  patterns: [
    { shape: { kind: "arrow", color: "coral", size: "medium", rotation: 0 } },
    { shape: { kind: "arrow", color: "coral", size: "medium", rotation: 90 } },
    { shape: { kind: "arrow", color: "coral", size: "medium", rotation: 180 } },
  ],
  "odd-one-out": [{ image: "bird" }, { image: "butterfly" }, { image: "dog" }, { image: "bee" }],
  riddles: [
    { shape: { kind: "circle", color: "sky", size: "medium" } },
    { shape: { kind: "star", color: "sun", size: "medium" } },
    { shape: { kind: "heart", color: "coral", size: "medium" } },
  ],
  mixed: [
    { shape: { kind: "star", color: "sun", size: "medium" } },
    { shape: { kind: "dots", color: "violet", size: "medium", count: 3 } },
    { shape: { kind: "heart", color: "coral", size: "medium" } },
    { text: "7" },
  ],
};

function GameArt({ game }: { game: Game }) {
  return (
    <div className={`game-art art-${game.id}`} aria-hidden="true">
      <Sparkles className="art-spark" size={22} />
      {game.id === "robot" ? (
        <div className="logic-art-scene">
          <BoardView board={{ cols: 4, rows: 2, start: 0, target: 7, rocks: [2, 5] }} />
        </div>
      ) : game.id === "scales" ? (
        <div className="logic-art-scene">
          <ScaleView
            scale={{
              left: [{ shape: { kind: "star", color: "sun", size: "medium" } }],
              right: [{ shape: { kind: "circle", color: "sky", size: "medium" } }],
              tilt: "left",
            }}
          />
        </div>
      ) : game.id === "matrices" ? (
        <div className="logic-art-scene">
          <div className="logic-art-matrix">
            {(["circle", "square", "triangle", "square", "triangle", "circle", "triangle", "circle"] as const).map(
              (kind, index) => (
                <LogicShape
                  key={index}
                  token={{ kind, color: (["sky", "coral", "green"] as const)[index % 3], size: "small" }}
                  size={22}
                />
              ),
            )}
            <span className="logic-art-question">?</span>
          </div>
        </div>
      ) : (
        <div className="logic-art-scene">
          <div className="logic-art-row">
            {(artTokens[game.id] ?? []).map((tile, index) => (
              <TileView key={index} tile={tile} size={44} />
            ))}
            {game.id === "patterns" && <span className="logic-art-question">?</span>}
            {game.id === "riddles" && (
              <span className="logic-art-question">
                <Search size={20} />
              </span>
            )}
          </div>
        </div>
      )}
      <span className="art-sticker">{game.sticker}</span>
      <Star className="art-star" size={23} />
    </div>
  );
}

export function Dashboard() {
  const router = useRouter();

  function surprise() {
    const game = games[Math.floor(Math.random() * games.length)];
    router.push(`/logic/play/${game.id}`);
  }

  return (
    <main id="main" className="dashboard page-width">
      <section className="welcome" aria-labelledby="welcome-title">
        <div>
          <span className="eyebrow">
            <Sparkles size={15} /> UN PICCOLO MONDO DI LOGICA
          </span>
          <h1 id="welcome-title">
            Ciao, piccolo
            <br />
            <span>esploratore!</span>
            <Flower2 className="hello-flower" aria-hidden="true" />
          </h1>
          <p>Regole nascoste, indizi da detective, robot da programmare e bilance da far pendere.</p>
        </div>
        <div className="welcome-art logic-hero" aria-hidden="true">
          <span className="welcome-bubble">Qual è la regola?</span>
          <LogicShape token={{ kind: "circle", color: "sun", size: "large" }} className="hero-shape shape-one" />
          <LogicShape token={{ kind: "square", color: "sky", size: "medium" }} className="hero-shape shape-two" />
          <LogicShape token={{ kind: "star", color: "coral", size: "medium" }} className="hero-shape shape-three" />
          <LogicShape token={{ kind: "triangle", color: "green", size: "small" }} className="hero-shape shape-four" />
          <span className="logic-hero-question">?</span>
          <Star className="hero-star" size={27} fill="currentColor" />
        </div>
      </section>
      <ProgressBanner world="logic" />
      <section aria-labelledby="games-title">
        <div className="section-heading">
          <div>
            <span className="eyebrow">PRONTI A PENSARE?</span>
            <h2 id="games-title">Che sfida scegliamo oggi?</h2>
          </div>
          <span className="small-note">
            <Sprout size={16} /> Un indizio alla volta
          </span>
        </div>
        <div className="games-grid">
          {games.map((game) => (
            <Link key={game.id} className="game-card" href={`/logic/play/${game.id}`}>
              <GameArt game={game} />
              <div className="game-card-body">
                <span className={`category-label label-${game.id}`}>{game.subtitle}</span>
                <h3>{game.title}</h3>
                <p>{game.description}</p>
                <div className="game-card-bottom">
                  <span>
                    <Puzzle size={15} /> Sfide sempre nuove <span>/</span> al tuo ritmo
                  </span>
                  <span className="play-arrow">
                    <ArrowRight size={20} />
                  </span>
                </div>
              </div>
            </Link>
          ))}
        </div>
      </section>
      <section className="surprise-section" aria-labelledby="surprise-title">
        <span className="surprise-icon">
          <Dices size={29} />
        </span>
        <div>
          <h2 id="surprise-title">Oggi mi lascio sorprendere!</h2>
          <p>Una griglia, un indovinello, un robot o una bilancia: scegliamo una sfida per te.</p>
        </div>
        <button className="button button-primary" onClick={surprise}>
          Scegli per me <ArrowRight size={17} />
        </button>
      </section>
      <p className="encouragement">
        <Flower2 size={21} /> Non serve indovinare subito. Guarda, confronta e prova: la logica cresce un passo alla volta.
      </p>
    </main>
  );
}

function OptionVisual({ option }: { option: Option }) {
  if (option.tile) return <TileView tile={option.tile} />;
  if (option.program) {
    return (
      <span className="logic-path-choice" aria-hidden="true">
        <ProgramStrip program={option.program} />
      </span>
    );
  }
  if (option.step) {
    return (
      <span className="logic-arrow-option" aria-hidden="true">
        <StepChip step={option.step} size={30} />
        <span>{directionLabel(option.step.direction)}</span>
      </span>
    );
  }
  return <span className="logic-letter-option">{option.id}</span>;
}

function AudioButton({ text, className = "" }: { text: string; className?: string }) {
  const { speak, sound } = usePlay();
  return (
    <button
      className={`button button-secondary ${className}`}
      onClick={() => speak(text)}
      disabled={!sound}
      title={sound ? `Ascolta: ${text}` : "Attiva audio in alto per ascoltare"}
      aria-label={`Ascolta: ${text}`}
    >
      <Volume2 size={22} /> Ascolta
    </button>
  );
}

function QuestionStage({ question }: { question: Question }) {
  if (question.kind === "patterns" && question.sequence) {
    return (
      <div className="logic-sequence logic-sequence-question">
        {question.sequence.map((tile, position) =>
          position === question.blankIndex ? (
            <span className="logic-question-tile" key={position} aria-label="casella mancante">
              ?
            </span>
          ) : (
            <span className="logic-sequence-item" key={position}>
              <TileView tile={tile} />
            </span>
          ),
        )}
        {question.blankIndex === undefined && (
          <span className="logic-question-tile" aria-hidden="true">
            ?
          </span>
        )}
      </div>
    );
  }
  if (question.kind === "odd-one-out" && question.sequence) {
    return (
      <div className="logic-sequence">
        {question.sequence.map((tile, index) => (
          <span className="logic-sequence-item" key={index}>
            <TileView tile={tile} />
          </span>
        ))}
      </div>
    );
  }
  if (question.matrix) {
    const { matrix } = question;
    return (
      <div className="logic-matrix" style={{ gridTemplateColumns: `repeat(${matrix.size}, 1fr)` }}>
        {matrix.cells.map((tile, index) =>
          index === matrix.blank ? (
            <span key={index} className="logic-matrix-cell is-blank" aria-label="casella mancante">
              ?
            </span>
          ) : (
            <span key={index} className="logic-matrix-cell">
              <TileView tile={tile} size={tile.shape?.size === "small" ? 32 : tile.shape?.size === "large" ? 62 : 48} />
            </span>
          ),
        )}
      </div>
    );
  }
  if (question.clues) {
    return (
      <ol className="logic-clues">
        {question.clues.map((clue, index) => (
          <li key={clue}>
            <span className="logic-clue-number" aria-hidden="true">
              <Search size={15} /> {index + 1}
            </span>
            {clue}
          </li>
        ))}
      </ol>
    );
  }
  if (question.board) {
    return (
      <div className="logic-robot-stage">
        <BoardView board={question.board} />
        {question.program && (
          <div className="logic-program-card">
            <span className="logic-program-title">
              <Bot size={17} aria-hidden="true" /> Il programma
            </span>
            <ProgramStrip program={question.program} blank={question.programBlank} size={26} />
          </div>
        )}
      </div>
    );
  }
  if (question.scales) {
    return (
      <div className="logic-scales">
        {question.scales.map((scale, index) => (
          <ScaleView key={index} scale={scale} />
        ))}
      </div>
    );
  }
  return null;
}

function QuestionCard({ round, game }: { round: Round; game: Game }) {
  const { answer } = usePlay();
  const router = useRouter();
  const index = round.answers.length;
  const question = round.questions[index];
  const total = round.questions.length;
  const [selected, setSelected] = useState<string | null>(null);
  const lock = useRef(false);
  const titleRef = useRef<HTMLHeadingElement>(null);
  const nextRef = useRef<HTMLButtonElement>(null);
  const correct = selected === question.answer;
  const spoken = [question.prompt, question.instruction, ...(question.clues ?? [])].join(" ");
  const subtitle = games.find((entry) => entry.id === question.kind)?.subtitle ?? game.subtitle;

  useEffect(() => {
    titleRef.current?.focus();
  }, []);
  useEffect(() => {
    if (selected !== null) nextRef.current?.focus();
  }, [selected]);

  function next() {
    if (selected === null || lock.current) return;
    lock.current = true;
    answer(selected);
    if (index === total - 1) router.push(`/logic/play/${game.id}/result`);
  }

  const wide = question.options.some((option) => option.program);
  return (
    <>
      <div className="game-toolbar">
        <Link className="back-link" href="/logic">
          <ArrowLeft size={17} /> Tutti i giochi
        </Link>
        <span className="toolbar-title">
          {game.title} <span>&middot; {total} sfide</span>
          <ReviewTag review={round.review} />
        </span>
        <span className="round-counter">
          {index + 1} <span>/ {total}</span>
        </span>
      </div>
      <ProgressTrack index={index} total={total} />
      <div className="question-heading">
        <span className="eyebrow">{subtitle.toUpperCase()}</span>
        <h1 tabIndex={-1} ref={titleRef}>
          {question.prompt}
        </h1>
        <p className="logic-instruction">
          {question.instruction}
          <AudioButton text={spoken} />
        </p>
      </div>
      <section className={`question-stage logic-stage art-${question.kind}`} aria-label="Sfida di logica">
        <QuestionStage question={question} />
      </section>
      <div className={`answer-grid logic-answer-grid ${wide ? "is-wide" : ""}`} role="group" aria-label="Scegli una risposta">
        {question.options.map((option, i) => {
          const isCorrect = option.id === question.answer;
          const isSelected = selected === option.id;
          const feedback = selected === null ? "" : isCorrect ? "answer-correct" : isSelected ? "answer-wrong" : "answer-muted";
          return (
            <button
              key={option.id}
              className={`answer-option logic-option ${option.step || option.program ? "is-arrow" : ""} ${feedback}`}
              disabled={selected !== null}
              aria-pressed={isSelected}
              aria-label={`${option.label}${selected !== null && isCorrect ? ", risposta corretta" : ""}`}
              onClick={() => setSelected(option.id)}
            >
              <span className="option-number" aria-hidden="true">
                {i + 1}
              </span>
              <OptionVisual option={option} />
              {selected !== null && (isCorrect || isSelected) && (
                <span className="answer-indicator" aria-hidden="true">
                  {isCorrect ? <Check size={23} /> : <X size={23} />}
                </span>
              )}
            </button>
          );
        })}
      </div>
      <div className="feedback-space">
        {selected === null ? (
          <p className="game-reassurance">
            <Heart size={15} /> Prenditi il tuo tempo. Qui si impara guardando.
          </p>
        ) : (
          <div className={`answer-feedback ${correct ? "feedback-correct" : "feedback-wrong"}`}>
            <div role="status">
              <strong>{correct ? "Proprio così! Che occhio!" : "Quasi! Guardiamo insieme."}</strong>
              <p className="feedback-equation">{optionById(question, question.answer)?.label}</p>
              {!correct && (
                <p>
                  La tua risposta: <s>{selectedOptionLabel(question, selected)}</s>
                </p>
              )}
              <p>{question.explanation}</p>
              <AudioButton text={question.explanation} className="logic-audio-button" />
            </div>
            <button ref={nextRef} className="button button-primary" onClick={next}>
              {index === total - 1 ? "Il mio risultato" : "Avanti"} <ArrowRight size={18} />
            </button>
          </div>
        )}
      </div>
    </>
  );
}

export function PlayGame({ game }: { game: Game }) {
  const { round, start } = usePlay();
  const active = round?.gameId === game.id && round.answers.length < round.questions.length ? round : null;
  return (
    <main id="main" className="game-page page-width">
      {active ? (
        <QuestionCard key={`${active.questions[0].id}-${active.answers.length}`} round={active} game={game} />
      ) : (
        <>
          <Link className="back-link" href="/logic">
            <ArrowLeft size={17} /> Tutti i giochi
          </Link>
          <section className="ready-state">
            <GameArt game={game} />
            <span className="eyebrow">{game.subtitle}</span>
            <h1>{game.title}</h1>
            <p>{game.description}</p>
            <GameSetup
              key={game.id}
              world="logic"
              gameId={game.id}
              intro="Le sfide sono sempre nuove. Nessuna fretta: guarda bene, poi scegli."
              items={game.id === "mixed" ? kindItems : undefined}
              minItems={2}
              repeatItems
              onStart={({ roundLength, selected }) => {
                start(game.id, { roundLength, kinds: selected });
              }}
            />
          </section>
        </>
      )}
    </main>
  );
}

function ReviewVisual({ question }: { question: Question }) {
  const correctOption = optionById(question, question.answer);
  return (
    <span className="logic-review-visual" aria-hidden="true">
      {question.board ? (
        <BoardView board={question.board} compact />
      ) : question.scales ? (
        <ScaleView scale={question.scales[0]} compact />
      ) : correctOption?.tile ? (
        <TileView tile={correctOption.tile} size={36} />
      ) : (
        <Puzzle size={26} />
      )}
    </span>
  );
}

export function Results({ game }: { game: Game }) {
  const { round, start, review: startReview } = usePlay();
  const router = useRouter();
  const [filter, setFilter] = useState<"all" | "review">("all");
  const headingRef = useRef<HTMLHeadingElement>(null);
  useEffect(() => {
    headingRef.current?.focus();
  }, []);
  const completed = Boolean(round && round.gameId === game.id && round.answers.length === round.questions.length);
  const score = round && completed ? scoreRound(round.answers) : 0;
  const reward = useRoundReward({
    roundId: round?.id ?? "",
    world: "logic",
    gameId: game.id,
    correct: score,
    total: round?.questions.length ?? 6,
    enabled: completed && !round?.review,
  });

  if (!round || !completed) {
    return (
      <main id="main" className="empty-state page-width">
        <Puzzle size={65} />
        <h1 ref={headingRef} tabIndex={-1}>
          Una nuova sfida?
        </h1>
        <p>Qui non conserviamo le partite. Le forme ti aspettano per un&apos;altra avventura.</p>
        <Link className="button button-primary" href={`/logic/play/${game.id}`}>
          Giochiamo <ArrowRight size={18} />
        </Link>
        <Link className="back-link" href="/logic">
          Tutti i giochi
        </Link>
      </main>
    );
  }
  const review = round.answers.filter((answer) => !answer.correct);
  const visible = filter === "review" ? review : round.answers;
  const total = round.questions.length;
  const copy = round.review ? reviewCopy(score, total, round.review.pass) : null;
  const reviewable = canReview(round, review.length);
  return (
    <main id="main" className="results-page page-width">
      <Link className="back-link" href="/logic">
        <ArrowLeft size={17} /> Tutti i giochi
      </Link>
      <section className="result-celebration">
        <div className="trophy-art" aria-hidden="true">
          <Star size={23} />
          <Trophy size={80} strokeWidth={1.5} />
          <Sparkles size={25} />
        </div>
        <span className="eyebrow">{copy ? copy.eyebrow : "AVVENTURA COMPLETATA"}</span>
        <h1 ref={headingRef} tabIndex={-1}>
          {copy
            ? copy.title
            : score === total
              ? "Evviva! Tutte giuste!"
              : score >= Math.ceil(total / 2)
                ? "Ben fatto, esploratore!"
                : "Ogni tentativo ti fa pensare meglio!"}
        </h1>
        <p>
          {copy
            ? copy.text
            : score === total
              ? `${total} ${total === 1 ? "sfida risolta" : "sfide risolte"}, ${total} piccole conquiste.`
              : "Anche dagli errori nascono nuove idee."}
        </p>
        <div className="score-line">
          <span>
            <Check size={20} />
            <strong>{score}</strong> risposte giuste
          </span>
          <span>
            <Sprout size={20} />
            <strong>{review.length}</strong> da ripassare
          </span>
        </div>
      </section>
      {round.review ? <ReviewGarden score={score} total={total} /> : <RoundRewards reward={reward} />}
      <section className="review-section" aria-labelledby="review-title">
        <div className="review-heading">
          <h2 id="review-title">Le tue sfide</h2>
          <div className="segmented-control" role="group" aria-label="Filtra risposte">
            <button aria-pressed={filter === "all"} onClick={() => setFilter("all")}>
              Tutte ({total})
            </button>
            <button aria-pressed={filter === "review"} onClick={() => setFilter("review")}>
              Da ripassare ({review.length})
            </button>
          </div>
        </div>
        <div className="review-list">
          {visible.length === 0 ? (
            <p className="nothing-to-review">
              <Check size={21} /> Nessuna sfida da ripassare. Ottimo lavoro!
            </p>
          ) : (
            visible.map(({ question, selected }) => {
              const isCorrect = question.answer === selected;
              return (
                <div className="review-row" key={question.id}>
                  <span
                    className={`review-icon ${isCorrect ? "is-correct" : "is-wrong"}`}
                    aria-label={isCorrect ? "Risposta corretta" : "Da ripassare"}
                  >
                    {isCorrect ? <Check size={22} /> : <Puzzle size={22} />}
                  </span>
                  <ReviewVisual question={question} />
                  <div className="review-calculation">
                    <strong>{question.prompt}</strong>
                    <span>{optionById(question, question.answer)?.label}</span>
                    {!isCorrect && (
                      <span>
                        La tua risposta: <s>{selectedOptionLabel(question, selected)}</s>
                      </span>
                    )}
                    <p className="logic-review-note">{question.explanation}</p>
                  </div>
                </div>
              );
            })
          )}
        </div>
      </section>
      <div className="result-actions">
        {reviewable && (
          <ReviewButton
            count={review.length}
            again={Boolean(round.review)}
            onClick={() => {
              startReview();
              router.push(`/logic/play/${game.id}`);
            }}
          />
        )}
        <button
          className={`button ${reviewable ? "button-secondary" : "button-primary"}`}
          onClick={() => {
            start(game.id, { roundLength: round.roundLength, kinds: round.kinds });
            router.push(`/logic/play/${game.id}`);
          }}
        >
          <RotateCcw size={18} /> Giochiamo ancora
        </button>
        <Link href="/logic" className="button button-secondary">
          <House size={18} /> Un altro gioco
        </Link>
      </div>
      <p className="encouragement">
        <Heart size={17} /> Il bello è scoprire, non correre.
      </p>
    </main>
  );
}
