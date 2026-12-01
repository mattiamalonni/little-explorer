import type { ReviewInfo } from "@/features/gamification/lib/review";
import type { Level } from "../../gamification/lib/levels.ts";
import type { ItalyMapScene, LonLat } from "./italy.ts";
import { countries, CONTINENTS, type Continent, type Country } from "./countries.ts";

export { countries, CONTINENTS, type Continent, type Country };

export type GeographyGameId = "bandiere" | "giro-del-mondo" | "italia" | "paesaggi" | "mappa";

export type Direction = "nord" | "nord-est" | "est" | "sud-est" | "sud" | "sud-ovest" | "ovest" | "nord-ovest";
export type RiverPart = "sorgente" | "affluente" | "foce";
export type PlaceId = "house" | "school" | "church" | "tree" | "lake" | "mountain" | "castle" | "tent";

/** Una mappa a quadretti con alcuni luoghi, per orientarsi con i punti cardinali. */
export type TownMap = {
  cols: number;
  rows: number;
  places: { cell: number; place: PlaceId }[];
};

export type Visual =
  | { kind: "image"; image: string }
  | { kind: "italy"; scene: ItalyMapScene }
  | { kind: "river"; part: RiverPart }
  | { kind: "map"; map: TownMap; from: number };

export type Choice = { id: string; label: string; image?: string };

export type Question = {
  id: string;
  /** La voce da cui nasce la domanda: un paese, un luogo, oppure un tipo di domanda della mappa. */
  entryId: string;
  prompt: string;
  hint?: string;
  visual?: Visual;
  options: Choice[];
  /** L'id della scelta giusta. */
  answer: string;
  note: string;
  /** Le scelte si mostrano come immagini (per esempio le bandiere). */
  imageChoices?: boolean;
};

export type Entry = {
  id: string;
  prompt: string;
  answer: string;
  /** Tre alternative sbagliate; se mancano si pescano tra le risposte del gioco, prima dello stesso gruppo. */
  options?: readonly string[];
  visual?: Visual;
  hint?: string;
  note: string;
  group: string;
};

export type Section = { id: string; label: string };

export type Game = {
  id: GeographyGameId;
  title: string;
  focus: string;
  description: string;
  label: string;
  intro: string;
  sticker: string;
  /** Le sezioni della schermata pre-gioco: le voci si scelgono per gruppo o una per una. */
  sections?: readonly Section[];
};

export const games: Game[] = [
  {
    id: "bandiere",
    title: "Bandiere del mondo",
    focus: "PAESI / CAPITALI",
    description: "Più di sessanta paesi in cinque continenti: riconosci la bandiera, trova la capitale e il continente.",
    label: "Bandiere e capitali",
    intro: "Ogni domanda è diversa: a volte vedi la bandiera, a volte la devi trovare tu. Occhio a quelle che si somigliano!",
    sticker: "rosso, bianco e...?",
    sections: CONTINENTS.filter((continent) => continent !== "Antartide").map((continent) => ({
      id: continent,
      label: continent,
    })),
  },
  {
    id: "giro-del-mondo",
    title: "Il giro del mondo",
    focus: "CONTINENTI / OCEANI",
    description: "Dove vive il canguro? Dove sono le piramidi? Viaggia tra continenti, oceani e meraviglie.",
    label: "In giro per il mondo",
    intro: "Sei continenti: Europa, Asia, Africa, America, Oceania e Antartide. E intorno, gli oceani.",
    sticker: "sei continenti",
    sections: [
      { id: "animali", label: "Animali dal mondo" },
      { id: "luoghi", label: "Luoghi e meraviglie" },
      { id: "terra", label: "Continenti e oceani" },
    ],
  },
  {
    id: "italia",
    title: "Viaggio in Italia",
    focus: "CITTÀ / MARI / MONTI",
    description: "Sulla cartina dell'Italia: trova città, mari, fiumi, laghi, vulcani e montagne.",
    label: "Sulla cartina",
    intro: "Guarda la cartina: il puntino rosso o il colore ti dicono dove guardare.",
    sticker: "lo stivale",
    sections: [
      { id: "citta", label: "Le città" },
      { id: "acque", label: "Mari, fiumi e laghi" },
      { id: "terre", label: "Monti, vulcani e isole" },
    ],
  },
  {
    id: "paesaggi",
    title: "Le parole del paesaggio",
    focus: "PENISOLA / GOLFO / FOCE",
    description: "Penisola, arcipelago, golfo, sorgente e foce: le parole giuste per descrivere il mondo.",
    label: "Come si chiama?",
    intro: "Leggi la descrizione, guarda l'immagine e scegli la parola giusta.",
    sticker: "terra e acqua",
    sections: [
      { id: "terra", label: "Le terre" },
      { id: "acqua", label: "Le acque" },
    ],
  },
  {
    id: "mappa",
    title: "Leggere la mappa",
    focus: "NORD / SUD-EST / OVEST",
    description: "Una mappa sempre nuova: orientati con i punti cardinali, anche Nord-Est e Sud-Ovest.",
    label: "Orientiamoci",
    intro: "Sulla mappa il Nord è in alto, il Sud in basso, l'Est a destra e l'Ovest a sinistra.",
    sticker: "nord, sud, est, ovest",
  },
];

export const gameIds = games.map((game) => game.id);

/** I vecchi giochi, ora assorbiti da quelli nuovi. */
export const legacyGameIds: Record<string, GeographyGameId> = {
  orientamento: "mappa",
  "punti-cardinali": "mappa",
};

export function getGame(id: string): Game | undefined {
  return games.find((game) => game.id === id);
}

function image(name: string): Visual {
  return { kind: "image", image: name };
}

function capitalize(text: string): string {
  return text.charAt(0).toUpperCase() + text.slice(1);
}

/* ------------------------------------------------------------------ */
/* Il giro del mondo                                                   */
/* ------------------------------------------------------------------ */

function animal(id: string, picture: string, name: string, continent: Continent, note: string, hint?: string): Entry {
  return {
    id,
    prompt: `In quale continente vive ${name}?`,
    answer: continent,
    visual: image(picture),
    hint,
    note,
    group: "animali",
  };
}

