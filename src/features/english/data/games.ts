import type { ReviewInfo } from "@/features/gamification/lib/review";
import { levelMap, wordDifficulty, type Level } from "../../gamification/lib/levels.ts";
export type GameId =
  | "words"
  | "colors"
  | "animals"
  | "objects"
  | "verbs"
  | "food"
  | "weather"
  | "nature"
  | "emotions"
  | "numbers"
  | "body-parts"
  | "family"
  | "classroom"
  | "phrases"
  | "prepositions"
  | "opposites"
  | "days"
  | "months"
  | "listening"
  | "be-feelings";

export type Word = {
  english: string;
  italian: string;
  image?: string;
  color?: string;
  number?: number;
  /** Testo italiano mostrato al posto dell'illustrazione nella domanda. */
  text?: string;
  /** Alternative fisse per i giochi di grammatica: con la risposta formano 4 opzioni. */
  options?: string[];
  /** Nel gioco misto "Indovina la parola", la categoria da cui viene la parola. */
  category?: GameId;
};

export type Game = {
  id: GameId;
  title: string;
  english: string;
  description: string;
  prompt: string;
  label: string;
  showItalianPrompt?: boolean;
  /** La parola non compare: si ascolta e si sceglie la figura. */
  listenOnly?: boolean;
  words: Word[];
};

