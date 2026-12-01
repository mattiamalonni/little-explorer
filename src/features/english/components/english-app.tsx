"use client";

import Image from "next/image";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { createContext, useContext, useEffect, useRef, useState } from "react";
import {
  ArrowLeft,
  ArrowRight,
  Check,
  ChevronRight,
  Clock3,
  Dices,
  Flower2,
  Heart,
  House,
  RotateCcw,
  Sparkles,
  Sprout,
  Star,
  Volume2,
  X,
} from "lucide-react";
import {
  categoryOf,
  createRound,
  games,
  scoreRound,
  wordCategories,
  wordCategoryName,
  wordKey,
  wordLevels,
  type Game,
  type GameId,
  type Round,
  type Word,
} from "@/features/english/data/games";
import { wordAudioPath } from "@/features/english/lib/audio";
import { ProgressBanner } from "@/features/gamification/components/progress-banner";
import { RoundRewards } from "@/features/gamification/components/round-rewards";
import { GameCard } from "@/features/gamification/components/game-card";
import { useAnswerShortcuts } from "@/features/gamification/hooks/use-answer-shortcuts";
import { WorldGreeting } from "@/features/gamification/components/greeting";
import { GameSetup } from "@/features/gamification/components/game-setup";
import { LEVEL_OPTIONS } from "@/features/gamification/lib/levels";
import { useRoundReward } from "@/features/gamification/components/use-round-reward";
import { ProgressTrack } from "@/features/gamification/components/progress-track";
import { useRoundController } from "@/features/gamification/hooks/use-round-controller";
import { ReviewButton, ReviewGarden, ReviewTag, reviewCopy } from "@/features/gamification/components/review";
import { canReview, createReviewRound, shuffleOptions } from "@/features/gamification/lib/review";
import { speakWithDeviceVoice, stopSpeech } from "@/features/gamification/lib/speech";
import { useSound } from "@/features/gamification/components/sound-context";

type RoundConfig = {
  selected?: readonly string[];
  roundLength?: number;
};

type PlayContext = {
  round: Round | null;
  start: (gameId: GameId, config?: RoundConfig) => void;
  answer: (word: Word) => void;
  review: () => void;
  speak: (text: string) => void;
  preload: (text: string) => void;
  sound: boolean;
};

const PlayContext = createContext<PlayContext | null>(null);

function usePlay() {
  const context = useContext(PlayContext);
  if (!context) throw new Error("Game components require AppShell");
  return context;
}

export function Illustration({
  asset,
  className = "",
  alt = "",
  important = false,
}: {
  asset: string;
  className?: string;
  alt?: string;
  /** L'immagine principale della pagina: il browser la scarica per prima. */
  important?: boolean;
}) {
  return (
    <Image
      className={`illustration ${className}`}
      src={`/illustrations/${asset}.svg`}
      alt={alt}
      width={160}
      height={160}
      loading={important ? "eager" : undefined}
      fetchPriority={important ? "high" : undefined}
      unoptimized
    />
  );
}