const worldEntries: Entry[] = [
  animal(
    "canguro",
    "kangaroo",
    "il canguro",
    "Oceania",
    "Il CANGURO vive in Australia, in Oceania, e tiene il piccolo nel marsupio.",
    "Salta sulle zampe di dietro.",
  ),
  animal(
    "koala",
    "koala",
    "il koala",
    "Oceania",
    "Il KOALA vive in Australia, in Oceania, e mangia quasi solo foglie di eucalipto.",
  ),
  animal("panda", "panda", "il panda gigante", "Asia", "Il PANDA GIGANTE vive nei boschi di bambù della Cina, in Asia."),
  animal("tigre", "tiger", "la tigre", "Asia", "La TIGRE vive in Asia, per esempio in India: è il felino più grande del mondo."),
  animal("leone", "lion", "il leone", "Africa", "Il LEONE vive nella savana dell'Africa, in gruppi chiamati branchi."),
  animal(
    "giraffa",
    "giraffe",
    "la giraffa",
    "Africa",
    "La GIRAFFA vive nella savana dell'Africa: è l'animale più alto del mondo.",
  ),
  animal(
    "pinguino",
    "penguin",
    "il pinguino imperatore",
    "Antartide",
    "Il PINGUINO IMPERATORE vive in Antartide, il continente più freddo.",
    "Vive dove fa freddissimo.",
  ),
  animal("lama", "llama", "il lama", "America", "Il LAMA vive sulle Ande, le montagne dell'America del Sud."),
  animal("ara", "parrot", "l'ara, un grande pappagallo", "America", "L'ARA vive nella foresta amazzonica, in America del Sud."),
  animal("bisonte", "bison", "il bisonte", "America", "Il BISONTE vive nelle grandi praterie dell'America del Nord."),
  {
    id: "statua-liberta",
    prompt: "In quale continente si trova la Statua della Libertà?",
    answer: "America",
    visual: image("statue-of-liberty"),
    hint: "È a New York.",
    note: "La STATUA DELLA LIBERTÀ è a New York, negli Stati Uniti, in America del Nord.",
    group: "luoghi",
  },
  {
    id: "torre-eiffel",
    prompt: "In quale continente si trova la Torre Eiffel?",
    answer: "Europa",
    visual: image("eiffel-tower"),
    hint: "È a Parigi.",
    note: "La TORRE EIFFEL è a Parigi, in Francia, in Europa.",
    group: "luoghi",
  },
  {
    id: "piramidi",
    prompt: "In quale continente si trovano le piramidi di Giza?",
    answer: "Africa",
    visual: image("pyramids"),
    hint: "Sono in Egitto.",
    note: "Le PIRAMIDI di Giza sono in Egitto, in Africa: hanno più di 4000 anni.",
    group: "luoghi",
  },
  {
    id: "fuji",
    prompt: "In quale continente si trova il monte Fuji?",
    answer: "Asia",
    visual: image("mount-fuji"),
    hint: "È in Giappone.",
    note: "Il MONTE FUJI è un vulcano del Giappone, in Asia.",
    group: "luoghi",
  },
  {
    id: "torii",
    prompt: "Questa porta rossa si chiama torii. In quale continente la trovi?",
    answer: "Asia",
    visual: image("shinto-shrine"),
    hint: "È la porta dei templi del Giappone.",
    note: "Il TORII è la porta dei templi del Giappone, in Asia.",
    group: "luoghi",
  },
  {
    id: "sahara",
    prompt: "In quale continente c'è il deserto del Sahara?",
    answer: "Africa",
    visual: image("desert"),
    note: "Il SAHARA, nel nord dell'Africa, è il deserto caldo più grande del mondo.",
    group: "luoghi",
  },
  {
    id: "amazzonia",
    prompt: "In quale continente c'è la foresta amazzonica?",
    answer: "America",
    visual: image("forest"),
    note: "La FORESTA AMAZZONICA, in America del Sud, è la foresta pluviale più grande del mondo.",
    group: "luoghi",
  },
  {
    id: "everest",
    prompt: "In quale continente c'è l'Everest, la montagna più alta del mondo?",
    answer: "Asia",
    visual: image("snow-mountain"),
    note: "L'EVEREST è sull'Himalaya, in Asia: è alto 8849 metri.",
    group: "luoghi",
  },
  {
    id: "italia-europa",
    prompt: "In quale continente si trova l'Italia?",
    answer: "Europa",
    visual: image("italy"),
    note: "L'ITALIA è nel sud dell'Europa, in mezzo al Mar Mediterraneo.",
    group: "luoghi",
  },
  {
    id: "ghiaccio",
    prompt: "Quale continente è coperto quasi tutto dal ghiaccio?",
    answer: "Antartide",
    visual: image("ice"),
    note: "L'ANTARTIDE è al Polo Sud: il suo ghiaccio in certi punti è spesso più di 2 chilometri.",
    group: "terra",
  },
  {
    id: "globo-europa",
    prompt: "Quali continenti vedi su questa faccia della Terra?",
    answer: "Europa e Africa",
    options: ["Asia e Oceania", "America del Nord e del Sud", "Antartide e Oceania"],
    visual: image("globe-europe-africa"),
    note: "Su questa faccia della Terra si vedono l'EUROPA, in alto, e l'AFRICA, sotto.",
    group: "terra",
  },
  {
    id: "globo-america",
    prompt: "Quali continenti vedi su questa faccia della Terra?",
    answer: "America del Nord e del Sud",
    options: ["Europa e Africa", "Asia e Oceania", "Antartide e Oceania"],
    visual: image("globe-americas"),
    note: "Qui si vede l'AMERICA: quella del Nord in alto e quella del Sud in basso, unite da una striscia di terra.",
    group: "terra",
  },
  {
    id: "globo-asia",
    prompt: "Quali continenti vedi su questa faccia della Terra?",
    answer: "Asia e Oceania",
    options: ["Europa e Africa", "America del Nord e del Sud", "Antartide e Africa"],
    visual: image("globe"),
    note: "Qui si vedono l'ASIA, il continente più grande, e l'OCEANIA, con l'Australia.",
    group: "terra",
  },
  {
    id: "continente-grande",
    prompt: "Qual è il continente più grande?",
    answer: "Asia",
    visual: image("globe"),
    note: "L'ASIA è il continente più grande e quello dove vivono più persone.",
    group: "terra",
  },
  {
    id: "continente-piccolo",
    prompt: "Qual è il continente più piccolo?",
    answer: "Oceania",
    visual: image("island"),
    hint: "È fatto dall'Australia e da tante isole.",
    note: "L'OCEANIA è il continente più piccolo: c'è l'Australia e tantissime isole nell'Oceano Pacifico.",
    group: "terra",
  },
  {
    id: "pacifico",
    prompt: "Qual è l'oceano più grande?",
    answer: "Oceano Pacifico",
    options: ["Oceano Atlantico", "Oceano Indiano", "Mar Mediterraneo"],
    visual: image("whale"),
    note: "Il PACIFICO è l'oceano più grande e più profondo: è più grande di tutte le terre messe insieme.",
    group: "terra",
  },
  {
    id: "atlantico",
    prompt: "Quale oceano attraversi per andare dall'Europa all'America?",
    answer: "Oceano Atlantico",
    options: ["Oceano Pacifico", "Oceano Indiano", "Mar Mediterraneo"],
    visual: image("boat"),
    note: "L'OCEANO ATLANTICO separa l'Europa e l'Africa dall'America.",
    group: "terra",
  },
  {
    id: "nilo",
    prompt: "Come si chiama il grande fiume che attraversa l'Egitto?",
    answer: "Nilo",
    options: ["Rio delle Amazzoni", "Danubio", "Po"],
    visual: image("river"),
    note: "Il NILO, in Africa, è uno dei fiumi più lunghi del mondo: attraversa l'Egitto e sfocia nel Mediterraneo.",
    group: "terra",
  },
];

