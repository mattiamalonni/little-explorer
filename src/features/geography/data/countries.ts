export const CONTINENTS = ["Europa", "Asia", "Africa", "America", "Oceania", "Antartide"] as const;
export type Continent = (typeof CONTINENTS)[number];

export type Country = {
  /** Anche il nome del file della bandiera in `public/illustrations`. */
  id: string;
  name: string;
  /** Il nome con la preposizione giusta: "dell'Italia", "del Canada", "dei Paesi Bassi", "di Cuba". */
  of: string;
  capital: string;
  continent: Continent;
  /** Un indizio per riconoscere il paese. */
  hint?: string;
  /** Una curiosità aggiunta alla spiegazione. */
  note?: string;
  /** Bandiere che si somigliano: sono le prime alternative proposte. */
  similar?: readonly string[];
  /** Il paese sta su due continenti: niente domanda sul continente. */
  transcontinental?: boolean;
};

function country(
  id: string,
  name: string,
  of: string,
  capital: string,
  continent: Continent,
  details: Pick<Country, "hint" | "note" | "similar" | "transcontinental"> = {},
): Country {
  return { id, name, of, capital, continent, ...details };
}

export const countries: Country[] = [
  // Europa
  country("italy", "Italia", "dell'Italia", "Roma", "Europa", {
    hint: "È il nostro paese: verde, bianco e rosso.",
    note: "Si chiama il Tricolore.",
    similar: ["ireland", "mexico", "hungary"],
  }),
  country("france", "Francia", "della Francia", "Parigi", "Europa", {
    hint: "Lì c'è la Torre Eiffel.",
    similar: ["netherlands", "russia", "italy"],
  }),
  country("spain", "Spagna", "della Spagna", "Madrid", "Europa", {
    hint: "Lì si balla il flamenco.",
    similar: ["portugal", "romania", "germany"],
  }),
  country("germany", "Germania", "della Germania", "Berlino", "Europa", {
    hint: "È nera, rossa e gialla.",
    similar: ["belgium", "spain", "austria"],
  }),
  country("united-kingdom", "Regno Unito", "del Regno Unito", "Londra", "Europa", {
    hint: "Lì c'è il Big Ben.",
    note: "Unisce Inghilterra, Scozia, Galles e Irlanda del Nord.",
    similar: ["australia", "new-zealand", "iceland"],
  }),
  country("switzerland", "Svizzera", "della Svizzera", "Berna", "Europa", {
    hint: "È vicina all'Italia, tra le Alpi.",
    note: "La sua bandiera è quadrata.",
    similar: ["denmark", "austria", "malta"],
  }),
  country("greece", "Grecia", "della Grecia", "Atene", "Europa", {
    hint: "Ha strisce bianche e blu, come il mare.",
    note: "Ha nove strisce.",
    similar: ["uruguay", "finland", "argentina"],
  }),
  country("portugal", "Portogallo", "del Portogallo", "Lisbona", "Europa", {
    hint: "È vicino alla Spagna, sull'oceano.",
    similar: ["spain", "morocco", "italy"],
  }),
  country("austria", "Austria", "dell'Austria", "Vienna", "Europa", {
    hint: "È rossa e bianca, a nord dell'Italia.",
    similar: ["poland", "indonesia", "switzerland"],
  }),
  country("ireland", "Irlanda", "dell'Irlanda", "Dublino", "Europa", {
    hint: "È verde, bianca e arancione.",
    note: "Sembra quella dell'Italia, ma con l'arancione al posto del rosso.",
    similar: ["italy", "india", "hungary"],
  }),
  country("netherlands", "Paesi Bassi", "dei Paesi Bassi", "Amsterdam", "Europa", {
    hint: "È la terra dei tulipani e dei mulini a vento.",
    similar: ["russia", "france", "croatia"],
  }),
  country("belgium", "Belgio", "del Belgio", "Bruxelles", "Europa", {
    hint: "È famoso per la cioccolata e le patatine.",
    note: "Sembra quella della Germania, ma con le strisce in piedi.",
    similar: ["germany", "romania", "france"],
  }),
  country("sweden", "Svezia", "della Svezia", "Stoccolma", "Europa", {
    hint: "È blu con una croce gialla.",
    similar: ["finland", "norway", "denmark"],
  }),
  country("norway", "Norvegia", "della Norvegia", "Oslo", "Europa", {
    hint: "È la terra dei fiordi.",
    similar: ["denmark", "iceland", "sweden"],
  }),
  country("denmark", "Danimarca", "della Danimarca", "Copenaghen", "Europa", {
    hint: "Lì sono nati i mattoncini da costruzione più famosi.",
    note: "È tra le bandiere più antiche del mondo.",
    similar: ["norway", "switzerland", "finland"],
  }),
  country("finland", "Finlandia", "della Finlandia", "Helsinki", "Europa", {
    hint: "È bianca come la neve, con una croce blu.",
    similar: ["sweden", "iceland", "greece"],
  }),
  country("iceland", "Islanda", "dell'Islanda", "Reykjavík", "Europa", {
    hint: "È un'isola di ghiaccio e vulcani.",
    similar: ["norway", "finland", "united-kingdom"],
  }),
  country("poland", "Polonia", "della Polonia", "Varsavia", "Europa", {
    hint: "È bianca sopra e rossa sotto.",
    note: "L'Indonesia ha gli stessi colori, ma al contrario.",
    similar: ["indonesia", "austria", "malta"],
  }),
  country("czechia", "Repubblica Ceca", "della Repubblica Ceca", "Praga", "Europa", {
    hint: "Ha un triangolo blu a sinistra.",
    similar: ["philippines", "poland", "cuba"],
  }),
  country("hungary", "Ungheria", "dell'Ungheria", "Budapest", "Europa", {
    hint: "Ha i colori dell'Italia, ma a strisce sdraiate.",
    similar: ["italy", "ireland", "nigeria"],
  }),
  country("romania", "Romania", "della Romania", "Bucarest", "Europa", {
    hint: "È blu, gialla e rossa.",
    similar: ["belgium", "colombia", "spain"],
  }),
  country("croatia", "Croazia", "della Croazia", "Zagabria", "Europa", {
    hint: "Al centro c'è uno scudo a scacchi.",
    similar: ["slovenia", "netherlands", "russia"],
  }),
  country("slovenia", "Slovenia", "della Slovenia", "Lubiana", "Europa", {
    hint: "Confina con l'Italia, vicino a Trieste.",
    similar: ["croatia", "russia", "netherlands"],
  }),
  country("albania", "Albania", "dell'Albania", "Tirana", "Europa", {
    hint: "Ha un'aquila nera con due teste.",
    similar: ["turkey", "tunisia", "malta"],
  }),
  country("ukraine", "Ucraina", "dell'Ucraina", "Kiev", "Europa", {
    hint: "È azzurra come il cielo e gialla come il grano.",
    similar: ["sweden", "romania", "colombia"],
  }),
  country("russia", "Russia", "della Russia", "Mosca", "Europa", {
    hint: "È il paese più grande del mondo.",
    note: "La Russia è in Europa e in Asia.",
    similar: ["netherlands", "slovenia", "france"],
    transcontinental: true,
  }),
  country("san-marino", "San Marino", "di San Marino", "San Marino", "Europa", {
    hint: "È un piccolo stato dentro l'Italia.",
    similar: ["vatican-city", "poland", "argentina"],
  }),
  country("vatican-city", "Città del Vaticano", "della Città del Vaticano", "Città del Vaticano", "Europa", {
    hint: "È lo stato più piccolo del mondo, dentro Roma.",
    note: "Lì vive il Papa.",
    similar: ["san-marino", "malta", "ukraine"],
  }),
  country("malta", "Malta", "di Malta", "La Valletta", "Europa", {
    hint: "È un'isola a sud della Sicilia.",
    similar: ["poland", "switzerland", "san-marino"],
  }),
  // Asia
  country("japan", "Giappone", "del Giappone", "Tokyo", "Asia", {
    hint: "C'è un grande sole rosso.",
    note: "Il Giappone è chiamato il paese del Sol Levante.",
    similar: ["south-korea", "switzerland", "poland"],
  }),
  country("china", "Cina", "della Cina", "Pechino", "Asia", {
    hint: "Lì c'è la Grande Muraglia.",
    similar: ["vietnam", "morocco", "turkey"],
  }),
  country("india", "India", "dell'India", "Nuova Delhi", "Asia", {
    hint: "C'è una ruota blu al centro.",
    similar: ["ireland", "nepal", "thailand"],
  }),
  country("south-korea", "Corea del Sud", "della Corea del Sud", "Seul", "Asia", {
    hint: "Al centro c'è un cerchio rosso e blu.",
    similar: ["japan", "nepal", "mongolia"],
  }),
  country("mongolia", "Mongolia", "della Mongolia", "Ulan Bator", "Asia", {
    hint: "È la terra delle grandi praterie e dei nomadi.",
    similar: ["romania", "south-korea", "nepal"],
  }),
  country("thailand", "Thailandia", "della Thailandia", "Bangkok", "Asia", {
    hint: "Ha strisce rosse, bianche e una blu larga.",
    similar: ["vietnam", "philippines", "indonesia"],
  }),
  country("vietnam", "Vietnam", "del Vietnam", "Hanoi", "Asia", {
    hint: "È rossa con una stella gialla al centro.",
    similar: ["china", "morocco", "turkey"],
  }),
  country("indonesia", "Indonesia", "dell'Indonesia", "Giacarta", "Asia", {
    hint: "È fatta di migliaia di isole.",
    note: "È rossa sopra e bianca sotto, al contrario della Polonia.",
    similar: ["poland", "japan", "thailand"],
  }),
  country("philippines", "Filippine", "delle Filippine", "Manila", "Asia", {
    hint: "Ha un sole e tre stelle in un triangolo bianco.",
    similar: ["czechia", "thailand", "cuba"],
  }),
  country("nepal", "Nepal", "del Nepal", "Katmandu", "Asia", {
    hint: "Lì c'è l'Everest, la montagna più alta del mondo.",
    note: "È l'unica bandiera al mondo che non è un rettangolo.",
    similar: ["india", "mongolia", "south-korea"],
  }),
  country("turkey", "Turchia", "della Turchia", "Ankara", "Asia", {
    hint: "È rossa con una luna e una stella bianche.",
    note: "La Turchia è in Asia e, per un piccolo pezzo, in Europa.",
    similar: ["tunisia", "vietnam", "china"],
    transcontinental: true,
  }),
  // Africa
  country("egypt", "Egitto", "dell'Egitto", "Il Cairo", "Africa", {
    hint: "Lì ci sono le piramidi.",
    similar: ["tunisia", "morocco", "kenya"],
  }),
  country("morocco", "Marocco", "del Marocco", "Rabat", "Africa", {
    hint: "È rossa con una stella verde.",
    similar: ["vietnam", "tunisia", "turkey"],
  }),
  country("tunisia", "Tunisia", "della Tunisia", "Tunisi", "Africa", {
    hint: "È di fronte alla Sicilia, oltre il mare.",
    similar: ["turkey", "morocco", "egypt"],
  }),
  country("senegal", "Senegal", "del Senegal", "Dakar", "Africa", {
    hint: "È verde, gialla e rossa, con una stella verde.",
    similar: ["ghana", "ethiopia", "nigeria"],
  }),
  country("ghana", "Ghana", "del Ghana", "Accra", "Africa", {
    hint: "Ha una stella nera al centro.",
    similar: ["senegal", "ethiopia", "kenya"],
  }),
  country("nigeria", "Nigeria", "della Nigeria", "Abuja", "Africa", {
    hint: "È verde, bianca e verde.",
    similar: ["italy", "ireland", "senegal"],
  }),
  country("ethiopia", "Etiopia", "dell'Etiopia", "Addis Abeba", "Africa", {
    hint: "Al centro c'è una stella in un cerchio blu.",
    similar: ["ghana", "senegal", "south-africa"],
  }),
  country("kenya", "Kenya", "del Kenya", "Nairobi", "Africa", {
    hint: "Al centro c'è uno scudo con due lance.",
    similar: ["south-africa", "egypt", "ghana"],
  }),
  country("south-africa", "Sudafrica", "del Sudafrica", "Pretoria", "Africa", {
    hint: "Ha sei colori e una grande Y verde.",
    note: "Il Sudafrica ha tre capitali: Pretoria è una di queste.",
    similar: ["jamaica", "kenya", "ghana"],
  }),
  // America
  country("united-states", "Stati Uniti", "degli Stati Uniti", "Washington", "America", {
    hint: "Ha tante stelle e strisce.",
    note: "Le 50 stelle sono i 50 stati.",
    similar: ["chile", "cuba", "united-kingdom"],
  }),
  country("canada", "Canada", "del Canada", "Ottawa", "America", {
    hint: "C'è una foglia d'acero.",
    similar: ["peru", "switzerland", "austria"],
  }),
  country("mexico", "Messico", "del Messico", "Città del Messico", "America", {
    hint: "Al centro c'è un'aquila su un cactus.",
    note: "Ha gli stessi colori dell'Italia, ma con lo stemma al centro.",
    similar: ["italy", "ireland", "peru"],
  }),
  country("cuba", "Cuba", "di Cuba", "L'Avana", "America", {
    hint: "È un'isola del mar dei Caraibi.",
    similar: ["chile", "united-states", "czechia"],
  }),
  country("jamaica", "Giamaica", "della Giamaica", "Kingston", "America", {
    hint: "Ha una grande X gialla.",
    similar: ["south-africa", "brazil", "kenya"],
  }),
  country("colombia", "Colombia", "della Colombia", "Bogotà", "America", {
    hint: "È gialla, blu e rossa, con il giallo grande il doppio.",
    similar: ["romania", "ukraine", "peru"],
  }),
  country("peru", "Perù", "del Perù", "Lima", "America", {
    hint: "Lì ci sono le rovine di Machu Picchu.",
    similar: ["canada", "austria", "mexico"],
  }),
  country("brazil", "Brasile", "del Brasile", "Brasilia", "America", {
    hint: "Lì c'è la foresta amazzonica.",
    note: "Nel cerchio blu c'è il cielo stellato.",
    similar: ["jamaica", "argentina", "colombia"],
  }),
  country("chile", "Cile", "del Cile", "Santiago", "America", {
    hint: "È lunghissimo e stretto, lungo le Ande.",
    similar: ["cuba", "united-states", "czechia"],
  }),
  country("argentina", "Argentina", "dell'Argentina", "Buenos Aires", "America", {
    hint: "È celeste e bianca, con un sole.",
    similar: ["uruguay", "greece", "san-marino"],
  }),
  country("uruguay", "Uruguay", "dell'Uruguay", "Montevideo", "America", {
    hint: "Ha un sole e strisce bianche e azzurre.",
    similar: ["argentina", "greece", "finland"],
  }),
  // Oceania
  country("australia", "Australia", "dell'Australia", "Canberra", "Oceania", {
    hint: "Lì vivono i canguri.",
    similar: ["new-zealand", "united-kingdom", "fiji"],
  }),
  country("new-zealand", "Nuova Zelanda", "della Nuova Zelanda", "Wellington", "Oceania", {
    hint: "Ha quattro stelle rosse.",
    similar: ["australia", "fiji", "united-kingdom"],
  }),
  country("fiji", "Figi", "delle Figi", "Suva", "Oceania", {
    hint: "Sono isole nell'Oceano Pacifico.",
    similar: ["australia", "new-zealand", "united-kingdom"],
  }),
];