export function AppShell({ children }: { children: React.ReactNode }) {
  const {
    round,
    start: startRound,
    answer: recordAnswer,
    replace,
  } = useRoundController<Round, [GameId, RoundConfig?], [Word]>({
    storageKey: "english",
    create: (previous, gameId, config) =>
      createRound(gameId, { words: config?.selected, length: config?.roundLength }, previous ?? undefined),
    record: (current, selected) => {
      if (current.answers.length >= current.questions.length) return current;
      return {
        ...current,
        answers: [...current.answers, { word: current.questions[current.answers.length].word, selected }],
      };
    },
  });
  function review() {
    replace((current) => createReviewRound(current, (answer) => answer.word.english !== answer.selected.english, shuffleOptions));
  }

  const { sound } = useSound();
  const [audioError, setAudioError] = useState("");
  const pathname = usePathname();
  const audioCache = useRef(new Map<string, HTMLAudioElement>());
  const activeAudio = useRef<HTMLAudioElement | null>(null);

  function disposeAudio() {
    stopSpeech();
    activeAudio.current = null;
    for (const clip of audioCache.current.values()) {
      clip.onerror = null;
      clip.pause();
      clip.removeAttribute("src");
      clip.load();
    }
    audioCache.current.clear();
  }

  useEffect(() => disposeAudio, [pathname]);

  useEffect(() => {
    if (!sound) disposeAudio();
  }, [sound]);

  function stopAudio() {
    // Copre anche la voce di riserva: nessuna pronuncia deve continuare sulla domanda successiva.
    stopSpeech();
    const current = activeAudio.current;
    activeAudio.current = null;
    if (current) {
      current.onerror = null;
      current.pause();
      current.currentTime = 0;
    }
  }

  function getClip(text: string): HTMLAudioElement {
    let clip = audioCache.current.get(text);
    if (!clip) {
      clip = new Audio(wordAudioPath(text));
      clip.preload = "auto";
      audioCache.current.set(text, clip);
    }
    return clip;
  }

  function preload(text: string) {
    if (sound && text) getClip(text);
  }

  function speak(text: string) {
    if (!sound) return;
    stopAudio();
    const clip = getClip(text);
    activeAudio.current = clip;
    setAudioError("");
    let failed = false;
    function reportError() {
      if (failed || activeAudio.current !== clip) return;
      failed = true;
      activeAudio.current = null;
      // Se l'MP3 non c'è o non si riproduce, la voce inglese del dispositivo copre il buco.
      speakWithDeviceVoice(text, {
        lang: "en-US",
        voicePrefix: "en",
        rate: 0.9,
        unavailableMessage: "Audio non disponibile. Continua pure con le parole scritte.",
        errorMessage: "La voce non risponde. Continua pure con le parole scritte.",
        onError: setAudioError,
      });
    }
    clip.onerror = reportError;
    void clip.play().catch(reportError);
  }

  function start(gameId: GameId, config?: RoundConfig) {
    stopAudio();
    startRound(gameId, config);
  }

  function answer(selected: Word) {
    stopAudio();
    recordAnswer(selected);
  }

  return (
    <PlayContext.Provider value={{ round, start, answer, review, speak, preload, sound }}>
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
        <span className="footer-message">
          <Sprout size={16} /> Un po&apos; di inglese, un mondo di scoperte.
        </span>
        <span>
          Fatto per imparare, con <Heart size={13} /> <span className="footer-divider">/</span>{" "}
          <a href="https://github.com/jdecked/twemoji" target="_blank" rel="noreferrer">
            Twemoji
          </a>
          {" e "}
          {/* oxlint-disable-next-line nextjs/no-html-link-for-pages */}
          <a href="/illustrations/ATTRIBUTION.md">illustrazioni originali</a> <span className="footer-divider">/</span>{" "}
          <a href="https://elevenlabs.io" target="_blank" rel="noreferrer" title="Audio generato con Alice — elevenlabs.io">
            Audio: elevenlabs.io
          </a>
        </span>
      </footer>
    </PlayContext.Provider>
  );
}