/* ------------------------------------------------------------------ */
/* Viaggio in Italia                                                   */
/* ------------------------------------------------------------------ */

function city(id: string, name: string, at: LonLat, note: string, hint?: string): Entry {
  return {
    id,
    prompt: "Quale città è segnata sulla cartina?",
    answer: name,
    visual: { kind: "italy", scene: { marker: at } },
    hint,
    note,
    group: "citta",
  };
}

const SEAS = ["Mar Tirreno", "Mar Adriatico", "Mar Ionio", "Mar Ligure"];
const RIVERS = ["Po", "Tevere", "Arno", "Adige"];
const LAKE_NAMES = ["Lago di Garda", "Lago Maggiore", "Lago di Como", "Lago Trasimeno"];
const ISLANDS = ["Sicilia", "Sardegna", "Elba", "Capri"];

function others(answer: string, pool: readonly string[]): string[] {
  return pool.filter((value) => value !== answer);
}

const italyEntries: Entry[] = [
  city("roma", "Roma", [12.5, 41.9], "ROMA è la capitale d'Italia: è nel Lazio, sul fiume Tevere.", "È la capitale d'Italia."),
  city("milano", "Milano", [9.19, 45.46], "MILANO è il capoluogo della Lombardia, nella Pianura Padana."),
  city(
    "napoli",
    "Napoli",
    [14.25, 40.85],
    "NAPOLI è il capoluogo della Campania, ai piedi del Vesuvio.",
    "Vicino c'è un vulcano.",
  ),
  city(
    "torino",
    "Torino",
    [7.68, 45.07],
    "TORINO è il capoluogo del Piemonte: la attraversa il Po.",
    "È a ovest, vicino alle Alpi.",
  ),
  city(
    "venezia",
    "Venezia",
    [12.33, 45.44],
    "VENEZIA, capoluogo del Veneto, è costruita sull'acqua: ci si muove in barca.",
    "È sul mare, a nord-est.",
  ),
  city("firenze", "Firenze", [11.25, 43.77], "FIRENZE è il capoluogo della Toscana, sul fiume Arno."),
  city("bologna", "Bologna", [11.34, 44.49], "BOLOGNA è il capoluogo dell'Emilia-Romagna."),
  city(
    "genova",
    "Genova",
    [8.93, 44.41],
    "GENOVA è il capoluogo della Liguria, con un grande porto sul Mar Ligure.",
    "Ha un grande porto.",
  ),
  city("palermo", "Palermo", [13.36, 38.12], "PALERMO è il capoluogo della Sicilia.", "È su un'isola."),
  city("cagliari", "Cagliari", [9.11, 39.22], "CAGLIARI è il capoluogo della Sardegna.", "È su un'isola."),
  city("bari", "Bari", [16.87, 41.12], "BARI è il capoluogo della Puglia, il tacco dello stivale."),
  city("trieste", "Trieste", [13.77, 45.65], "TRIESTE è il capoluogo del Friuli Venezia Giulia, vicino alla Slovenia."),
  {
    id: "tirreno",
    prompt: "Quale mare è segnato?",
    answer: "Mar Tirreno",
    options: others("Mar Tirreno", SEAS),
    visual: { kind: "italy", scene: { marker: [11.9, 40.3] } },
    note: "Il MAR TIRRENO bagna la costa ovest, dalla Toscana alla Calabria, fino alla Sicilia e alla Sardegna.",
    group: "acque",
  },
  {
    id: "adriatico",
    prompt: "Quale mare è segnato?",
    answer: "Mar Adriatico",
    options: others("Mar Adriatico", SEAS),
    visual: { kind: "italy", scene: { marker: [15.1, 43.0] } },
    note: "Il MAR ADRIATICO bagna la costa est, da Venezia e Trieste fino alla Puglia.",
    group: "acque",
  },
  {
    id: "ionio",
    prompt: "Quale mare è segnato?",
    answer: "Mar Ionio",
    options: others("Mar Ionio", SEAS),
    visual: { kind: "italy", scene: { marker: [17.4, 38.4] } },
    note: "Il MAR IONIO è il mare del sud, tra la Puglia, la Calabria e la Sicilia.",
    group: "acque",
  },
  {
    id: "ligure",
    prompt: "Quale mare è segnato?",
    answer: "Mar Ligure",
    options: others("Mar Ligure", SEAS),
    visual: { kind: "italy", scene: { marker: [9.1, 43.85] } },
    note: "Il MAR LIGURE bagna la Liguria e la città di Genova.",
    group: "acque",
  },
  {
    id: "po",
    prompt: "Quale fiume è colorato?",
    answer: "Po",
    options: others("Po", RIVERS),
    visual: { kind: "italy", scene: { river: "po" } },
    note: "Il PO è il fiume più lungo d'Italia: attraversa la Pianura Padana e sfocia nel Mar Adriatico.",
    group: "acque",
  },
  {
    id: "tevere",
    prompt: "Quale fiume è colorato?",
    answer: "Tevere",
    options: others("Tevere", RIVERS),
    visual: { kind: "italy", scene: { river: "tevere" } },
    note: "Il TEVERE attraversa Roma e sfocia nel Mar Tirreno.",
    group: "acque",
  },
  {
    id: "arno",
    prompt: "Quale fiume è colorato?",
    answer: "Arno",
    options: others("Arno", RIVERS),
    visual: { kind: "italy", scene: { river: "arno" } },
    note: "L'ARNO attraversa Firenze e Pisa e sfocia nel Mar Tirreno.",
    group: "acque",
  },
  {
    id: "garda",
    prompt: "Quale lago è colorato?",
    answer: "Lago di Garda",
    options: others("Lago di Garda", LAKE_NAMES),
    visual: { kind: "italy", scene: { lake: "garda" } },
    note: "Il LAGO DI GARDA è il lago più grande d'Italia, tra Lombardia, Veneto e Trentino.",
    group: "acque",
  },
  {
    id: "maggiore",
    prompt: "Quale lago è colorato?",
    answer: "Lago Maggiore",
    options: others("Lago Maggiore", LAKE_NAMES),
    visual: { kind: "italy", scene: { lake: "maggiore" } },
    note: "Il LAGO MAGGIORE è tra il Piemonte, la Lombardia e la Svizzera.",
    group: "acque",
  },
  {
    id: "trasimeno",
    prompt: "Quale lago è colorato?",
    answer: "Lago Trasimeno",
    options: others("Lago Trasimeno", LAKE_NAMES),
    visual: { kind: "italy", scene: { lake: "trasimeno" } },
    note: "Il LAGO TRASIMENO è in Umbria, nel centro Italia.",
    group: "acque",
  },
  {
    id: "sicilia",
    prompt: "Quale isola è colorata?",
    answer: "Sicilia",
    options: others("Sicilia", ISLANDS),
    visual: { kind: "italy", scene: { island: "sicilia" } },
    note: "La SICILIA è l'isola più grande d'Italia e di tutto il Mar Mediterraneo.",
    group: "terre",
  },
  {
    id: "sardegna",
    prompt: "Quale isola è colorata?",
    answer: "Sardegna",
    options: others("Sardegna", ISLANDS),
    visual: { kind: "italy", scene: { island: "sardegna" } },
    note: "La SARDEGNA è la seconda isola d'Italia per grandezza, famosa per il suo mare.",
    group: "terre",
  },
  {
    id: "alpi",
    prompt: "Quali montagne ci sono nel punto segnato?",
    answer: "le Alpi",
    options: ["gli Appennini", "i Pirenei", "le Ande"],
    visual: { kind: "italy", scene: { marker: [10.1, 46.4] } },
    note: "Le ALPI chiudono l'Italia a nord come un muro: lì c'è il Monte Bianco, la cima più alta d'Italia.",
    group: "terre",
  },
  {
    id: "appennini",
    prompt: "Quali montagne ci sono nel punto segnato?",
    answer: "gli Appennini",
    options: ["le Alpi", "i Pirenei", "le Ande"],
    visual: { kind: "italy", scene: { marker: [13.25, 42.45] } },
    note: "Gli APPENNINI attraversano tutta la penisola da nord a sud, come una spina dorsale.",
    group: "terre",
  },
  {
    id: "etna",
    prompt: "Quale vulcano è segnato?",
    answer: "Etna",
    options: ["Vesuvio", "Stromboli", "Monte Bianco"],
    visual: { kind: "italy", scene: { marker: [15.0, 37.75] } },
    note: "L'ETNA, in Sicilia, è il vulcano attivo più alto d'Europa.",
    group: "terre",
  },
  {
    id: "vesuvio",
    prompt: "Quale vulcano è segnato?",
    answer: "Vesuvio",
    options: ["Etna", "Stromboli", "Monte Bianco"],
    visual: { kind: "italy", scene: { marker: [14.43, 40.82] } },
    note: "Il VESUVIO è il vulcano vicino a Napoli: quasi 2000 anni fa coprì la città di Pompei.",
    group: "terre",
  },
  {
    id: "stivale",
    prompt: "A che cosa somiglia la forma dell'Italia?",
    answer: "a uno stivale",
    options: ["a un cappello", "a un pesce", "a un ombrello"],
    visual: { kind: "italy", scene: {} },
    note: "L'Italia è una penisola a forma di STIVALE: la Calabria è la punta e la Puglia è il tacco.",
    group: "terre",
  },
  {
    id: "san-marino",
    prompt: "Nel punto segnato c'è un piccolo stato dentro l'Italia. Come si chiama?",
    answer: "San Marino",
    options: ["Città del Vaticano", "Monaco", "Malta"],
    visual: { kind: "italy", scene: { marker: [12.45, 43.94] } },
    note: "SAN MARINO è una delle repubbliche più antiche del mondo. L'altro piccolo stato dentro l'Italia è la Città del Vaticano, a Roma.",
    group: "terre",
  },
];