const sourceGames: Game[] = [
  {
    id: "colors",
    title: "Un mondo di colori",
    english: "Colors",
    description: "Un pizzico di rosso, un salto nel blu.",
    prompt: "Trova questo colore",
    label: "Guarda e scegli",
    words: [
      { english: "Red", italian: "Rosso", color: "#ef5350" },
      { english: "Blue", italian: "Blu", color: "#387de0" },
      { english: "Yellow", italian: "Giallo", color: "#f7cf40" },
      { english: "Green", italian: "Verde", color: "#49a86c" },
      { english: "Orange", italian: "Arancione", color: "#f39338" },
      { english: "Pink", italian: "Rosa", color: "#ee91ba" },
      { english: "Purple", italian: "Viola", color: "#9a6bca" },
      { english: "White", italian: "Bianco", color: "#ffffff" },
      { english: "Black", italian: "Nero", color: "#2d3034" },
      { english: "Brown", italian: "Marrone", color: "#88512e" },
      { english: "Grey", italian: "Grigio", color: "#8c8c8c" },
      { english: "Light blue", italian: "Azzurro", color: "#9dd9f3" },
      { english: "Dark blue", italian: "Blu scuro", color: "#183473" },
      { english: "Light green", italian: "Verde chiaro", color: "#b9e9a3" },
      { english: "Dark green", italian: "Verde scuro", color: "#165438" },
      { english: "Light pink", italian: "Rosa chiaro", color: "#fbd4e4" },
      { english: "Dark red", italian: "Rosso scuro", color: "#891c30" },
      { english: "Turquoise", italian: "Turchese", color: "#30c7be" },
      { english: "Beige", italian: "Beige", color: "#dfcfac" },
      { english: "Olive", italian: "Verde oliva", color: "#80852d" },
      { english: "Lime", italian: "Verde lime", color: "#b4e326" },
      { english: "Peach", italian: "Pesca", color: "#ffc498" },
      { english: "Lavender", italian: "Lavanda", color: "#d0b9ec" },
      { english: "Coral", italian: "Corallo", color: "#fa806b" },
      { english: "Navy", italian: "Blu navy", color: "#1a237e" },
      { english: "Magenta", italian: "Magenta", color: "#d81b60" },
      { english: "Indigo", italian: "Indaco", color: "#4b0082" },
      { english: "Mint", italian: "Verde menta", color: "#98ff98" },
      { english: "Gold", italian: "Oro", color: "#d4af37" },
      { english: "Silver", italian: "Argento", color: "#c0c0c0" },
      { english: "Bronze", italian: "Bronzo", color: "#cd7f32" },
      { english: "Teal", italian: "Verde petrolio", color: "#008080" },
      { english: "Burgundy", italian: "Bordeaux", color: "#800020" },
      { english: "Cream", italian: "Crema", color: "#fffdd0" },
      { english: "Charcoal", italian: "Antracite", color: "#36454f" },
      { english: "Sky blue", italian: "Celeste", color: "#87ceeb" },
    ],
  },
  {
    id: "animals",
    title: "Amici a quattro zampe",
    english: "Animals",
    description: "Chi si nasconde nella giungla?",
    prompt: "Come si chiama in inglese?",
    label: "Scopri gli animali",
    words: [
      { english: "Cat", italian: "Gatto", image: "cat" },
      { english: "Dog", italian: "Cane", image: "dog" },
      { english: "Lion", italian: "Leone", image: "lion" },
      { english: "Elephant", italian: "Elefante", image: "elephant" },
      { english: "Rabbit", italian: "Coniglio", image: "rabbit" },
      { english: "Fish", italian: "Pesce", image: "fish" },
      { english: "Bird", italian: "Uccello", image: "bird" },
      { english: "Monkey", italian: "Scimmia", image: "monkey" },
      { english: "Horse", italian: "Cavallo", image: "horse" },
      { english: "Cow", italian: "Mucca", image: "cow" },
      { english: "Pig", italian: "Maiale", image: "pig" },
      { english: "Sheep", italian: "Pecora", image: "sheep" },
      { english: "Goat", italian: "Capra", image: "goat" },
      { english: "Chicken", italian: "Gallina", image: "chicken" },
      { english: "Duck", italian: "Anatra", image: "duck" },
      { english: "Frog", italian: "Rana", image: "frog" },
      { english: "Turtle", italian: "Tartaruga", image: "turtle" },
      { english: "Butterfly", italian: "Farfalla", image: "butterfly" },
      { english: "Bee", italian: "Ape", image: "bee" },
      { english: "Ant", italian: "Formica", image: "ant" },
      { english: "Spider", italian: "Ragno", image: "spider" },
      { english: "Snake", italian: "Serpente", image: "snake" },
      { english: "Tiger", italian: "Tigre", image: "tiger" },
      { english: "Bear", italian: "Orso", image: "bear" },
      { english: "Panda", italian: "Panda", image: "panda" },
      { english: "Koala", italian: "Koala", image: "koala" },
      { english: "Fox", italian: "Volpe", image: "fox" },
      { english: "Wolf", italian: "Lupo", image: "wolf" },
      { english: "Zebra", italian: "Zebra", image: "zebra" },
      { english: "Giraffe", italian: "Giraffa", image: "giraffe" },
      { english: "Kangaroo", italian: "Canguro", image: "kangaroo" },
      { english: "Penguin", italian: "Pinguino", image: "penguin" },
      { english: "Dolphin", italian: "Delfino", image: "dolphin" },
      { english: "Whale", italian: "Balena", image: "whale" },
      { english: "Shark", italian: "Squalo", image: "shark" },
      { english: "Octopus", italian: "Polpo", image: "octopus" },
      { english: "Crab", italian: "Granchio", image: "crab" },
      { english: "Crocodile", italian: "Coccodrillo", image: "crocodile" },
      { english: "Deer", italian: "Cervo", image: "deer" },
      { english: "Snail", italian: "Lumaca", image: "snail" },
      { english: "Hamster", italian: "Criceto", image: "hamster" },
      { english: "Mouse", italian: "Topo", image: "mouse" },
      { english: "Bat", italian: "Pipistrello", image: "bat" },
      { english: "Owl", italian: "Gufo", image: "owl" },
      { english: "Parrot", italian: "Pappagallo", image: "parrot" },
      { english: "Peacock", italian: "Pavone", image: "peacock" },
      { english: "Flamingo", italian: "Fenicottero", image: "flamingo" },
      { english: "Seal", italian: "Foca", image: "seal" },
      { english: "Otter", italian: "Lontra", image: "otter" },
      { english: "Lizard", italian: "Lucertola", image: "lizard" },
      { english: "Hedgehog", italian: "Riccio", image: "hedgehog" },
      { english: "Squirrel", italian: "Scoiattolo", image: "squirrel" },
    ],
  },
  {
    id: "objects",
    title: "Il mondo intorno a te",
    english: "Everyday things",
    description: "Piccole cose, nuove parole da scoprire.",
    prompt: "Quale figura corrisponde alla parola?",
    label: "Ascolta e trova",
    words: [
      { english: "Book", italian: "Libro", image: "book" },
      { english: "Ball", italian: "Palla", image: "ball" },
      { english: "Pencil", italian: "Matita", image: "pencil" },
      { english: "Apple", italian: "Mela", image: "apple" },
      { english: "Car", italian: "Automobile", image: "car" },
      { english: "House", italian: "Casa", image: "house" },
      { english: "Chair", italian: "Sedia", image: "chair" },
      { english: "Backpack", italian: "Zaino", image: "backpack" },
      { english: "Pen", italian: "Penna", image: "pen" },
      { english: "Ruler", italian: "Righello", image: "ruler" },
      { english: "Scissors", italian: "Forbici", image: "scissors" },
      { english: "Umbrella", italian: "Ombrello", image: "umbrella" },
      { english: "Bed", italian: "Letto", image: "bed" },
      { english: "Door", italian: "Porta", image: "door" },
      { english: "Window", italian: "Finestra", image: "window" },
      { english: "Key", italian: "Chiave", image: "key" },
      { english: "Clock", italian: "Orologio", image: "clock" },
      { english: "Phone", italian: "Telefono", image: "phone" },
      { english: "Computer", italian: "Computer", image: "computer" },
      { english: "Television", italian: "Televisione", image: "television" },
      { english: "Camera", italian: "Macchina fotografica", image: "camera" },
      { english: "Bicycle", italian: "Bicicletta", image: "bicycle" },
      { english: "Train", italian: "Treno", image: "train" },
      { english: "Bus", italian: "Autobus", image: "bus" },
      { english: "Boat", italian: "Barca", image: "boat" },
      { english: "Airplane", italian: "Aeroplano", image: "airplane" },
      { english: "Shoe", italian: "Scarpa", image: "shoe" },
      { english: "Hat", italian: "Cappello", image: "hat" },
      { english: "Socks", italian: "Calzini", image: "socks" },
      { english: "Glasses", italian: "Occhiali", image: "glasses" },
      { english: "Toothbrush", italian: "Spazzolino", image: "toothbrush" },
      { english: "Soap", italian: "Sapone", image: "soap" },
      { english: "Cup", italian: "Tazza", image: "cup" },
      { english: "Spoon", italian: "Cucchiaio", image: "spoon" },
      { english: "Fork", italian: "Forchetta", image: "fork" },
      { english: "Plate", italian: "Piatto", image: "plate" },
      { english: "Mirror", italian: "Specchio", image: "mirror" },
      { english: "Basket", italian: "Cesto", image: "basket" },
      { english: "Gift", italian: "Regalo", image: "gift" },
      { english: "Teddy bear", italian: "Orsacchiotto", image: "teddy-bear" },
      { english: "Guitar", italian: "Chitarra", image: "guitar" },
      { english: "Drum", italian: "Tamburo", image: "drum" },
      { english: "Bell", italian: "Campanella", image: "bell" },
      { english: "Map", italian: "Mappa", image: "map" },
      { english: "Calendar", italian: "Calendario", image: "calendar" },
      { english: "Newspaper", italian: "Giornale", image: "newspaper" },
      { english: "Envelope", italian: "Busta", image: "envelope" },
      { english: "Flashlight", italian: "Torcia", image: "flashlight" },
    ],
  },
  {
    id: "verbs",
    title: "Pronti, partenza... go!",
    english: "Action words",
    description: "Corri, salta e fai volare le parole.",
    prompt: "Come si dice in inglese?",
    label: "Parole in movimento",
    showItalianPrompt: true,
    words: [
      { english: "Run", italian: "Correre", image: "run" },
      { english: "Swim", italian: "Nuotare", image: "swim" },
      { english: "Eat", italian: "Mangiare", image: "eat" },
      { english: "Drink", italian: "Bere", image: "drink" },
      { english: "Sleep", italian: "Dormire", image: "sleep" },
      { english: "Read", italian: "Leggere", image: "read" },
      { english: "Sing", italian: "Cantare", image: "sing" },
      { english: "Dance", italian: "Ballare", image: "dance" },
      { english: "Write", italian: "Scrivere", image: "write" },
      { english: "Draw", italian: "Disegnare", image: "draw" },
      { english: "Walk", italian: "Camminare", image: "walk" },
      { english: "Jump", italian: "Saltare", image: "kangaroo" },
      { english: "Fly", italian: "Volare", image: "fly" },
      { english: "Listen", italian: "Ascoltare", image: "listen" },
      { english: "Look", italian: "Guardare", image: "look" },
      { english: "Speak", italian: "Parlare", image: "speak" },
      { english: "Laugh", italian: "Ridere", image: "laugh" },
      { english: "Cry", italian: "Piangere", image: "cry" },
      { english: "Cook", italian: "Cucinare", image: "cook" },
      { english: "Wash", italian: "Lavare", image: "soap" },
      { english: "Open", italian: "Aprire", image: "open" },
      { english: "Close", italian: "Chiudere", image: "close" },
      { english: "Play", italian: "Giocare", image: "teddy-bear" },
      { english: "Ride", italian: "Andare in bicicletta", image: "ride" },
      { english: "Climb", italian: "Arrampicarsi", image: "climb" },
      { english: "Skate", italian: "Pattinare", image: "skate" },
      { english: "Paint", italian: "Dipingere", image: "paint" },
      { english: "Cut", italian: "Tagliare", image: "scissors" },
      { english: "Push", italian: "Spingere", image: "push" },
      { english: "Pull", italian: "Tirare", image: "pull" },
      { english: "Throw", italian: "Lanciare", image: "throw" },
      { english: "Catch", italian: "Afferrare", image: "catch" },
      { english: "Clap", italian: "Battere le mani", image: "clap" },
      { english: "Help", italian: "Aiutare", image: "help" },
      { english: "Carry", italian: "Trasportare", image: "carry" },
      { english: "Build", italian: "Costruire", image: "build" },
      { english: "Think", italian: "Pensare", image: "think" },
      { english: "Smile", italian: "Sorridere", image: "smile" },
      { english: "Point", italian: "Indicare", image: "point" },
      { english: "Kiss", italian: "Baciare", image: "kiss" },
    ],
  },
  {
    id: "food",
    title: "Parole da assaggiare",
    english: "Food",
    description: "Frutta, verdura e un pizzico di golosit\u00e0.",
    prompt: "Trova questo cibo",
    label: "Ascolta e trova",
    words: [
      { english: "Apple", italian: "Mela", image: "apple" },
      { english: "Banana", italian: "Banana", image: "banana" },
      { english: "Pear", italian: "Pera", image: "pear" },
      { english: "Orange", italian: "Arancia", image: "orange" },
      { english: "Strawberry", italian: "Fragola", image: "strawberry" },
      { english: "Grapes", italian: "Uva", image: "grapes" },
      { english: "Watermelon", italian: "Anguria", image: "watermelon" },
      { english: "Cherries", italian: "Ciliegie", image: "cherries" },
      { english: "Peach", italian: "Pesca", image: "peach" },
      { english: "Pineapple", italian: "Ananas", image: "pineapple" },
      { english: "Lemon", italian: "Limone", image: "lemon" },
      { english: "Kiwi", italian: "Kiwi", image: "kiwi" },
      { english: "Tomato", italian: "Pomodoro", image: "tomato" },
      { english: "Carrot", italian: "Carota", image: "carrot" },
      { english: "Broccoli", italian: "Broccoli", image: "broccoli" },
      { english: "Potato", italian: "Patata", image: "potato" },
      { english: "Corn", italian: "Mais", image: "corn" },
      { english: "Cucumber", italian: "Cetriolo", image: "cucumber" },
      { english: "Bread", italian: "Pane", image: "bread" },
      { english: "Cheese", italian: "Formaggio", image: "cheese" },
      { english: "Egg", italian: "Uovo", image: "egg" },
      { english: "Rice", italian: "Riso", image: "rice" },
      { english: "Pasta", italian: "Pasta", image: "pasta" },
      { english: "Pizza", italian: "Pizza", image: "pizza" },
      { english: "Sandwich", italian: "Panino", image: "sandwich" },
      { english: "Salad", italian: "Insalata", image: "salad" },
      { english: "Cake", italian: "Torta", image: "cake" },
      { english: "Ice cream", italian: "Gelato", image: "ice-cream" },
      { english: "Cookie", italian: "Biscotto", image: "cookie" },
      { english: "Chocolate", italian: "Cioccolato", image: "chocolate" },
      { english: "Honey", italian: "Miele", image: "honey" },
      { english: "Milk", italian: "Latte", image: "milk" },
      { english: "Blueberries", italian: "Mirtilli", image: "blueberries" },
      { english: "Mango", italian: "Mango", image: "mango" },
      { english: "Avocado", italian: "Avocado", image: "avocado" },
      { english: "Coconut", italian: "Noce di cocco", image: "coconut" },
      { english: "Melon", italian: "Melone", image: "melon" },
      { english: "Mushroom", italian: "Fungo", image: "mushroom" },
      { english: "Bell pepper", italian: "Peperone", image: "bell-pepper" },
      { english: "Garlic", italian: "Aglio", image: "garlic" },
      { english: "Onion", italian: "Cipolla", image: "onion" },
      { english: "Peas", italian: "Piselli", image: "peas" },
      { english: "Olive", italian: "Oliva", image: "olive" },
      { english: "Butter", italian: "Burro", image: "butter" },
      { english: "Pancakes", italian: "Pancake", image: "pancakes" },
      { english: "Popcorn", italian: "Popcorn", image: "popcorn" },
      { english: "Candy", italian: "Caramella", image: "candy" },
      { english: "Pretzel", italian: "Brezel", image: "pretzel" },
    ],
  },
  {
    id: "weather",
    title: "Che tempo fa?",
    english: "Weather",
    description: "Sole, pioggia e altre sorprese del cielo.",
    prompt: "Come si dice in inglese?",
    label: "Guarda il cielo",
    showItalianPrompt: true,
    words: [
      { english: "Sunny", italian: "Soleggiato", image: "sunny" },
      { english: "Rainy", italian: "Piovoso", image: "rainy" },
      { english: "Cloudy", italian: "Nuvoloso", image: "cloudy" },
      { english: "Windy", italian: "Ventoso", image: "windy" },
      { english: "Snowy", italian: "Nevoso", image: "snowy" },
      { english: "Stormy", italian: "Tempestoso", image: "stormy" },
      { english: "Foggy", italian: "Nebuloso", image: "foggy" },
      { english: "Hot", italian: "Caldo", image: "hot" },
      { english: "Cold", italian: "Freddo", image: "cold" },
      { english: "Warm", italian: "Tiepido", image: "warm" },
      { english: "Cool", italian: "Fresco", image: "cool" },
      { english: "Sun", italian: "Sole", image: "sun" },
      { english: "Cloud", italian: "Nuvola", image: "cloudy" },
      { english: "Rain", italian: "Pioggia", image: "rainy" },
      { english: "Snow", italian: "Neve", image: "snow" },
      { english: "Wind", italian: "Vento", image: "wind" },
      { english: "Storm", italian: "Tempesta", image: "stormy" },
      { english: "Rainbow", italian: "Arcobaleno", image: "rainbow" },
      { english: "Thunder", italian: "Tuono", image: "thunder" },
      { english: "Lightning", italian: "Fulmine", image: "lightning" },
      { english: "Breeze", italian: "Brezza", image: "breeze" },
      { english: "Drizzle", italian: "Pioggerella", image: "drizzle" },
      { english: "Frost", italian: "Brina", image: "frost" },
      { english: "Drought", italian: "Siccità", image: "drought" },
    ],
  },
  {
    id: "nature",
    title: "Piccoli esploratori",
    english: "Nature",
    description: "Esplora la natura, dalla foglia alla montagna.",
    prompt: "Come si chiama in inglese?",
    label: "Scopri la natura",
    showItalianPrompt: true,
    words: [
      { english: "Tree", italian: "Albero", image: "tree" },
      { english: "Flower", italian: "Fiore", image: "flower" },
      { english: "Leaf", italian: "Foglia", image: "leaf" },
      { english: "Grass", italian: "Erba", image: "grass" },
      { english: "Mountain", italian: "Montagna", image: "mountain" },
      { english: "River", italian: "Fiume", image: "river" },
      { english: "Lake", italian: "Lago", image: "lake" },
      { english: "Sea", italian: "Mare", image: "sea" },
      { english: "Island", italian: "Isola", image: "island" },
      { english: "Forest", italian: "Foresta", image: "forest" },
      { english: "Desert", italian: "Deserto", image: "desert" },
      { english: "Sky", italian: "Cielo", image: "sky" },
      { english: "Moon", italian: "Luna", image: "moon" },
      { english: "Star", italian: "Stella", image: "star" },
      { english: "Rock", italian: "Roccia", image: "rock" },
      { english: "Sand", italian: "Sabbia", image: "sand" },
      { english: "Fire", italian: "Fuoco", image: "fire" },
      { english: "Water", italian: "Acqua", image: "water" },
      { english: "Plant", italian: "Pianta", image: "plant" },
      { english: "Seed", italian: "Seme", image: "seed" },
      { english: "Bush", italian: "Cespuglio", image: "bush" },
      { english: "Waterfall", italian: "Cascata", image: "waterfall" },
      { english: "Ocean", italian: "Oceano", image: "sea" },
      { english: "Cave", italian: "Grotta", image: "cave" },
    ],
  },
  {
    id: "emotions",
    title: "Come ti senti?",
    english: "Feelings",
    description: "Un sorriso, una sorpresa, un pizzico di coraggio.",
    prompt: "Quale faccia corrisponde?",
    label: "Ascolta e senti",
    words: [
      { english: "Happy", italian: "Felice", image: "smile" },
      { english: "Sad", italian: "Triste", image: "sad" },
      { english: "Angry", italian: "Arrabbiato", image: "angry" },
      { english: "Scared", italian: "Spaventato", image: "scared" },
      { english: "Surprised", italian: "Sorpreso", image: "surprised" },
      { english: "Excited", italian: "Entusiasta", image: "excited" },
      { english: "Calm", italian: "Calmo", image: "calm" },
      { english: "Proud", italian: "Orgoglioso", image: "proud" },
      { english: "Curious", italian: "Curioso", image: "think" },
      { english: "Silly", italian: "Buffo", image: "silly" },
      { english: "Worried", italian: "Preoccupato", image: "worried" },
      { english: "Confused", italian: "Confuso", image: "confused" },
      { english: "Grumpy", italian: "Scontroso", image: "grumpy" },
      { english: "Shy", italian: "Timido", image: "shy" },
      { english: "Bored", italian: "Annoiato", image: "bored" },
      { english: "Loved", italian: "Amato", image: "loved" },
      { english: "Sleepy", italian: "Assonnato", image: "sleep" },
      { english: "Tired", italian: "Stanco", image: "tired" },
      { english: "Hungry", italian: "Affamato", image: "hungry" },
      { english: "Thirsty", italian: "Assetato", image: "drink" },
      { english: "Hot", italian: "Caldo", image: "hot" },
      { english: "Cold", italian: "Freddo", image: "cold" },
      { english: "Kind", italian: "Gentile", image: "kiss" },
    ],
  },
  {
    id: "numbers",
    title: "Uno, due... one, two!",
    english: "Numbers",
    description: "Una scoperta dopo l'altra, da zero a trenta.",
    prompt: "Come si dice questo numero?",
    label: "Conta e scegli",
    words: [
      { english: "Zero", italian: "Zero", number: 0 },
      { english: "One", italian: "Uno", number: 1 },
      { english: "Two", italian: "Due", number: 2 },
      { english: "Three", italian: "Tre", number: 3 },
      { english: "Four", italian: "Quattro", number: 4 },
      { english: "Five", italian: "Cinque", number: 5 },
      { english: "Six", italian: "Sei", number: 6 },
      { english: "Seven", italian: "Sette", number: 7 },
      { english: "Eight", italian: "Otto", number: 8 },
      { english: "Nine", italian: "Nove", number: 9 },
      { english: "Ten", italian: "Dieci", number: 10 },
      { english: "Eleven", italian: "Undici", number: 11 },
      { english: "Twelve", italian: "Dodici", number: 12 },
      { english: "Thirteen", italian: "Tredici", number: 13 },
      { english: "Fourteen", italian: "Quattordici", number: 14 },
      { english: "Fifteen", italian: "Quindici", number: 15 },
      { english: "Sixteen", italian: "Sedici", number: 16 },
      { english: "Seventeen", italian: "Diciassette", number: 17 },
      { english: "Eighteen", italian: "Diciotto", number: 18 },
      { english: "Nineteen", italian: "Diciannove", number: 19 },
      { english: "Twenty", italian: "Venti", number: 20 },
      { english: "Twenty-one", italian: "Ventuno", number: 21 },
      { english: "Twenty-two", italian: "Ventidue", number: 22 },
      { english: "Twenty-three", italian: "Ventitré", number: 23 },
      { english: "Twenty-four", italian: "Ventiquattro", number: 24 },
      { english: "Twenty-five", italian: "Venticinque", number: 25 },
      { english: "Twenty-six", italian: "Ventisei", number: 26 },
      { english: "Twenty-seven", italian: "Ventisette", number: 27 },
      { english: "Twenty-eight", italian: "Ventotto", number: 28 },
      { english: "Twenty-nine", italian: "Ventinove", number: 29 },
      { english: "Thirty", italian: "Trenta", number: 30 },
    ],
  },
  {
    id: "body-parts",
    title: "Testa, spalle, ginocchia!",
    english: "Body parts",
    description: "Dalla testa ai piedi, impariamo a conoscerci.",
    prompt: "Quale parte del corpo è?",
    label: "Guarda e impara",
    showItalianPrompt: true,
    words: [
      { english: "Head", italian: "Testa", image: "head" },
      { english: "Hand", italian: "Mano", image: "fist" },
      { english: "Foot", italian: "Piede", image: "foot" },
      { english: "Eye", italian: "Occhio", image: "eye" },
      { english: "Ear", italian: "Orecchio", image: "listen" },
      { english: "Nose", italian: "Naso", image: "nose" },
      { english: "Mouth", italian: "Bocca", image: "mouth" },
      { english: "Arm", italian: "Braccio", image: "flexed-biceps" },
      { english: "Leg", italian: "Gamba", image: "leg" },
      { english: "Finger", italian: "Dito", image: "point" },
      { english: "Hair", italian: "Capelli", image: "hair" },
      { english: "Tooth", italian: "Dente", image: "tooth" },
    ],
  },
  {
    id: "family",
    title: "La mia famiglia",
    english: "Family",
    description: "Mamma, papà e tutte le persone che ami.",
    prompt: "Chi è in famiglia?",
    label: "Guarda e impara",
    showItalianPrompt: true,
    words: [
      { english: "Mother", italian: "Madre", image: "mother" },
      { english: "Father", italian: "Padre", image: "father" },
      { english: "Sister", italian: "Sorella", image: "sister" },
      { english: "Brother", italian: "Fratello", image: "brother" },
      { english: "Grandmother", italian: "Nonna", image: "grandmother" },
      { english: "Grandfather", italian: "Nonno", image: "grandpa" },
      { english: "Baby", italian: "Bebè", image: "baby" },
      { english: "Family", italian: "Famiglia", image: "family" },
    ],
  },
  {
    id: "classroom",
    title: "Nella classe",
    english: "Classroom",
    description: "Matite, quaderni e tante cose da scoprire.",
    prompt: "Che cosa c'è in classe?",
    label: "Guarda e impara",
    showItalianPrompt: true,
    words: [
      { english: "Book", italian: "Libro", image: "book" },
      { english: "Pencil", italian: "Matita", image: "pencil" },
      { english: "Pen", italian: "Penna", image: "pen" },
      { english: "Ruler", italian: "Righello", image: "ruler" },
      { english: "Chair", italian: "Sedia", image: "chair" },
      { english: "Backpack", italian: "Zaino", image: "backpack" },
      { english: "Blackboard", italian: "Lavagna", image: "blackboard" },
      { english: "Notebook", italian: "Quaderno", image: "notebook" },
      { english: "School", italian: "Scuola", image: "school" },
      { english: "Calculator", italian: "Calcolatrice", image: "calculator" },
    ],
  },
  {
    id: "phrases",
    title: "Parole magiche",
    english: "Useful phrases",
    description: "Ciao, grazie, per favore… piccole frasi, grandi sorrisi.",
    prompt: "Quale frase in inglese?",
    label: "Ascolta e scegli",
    words: [
      { english: "Hello", italian: "Ciao!", text: "Ciao!" },
      { english: "Goodbye", italian: "Arrivederci!", text: "Arrivederci!" },
      { english: "Thank you", italian: "Grazie!", text: "Grazie!" },
      { english: "Please", italian: "Per favore", text: "Per favore" },
      { english: "Sorry", italian: "Mi dispiace", text: "Mi dispiace" },
      { english: "Good morning", italian: "Buongiorno!", text: "Buongiorno!" },
      { english: "Good night", italian: "Buonanotte!", text: "Buonanotte!" },
      { english: "How are you?", italian: "Come stai?", text: "Come stai?" },
      { english: "See you soon", italian: "A presto!", text: "A presto!" },
      { english: "Well done", italian: "Bravissimo!", text: "Bravissimo!" },
    ],
  },
  {
    id: "prepositions",
    title: "Dov'è la palla?",
    english: "Prepositions",
    description: "Dentro, sopra, sotto… la palla si muove!",
    prompt: "Dov'è la palla?",
    label: "Guarda e scegli",
    words: [
      { english: "In", italian: "Dentro", image: "ball-in-box" },
      { english: "On", italian: "Sopra", image: "ball-on-box" },
      { english: "Under", italian: "Sotto", image: "ball-under-box" },
      { english: "Next to", italian: "Accanto", image: "ball-next-to-box" },
      { english: "Behind", italian: "Dietro", image: "ball-behind-box" },
      { english: "In front of", italian: "Davanti", image: "ball-in-front-of-box" },
      { english: "Between", italian: "Tra", image: "ball-between-boxes" },
      { english: "Above", italian: "Più in alto", image: "ball-above-box" },
    ],
  },
  {
    id: "opposites",
    title: "Grande e piccolo",
    english: "Opposites",
    description: "Due parole, un mondo di differenze.",
    prompt: "Com'è in inglese?",
    label: "Trova il contrario",
    words: [
      { english: "Big", italian: "Grande", text: "Grande" },
      { english: "Small", italian: "Piccolo", text: "Piccolo" },
      { english: "Tall", italian: "Alto", text: "Alto" },
      { english: "Short", italian: "Basso", text: "Basso" },
      { english: "Hot", italian: "Caldo", text: "Caldo" },
      { english: "Cold", italian: "Freddo", text: "Freddo" },
      { english: "Happy", italian: "Felice", text: "Felice" },
      { english: "Sad", italian: "Triste", text: "Triste" },
      { english: "Fast", italian: "Veloce", text: "Veloce" },
      { english: "Slow", italian: "Lento", text: "Lento" },
      { english: "Old", italian: "Vecchio", text: "Vecchio" },
      { english: "Young", italian: "Giovane", text: "Giovane" },
      { english: "Clean", italian: "Pulito", text: "Pulito" },
      { english: "Dirty", italian: "Sporco", text: "Sporco" },
      { english: "Full", italian: "Pieno", text: "Pieno" },
      { english: "Empty", italian: "Vuoto", text: "Vuoto" },
    ],
  },
  {
    id: "days",
    title: "I giorni della settimana",
    english: "Days of the week",
    description: "Da lunedì a domenica, un giorno alla volta.",
    prompt: "Come si dice questo giorno?",
    label: "Giorni",
    words: [
      { english: "Monday", italian: "Lunedì", text: "Lunedì", image: "calendar" },
      { english: "Tuesday", italian: "Martedì", text: "Martedì", image: "calendar" },
      { english: "Wednesday", italian: "Mercoledì", text: "Mercoledì", image: "calendar" },
      { english: "Thursday", italian: "Giovedì", text: "Giovedì", image: "calendar" },
      { english: "Friday", italian: "Venerdì", text: "Venerdì", image: "calendar" },
      { english: "Saturday", italian: "Sabato", text: "Sabato", image: "calendar" },
      { english: "Sunday", italian: "Domenica", text: "Domenica", image: "calendar" },
    ],
  },
  {
    id: "months",
    title: "I mesi dell'anno",
    english: "Months",
    description: "Gennaio, febbraio… tutto l'anno in inglese.",
    prompt: "Come si dice questo mese?",
    label: "Mesi",
    words: [
      { english: "January", italian: "Gennaio", text: "Gennaio", image: "calendar" },
      { english: "February", italian: "Febbraio", text: "Febbraio", image: "calendar" },
      { english: "March", italian: "Marzo", text: "Marzo", image: "calendar" },
      { english: "April", italian: "Aprile", text: "Aprile", image: "calendar" },
      { english: "May", italian: "Maggio", text: "Maggio", image: "calendar" },
      { english: "June", italian: "Giugno", text: "Giugno", image: "calendar" },
      { english: "July", italian: "Luglio", text: "Luglio", image: "calendar" },
      { english: "August", italian: "Agosto", text: "Agosto", image: "calendar" },
      { english: "September", italian: "Settembre", text: "Settembre", image: "calendar" },
      { english: "October", italian: "Ottobre", text: "Ottobre", image: "calendar" },
      { english: "November", italian: "Novembre", text: "Novembre", image: "calendar" },
      { english: "December", italian: "Dicembre", text: "Dicembre", image: "calendar" },
    ],
  },
  {
    id: "listening",
    title: "Orecchie attente",
    english: "Listening",
    description: "Chiudi gli occhi, ascolta la parola e trova la figura.",
    prompt: "Ascolta e scegli la figura giusta",
    label: "Solo con le orecchie",
    listenOnly: true,
    words: [
      { english: "Cat", italian: "Gatto", image: "cat" },
      { english: "Dog", italian: "Cane", image: "dog" },
      { english: "Lion", italian: "Leone", image: "lion" },
      { english: "Elephant", italian: "Elefante", image: "elephant" },
      { english: "Rabbit", italian: "Coniglio", image: "rabbit" },
      { english: "Fish", italian: "Pesce", image: "fish" },
      { english: "Bird", italian: "Uccello", image: "bird" },
      { english: "Monkey", italian: "Scimmia", image: "monkey" },
      { english: "Horse", italian: "Cavallo", image: "horse" },
      { english: "Cow", italian: "Mucca", image: "cow" },
      { english: "Apple", italian: "Mela", image: "apple" },
      { english: "Banana", italian: "Banana", image: "banana" },
      { english: "Strawberry", italian: "Fragola", image: "strawberry" },
      { english: "Cake", italian: "Torta", image: "cake" },
      { english: "Pizza", italian: "Pizza", image: "pizza" },
      { english: "Carrot", italian: "Carota", image: "carrot" },
      { english: "Book", italian: "Libro", image: "book" },
      { english: "Ball", italian: "Palla", image: "ball" },
      { english: "Pencil", italian: "Matita", image: "pencil" },
      { english: "Bicycle", italian: "Bicicletta", image: "bicycle" },
      { english: "Train", italian: "Treno", image: "train" },
      { english: "Clock", italian: "Orologio", image: "clock" },
      { english: "Umbrella", italian: "Ombrello", image: "umbrella" },
      { english: "Hat", italian: "Cappello", image: "hat" },
    ],
  },
  {
    id: "be-feelings",
    title: "I am / You are",
    english: "Feelings & being",
    description: "Io sono, tu sei... e le frasi negative con not e aren't.",
    prompt: "Scegli la frase giusta",
    label: "Essere e emozioni",
    showItalianPrompt: true,
    words: [
      {
        english: "I am happy",
        italian: "Io sono felice",
        image: "smile",
        options: ["You are happy", "I am not happy", "You aren't happy"],
      },
      {
        english: "You are happy",
        italian: "Tu sei felice",
        image: "smile",
        options: ["I am happy", "I am not happy", "You aren't happy"],
      },
      {
        english: "I am not happy",
        italian: "Io non sono felice",
        image: "smile",
        options: ["I am happy", "You are happy", "You aren't happy"],
      },
      {
        english: "You aren't happy",
        italian: "Tu non sei felice",
        image: "smile",
        options: ["I am happy", "You are happy", "I am not happy"],
      },
      {
        english: "I am sad",
        italian: "Io sono triste",
        image: "sad",
        options: ["You are sad", "I am not sad", "You aren't sad"],
      },
      {
        english: "You are sad",
        italian: "Tu sei triste",
        image: "sad",
        options: ["I am sad", "I am not sad", "You aren't sad"],
      },
      {
        english: "I am not sad",
        italian: "Io non sono triste",
        image: "sad",
        options: ["I am sad", "You are sad", "You aren't sad"],
      },
      {
        english: "You aren't sad",
        italian: "Tu non sei triste",
        image: "sad",
        options: ["I am sad", "You are sad", "I am not sad"],
      },
      {
        english: "I am angry",
        italian: "Io sono arrabbiato",
        image: "angry",
        options: ["You are angry", "I am not angry", "You aren't angry"],
      },
      {
        english: "You are angry",
        italian: "Tu sei arrabbiato",
        image: "angry",
        options: ["I am angry", "I am not angry", "You aren't angry"],
      },
      {
        english: "I am not angry",
        italian: "Io non sono arrabbiato",
        image: "angry",
        options: ["I am angry", "You are angry", "You aren't angry"],
      },
      {
        english: "You aren't angry",
        italian: "Tu non sei arrabbiato",
        image: "angry",
        options: ["I am angry", "You are angry", "I am not angry"],
      },
      {
        english: "I am scared",
        italian: "Io sono spaventato",
        image: "scared",
        options: ["You are scared", "I am not scared", "You aren't scared"],
      },
      {
        english: "You are scared",
        italian: "Tu sei spaventato",
        image: "scared",
        options: ["I am scared", "I am not scared", "You aren't scared"],
      },
      {
        english: "I am not scared",
        italian: "Io non sono spaventato",
        image: "scared",
        options: ["I am scared", "You are scared", "You aren't scared"],
      },
      {
        english: "You aren't scared",
        italian: "Tu non sei spaventato",
        image: "scared",
        options: ["I am scared", "You are scared", "I am not scared"],
      },
      {
        english: "I am surprised",
        italian: "Io sono sorpreso",
        image: "surprised",
        options: ["You are surprised", "I'm not surprised", "You aren't surprised"],
      },
      {
        english: "You are surprised",
        italian: "Tu sei sorpreso",
        image: "surprised",
        options: ["I am surprised", "I'm not surprised", "You aren't surprised"],
      },
      {
        english: "I'm not surprised",
        italian: "Io non sono sorpreso",
        image: "surprised",
        options: ["I am surprised", "You are surprised", "You aren't surprised"],
      },
      {
        english: "You aren't surprised",
        italian: "Tu non sei sorpreso",
        image: "surprised",
        options: ["I am surprised", "You are surprised", "I'm not surprised"],
      },
      {
        english: "I am excited",
        italian: "Io sono entusiasta",
        image: "excited",
        options: ["You are excited", "I'm not excited", "You aren't excited"],
      },
      {
        english: "You are excited",
        italian: "Tu sei entusiasta",
        image: "excited",
        options: ["I am excited", "I'm not excited", "You aren't excited"],
      },
      {
        english: "I'm not excited",
        italian: "Io non sono entusiasta",
        image: "excited",
        options: ["I am excited", "You are excited", "You aren't excited"],
      },
      {
        english: "You aren't excited",
        italian: "Tu non sei entusiasta",
        image: "excited",
        options: ["I am excited", "You are excited", "I'm not excited"],
      },
      {
        english: "I am calm",
        italian: "Io sono calmo",
        image: "calm",
        options: ["You are calm", "I'm not calm", "You aren't calm"],
      },
      {
        english: "You are calm",
        italian: "Tu sei calmo",
        image: "calm",
        options: ["I am calm", "I'm not calm", "You aren't calm"],
      },
      {
        english: "I'm not calm",
        italian: "Io non sono calmo",
        image: "calm",
        options: ["I am calm", "You are calm", "You aren't calm"],
      },
      {
        english: "You aren't calm",
        italian: "Tu non sei calmo",
        image: "calm",
        options: ["I am calm", "You are calm", "I'm not calm"],
      },
      {
        english: "I am proud",
        italian: "Io sono orgoglioso",
        image: "proud",
        options: ["You are proud", "I'm not proud", "You aren't proud"],
      },
      {
        english: "You are proud",
        italian: "Tu sei orgoglioso",
        image: "proud",
        options: ["I am proud", "I'm not proud", "You aren't proud"],
      },
      {
        english: "I'm not proud",
        italian: "Io non sono orgoglioso",
        image: "proud",
        options: ["I am proud", "You are proud", "You aren't proud"],
      },
      {
        english: "You aren't proud",
        italian: "Tu non sei orgoglioso",
        image: "proud",
        options: ["I am proud", "You are proud", "I'm not proud"],
      },
      {
        english: "I am worried",
        italian: "Io sono preoccupato",
        image: "worried",
        options: ["You are worried", "I am not worried", "You are not worried"],
      },
      {
        english: "You are worried",
        italian: "Tu sei preoccupato",
        image: "worried",
        options: ["I am worried", "I am not worried", "You are not worried"],
      },
      {
        english: "I am not worried",
        italian: "Io non sono preoccupato",
        image: "worried",
        options: ["I am worried", "You are worried", "You are not worried"],
      },
      {
        english: "You are not worried",
        italian: "Tu non sei preoccupato",
        image: "worried",
        options: ["I am worried", "You are worried", "I am not worried"],
      },
      {
        english: "I am confused",
        italian: "Io sono confuso",
        image: "confused",
        options: ["You are confused", "I am not confused", "You are not confused"],
      },
      {
        english: "You are confused",
        italian: "Tu sei confuso",
        image: "confused",
        options: ["I am confused", "I am not confused", "You are not confused"],
      },
      {
        english: "I am not confused",
        italian: "Io non sono confuso",
        image: "confused",
        options: ["I am confused", "You are confused", "You are not confused"],
      },
      {
        english: "You are not confused",
        italian: "Tu non sei confuso",
        image: "confused",
        options: ["I am confused", "You are confused", "I am not confused"],
      },
      {
        english: "I am shy",
        italian: "Io sono timido",
        image: "shy",
        options: ["You are shy", "I am not shy", "You are not shy"],
      },
      {
        english: "You are shy",
        italian: "Tu sei timido",
        image: "shy",
        options: ["I am shy", "I am not shy", "You are not shy"],
      },
      {
        english: "I am not shy",
        italian: "Io non sono timido",
        image: "shy",
        options: ["I am shy", "You are shy", "You are not shy"],
      },
      {
        english: "You are not shy",
        italian: "Tu non sei timido",
        image: "shy",
        options: ["I am shy", "You are shy", "I am not shy"],
      },
      {
        english: "I am bored",
        italian: "Io sono annoiato",
        image: "bored",
        options: ["You are bored", "I am not bored", "You are not bored"],
      },
      {
        english: "You are bored",
        italian: "Tu sei annoiato",
        image: "bored",
        options: ["I am bored", "I am not bored", "You are not bored"],
      },
      {
        english: "I am not bored",
        italian: "Io non sono annoiato",
        image: "bored",
        options: ["I am bored", "You are bored", "You are not bored"],
      },
      {
        english: "You are not bored",
        italian: "Tu non sei annoiato",
        image: "bored",
        options: ["I am bored", "You are bored", "I am not bored"],
      },
    ],
  },
];