function GameArt({ id }: { id: GameId }) {
  return (
    <div className={`game-art art-${id}`} aria-hidden="true">
      <span className="art-spark spark-one">
        <Sparkles />
      </span>
      <span className="art-spark spark-two">+</span>
      {id === "words" && (
        <>
          <Illustration asset="lion" className="art-main" />
          <Illustration asset="strawberry" className="art-side" />
          <span className="paint-dot paint-yellow" />
          <span className="art-bubble">Guess!</span>
          <span className="art-sticker">a bit of everything</span>
        </>
      )}
      {id === "colors" && (
        <>
          <span className="paint-dot paint-red" />
          <span className="paint-dot paint-yellow" />
          <span className="paint-dot paint-blue" />
          <Illustration asset="paint" className="art-main" />
          <span className="art-sticker">red, blue, you!</span>
        </>
      )}
      {id === "animals" && (
        <>
          <Illustration asset="lion" className="art-main" />
          <Illustration asset="rabbit" className="art-side" />
          <span className="art-bubble">Hello!</span>
          <span className="art-grass grass-one" />
          <span className="art-grass grass-two" />
        </>
      )}
      {id === "objects" && (
        <>
          <Illustration asset="book" className="art-main" />
          <Illustration asset="pencil" className="art-side" />
          <span className="letter-tile">Aa</span>
          <span className="art-sticker">my little world</span>
        </>
      )}
      {id === "verbs" && (
        <>
          <Illustration asset="run" className="art-main" />
          <span className="motion-line line-one" />
          <span className="motion-line line-two" />
          <span className="art-bubble">Let&apos;s go!</span>
          <span className="art-sticker">ready, set, play!</span>
        </>
      )}
      {id === "food" && (
        <>
          <Illustration asset="strawberry" className="art-main" />
          <Illustration asset="bread" className="art-side" />
          <span className="art-bubble">Yummy!</span>
          <span className="art-sticker">a taste of English</span>
        </>
      )}
      {id === "numbers" && (
        <>
          <div className="number-blocks">
            <span>1</span>
            <span>2</span>
            <span>3</span>
          </div>
          <span className="art-sticker">one, two, three!</span>
        </>
      )}
      {id === "weather" && (
        <>
          <Illustration asset="sunny" className="art-main" />
          <Illustration asset="rainy" className="art-side" />
          <span className="art-sticker">look at the sky!</span>
        </>
      )}
      {id === "nature" && (
        <>
          <Illustration asset="tree" className="art-main" />
          <Illustration asset="flower" className="art-side" />
          <span className="art-sticker">out in nature</span>
        </>
      )}
      {id === "emotions" && (
        <>
          <Illustration asset="smile" className="art-main" />
          <Illustration asset="surprised" className="art-side" />
          <span className="art-bubble">How do you feel?</span>
          <span className="art-sticker">happy or sad?</span>
        </>
      )}
      {id === "be-feelings" && (
        <>
          <Illustration asset="smile" className="art-main" />
          <Illustration asset="sad" className="art-side" />
          <span className="art-bubble">I am... you are!</span>
          <span className="art-sticker">not &amp; aren&apos;t</span>
        </>
      )}
      {id === "body-parts" && (
        <>
          <Illustration asset="eye" className="art-main" />
          <Illustration asset="foot" className="art-side" />
          <span className="art-bubble">Head &amp; toes!</span>
          <span className="art-sticker">from head to toe</span>
        </>
      )}
      {id === "family" && (
        <>
          <Illustration asset="mother" className="art-main" />
          <Illustration asset="father" className="art-side" />
          <span className="art-bubble">We are family!</span>
          <span className="art-sticker">mum, dad &amp; you</span>
        </>
      )}
      {id === "classroom" && (
        <>
          <Illustration asset="blackboard" className="art-main" />
          <Illustration asset="notebook" className="art-side" />
          <span className="letter-tile">Aa</span>
          <span className="art-sticker">back to school</span>
        </>
      )}
      {id === "phrases" && (
        <>
          <Illustration asset="listen" className="art-main" />
          <Illustration asset="smile" className="art-side" />
          <span className="art-bubble">Hello!</span>
          <span className="art-sticker">thank you, please!</span>
        </>
      )}
      {id === "prepositions" && (
        <>
          <Illustration asset="ball-in-box" className="art-main" />
          <Illustration asset="ball-on-box" className="art-side" />
          <span className="art-sticker">in, on, under…</span>
        </>
      )}
      {id === "opposites" && (
        <>
          <Illustration asset="elephant" className="art-main" />
          <Illustration asset="ant" className="art-side" />
          <span className="art-bubble">Big or small?</span>
          <span className="art-sticker">two sides of a word</span>
        </>
      )}
      {id === "days" && (
        <>
          <Illustration asset="calendar" className="art-main" />
          <Illustration asset="sun" className="art-side" />
          <span className="art-bubble">Today!</span>
          <span className="art-sticker">one day at a time</span>
        </>
      )}
      {id === "months" && (
        <>
          <Illustration asset="calendar" className="art-main" />
          <Illustration asset="flower" className="art-side" />
          <span className="art-sticker">all year long</span>
        </>
      )}
      {id === "listening" && (
        <>
          <Illustration asset="listen" className="art-main" />
          <Illustration asset="bird" className="art-side" />
          <span className="art-bubble">Listen!</span>
          <span className="art-sticker">just with your ears</span>
        </>
      )}
    </div>
  );
}