/* ------------------------------------------------------------------ */
/* Le parole del paesaggio                                             */
/* ------------------------------------------------------------------ */

function word(id: string, answer: string, prompt: string, visual: Visual, note: string, group: "terra" | "acqua"): Entry {
  return { id, prompt, answer, visual, note, group };
}

const landscapeEntries: Entry[] = [
  word(
    "penisola",
    "la penisola",
    "Come si chiama una terra circondata dal mare su tre lati?",
    { kind: "italy", scene: {} },
    "La PENISOLA ha il mare su tre lati e la terra solo sul quarto: l'Italia è una penisola.",
    "terra",
  ),
  word(
    "isola",
    "l'isola",
    "Come si chiama una terra circondata dal mare da tutte le parti?",
    image("island"),
    "L'ISOLA ha il mare tutto intorno, come la Sicilia e la Sardegna.",
    "terra",
  ),
  word(
    "arcipelago",
    "l'arcipelago",
    "Come si chiama un gruppo di isole vicine tra loro?",
    image("archipelago"),
    "L'ARCIPELAGO è un gruppo di isole: per esempio le isole Eolie, vicino alla Sicilia.",
    "terra",
  ),
  word(
    "pianura",
    "la pianura",
    "Come si chiama una grande terra piatta e bassa, perfetta per coltivare?",
    image("wheat"),
    "La PIANURA è piatta e bassa: la più grande d'Italia è la Pianura Padana.",
    "terra",
  ),
  word(
    "collina",
    "la collina",
    "Come si chiama un rilievo più basso della montagna, con la cima arrotondata?",
    image("hill"),
    "La COLLINA è più bassa di 600 metri e ha la cima arrotondata.",
    "terra",
  ),
  word(
    "montagna",
    "la montagna",
    "Come si chiama un rilievo molto alto, spesso con la neve in cima?",
    image("mountain"),
    "La MONTAGNA è alta più di 600 metri. Tante montagne in fila formano una catena.",
    "terra",
  ),
  word(
    "valle",
    "la valle",
    "Come si chiama la terra bassa tra due montagne, dove spesso scorre un fiume?",
    image("valley"),
    "La VALLE è la parte bassa tra le montagne: spesso ci scorre un fiume.",
    "terra",
  ),
  word(
    "vulcano",
    "il vulcano",
    "Come si chiama una montagna con un cratere da cui può uscire la lava?",
    image("volcano"),
    "Il VULCANO ha un cratere in cima: dentro c'è il magma, che quando esce si chiama lava.",
    "terra",
  ),
  word(
    "ghiacciaio",
    "il ghiacciaio",
    "Come si chiama una grande massa di ghiaccio che resta tutto l'anno in alta montagna?",
    image("snow-mountain"),
    "Il GHIACCIAIO è ghiaccio che resta tutto l'anno in alta montagna e scivola lentissimo verso valle.",
    "terra",
  ),
  word(
    "deserto",
    "il deserto",
    "Come si chiama una terra secca dove non piove quasi mai?",
    image("desert"),
    "Il DESERTO ha pochissima acqua: può essere di sabbia, di roccia e perfino di ghiaccio.",
    "terra",
  ),
  word(
    "oasi",
    "l'oasi",
    "Come si chiama un posto con acqua e palme in mezzo al deserto?",
    image("oasis"),
    "L'OASI è un angolo verde nel deserto, dove l'acqua arriva da sotto la terra.",
    "terra",
  ),
  word(
    "grotta",
    "la grotta",
    "Come si chiama una cavità buia scavata dentro la roccia?",
    image("cave"),
    "La GROTTA è scavata nella roccia dall'acqua, in migliaia di anni.",
    "terra",
  ),
  word(
    "golfo",
    "il golfo",
    "Come si chiama una parte di mare che entra dentro la terra?",
    image("gulf"),
    "Il GOLFO è il mare che entra nella terra, come il Golfo di Napoli.",
    "acqua",
  ),
  word(
    "mare",
    "il mare",
    "Come si chiama una grande distesa di acqua salata?",
    image("sea"),
    "Il MARE è acqua salata. Gli oceani sono ancora più grandi.",
    "acqua",
  ),
  word(
    "lago",
    "il lago",
    "Come si chiama una distesa di acqua dolce circondata dalla terra?",
    image("lake"),
    "Il LAGO è acqua dolce ferma, con la terra tutto intorno.",
    "acqua",
  ),
  word(
    "cascata",
    "la cascata",
    "Come si chiama il punto in cui l'acqua di un fiume salta giù dall'alto?",
    image("waterfall"),
    "La CASCATA è un salto del fiume: in Italia la più famosa è la Cascata delle Marmore, in Umbria.",
    "acqua",
  ),
  word(
    "sorgente",
    "la sorgente",
    "Come si chiama il punto dove nasce il fiume?",
    { kind: "river", part: "sorgente" },
    "La SORGENTE è il punto dove il fiume nasce, di solito in montagna.",
    "acqua",
  ),
  word(
    "affluente",
    "l'affluente",
    "Come si chiama un fiume più piccolo che porta la sua acqua a un fiume più grande?",
    { kind: "river", part: "affluente" },
    "L'AFFLUENTE si getta in un fiume più grande: il Ticino, per esempio, è un affluente del Po.",
    "acqua",
  ),
  word(
    "foce",
    "la foce",
    "Come si chiama il punto dove il fiume arriva al mare?",
    { kind: "river", part: "foce" },
    "La FOCE è dove il fiume finisce e si getta nel mare, o in un lago.",
    "acqua",
  ),
];

