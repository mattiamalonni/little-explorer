"use client";

import { useEffect, useRef, useState } from "react";
import { Check, Delete } from "lucide-react";
import { Blocks } from "@/features/math/components/calculation-help";
import {
  orderSign,
  placeValueText,
  type ChainQuestion,
  type OrderQuestion,
  type PlaceValueQuestion,
  type Selection,
} from "@/features/math/data/games";

/** "Decine e unità": il numero da scomporre, oppure le decine e le unità da ricomporre. */
export function PlaceValueStage({ question }: { question: PlaceValueQuestion }) {
  const tens = Math.floor(question.result / 10);
  const units = question.result % 10;
  if (question.mode === "split") {
    return (
      <p className="equation" aria-label={`${question.result}: quante decine e quante unità?`}>
        {question.result} <span>=</span> ? <span>da e</span> ? <span>u</span>
      </p>
    );
  }
  return (
    <>
      <p className="equation" aria-label={`${placeValueText(question.result, true)}: che numero è?`}>
        {tens} <span>da e</span> {units} <span>u</span> <span>=</span> ?
      </p>
      <p className="place-value-caption">{placeValueText(question.result, true)}</p>
    </>
  );
}

/**
 * Le tessere da toccare: la cifra 1-9 sceglie la tessera con quel numero (vedi useAnswerShortcuts),
 * Backspace toglie l'ultima messa.
 */
function TileTray({
  options,
  used,
  locked,
  onPick,
  onUndo,
}: {
  options: readonly number[];
  used: readonly number[];
  locked: boolean;
  onPick: (index: number) => void;
  onUndo: () => void;
}) {
  useEffect(() => {
    if (locked) return;
    function handleKeyDown(event: KeyboardEvent) {
      if (event.key !== "Backspace" || event.defaultPrevented) return;
      if (document.querySelector("[aria-modal='true']")) return;
      event.preventDefault();
      onUndo();
    }
    document.addEventListener("keydown", handleKeyDown);
    return () => document.removeEventListener("keydown", handleKeyDown);
  }, [locked, onUndo]);

  return (
    <div className="tile-tray" role="group" aria-label="Numeri da usare">
      {options.map((value, index) => (
        <button
          key={index}
          className="answer-option number-tile"
          disabled={locked || used.includes(index)}
          aria-label={used.includes(index) ? `${value}, già usato` : String(value)}
          onClick={() => onPick(index)}
        >
          <span className="option-number" aria-hidden="true">
            {index + 1}
          </span>
          <span>{value}</span>
        </button>
      ))}
    </div>
  );
}

function CheckButton({ ready, onCheck }: { ready: boolean; onCheck: () => void }) {
  const ref = useRef<HTMLButtonElement>(null);
  useEffect(() => {
    if (ready) ref.current?.focus();
  }, [ready]);
  return (
    <div className="board-actions">
      <button ref={ref} className="button button-primary" disabled={!ready} onClick={onCheck}>
        <Check size={18} /> Controlla
      </button>
    </div>
  );
}

function UndoButton({ disabled, onUndo }: { disabled: boolean; onUndo: () => void }) {
  return (
    <button className="text-button board-undo" disabled={disabled} onClick={onUndo}>
      <Delete size={17} /> Togli l&rsquo;ultimo
    </button>
  );
}

/** Metti in fila: si toccano i numeri nell'ordine giusto, toccando una casella il numero torna tra le tessere. */
export function OrderBoard({
  question,
  selected,
  onSubmit,
}: {
  question: OrderQuestion;
  selected: Selection | null;
  onSubmit: (selection: number[]) => void;
}) {
  const [placed, setPlaced] = useState<number[]>([]);
  const locked = selected !== null;
  const done = placed.length === question.options.length;
  const sign = orderSign(question.direction);
  const undo = () => setPlaced((current) => current.slice(0, -1));
  const ends = question.direction === "up" ? ["più piccolo", "più grande"] : ["più grande", "più piccolo"];

  return (
    <>
      <div className="order-row" role="list" aria-label={`Fila dal ${ends[0]} al ${ends[1]}`}>
        {question.options.map((_, slot) => {
          const index = placed[slot];
          const value = index === undefined ? null : question.options[index];
          const state = !locked || value === null ? "" : value === question.result[slot] ? "slot-correct" : "slot-wrong";
          return (
            <span className="order-cell" role="listitem" key={slot}>
              {slot > 0 && (
                <span className="order-sign" aria-hidden="true">
                  {sign}
                </span>
              )}
              <button
                className={`number-slot ${value === null ? "" : "is-filled"} ${slot === placed.length && !locked ? "is-next" : ""} ${state}`}
                disabled={locked || value === null}
                aria-label={value === null ? `Casella ${slot + 1}, vuota` : `Casella ${slot + 1}: ${value}. Tocca per toglierlo`}
                onClick={() => setPlaced((current) => current.filter((_, position) => position !== slot))}
              >
                {value ?? ""}
              </button>
            </span>
          );
        })}
      </div>
      <p className="order-ends" aria-hidden="true">
        <span>{ends[0]}</span>
        <span>{ends[1]}</span>
      </p>
      {!locked && (
        <>
          <TileTray
            options={question.options}
            used={placed}
            locked={locked}
            onPick={(index) => setPlaced((current) => (current.includes(index) ? current : [...current, index]))}
            onUndo={undo}
          />
          <UndoButton disabled={placed.length === 0} onUndo={undo} />
          <CheckButton ready={done} onCheck={() => onSubmit(placed.map((index) => question.options[index]))} />
        </>
      )}
    </>
  );
}