export function Dashboard() {
  const router = useRouter();

  function surprise() {
    const game = games[Math.floor(Math.random() * games.length)];
    router.push(`/english/play/${game.id}`);
  }

  return (
    <main id="main" className="dashboard page-width">
      <section className="welcome" aria-labelledby="welcome-title">
        <div className="welcome-copy">
          <span className="eyebrow">
            <span className="tiny-sun">
              <Sparkles size={15} />
            </span>{" "}
            UN PICCOLO MONDO DA SCOPRIRE
          </span>
          <WorldGreeting hello="Hello">
            <span className="hello-star" aria-hidden="true">
              <Flower2 />
            </span>
          </WorldGreeting>
          <p>Una nuova avventura inizia con una parola.</p>
        </div>
        <div className="welcome-art" aria-hidden="true">
          <span className="welcome-bubble">Oh, hello!</span>
          <Illustration asset="rocket" className="welcome-rocket" important />
          <span className="welcome-letter letter-a">a</span>
          <span className="welcome-letter letter-b">b</span>
          <span className="welcome-letter letter-c">c</span>
          <Star className="welcome-star star-one" size={24} fill="currentColor" />
          <Star className="welcome-star star-two" size={16} fill="currentColor" />
          <span className="orbit" />
        </div>
      </section>

      <ProgressBanner world="english" />

      <section className="games-section" aria-labelledby="games-title">
        <div className="section-heading">
          <div>
            <span className="eyebrow section-eyebrow">PRONTI A PARTIRE?</span>
            <h2 id="games-title">Che cosa scopriamo oggi?</h2>
          </div>
          <span className="small-note">
            <Sprout size={16} /> Si parte dalle piccole cose
          </span>
        </div>
        <div className="games-grid">
          {games.map((game, index) => (
            <GameCard
              key={game.id}
              href={`/english/play/${game.id}`}
              className={`card-${game.id}`}
              style={{ animationDelay: `${index * 70}ms` }}
              art={<GameArt id={game.id} />}
              label={game.english}
              labelLang="en"
              title={game.title}
              description={game.description}
              metaIcon={<Clock3 size={14} />}
              meta={game.listenOnly ? "Ascolta e scegli" : "Domande a scelta"}
            />
          ))}
        </div>
      </section>

      <section className="surprise-section" aria-labelledby="surprise-title">
        <div className="surprise-icon">
          <Dices size={29} strokeWidth={1.8} />
        </div>
        <div className="surprise-copy">
          <h2 id="surprise-title">Oggi mi lascio sorprendere!</h2>
          <p>La prossima avventura? Una sorpresa.</p>
        </div>
        <button className="button button-dark" onClick={surprise}>
          Scegli per me <ArrowRight size={17} />
        </button>
        <Sparkles className="surprise-spark" size={24} aria-hidden="true" />
      </section>
      <div className="encouragement">
        <Flower2 size={22} />
        <p>Non serve sapere tutto. Basta un po&apos; di curiosit&agrave;.</p>
      </div>
    </main>
  );
}

function AudioButton({ word, compact = false, hideWord = false }: { word: string; compact?: boolean; hideWord?: boolean }) {
  const { speak, sound } = usePlay();
  return (
    <button
      className={compact ? "icon-button" : "button audio-button"}
      onClick={() => speak(word)}
      disabled={!sound}
      title={sound ? (hideWord ? "Ascolta la parola" : `Ascolta ${word}`) : "Attiva audio in alto per ascoltare"}
      aria-label={hideWord ? "Ascolta la parola" : `Ascolta ${word}`}
    >
      <Volume2 size={compact ? 19 : 22} />
      {!compact && "Ascolta"}
    </button>
  );
}