/* ------------------------------------------------------------------ */
/* Voci di ogni gioco                                                  */
/* ------------------------------------------------------------------ */

export type SetupEntry = { id: string; label: string; image?: string; group: string; hint?: string; level?: Level };

/**
 * Le bandiere per difficoltà. Facili: paesi famosi con bandiere che si riconoscono subito.
 * Difficili: paesi meno noti o con bandiere quasi uguali ad altre. Tutte le altre sono medie.
 */
const EASY_FLAGS: ReadonlySet<string> = new Set([
  "italy",
  "france",
  "spain",
  "germany",
  "united-kingdom",
  "switzerland",
  "greece",
  "sweden",
  "japan",
  "china",
  "india",
  "united-states",
  "canada",
  "mexico",
  "brazil",
  "argentina",
  "australia",
  "south-korea",
  "turkey",
  "south-africa",
]);
const HARD_FLAGS: ReadonlySet<string> = new Set([
  "slovenia",
  "croatia",
  "czechia",
  "romania",
  "ukraine",
  "san-marino",
  "vatican-city",
  "malta",
  "albania",
  "mongolia",
  "nepal",
  "philippines",
  "vietnam",
  "indonesia",
  "tunisia",
  "senegal",
  "ghana",
  "ethiopia",
  "colombia",
  "uruguay",
  "fiji",
]);

export function flagLevel(id: string): Level {
  return EASY_FLAGS.has(id) ? "facile" : HARD_FLAGS.has(id) ? "difficile" : "medio";
}

const entriesByGame: Partial<Record<GeographyGameId, Entry[]>> = {
  "giro-del-mondo": worldEntries,
  italia: italyEntries,
  paesaggi: landscapeEntries,
};

export function gameEntries(gameId: GeographyGameId): Entry[] {
  return entriesByGame[gameId] ?? [];
}

