"use client";

import Image from "next/image";
import { useEffect, useMemo, useRef, useState, type ReactNode } from "react";
import { ArrowRight, Check, ChevronDown, ListChecks, Minus, Plus, SlidersHorizontal } from "lucide-react";
import { useGamification } from "@/features/gamification/components/gamification-context";
import { MAX_ROUND_LENGTH, settingFor, type GameSetting } from "@/features/gamification/lib/game-settings";
import type { World } from "@/features/gamification/lib/progress";

export type SetupItem = {
  id: string;
  label: string;
  /** Lingua dell'etichetta, quando non coincide con quella del documento. */
  lang?: string;
  hint?: string;
  image?: string;
  /** Un'icona disegnata, al posto dell'immagine. */
  icon?: ReactNode;
  color?: string;
  number?: number;
  text?: string;
  /** Sezione della voce (vedi `sections`), per esempio il continente o la categoria. */
  group?: string;
  /** Il valore della voce per ogni filtro rapido: `{ livello: "facile", lunghezza: "bisillaba" }`. */
  tags?: Readonly<Record<string, string>>;
};

export type SetupGroup = {
  id: string;
  label: string;
  /** Un esempio breve, mostrato nella legenda sotto i filtri (per esempio "ca-sa"). */
  hint?: string;
};

/**
 * Un filtro rapido: una riga di pulsanti (per esempio Facili / Medie / Difficili).
 * Le opzioni attive di filtri diversi si combinano: "Facili" + "Bisillabe" sceglie le bisillabe facili.
 */
export type SetupFacet = {
  id: string;
  label: string;
  options: readonly SetupGroup[];
  /** Il pulsante che toglie il filtro. */
  allLabel?: string;
  /** Una riga di spiegazione sotto i pulsanti. */
  note?: string;
};

/** Una scelta singola che non riguarda le voci, per esempio quanto grandi i numeri. */
export type SetupChoice = {
  legend: string;
  note?: string;
  options: readonly LimitOption[];
  /** Il valore iniziale, se diverso dalla prima opzione. */
  defaultValue?: number;
};

export type SetupConfig = {
  selected: string[];
  roundLength: number;
  limit: number | null;
};

type LimitOption = {
  value: number;
  label: string;
};

type Props = {
  world: World;
  gameId: string;
  items?: readonly SetupItem[];
  /** Filtri rapidi sulle voci (difficoltà, lunghezza…), in base ai `tags` di ogni voce. */
  facets?: readonly SetupFacet[];
  /**
   * Mostra le voci divise per gruppo: ogni sezione si seleziona tutta insieme e si apre per scegliere
   * le singole voci. Alternativa a `groups`, per i giochi con molte voci di categorie diverse.
   */
  sections?: readonly SetupGroup[];
  /** Il testo del pulsante che apre una sezione. */
  sectionOpenLabel?: string;
  choice?: SetupChoice;
  /** Quante voci servono almeno per cominciare (di solito 4). */
  minItems?: number;
  /** Le voci possono ripetersi nella partita (per esempio i tipi di sfida): non limitano le domande. */
  repeatItems?: boolean;
  /** Il numero massimo di domande del gioco (di solito 20). */
  maxRoundLength?: number;
  intro?: string;
  startLabel?: string;
  onStart: (config: SetupConfig) => void;
};

const MIN_ITEMS = 4;

/** Il parametro che fa partire subito la partita con le impostazioni salvate. */
export const AUTO_START_PARAM = "subito";

function clampRoundLength(length: number, available: number): number {
  if (available < MIN_ITEMS) return Math.max(MIN_ITEMS, length);
  return Math.min(Math.max(length, MIN_ITEMS), available);
}

/** Il numero di domande arriva al massimo a quante voci sono scelte (se non si ripetono). */
function roundLimit(itemCount: number, hasItems: boolean, repeatItems: boolean, max: number): number {
  return hasItems && !repeatItems ? Math.min(itemCount, max) : max;
}

type Filters = Readonly<Record<string, readonly string[]>>;

function tagOf(item: SetupItem, facetId: string): string | undefined {
  return item.tags?.[facetId];
}