function WordArt({ word, small = false }: { word: Word; small?: boolean }) {
  if (word.number !== undefined)
    return (
      <span className={`number-art ${small ? "small-number-art" : ""}`} role="img" aria-label={word.italian}>
        <span className="number-glyph" aria-hidden="true">
          {word.number}
        </span>
        {!small && (
          <span className="counting-dots" aria-hidden="true">
            {Array.from({ length: word.number }, (_, index) => (
              <span className="counting-dot" key={index} />
            ))}
          </span>
        )}
      </span>
    );
  if (word.color)
    return (
      <span
        className={`color-swatch ${small ? "small-swatch" : ""}`}
        style={{ backgroundColor: word.color }}
        role="img"
        aria-label={word.italian}
      />
    );
  if (word.text)
    return (
      <span className={`word-text ${small ? "small-word-text" : ""}`} lang="it">
        {word.text}
      </span>
    );
  return <Illustration asset={word.image!} alt={word.italian} className={small ? "small-word-art" : "word-art"} />;
}

export function PlayGame({ game }: { game: Game }) {
  useAnswerShortcuts();
  const { round, start, answer, preload } = usePlay();
  const router = useRouter();
  const [selected, setSelected] = useState<Word | null>(null);
  const nextLock = useRef(false);
  const titleRef = useRef<HTMLHeadingElement>(null);
  const nextRef = useRef<HTMLButtonElement>(null);
  const activeRound = round?.gameId === game.id && round.answers.length < round.questions.length ? round : null;
  const questionIndex = activeRound?.answers.length ?? 0;

  useEffect(() => {
    titleRef.current?.focus();
    nextLock.current = false;
  }, [questionIndex]);

  // Dopo la scelta l'opzione viene disabilitata: riporta il focus sul pulsante "Avanti".
  useEffect(() => {
    if (selected) nextRef.current?.focus();
  }, [selected]);

  // Scarica in anticipo l'audio della parola successiva, così il primo "Ascolta" non attende la rete.
  useEffect(() => {
    const next = activeRound?.questions[questionIndex + 1];
    if (next) preload(next.word.english);
  }, [activeRound, questionIndex, preload]);

  if (!activeRound) {
    const levels = wordLevels(game);
    const setupItems = game.words.map((word) => ({
      id: wordKey(word),
      group: word.category,
      tags: levels ? { livello: levels.get(wordKey(word)) ?? "medio" } : undefined,
      label: word.english,
      lang: "en",
      hint: word.italian,
      image: word.image,
      color: word.color,
      number: word.number,
      text: word.text,
    }));
    return (
      <main id="main" className="game-page page-width">
        <Link className="back-link" href="/english">
          <ArrowLeft size={17} /> Tutti i giochi
        </Link>
        <section className={`ready-state theme-${game.id}`}>
          <GameArt id={game.id} />
          <span className="eyebrow" lang="en">
            {game.english}
          </span>
          <h1>{game.title}</h1>
          <p>Scegli le parole e quante domande.</p>
          <GameSetup
            key={game.id}
            world="english"
            gameId={game.id}
            items={setupItems}
            facets={
              levels
                ? [
                    {
                      id: "livello",
                      label: "Difficoltà",
                      options: LEVEL_OPTIONS,
                      note: "Le parole facili sono corte e semplici, quelle difficili più lunghe.",
                    },
                  ]
                : undefined
            }
            sections={
              game.id === "words"
                ? wordCategories.map((category) => ({ id: category.id, label: wordCategoryName(category.id) }))
                : undefined
            }
            onStart={({ selected: chosen, roundLength }) => {
              setSelected(null);
              start(game.id, { selected: chosen, roundLength });
            }}
          />
        </section>
      </main>
    );
  }

  const question = activeRound.questions[questionIndex];
  const total = activeRound.questions.length;
  const listenOnly = Boolean(game.listenOnly);
  // Nel gioco misto ogni parola si presenta come nel gioco della sua categoria.
  const category = categoryOf(question.word);
  const style = category ?? game;
  const visualChoices = listenOnly || ["colors", "objects", "food", "emotions"].includes(style.id);
  const correct = selected?.english === question.word.english;

  function nextQuestion() {
    if (!selected || nextLock.current) return;
    nextLock.current = true;
    answer(selected);
    setSelected(null);
    if (questionIndex === activeRound!.questions.length - 1) router.push(`/english/play/${game.id}/result`);
  }

  return (
    <main id="main" className={`game-page page-width theme-${game.id}`}>
      <div className="game-toolbar">
        <Link className="back-link" href="/english" aria-label="Tutti i giochi" title="Tutti i giochi">
          <ArrowLeft size={17} /> <span>Tutti i giochi</span>
        </Link>
        <span className="game-toolbar-title">
          {game.title} <ReviewTag review={round?.review} />
        </span>
        <span className="round-counter">
          {questionIndex + 1} <span>/ {total}</span>
        </span>
      </div>
      <ProgressTrack index={questionIndex} total={total} />
      <div className="question-heading">
        <span className="eyebrow">{category ? wordCategoryName(category.id) : game.label}</span>
        <h1 ref={titleRef} tabIndex={-1}>
          {style.prompt}
        </h1>
      </div>
      <div className={`question-stage ${visualChoices ? "word-stage" : "picture-stage"} ${listenOnly ? "listen-stage" : ""}`}>
        {listenOnly ? (
          <div className="listen-prompt">
            <span className="listen-icon" aria-hidden="true">
              <Volume2 size={38} />
            </span>
            <span className="listen-caption">Ascolta la parola</span>
          </div>
        ) : visualChoices ? (
          <span className="english-prompt" lang="en">
            {question.word.english}
          </span>
        ) : (
          <>
            <WordArt word={question.word} />
            {style.showItalianPrompt && <span className="italian-prompt">{question.word.italian}</span>}
          </>
        )}
        <AudioButton word={question.word.english} hideWord={listenOnly} />
      </div>
      <div
        className={`answer-grid ${visualChoices ? "visual-answers" : "text-answers"}`}
        role="group"
        aria-label="Scegli una risposta"
      >
        {question.options.map((option, index) => {
          const isSelected = selected?.english === option.english;
          const isCorrect = option.english === question.word.english;
          const feedbackClass = selected ? (isCorrect ? "answer-correct" : isSelected ? "answer-wrong" : "answer-muted") : "";
          return (
            <button
              key={`${wordKey(question.word)}-${option.english}`}
              className={`answer-option ${feedbackClass}`}
              disabled={!!selected}
              aria-label={visualChoices ? option.italian : option.english}
              aria-pressed={isSelected}
              onClick={() => setSelected(option)}
            >
              <span className="option-number">{index + 1}</span>
              {visualChoices ? (
                <WordArt word={option} />
              ) : (
                <span className={option.english.length > 7 ? "long-answer" : undefined} lang="en">
                  {option.english}
                </span>
              )}
              {selected && (isCorrect || isSelected) && (
                <span className="answer-indicator">{isCorrect ? <Check size={21} /> : <X size={21} />}</span>
              )}
            </button>
          );
        })}
      </div>
      <div className="feedback-space">
        {selected ? (
          <div className={`answer-feedback ${correct ? "feedback-correct" : "feedback-wrong"}`}>
            <div role="status">
              <strong>{correct ? "Yes! Proprio cos\u00ec!" : "Un'altra parola da scoprire!"}</strong>
              <span>
                <span lang="en">{question.word.english}</span> = {question.word.italian}{" "}
                <AudioButton word={question.word.english} compact />
              </span>
            </div>
            <button ref={nextRef} className="button button-primary" onClick={nextQuestion}>
              {questionIndex === total - 1 ? "Il mio risultato" : "Avanti"}
              <ArrowRight size={18} />
            </button>
          </div>
        ) : (
          <p className="game-reassurance">
            <Heart size={15} /> Prenditi il tuo tempo.
          </p>
        )}
      </div>
    </main>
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
    world: "english",
    gameId: game.id,
    correct: score,
    total: round?.questions.length ?? 6,
    enabled: completed && !round?.review,
  });

  if (!round || !completed) {
    return (
      <main id="main" className="empty-state page-width">
        <Illustration asset="seedling" />
        <h1 ref={headingRef} tabIndex={-1}>
          Una nuova avventura?
        </h1>
        <p>Qui non conserviamo le partite. Le parole imparate restano con te.</p>
        <Link className="button button-primary" href={`/english/play/${game.id}`}>
          Giochiamo <ArrowRight size={18} />
        </Link>
        <Link className="back-link" href="/english">
          Tutti i giochi
        </Link>
      </main>
    );
  }
  const review = round.answers.filter((entry) => entry.word.english !== entry.selected.english);
  const visibleAnswers = filter === "review" ? review : round.answers;
  const total = round.questions.length;
  const copy = round.review ? reviewCopy(score, total, round.review.pass) : null;
  const reviewable = canReview(round, review.length);

  return (
    <main id="main" className="results-page page-width">
      <Link className="back-link" href="/english">
        <ArrowLeft size={17} /> Tutti i giochi
      </Link>
      <section className="result-celebration">
        <div className="trophy-art">
          <Star className="trophy-star first" size={23} fill="currentColor" />
          <Illustration asset="trophy" />
          <Star className="trophy-star second" size={18} fill="currentColor" />
        </div>
        <span className="eyebrow">{copy ? copy.eyebrow : "AVVENTURA COMPLETATA"}</span>
        <h1 ref={headingRef} tabIndex={-1}>
          {copy
            ? copy.title
            : score === total
              ? "Wonderful! Tutte giuste!"
              : score >= Math.ceil(total / 2)
                ? "Ben fatto, esploratore!"
                : "Ogni parola \u00e8 un nuovo inizio!"}
        </h1>
        <p>
          {copy
            ? copy.text
            : score === total
              ? `${total} ${total === 1 ? "parola" : "parole"}, ${total} piccole conquiste.`
              : "Anche dagli errori nascono nuove scoperte."}
        </p>
        <div className="score-line">
          <span>
            <Check size={20} /> <strong>{score}</strong> risposte giuste
          </span>
          <span>
            <Sprout size={20} /> <strong>{total - score}</strong> da ripassare
          </span>
        </div>
      </section>
      {round.review ? <ReviewGarden score={score} total={total} /> : <RoundRewards reward={reward} />}
      <div className="result-actions">
        {reviewable && (
          <ReviewButton
            count={review.length}
            again={Boolean(round.review)}
            onClick={() => {
              startReview();
              router.push(`/english/play/${game.id}`);
            }}
          />
        )}
        <button
          className={`button ${reviewable ? "button-secondary" : "button-primary"}`}
          onClick={() => {
            start(game.id, {
              selected: round.selection,
              roundLength: round.roundLength,
            });
            router.push(`/english/play/${game.id}`);
          }}
        >
          <RotateCcw size={18} /> Giochiamo ancora
        </button>
        <Link href="/english" className="button button-secondary">
          <House size={18} /> Un altro gioco
        </Link>
      </div>
      <section className="review-section" aria-labelledby="review-title">
        <div className="review-heading">
          <h2 id="review-title">Le tue parole</h2>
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
          {visibleAnswers.length === 0 ? (
            <p className="nothing-to-review">
              <Check size={21} /> Nessuna parola da ripassare. Ottimo lavoro!
            </p>
          ) : (
            visibleAnswers.map((entry) => {
              const isCorrect = entry.word.english === entry.selected.english;
              return (
                <div className="review-row" key={wordKey(entry.word)}>
                  <WordArt word={entry.word} small />
                  <div className="review-word">
                    <strong lang="en">{entry.word.english}</strong>
                    <span>{entry.word.italian}</span>
                  </div>
                  <div className={`review-answer ${isCorrect ? "is-correct" : "is-wrong"}`}>
                    {isCorrect ? (
                      <>
                        <Check size={17} />
                        <span>Giusto!</span>
                      </>
                    ) : (
                      <>
                        <span>
                          La tua risposta: <s lang="en">{entry.selected.english}</s>
                        </span>
                        <ChevronRight size={15} />
                        <strong lang="en">{entry.word.english}</strong>
                      </>
                    )}
                  </div>
                  <AudioButton word={entry.word.english} compact />
                </div>
              );
            })
          )}
        </div>
      </section>
    </main>
  );
}