/** I giochi di parole singole che confluiscono in "Indovina la parola", nell'ordine del setup. */
export const WORD_CATEGORY_IDS = [
  "colors",
  "numbers",
  "animals",
  "food",
  "objects",
  "classroom",
  "body-parts",
  "family",
  "nature",
  "weather",
  "emotions",
  "verbs",
  "opposites",
  "days",
  "months",
] as const satisfies readonly GameId[];

const WORD_CATEGORY_NAMES: Record<(typeof WORD_CATEGORY_IDS)[number], string> = {
  colors: "Colori",
  numbers: "Numeri",
  animals: "Animali",
  food: "Cibo",
  objects: "Oggetti",
  classroom: "In classe",
  "body-parts": "Il corpo",
  family: "Famiglia",
  nature: "Natura",
  weather: "Il tempo",
  emotions: "Emozioni",
  verbs: "Azioni",
  opposites: "Contrari",
  days: "Giorni",
  months: "Mesi",
};

/** Il nome breve di una categoria, mostrato nel setup e sopra la domanda. */
export function wordCategoryName(id: GameId): string {
  return WORD_CATEGORY_NAMES[id as keyof typeof WORD_CATEGORY_NAMES] ?? id;
}

/** Le categorie del gioco misto: conservano titolo, domanda e stile di presentazione. */
export const wordCategories: readonly Game[] = WORD_CATEGORY_IDS.map((id) => {
  const game = sourceGames.find((entry) => entry.id === id);
  if (!game) throw new Error(`Missing word category ${id}`);
  return game;
});