/** La catena: i buchi si riempiono da sinistra; toccando un buco pieno il numero torna tra le tessere. */
export function ChainBoard({
  question,
  selected,
  help,
  onSubmit,
}: {
  question: ChainQuestion;
  selected: Selection | null;
  help: boolean;
  onSubmit: (selection: number[]) => void;
}) {
  const [filled, setFilled] = useState<(number | null)[]>(() => question.blanks.map(() => null));
  const locked = selected !== null;
  const active = filled.indexOf(null);
  const used = filled.filter((index): index is number => index !== null);
  const done = active === -1;

  function undo() {
    setFilled((current) => {
      const last = current.findLastIndex((index) => index !== null);
      return last < 0 ? current : current.map((index, position) => (position === last ? null : index));
    });
  }

  return (
    <>
      <ol className={`number-chain ${help ? "show-hops" : ""}`} aria-label={`Catena del ${question.step}`}>
        {question.values.map((value, position) => {
          const blank = question.blanks.indexOf(position);
          const hop =
            position > 0 ? (
              <span className="chain-hop" aria-hidden="true">
                +{question.step}
              </span>
            ) : null;
          if (blank < 0) {
            return (
              <li className="chain-cell" key={position}>
                {hop}
                {value}
              </li>
            );
          }
          const index = filled[blank];
          const shown = index === null ? null : question.options[index];
          const state = !locked || shown === null ? "" : shown === value ? "slot-correct" : "slot-wrong";
          return (
            <li className="chain-cell is-blank" key={position}>
              {hop}
              <button
                className={`number-slot ${shown === null ? "" : "is-filled"} ${blank === active && !locked ? "is-next" : ""} ${state}`}
                disabled={locked || shown === null}
                aria-label={shown === null ? "Numero mancante" : `${shown}. Tocca per toglierlo`}
                onClick={() => setFilled((current) => current.map((entry, position) => (position === blank ? null : entry)))}
              >
                {shown ?? "?"}
              </button>
            </li>
          );
        })}
      </ol>
      {!locked && (
        <>
          <TileTray
            options={question.options}
            used={used}
            locked={locked}
            onPick={(index) =>
              setFilled((current) => {
                const slot = current.indexOf(null);
                if (slot < 0 || current.includes(index)) return current;
                return current.map((entry, position) => (position === slot ? index : entry));
              })
            }
            onUndo={undo}
          />
          <UndoButton disabled={used.length === 0} onUndo={undo} />
          <CheckButton ready={done} onCheck={() => onSubmit(filled.map((index) => question.options[index ?? 0]))} />
        </>
      )}
    </>
  );
}

/** L'aiutino dei giochi sui numeri (decine e unità, in ordine, catene). */
export function NumberHelp({ question }: { question: PlaceValueQuestion | OrderQuestion | ChainQuestion }) {
  if (question.kind === "place-value") {
    const tens = Math.floor(question.result / 10);
    const units = question.result % 10;
    return (
      <div className="calculation-guide">
        <p className="guide-intro">
          {question.mode === "split"
            ? "La cifra a sinistra conta le decine, quella a destra le unità."
            : "Ogni barretta vale 10: conta 10, 20, 30… poi aggiungi i pallini uno alla volta."}
        </p>
        <p className="blocks-key">
          <span>
            <span className="legend-rod" aria-hidden="true" /> Barretta = 10
          </span>
          <span>
            <span className="unit-dot" aria-hidden="true" /> Pallino = 1
          </span>
        </p>
        <Blocks tens={tens} units={units} />
      </div>
    );
  }
  if (question.kind === "order") {
    return (
      <div className="calculation-guide">
        <p className="guide-intro">
          Guarda prima le decine: più decine, numero più grande. Se le decine sono uguali, guarda le unità.
        </p>
        <ul className="order-help">
          {question.options.map((value) => (
            <li key={value}>
              <strong>{value}</strong> {placeValueText(value)}
            </li>
          ))}
        </ul>
      </div>
    );
  }
  return (
    <div className="calculation-guide">
      <p className="guide-intro">
        Ogni anello è il precedente più {question.step}. Guarda il numero prima del buco e aggiungi {question.step}.
      </p>
    </div>
  );
}