/** Le voci della schermata pre-gioco. La mappa non ne ha: le domande sono sempre nuove. */
export function setupEntries(gameId: GeographyGameId): SetupEntry[] {
  if (gameId === "bandiere") {
    return countries.map((country) => ({
      id: country.id,
      label: country.name,
      image: country.id,
      group: country.continent,
      hint: country.capital,
      level: flagLevel(country.id),
    }));
  }
  return gameEntries(gameId).map((entry) => ({
    id: entry.id,
    label: entry.answer,
    image: entry.visual?.kind === "image" ? entry.visual.image : undefined,
    group: entry.group,
    hint: entry.group === "animali" || entry.group === "luoghi" ? entry.prompt : undefined,
  }));
}

/* ------------------------------------------------------------------ */
/* Le domande                                                          */
/* ------------------------------------------------------------------ */

export type Answer = { question: Question; selected: string; correct: boolean };

export type Round = {
  id: string;
  gameId: GeographyGameId;
  /** Le voci disponibili per questa partita, usate per rigiocare. */
  selection: string[];
  roundLength: number;
  questions: Question[];
  answers: Answer[];
  /** Presente solo nei round di ripasso degli errori. */
  review?: ReviewInfo;
};

export type RoundOptions = {
  /** Le voci scelte nella schermata pre-gioco. Se assente, si usano tutte. */
  entries?: readonly string[];
  length?: number;
};

export function shuffle<Value>(values: readonly Value[], random = Math.random): Value[] {
  const result = [...values];
  for (let index = result.length - 1; index > 0; index--) {
    const target = Math.floor(random() * (index + 1));
    [result[index], result[target]] = [result[target], result[index]];
  }
  return result;
}

function pick<Value>(values: readonly Value[], random: () => number): Value {
  return values[Math.floor(random() * values.length)];
}

/** Sceglie tre alternative, passando al gruppo successivo solo quando il precedente è esaurito. */
function fill(answer: string, tiers: readonly (readonly string[])[], random: () => number, count = 3): string[] {
  const result: string[] = [];
  for (const tier of tiers) {
    for (const value of shuffle(tier, random)) {
      if (result.length === count) return result;
      if (value !== answer && !result.includes(value)) result.push(value);
    }
  }
  return result;
}

function textChoices(answer: string, wrong: readonly string[], random: () => number): Choice[] {
  return shuffle([answer, ...wrong], random).map((label) => ({ id: label, label }));
}

/** Le tre alternative sbagliate di una voce: quelle scritte, oppure altre risposte del gioco, prima dello stesso gruppo. */
export function distractors(entries: readonly Entry[], entry: Entry, random = Math.random): string[] {
  if (entry.options && entry.options.length >= 3) return entry.options.slice(0, 3);
  if ((CONTINENTS as readonly string[]).includes(entry.answer)) return fill(entry.answer, [CONTINENTS], random);
  const sameGroup = entries.filter((other) => other.group === entry.group).map((other) => other.answer);
  return fill(entry.answer, [sameGroup, entries.map((other) => other.answer)], random);
}

function entryQuestion(entries: readonly Entry[], entry: Entry, index: number, random: () => number): Question {
  return {
    id: `${entry.id}-${index}`,
    entryId: entry.id,
    prompt: entry.prompt,
    hint: entry.hint,
    visual: entry.visual,
    options: textChoices(entry.answer, distractors(entries, entry, random), random),
    answer: entry.answer,
    note: entry.note,
  };
}

/* Bandiere ---------------------------------------------------------- */

export type FlagMode = "name" | "flag" | "capital" | "continent";

const countryById = new Map(countries.map((country) => [country.id, country]));

export function getCountry(id: string): Country | undefined {
  return countryById.get(id);
}

/** "della Francia" → "la Francia", "degli Stati Uniti" → "gli Stati Uniti", "di Cuba" → "Cuba". */
export function countryWithArticle(country: Country): string {
  const rules: [string, string][] = [
    ["dell'", "l'"],
    ["della ", "la "],
    ["dello ", "lo "],
    ["degli ", "gli "],
    ["delle ", "le "],
    ["dei ", "i "],
    ["del ", "il "],
    ["di ", ""],
  ];
  for (const [prefix, article] of rules) {
    if (country.of.startsWith(prefix)) return article + country.of.slice(prefix.length);
  }
  return country.name;
}

function isPlural(country: Country): boolean {
  return /^(dei|degli|delle) /.test(country.of);
}

export function flagModes(country: Country): FlagMode[] {
  const modes: FlagMode[] = ["name", "flag"];
  if (country.capital !== country.name) modes.push("capital");
  if (!country.transcontinental) modes.push("continent");
  return modes;
}

/** Paesi da proporre come alternative: prima le bandiere che si somigliano, poi lo stesso continente, poi tutti. */
export function flagRivals(country: Country, pool: readonly Country[], random: () => number): Country[] {
  const ids = fill(
    country.id,
    [
      country.similar ?? [],
      pool.filter((other) => other.continent === country.continent).map((other) => other.id),
      countries.filter((other) => other.continent === country.continent).map((other) => other.id),
      countries.map((other) => other.id),
    ],
    random,
  );
  return ids.map((id) => countryById.get(id)!);
}

export function flagQuestion(
  country: Country,
  mode: FlagMode,
  pool: readonly Country[],
  index: number,
  random: () => number,
): Question {
  const base = { id: `${country.id}-${mode}-${index}`, entryId: country.id };
  const extra = country.note ? ` ${country.note}` : "";
  const flagNote = `È la bandiera ${country.of}: la capitale è ${country.capital}.${extra}`;
  if (mode === "flag") {
    return {
      ...base,
      prompt: `Qual è la bandiera ${country.of}?`,
      hint: country.hint,
      options: shuffle([country, ...flagRivals(country, pool, random)], random).map((other) => ({
        id: other.id,
        label: other.name,
        image: other.id,
      })),
      answer: country.id,
      imageChoices: true,
      note: flagNote,
    };
  }
  if (mode === "capital") {
    const continentCapitals = countries
      .filter((other) => other.continent === country.continent && other.capital !== other.name)
      .map((other) => other.capital);
    const wrong = fill(country.capital, [continentCapitals, countries.map((other) => other.capital)], random);
    return {
      ...base,
      prompt: `Qual è la capitale ${country.of}?`,
      visual: image(country.id),
      options: textChoices(country.capital, wrong, random),
      answer: country.capital,
      note: `La capitale ${country.of} è ${country.capital.toUpperCase()}.${extra}`,
    };
  }
  if (mode === "continent") {
    const named = countryWithArticle(country);
    return {
      ...base,
      prompt: `In quale continente ${isPlural(country) ? "si trovano" : "si trova"} ${named}?`,
      visual: image(country.id),
      options: textChoices(country.continent, fill(country.continent, [CONTINENTS], random), random),
      answer: country.continent,
      note: `${capitalize(named)} ${isPlural(country) ? "sono" : "è"} in ${country.continent.toUpperCase()}: la capitale è ${country.capital}.`,
    };
  }
  return {
    ...base,
    prompt: "Di quale paese è questa bandiera?",
    hint: country.hint,
    visual: image(country.id),
    options: textChoices(
      country.name,
      flagRivals(country, pool, random).map((other) => other.name),
      random,
    ),
    answer: country.name,
    note: flagNote,
  };
}

