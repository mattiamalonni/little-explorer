"use client";

import { Flower2, RefreshCcw, Sprout } from "lucide-react";
import { MAX_REVIEW_PASSES, type ReviewInfo } from "@/features/gamification/lib/review";

/** Etichetta mostrata durante il gioco per ricordare che si sta ripassando. */
export function ReviewTag({ review }: { review?: ReviewInfo }) {
  if (!review) return null;
  return (
    <span className="review-tag">
      <Sprout size={14} /> Ripasso{review.pass > 1 ? ` ${review.pass}` : ""}
    </span>
  );
}

/** Testi della schermata finale del ripasso. */
export function reviewCopy(score: number, total: number, pass: number) {
  if (score === total) {
    return {
      eyebrow: `RIPASSO COMPLETATO${pass > 1 ? ` · GIRO ${pass}` : ""}`,
      title: total === 1 ? "Errore sistemato!" : "Hai sistemato tutto!",
      text: "I germogli sono diventati fiori. Ora queste le sai davvero!",
    };
  }
  return {
    eyebrow: `RIPASSO · GIRO ${pass}`,
    title: score > 0 ? "Stai crescendo!" : "Ci vuole un altro po' di sole!",
    text:
      pass < MAX_REVIEW_PASSES
        ? "Qualcosa è già fiorito. Proviamo ancora con quelle che restano?"
        : "Per oggi basta così: la prossima volta andrà ancora meglio.",
  };
}

/**
 * Al posto delle stelle, il ripasso mostra un piccolo giardino:
 * un fiore per ogni errore sistemato, un germoglio per quelli da curare ancora.
 */
export function ReviewGarden({ score, total }: { score: number; total: number }) {
  return (
    <section className="review-garden" aria-label="Risultato del ripasso">
      <ul className="review-garden-plants" aria-hidden="true">
        {Array.from({ length: total }, (_, index) => (
          <li key={index} className={index < score ? "is-fixed" : "is-growing"}>
            {index < score ? <Flower2 size={26} /> : <Sprout size={26} />}
          </li>
        ))}
      </ul>
      <p>
        <strong>
          {score} su {total}
        </strong>{" "}
        {score === 1 ? "errore sistemato" : "errori sistemati"}. Il ripasso non dà stelle: serve a imparare!
      </p>
    </section>
  );
}

/** Bottone per ripassare le domande sbagliate. */
export function ReviewButton({ count, onClick, again }: { count: number; onClick: () => void; again?: boolean }) {
  return (
    <button className="button button-primary" onClick={onClick}>
      <RefreshCcw size={18} /> {again ? "Riprova quelle che restano" : "Ripassa gli errori"} ({count})
    </button>
  );
}
