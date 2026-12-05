"use client";

import { useState } from "react";
import { ArrowDown, Check, X } from "lucide-react";
import { operationSign, problemEquation, problemReason, type Selection } from "@/features/math/data/games";
import { PROBLEM_OPERATIONS, type ProblemOperation, type WordProblemQuestion } from "@/features/math/data/word-problems";

const operationNames: Record<ProblemOperation, string> = {
  addition: "addizione",
  subtraction: "sottrazione",
  multiplication: "moltiplicazione",
};

/** I numeri della storia in grassetto: sono i dati da usare. */
function Highlight({ text }: { text: string }) {
  return (
    <>
      {text.split(/(\d+)/).map((piece, index) =>
        index % 2 === 1 ? (
          <strong className="story-number" key={index}>
            {piece}
          </strong>
        ) : (
          piece
        ),
      )}
    </>
  );
}

/** Prima l'operazione, poi il risultato: la scelta dell'operazione si può cambiare finché non si risponde. */
export function WordProblemBoard({
  question,
  selected,
  onSubmit,
}: {
  question: WordProblemQuestion;
  selected: Selection | null;
  onSubmit: (selection: number[]) => void;
}) {
  const [operation, setOperation] = useState<number | null>(null);
  const answer = Array.isArray(selected) ? selected : null;
  const locked = answer !== null;
  const chosen = answer ? answer[0] : operation;
  const [rightOperation, rightValue] = question.result;

  return (
    <>
      <div className="problem-story">
        {question.facts.map((fact) => (
          <p key={fact}>
            <Highlight text={fact} />
          </p>
        ))}
        <p className="problem-ask">
          <Highlight text={question.ask} />
        </p>
      </div>
      <div className="problem-step">
        <span className="problem-step-label">
          <b>1</b> Che operazione serve?
        </span>
        {chosen === null ? (
          <div className="operation-choices" role="group" aria-label="Scegli l'operazione">
            {PROBLEM_OPERATIONS.map((name, index) => (
              <button
                key={name}
                className="answer-option operation-choice"
                aria-label={`${operationNames[name]}, ${operationSign(name)}`}
                onClick={() => setOperation(index)}
              >
                <span className="option-number" aria-hidden="true">
                  {index + 1}
                </span>
                <span aria-hidden="true">{operationSign(name)}</span>
                <small aria-hidden="true">{operationNames[name]}</small>
              </button>
            ))}
          </div>
        ) : (
          <div className="problem-equation">
            <p
              className={`equation ${locked ? (chosen === rightOperation ? "equation-right" : "equation-wrong") : ""}`}
              aria-label={`${problemEquation(question, chosen)} uguale ${answer ? answer[1] : "?"}`}
            >
              {question.a} <span>{operationSign(PROBLEM_OPERATIONS[chosen])}</span> {question.b} <span>=</span>{" "}
              {answer ? answer[1] : "?"}
            </p>
            {!locked && (
              <button className="text-button" onClick={() => setOperation(null)}>
                Cambia operazione
              </button>
            )}
          </div>
        )}
      </div>
      {chosen !== null && (
        <div className="problem-step">
          <span className="problem-step-label">
            <b>2</b> Quanto fa?
          </span>
          <div className="answer-grid" role="group" aria-label="Scegli il risultato">
            {question.options.map((option, index) => {
              const isRight = option === rightValue;
              const isSelected = answer?.[1] === option;
              const feedback = !locked ? "" : isRight ? "answer-correct" : isSelected ? "answer-wrong" : "answer-muted";
              return (
                <button
                  key={option}
                  className={`answer-option ${feedback}`}
                  disabled={locked}
                  aria-pressed={isSelected}
                  aria-label={`${option}${locked && isRight ? ", risposta corretta" : ""}`}
                  onClick={() => onSubmit([chosen, option])}
                >
                  <span className="option-number" aria-hidden="true">
                    {index + 1}
                  </span>
                  <span>{option}</span>
                  {locked && (isRight || isSelected) && (
                    <span className="answer-indicator" aria-hidden="true">
                      {isRight ? <Check size={23} /> : <X size={23} />}
                    </span>
                  )}
                </button>
              );
            })}
          </div>
        </div>
      )}
    </>
  );
}

type Segment = { value: string; label: string; grow: number; tone?: "added" | "removed" | "unknown" };

function Bar({ segments }: { segments: Segment[] }) {
  return (
    <div className="bar-row">
      {segments.map((segment, index) => (
        <span
          key={index}
          className={`bar-segment ${segment.tone ? `bar-${segment.tone}` : ""}`}
          style={{ flexGrow: Math.max(1, segment.grow) }}
        >
          <strong>{segment.value}</strong>
          <small>{segment.label}</small>
        </span>
      ))}
    </div>
  );
}