/** Più spesso si riconosce la bandiera; capitale e continente arrivano ogni tanto. */
function pickFlagMode(country: Country, random: () => number): FlagMode {
  const modes = flagModes(country);
  const weights: Record<FlagMode, number> = { name: 4, flag: 3, capital: 2, continent: 1.5 };
  let roll = random() * modes.reduce((sum, mode) => sum + weights[mode], 0);
  for (const mode of modes) {
    roll -= weights[mode];
    if (roll < 0) return mode;
  }
  return modes[0];
}

/* Mappa ------------------------------------------------------------- */

export const PLACES: Record<PlaceId, { label: string; of: string; from: string; to: string; image: string }> = {
  house: { label: "la casa", of: "della casa", from: "dalla casa", to: "alla casa", image: "house" },
  school: { label: "la scuola", of: "della scuola", from: "dalla scuola", to: "alla scuola", image: "school" },
  church: { label: "la chiesa", of: "della chiesa", from: "dalla chiesa", to: "alla chiesa", image: "church" },
  tree: { label: "l'albero", of: "dell'albero", from: "dall'albero", to: "all'albero", image: "tree" },
  lake: { label: "il lago", of: "del lago", from: "dal lago", to: "al lago", image: "lake" },
  mountain: { label: "la montagna", of: "della montagna", from: "dalla montagna", to: "alla montagna", image: "mountain" },
  castle: { label: "il castello", of: "del castello", from: "dal castello", to: "al castello", image: "castle" },
  tent: { label: "la tenda", of: "della tenda", from: "dalla tenda", to: "alla tenda", image: "tent" },
};

const PLACE_IDS = Object.keys(PLACES) as PlaceId[];

export const DIRECTIONS: readonly Direction[] = ["nord", "nord-est", "est", "sud-est", "sud", "sud-ovest", "ovest", "nord-ovest"];

export const DIRECTION_NAMES: Record<Direction, string> = {
  nord: "Nord",
  "nord-est": "Nord-Est",
  est: "Est",
  "sud-est": "Sud-Est",
  sud: "Sud",
  "sud-ovest": "Sud-Ovest",
  ovest: "Ovest",
  "nord-ovest": "Nord-Ovest",
};

const DIRECTION_WHERE: Record<Direction, string> = {
  nord: "in alto",
  "nord-est": "in alto a destra",
  est: "a destra",
  "sud-est": "in basso a destra",
  sud: "in basso",
  "sud-ovest": "in basso a sinistra",
  ovest: "a sinistra",
  "nord-ovest": "in alto a sinistra",
};

const DIRECTION_WITH_ARTICLE: Record<string, string> = { nord: "il Nord", sud: "il Sud", est: "l'Est", ovest: "l'Ovest" };

export const MAP_SIZE = { cols: 5, rows: 5 } as const;

export function directionBetween(from: number, to: number, cols: number): Direction {
  const dx = (to % cols) - (from % cols);
  const dy = Math.floor(to / cols) - Math.floor(from / cols);
  const vertical = dy < 0 ? "nord" : dy > 0 ? "sud" : "";
  const horizontal = dx > 0 ? "est" : dx < 0 ? "ovest" : "";
  return (vertical && horizontal ? `${vertical}-${horizontal}` : vertical || horizontal) as Direction;
}

function createTownMap(random: () => number): TownMap {
  const { cols, rows } = MAP_SIZE;
  const cells = shuffle(
    Array.from({ length: cols * rows }, (_, index) => index),
    random,
  ).slice(0, 5);
  const places = shuffle(PLACE_IDS, random).slice(0, 5);
  return { cols, rows, places: cells.map((cell, index) => ({ cell, place: places[index] })) };
}

function placeChoices(
  answer: PlaceId,
  candidates: readonly PlaceId[],
  fallback: readonly PlaceId[],
  random: () => number,
): Choice[] {
  const wrong = fill(answer, [candidates, fallback], random) as PlaceId[];
  return shuffle([answer, ...wrong], random).map((place) => ({
    id: place,
    label: PLACES[place].label,
    image: PLACES[place].image,
  }));
}

/** Le direzioni da proporre: le due vicine sulla rosa dei venti e l'opposta. */
function directionChoices(answer: Direction, random: () => number): Choice[] {
  const index = DIRECTIONS.indexOf(answer);
  const near = [DIRECTIONS[(index + 1) % 8], DIRECTIONS[(index + 7) % 8], DIRECTIONS[(index + 4) % 8]];
  return shuffle([answer, ...fill(answer, [near], random)], random).map((direction) => ({
    id: direction,
    label: DIRECTION_NAMES[direction as Direction],
  }));
}

export type MapKind = "what-is" | "which-direction" | "walk";