const wordsGame: Game = {
  id: "words",
  title: "Indovina la parola",
  english: "Guess the word",
  description: "Colori, animali, cibo, numeri e tanto altro: tutto mescolato.",
  prompt: "Come si dice in inglese?",
  label: "Un po' di tutto",
  words: wordCategories.flatMap((category) => category.words.map((word) => ({ ...word, category: category.id }))),
};

export const games: Game[] = [
  wordsGame,
  ...sourceGames.filter((game) => !(WORD_CATEGORY_IDS as readonly GameId[]).includes(game.id)),
];

/** La categoria di una parola del gioco misto, se ne ha una. */
export function categoryOf(word: Word): Game | undefined {
  return word.category ? wordCategories.find((category) => category.id === word.category) : undefined;
}

/** Identificativo stabile di una parola: nel gioco misto la stessa parola può stare in due categorie. */
export function wordKey(word: Word): string {
  return word.category ? `${word.category}:${word.english}` : word.english;
}

/** Giochi con abbastanza parole da dividerle per difficoltà: corte e semplici, poi via via più lunghe. */
const LEVELED_GAMES: readonly GameId[] = ["words", "listening"];

export function wordLevels(game: Game): Map<string, Level> | null {
  if (!LEVELED_GAMES.includes(game.id)) return null;
  return levelMap(game.words, wordKey, (word) => wordDifficulty(word.english));
}