/** Lo schema a barre: sopra il tutto, sotto le parti. Il "?" è quello che si cerca. */
export function ProblemDiagram({ question, reveal = false }: { question: WordProblemQuestion; reveal?: boolean }) {
  const { a, b, unit } = question;
  const value = question.result[1];
  const unknown = reveal ? String(value) : "?";
  let rows: Segment[][];
  let description: string;
  if (question.schema === "join") {
    rows = [
      [{ value: unknown, label: `${unit} in tutto`, grow: a + b, tone: "unknown" }],
      [
        { value: String(a), label: "prima parte", grow: a },
        { value: String(b), label: "seconda parte", grow: b, tone: "added" },
      ],
    ];
    description = `Sopra il tutto, ${unknown === "?" ? "da trovare" : unknown}. Sotto le due parti: ${a} e ${b}.`;
  } else if (question.schema === "take") {
    rows = [
      [{ value: String(a), label: `${unit} all’inizio`, grow: a }],
      [
        { value: unknown, label: "restano", grow: a - b, tone: "unknown" },
        { value: String(b), label: "vanno via", grow: b, tone: "removed" },
      ],
    ];
    description = `All’inizio ${a}. Ne vanno via ${b}, la parte barrata. Restano: ${unknown === "?" ? "da trovare" : unknown}.`;
  } else if (question.schema === "missing") {
    rows = [
      [{ value: String(a), label: `${unit} in tutto`, grow: a }],
      [
        { value: String(b), label: "ci sono già", grow: b },
        { value: unknown, label: "mancano", grow: a - b, tone: "unknown" },
      ],
    ];
    description = `Il tutto è ${a}. Ce ne sono già ${b}. Mancano: ${unknown === "?" ? "da trovare" : unknown}.`;
  } else {
    rows = [
      [{ value: unknown, label: `${unit} in tutto`, grow: a, tone: "unknown" }],
      Array.from({ length: a }, () => ({ value: String(b), label: "", grow: 1 })),
    ];
    description = `${a} ${question.group ?? "gruppi"} uguali da ${b}. In tutto: ${unknown === "?" ? "da trovare" : unknown}.`;
  }
  return (
    <div className={`bar-model bar-model-${question.schema}`} role="img" aria-label={description}>
      <div aria-hidden="true">
        {rows.map((segments, index) => (
          <Bar key={index} segments={segments} />
        ))}
        {question.schema === "groups" && (
          <p className="bar-caption">
            {a} {question.group ?? "gruppi"} da {b}
          </p>
        )}
      </div>
    </div>
  );
}

function schemaHint(question: WordProblemQuestion): string {
  if (question.schema === "join")
    return "Le due parti stanno sotto, il tutto sopra. Il ? è il tutto: le parti si mettono insieme.";
  if (question.schema === "take")
    return "La barra lunga è quello che c’era all’inizio. La parte barrata se ne va: il ? è quello che resta.";
  if (question.schema === "missing")
    return "Sopra c’è il tutto. Sotto, la parte che c’è già e il ? che manca per arrivare al tutto.";
  return `${question.a} ${question.group ?? "gruppi"} uguali, ognuno con ${question.b}. Il ? è il totale di tutti i gruppi.`;
}

/** L'aiutino dei problemi: dati, domanda, schema, operazione. */
export function WordProblemHelp({ question, reveal = false }: { question: WordProblemQuestion; reveal?: boolean }) {
  return (
    <div className="calculation-guide">
      <p className="guide-intro">Un problema si risolve un passo alla volta: lo schema ti fa vedere che cosa cerchi.</p>
      <ol className="calculation-steps">
        <li>
          <h3>Cosa sappiamo? I dati</h3>
          <ul className="problem-data">
            {question.facts.map((fact) => (
              <li key={fact}>
                <Highlight text={fact} />
              </li>
            ))}
          </ul>
        </li>
        <li>
          <h3>Cosa ci chiede? La domanda</h3>
          <p>{question.ask}</p>
        </li>
        <li>
          <h3>Disegna lo schema</h3>
          <ProblemDiagram question={question} reveal={reveal} />
          <p>{schemaHint(question)}</p>
        </li>
        <li>
          <h3>Scegli l&rsquo;operazione</h3>
          {reveal ? (
            <p>{problemReason(question)}</p>
          ) : (
            <ul className="operation-rules">
              <li>
                <strong>+</strong> metti insieme due parti
              </li>
              <li>
                <strong>{"−"}</strong> togli una parte, o cerchi quanto manca
              </li>
              <li>
                <strong>{"×"}</strong> ripeti tanti gruppi uguali
              </li>
            </ul>
          )}
          <div className="count-prompt">
            <ArrowDown size={19} aria-hidden="true" />
            <p>
              {reveal ? (
                <strong>
                  {problemEquation(question)} = {question.result[1]} {question.unit}
                </strong>
              ) : (
                "Guarda dov’è il ? nello schema: quale operazione lo trova?"
              )}
            </p>
          </div>
        </li>
      </ol>
    </div>
  );
}