export function mapQuestion(kind: MapKind, index: number, random: () => number): Question {
  for (let attempt = 0; attempt < 100; attempt++) {
    const map = createTownMap(random);
    const { cols } = map;
    const pairs = map.places.flatMap((a) => map.places.filter((b) => b !== a).map((b) => ({ a, b })));
    const id = `mappa-${kind}-${index}-${attempt}`;

    if (kind === "what-is") {
      // Un luogo sulla stessa riga o colonna, l'unico in quella direzione.
      const straight = pairs.filter(({ a, b }) => {
        const direction = directionBetween(a.cell, b.cell, cols);
        if (direction.includes("-")) return false;
        return !map.places.some(
          (other) => other !== a && other !== b && directionBetween(a.cell, other.cell, cols) === direction,
        );
      });
      if (straight.length === 0) continue;
      const { a, b } = pick(straight, random);
      const direction = directionBetween(a.cell, b.cell, cols);
      // Niente alternative che stanno "un po'" in quella direzione (per esempio a Nord-Est se chiediamo il Nord).
      const fair = map.places
        .filter((other) => other !== a && other !== b && !directionBetween(a.cell, other.cell, cols).includes(direction))
        .map((other) => other.place);
      const offMap = PLACE_IDS.filter((place) => !map.places.some((other) => other.place === place));
      return {
        id,
        entryId: kind,
        prompt: `Che cosa c'è a ${DIRECTION_NAMES[direction]} ${PLACES[a.place].of}?`,
        hint: `Parti ${PLACES[a.place].from} e guarda ${DIRECTION_WHERE[direction]}.`,
        visual: { kind: "map", map, from: a.cell },
        options: placeChoices(b.place, fair, offMap, random),
        answer: b.place,
        imageChoices: true,
        note: `${capitalize(DIRECTION_WITH_ARTICLE[direction])} è ${DIRECTION_WHERE[direction]}: partendo ${PLACES[a.place].from} trovi ${PLACES[b.place].label}.`,
      };
    }

    if (kind === "which-direction") {
      const { a, b } = pick(pairs, random);
      const direction = directionBetween(a.cell, b.cell, cols);
      const [vertical, horizontal] = direction.split("-");
      return {
        id,
        entryId: kind,
        prompt: `In che direzione è ${PLACES[b.place].label}, se parti ${PLACES[a.place].from}?`,
        hint: horizontal ? "Può essere una direzione di mezzo, come Nord-Est." : undefined,
        visual: { kind: "map", map, from: a.cell },
        options: directionChoices(direction, random),
        answer: direction,
        note: horizontal
          ? `${capitalize(PLACES[b.place].label)} è ${DIRECTION_WHERE[direction]}, cioè a ${DIRECTION_NAMES[direction]}: a metà tra ${DIRECTION_WITH_ARTICLE[vertical]} e ${DIRECTION_WITH_ARTICLE[horizontal]}.`
          : `${capitalize(PLACES[b.place].label)} è ${DIRECTION_WHERE[direction]}, cioè a ${DIRECTION_NAMES[direction]}.`,
      };
    }

    // "walk": due tratti, uno in orizzontale e uno in verticale, che finiscono su un luogo.
    const walks = pairs.filter(({ a, b }) => {
      const dx = (b.cell % cols) - (a.cell % cols);
      const dy = Math.floor(b.cell / cols) - Math.floor(a.cell / cols);
      return dx !== 0 && dy !== 0;
    });
    if (walks.length === 0) continue;
    const { a, b } = pick(walks, random);
    const dx = (b.cell % cols) - (a.cell % cols);
    const dy = Math.floor(b.cell / cols) - Math.floor(a.cell / cols);
    const steps = (count: number) => `${Math.abs(count)} ${Math.abs(count) === 1 ? "passo" : "passi"}`;
    const across = `${steps(dx)} verso ${DIRECTION_NAMES[dx > 0 ? "est" : "ovest"]}`;
    const along = `${steps(dy)} verso ${DIRECTION_NAMES[dy < 0 ? "nord" : "sud"]}`;
    const legs = random() < 0.5 ? [across, along] : [along, across];
    const others = map.places.filter((other) => other !== a && other !== b).map((other) => other.place);
    return {
      id,
      entryId: kind,
      prompt: `Parti ${PLACES[a.place].from}: fai ${legs[0]}, poi ${legs[1]}. Dove arrivi?`,
      hint: "Un passo è un quadretto. Il Nord è in alto, l'Est a destra.",
      visual: { kind: "map", map, from: a.cell },
      options: placeChoices(
        b.place,
        others,
        PLACE_IDS.filter((place) => place !== a.place),
        random,
      ),
      answer: b.place,
      imageChoices: true,
      note: `Partendo ${PLACES[a.place].from}: ${legs[0]} e poi ${legs[1]}. Arrivi ${PLACES[b.place].to}.`,
    };
  }
  throw new Error("Impossibile creare la mappa");
}

/* Il round ---------------------------------------------------------- */

export function createRound(gameId: GeographyGameId, options: RoundOptions = {}, previous?: Round, random = Math.random): Round {
  if (!getGame(gameId)) throw new Error("Unknown game");
  const requested = Math.floor(options.length ?? 6);
  const roundId = `round-${Date.now()}-${Math.random().toString(36).slice(2, 8)}`;

  if (gameId === "mappa") {
    const length = Math.min(Math.max(requested, 1), 20);
    const kinds = shuffle<MapKind>(["what-is", "which-direction", "walk"], random);
    return {
      id: roundId,
      gameId,
      selection: [],
      roundLength: length,
      questions: Array.from({ length }, (_, index) => mapQuestion(kinds[index % kinds.length], index, random)),
      answers: [],
    };
  }

  const allIds = setupEntries(gameId).map((entry) => entry.id);
  const wanted = options.entries ? new Set(options.entries) : null;
  const chosen = wanted ? allIds.filter((id) => wanted.has(id)) : allIds;
  const pool = chosen.length > 0 ? chosen : allIds;
  const length = Math.min(Math.max(requested, 1), pool.length);
  const ids = shuffle(pool, random).slice(0, length);
  if (ids.length > 1 && previous?.questions[0]?.entryId === ids[0]) [ids[0], ids[1]] = [ids[1], ids[0]];

  let questions: Question[];
  if (gameId === "bandiere") {
    const poolCountries = pool.map((id) => countryById.get(id)!);
    questions = ids.map((id, index) => {
      const country = countryById.get(id)!;
      return flagQuestion(country, pickFlagMode(country, random), poolCountries, index, random);
    });
  } else {
    const entries = gameEntries(gameId);
    questions = ids.map((id, index) =>
      entryQuestion(
        entries,
        entries.find((entry) => entry.id === id)!,
        index,
        random,
      ),
    );
  }

  return { id: roundId, gameId, selection: pool, roundLength: length, questions, answers: [] };
}

export function scoreRound(answers: readonly Answer[]): number {
  return answers.filter((answer) => answer.correct).length;
}

export function choiceLabel(question: Question, id: string): string {
  return question.options.find((option) => option.id === id)?.label ?? id;
}