/** Ricava i filtri attivi dalla selezione salvata: un filtro è "tutte" se la selezione le copre tutte. */
function filtersFromSelection(
  facets: readonly SetupFacet[],
  items: readonly SetupItem[],
  selected: readonly string[],
): Record<string, string[]> {
  const chosen = items.filter((item) => selected.includes(item.id));
  const filters: Record<string, string[]> = {};
  for (const facet of facets) {
    const available = facet.options.filter((option) => items.some((item) => tagOf(item, facet.id) === option.id));
    const present = available.filter((option) => chosen.some((item) => tagOf(item, facet.id) === option.id));
    filters[facet.id] = chosen.length === 0 || present.length === available.length ? [] : present.map((option) => option.id);
  }
  return filters;
}

function passesFilters(item: SetupItem, facets: readonly SetupFacet[], filters: Filters): boolean {
  return facets.every((facet) => {
    const active = filters[facet.id] ?? [];
    return active.length === 0 || active.includes(tagOf(item, facet.id) ?? "");
  });
}

function selectionToSetting(
  selected: readonly string[],
  allIds: readonly string[],
  roundLength: number,
  limit: number | null,
): GameSetting {
  const everything = allIds.length > 0 && selected.length === allIds.length;
  return {
    selected: everything ? null : [...selected],
    roundLength,
    limit,
  };
}