export type Question = { word: Word; options: Word[] };
export type Answer = { word: Word; selected: Word };
export type Round = {
  id: string;
  gameId: GameId;
  /** Le voci disponibili per questa partita, usate per rigiocare. */
  selection: string[];
  roundLength: number;
  questions: Question[];
  answers: Answer[];
  /** Presente solo nei round di ripasso degli errori. */
  review?: ReviewInfo;
};

export function shuffle<Value>(values: readonly Value[], random = Math.random): Value[] {
  const result = [...values];
  for (let index = result.length - 1; index > 0; index--) {
    const target = Math.floor(random() * (index + 1));
    [result[index], result[target]] = [result[target], result[index]];
  }
  return result;
}

export type RoundOptions = {
  /** Le parole scelte nella schermata pre-gioco. Se assente, si usano tutte. */
  words?: readonly string[];
  length?: number;
};

export function createRound(gameId: GameId, options: RoundOptions = {}, previous?: Round, random = Math.random): Round {
  const game = games.find((entry) => entry.id === gameId);
  if (!game) throw new Error("Unknown game");
  const chosen = options.words ? new Set(options.words) : null;
  const available = chosen ? game.words.filter((word) => chosen.has(wordKey(word))) : game.words;
  const pool = available.length >= 4 ? available : game.words;
  // La stessa parola inglese può stare in due categorie (Book tra oggetti e classe): una volta sola per round.
  const unique: Word[] = [];
  for (const word of shuffle(pool, random)) {
    if (!unique.some((entry) => entry.english === word.english)) unique.push(word);
  }
  const length = Math.min(Math.max(Math.floor(options.length ?? 6), 1), unique.length);
  const words = unique.slice(0, length);
  if (words.length > 1 && previous?.questions[0]?.word.english === words[0].english) {
    [words[0], words[1]] = [words[1], words[0]];
  }
  return {
    id: `round-${Date.now()}-${Math.random().toString(36).slice(2, 8)}`,
    gameId,
    selection: pool.map(wordKey),
    roundLength: length,
    questions: words.map((word) => ({
      word,
      options: word.options
        ? shuffle([word, ...word.options.map((text) => ({ english: text, italian: "" }))], random)
        : shuffle([word, ...distractors(word, pool, random)], random),
    })),
    answers: [],
  };
}

/**
 * Tre alternative sbagliate. Nel gioco misto vengono dalla stessa categoria, prima tra le parole scelte
 * e poi tra le altre della categoria: un colore si confonde con un altro colore, non con un animale.
 */
function distractors(word: Word, pool: readonly Word[], random: () => number): Word[] {
  const category = categoryOf(word);
  const candidates = category
    ? [
        ...shuffle(
          pool.filter((entry) => entry.category === word.category),
          random,
        ),
        ...shuffle(
          category.words.map((entry) => ({ ...entry, category: category.id })),
          random,
        ),
      ]
    : shuffle(pool, random);
  const result: Word[] = [];
  for (const entry of candidates) {
    if (result.length === 3) break;
    if (entry.english === word.english || result.some((other) => other.english === entry.english)) continue;
    result.push(entry);
  }
  return result;
}

export function scoreRound(answers: Answer[]) {
  return answers.filter((answer) => answer.word.english === answer.selected.english).length;
}