export function GameSetup({
  world,
  gameId,
  items = [],
  facets = [],
  sections,
  sectionOpenLabel = "Scegli le parole",
  choice,
  minItems = MIN_ITEMS,
  repeatItems = false,
  maxRoundLength = MAX_ROUND_LENGTH,
  intro,
  startLabel = "Cominciamo",
  onStart,
}: Props) {
  const { settings, updateGameSetting } = useGamification();
  const stored = settingFor(settings, world, gameId);
  const allIds = useMemo(() => items.map((item) => item.id), [items]);

  const [selected, setSelected] = useState<string[]>(() => {
    if (allIds.length === 0) return [];
    // null = mai impostato (tutto), [] = l'utente ha scelto "Nessuno".
    if (stored.selected === null) return allIds;
    const known = new Set(allIds);
    const restored = stored.selected.filter((id) => known.has(id));
    return stored.selected.length > 0 && restored.length === 0 ? allIds : restored;
  });
  const [roundLength, setRoundLength] = useState(() =>
    clampRoundLength(stored.roundLength, roundLimit(allIds.length, allIds.length > 0, repeatItems, maxRoundLength)),
  );
  const [limit, setLimit] = useState<number | null>(() => {
    if (!choice) return null;
    if (choice.options.some((option) => option.value === stored.limit)) return stored.limit;
    return choice.defaultValue ?? choice.options[0]?.value ?? null;
  });
  const [open, setOpen] = useState<string[]>([]);
  // La scelta delle voci è chiusa di default: il caso più comune è giocare con tutto.
  // Resta aperta se la selezione salvata non basta per cominciare, così si vede cosa sistemare.
  const [customizing, setCustomizing] = useState(() => allIds.length > 0 && selected.length < Math.min(minItems, allIds.length));
  const [filters, setFilters] = useState<Filters>(() => filtersFromSelection(facets, items, selected));

  const available = roundLimit(selected.length, allIds.length > 0, repeatItems, maxRoundLength);
  const effectiveRoundLength = clampRoundLength(roundLength, available);
  const maxLength = Math.max(MIN_ITEMS, available);
  // Il massimo dipende dalle voci scelte, non dal gioco: lo diciamo sotto il contatore.
  const limitedBySelection = allIds.length > 0 && !repeatItems && selected.length < maxRoundLength;
  const enoughItems = allIds.length === 0 || selected.length >= minItems;
  const filtering = facets.some((facet) => (filters[facet.id] ?? []).length > 0);
  // Con un filtro attivo la griglia mostra solo le voci che lo rispettano.
  const visibleItems = filtering ? items.filter((item) => passesFilters(item, facets, filters)) : items;

  function persist(nextSelected: readonly string[], nextLength: number, nextLimit: number | null) {
    updateGameSetting(world, gameId, selectionToSetting(nextSelected, allIds, nextLength, choice ? nextLimit : null));
  }

  function changeSelected(nextSelected: string[]) {
    const nextLength = clampRoundLength(
      roundLength,
      roundLimit(nextSelected.length, allIds.length > 0, repeatItems, maxRoundLength),
    );
    setSelected(nextSelected);
    setRoundLength(nextLength);
    persist(nextSelected, nextLength, limit);
  }

  function toggleItem(id: string) {
    changeSelected(selected.includes(id) ? selected.filter((entry) => entry !== id) : [...selected, id]);
  }

  function toggleSection(ids: readonly string[]) {
    const all = ids.every((id) => selected.includes(id));
    const without = selected.filter((id) => !ids.includes(id));
    // Mantiene l'ordine delle voci, così il riepilogo resta stabile.
    changeSelected(all ? without : allIds.filter((id) => without.includes(id) || ids.includes(id)));
  }

  function selectAll(nextSelected: string[]) {
    setFilters({});
    changeSelected(nextSelected);
  }

  function applyFilters(next: Filters) {
    setFilters(next);
    // Con le sezioni, il filtro resta dentro le sezioni scelte (per esempio solo gli animali).
    // Una sezione vuota solo perché il filtro di prima la escludeva tutta resta in gioco.
    const scope = sections?.length
      ? new Set(
          items
            .filter(
              (item) =>
                selected.includes(item.id) ||
                !items.some((other) => other.group === item.group && passesFilters(other, facets, filters)),
            )
            .map((item) => item.group),
        )
      : null;
    changeSelected(
      items
        .filter((item) => (!scope || scope.size === 0 || scope.has(item.group)) && passesFilters(item, facets, next))
        .map((item) => item.id),
    );
  }

  function toggleFacetOption(facet: SetupFacet, optionId: string) {
    const current = filters[facet.id] ?? [];
    const next = current.includes(optionId) ? current.filter((id) => id !== optionId) : [...current, optionId];
    const available = facet.options.filter((option) => items.some((item) => tagOf(item, facet.id) === option.id));
    applyFilters({ ...filters, [facet.id]: next.length === available.length ? [] : next });
  }

  function toggleOpen(id: string) {
    setOpen((current) => (current.includes(id) ? current.filter((entry) => entry !== id) : [...current, id]));
  }

  function renderItems(list: readonly SetupItem[], label: string) {
    return (
      <div className="game-setup-items" role="group" aria-label={label}>
        {list.map((item) => {
          const isSelected = selected.includes(item.id);
          return (
            <button
              key={item.id}
              type="button"
              className="game-setup-item"
              aria-pressed={isSelected}
              onClick={() => toggleItem(item.id)}
            >
              <span className="game-setup-item-media" aria-hidden="true">
                {item.icon ? (
                  <span className="game-setup-icon">{item.icon}</span>
                ) : item.number !== undefined ? (
                  <span className="game-setup-number">{item.number}</span>
                ) : item.color ? (
                  <span className="game-setup-color" style={{ backgroundColor: item.color }} />
                ) : item.image ? (
                  <Image src={`/illustrations/${item.image}.svg`} alt="" width={44} height={44} unoptimized />
                ) : (
                  <span className="game-setup-word">{(item.text ?? item.label).slice(0, 2)}</span>
                )}
              </span>
              <span className="game-setup-item-copy">
                <span className="game-setup-item-label" lang={item.lang}>
                  {item.label}
                </span>
                {item.hint && <span className="game-setup-item-hint">{item.hint}</span>}
              </span>
              <span className={`game-setup-check ${isSelected ? "is-checked" : ""}`}>{isSelected && <Check size={13} />}</span>
            </button>
          );
        })}
      </div>
    );
  }

  function changeLength(value: number) {
    setRoundLength(value);
    persist(selected, value, limit);
  }

  function changeLimit(value: number) {
    setLimit(value);
    persist(selected, effectiveRoundLength, value);
  }

  function start() {
    persist(selected, effectiveRoundLength, limit);
    onStart({ selected, roundLength: effectiveRoundLength, limit });
  }

  const customId = `setup-custom-${world}-${gameId}`;
  const selectionSummary = selected.length === items.length ? `Tutto (${items.length})` : `${selected.length} su ${items.length}`;

  // `?subito=1` (il "Continua" della home) parte con le impostazioni salvate, senza fermarsi qui.
  // Il parametro viene tolto subito, così tornare indietro o ricaricare non riavvia la partita.
  const autoStartChecked = useRef(false);
  useEffect(() => {
    if (autoStartChecked.current) return;
    autoStartChecked.current = true;
    const params = new URLSearchParams(window.location.search);
    if (!params.has(AUTO_START_PARAM)) return;
    params.delete(AUTO_START_PARAM);
    const query = params.toString();
    window.history.replaceState(window.history.state, "", `${window.location.pathname}${query ? `?${query}` : ""}`);
    if (enoughItems) start();
  });

  return (
    <div className="game-setup">
      {intro && <p className="game-setup-intro">{intro}</p>}
      {choice && choice.options.length > 0 && (
        <fieldset className="game-setup-fieldset">
          <legend>{choice.legend}</legend>
          <div className="game-setup-choices">
            {choice.options.map((option) => (
              <button
                key={option.value}
                type="button"
                aria-pressed={limit === option.value}
                onClick={() => changeLimit(option.value)}
              >
                {option.label}
              </button>
            ))}
          </div>
          {choice.note && <p className="game-setup-note">{choice.note}</p>}
        </fieldset>
      )}

      <fieldset className="game-setup-fieldset">
        <legend>Quante domande?</legend>
        <div className="game-setup-stepper">
          <button
            type="button"
            className="game-setup-stepper-button"
            aria-label="Una domanda in meno"
            disabled={effectiveRoundLength <= MIN_ITEMS}
            onClick={() => changeLength(effectiveRoundLength - 1)}
          >
            <Minus size={18} aria-hidden="true" />
          </button>
          <output className="game-setup-stepper-value" aria-live="polite">
            <strong>{effectiveRoundLength}</strong>
            <span>domande</span>
          </output>
          <button
            type="button"
            className="game-setup-stepper-button"
            aria-label="Una domanda in più"
            disabled={effectiveRoundLength >= maxLength}
            onClick={() => changeLength(effectiveRoundLength + 1)}
          >
            <Plus size={18} aria-hidden="true" />
          </button>
          <div className="game-setup-stepper-shortcuts">
            <button
              type="button"
              aria-pressed={effectiveRoundLength === MIN_ITEMS}
              disabled={maxLength <= MIN_ITEMS}
              onClick={() => changeLength(MIN_ITEMS)}
            >
              Min {MIN_ITEMS}
            </button>
            <button
              type="button"
              aria-pressed={effectiveRoundLength === maxLength}
              disabled={maxLength <= MIN_ITEMS}
              onClick={() => changeLength(maxLength)}
            >
              Max {maxLength}
            </button>
          </div>
        </div>
        <p className="game-setup-note">
          {limitedBySelection
            ? `Al massimo ${maxLength}: una domanda per ogni voce scelta.`
            : "Un passo alla volta, al tuo ritmo."}
        </p>
      </fieldset>

      {!enoughItems && (
        <p className="game-setup-warning" role="status">
          Scegli almeno {minItems} voci per cominciare.
        </p>
      )}

      <button type="button" className="button button-primary game-setup-start" onClick={start} disabled={!enoughItems}>
        {startLabel} <ArrowRight size={18} />
      </button>

      {items.length > 0 && (
        <button
          type="button"
          className="game-setup-custom-toggle"
          aria-expanded={customizing}
          aria-controls={customId}
          onClick={() => setCustomizing((value) => !value)}
        >
          <SlidersHorizontal size={17} aria-hidden="true" />
          <span>{customizing ? "Chiudi la scelta" : "Personalizza"}</span>
          <span className="game-setup-custom-summary">{selectionSummary}</span>
          <ChevronDown size={17} aria-hidden="true" />
        </button>
      )}
      {items.length > 0 && customizing && (
        <fieldset id={customId} className="game-setup-fieldset game-setup-custom">
          <legend>
            <ListChecks size={17} /> Con quali giochiamo?
          </legend>
          <div className="game-setup-selection-head">
            <span>
              <strong>{selected.length}</strong> di {items.length} scelti
            </span>
            <div className="game-setup-selection-actions">
              <button type="button" onClick={() => selectAll([...allIds])} disabled={selected.length === items.length}>
                Tutti
              </button>
              <button type="button" onClick={() => selectAll([])} disabled={selected.length === 0}>
                Nessuno
              </button>
            </div>
          </div>
          {facets.map((facet) => {
            const active = filters[facet.id] ?? [];
            // I numeri tengono conto degli altri filtri: con "Facili" attivo, "Bisillabe" conta le bisillabe facili.
            const others = { ...filters, [facet.id]: [] };
            const matching = items.filter((item) => passesFilters(item, facets, others));
            const options = facet.options
              .filter((option) => items.some((item) => tagOf(item, facet.id) === option.id))
              .map((option) => ({ ...option, count: matching.filter((item) => tagOf(item, facet.id) === option.id).length }));
            const legend = facet.options.filter((option) => option.hint);
            if (options.length < 2) return null;
            return (
              <div key={facet.id} className="game-setup-facet">
                <span className="game-setup-facet-label" id={`setup-facet-${facet.id}`}>
                  {facet.label}
                </span>
                <div className="game-setup-groups" role="group" aria-labelledby={`setup-facet-${facet.id}`}>
                  <button
                    type="button"
                    aria-pressed={active.length === 0}
                    onClick={() => applyFilters({ ...filters, [facet.id]: [] })}
                  >
                    {facet.allLabel ?? "Tutte"}
                  </button>
                  {options.map((option) => (
                    <button
                      key={option.id}
                      type="button"
                      aria-pressed={active.includes(option.id)}
                      disabled={option.count === 0 && !active.includes(option.id)}
                      onClick={() => toggleFacetOption(facet, option.id)}
                    >
                      {option.label} <span>{option.count}</span>
                    </button>
                  ))}
                </div>
                {legend.length > 0 && (
                  <ul className="game-setup-facet-legend">
                    {legend.map((option) => (
                      <li key={option.id}>
                        <strong>{option.label}</strong> {option.hint}
                      </li>
                    ))}
                  </ul>
                )}
                {facet.note && <p className="game-setup-facet-note">{facet.note}</p>}
              </div>
            );
          })}
          {sections && sections.length > 0 ? (
            <div className="game-setup-sections">
              {sections.map((section) => {
                const list = visibleItems.filter((item) => item.group === section.id);
                if (list.length === 0) return null;
                const ids = list.map((item) => item.id);
                const count = ids.filter((id) => selected.includes(id)).length;
                const state = count === 0 ? "none" : count === ids.length ? "all" : "some";
                const isOpen = open.includes(section.id);
                const panelId = `setup-section-${section.id}`;
                return (
                  <div key={section.id} className={`game-setup-section is-${state}`}>
                    <div className="game-setup-section-head">
                      <button
                        type="button"
                        className="game-setup-section-toggle"
                        role="checkbox"
                        aria-checked={state === "all" ? true : state === "some" ? "mixed" : false}
                        onClick={() => toggleSection(ids)}
                      >
                        <span className={`game-setup-check ${state !== "none" ? "is-checked" : ""}`} aria-hidden="true">
                          {state === "all" && <Check size={13} />}
                          {state === "some" && <Minus size={13} />}
                        </span>
                        <span className="game-setup-section-label">{section.label}</span>
                        <span className="game-setup-section-count">
                          {count}/{ids.length}
                        </span>
                      </button>
                      <button
                        type="button"
                        className="game-setup-section-open"
                        aria-expanded={isOpen}
                        aria-controls={panelId}
                        aria-label={`${isOpen ? "Chiudi" : sectionOpenLabel}: ${section.label}`}
                        onClick={() => toggleOpen(section.id)}
                      >
                        {isOpen ? "Chiudi" : sectionOpenLabel}
                        <ChevronDown size={16} aria-hidden="true" />
                      </button>
                    </div>
                    {isOpen && <div id={panelId}>{renderItems(list, section.label)}</div>}
                  </div>
                );
              })}
            </div>
          ) : (
            renderItems(visibleItems, "Voci disponibili")
          )}
        </fieldset>
      )}
    </div>
  );
}
