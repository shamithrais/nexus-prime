export interface SystemReqs {
  os: string
  processor: string
  memory: string
  graphics: string
  storage: string
}

export interface Game {
  id: string
  title: string
  price: number
  isFree: boolean
  rating: number
  genre: string
  description: string
  longDescription: string
  gradientStyle: string
  accentColor: string
  tags: string[]
  systemReqs: SystemReqs
  downloadUrl: string
}

export type CartItem = {
  id: string
  title: string
  price: number
  quantity: number
  type?: "game" | "service"
  isFree?: boolean
  rating?: number
  genre?: string
  description?: string
  longDescription?: string
  gradientStyle?: string
  accentColor?: string
  tags?: string[]
  systemReqs?: SystemReqs
  downloadUrl?: string
}

export const GAMES: Game[] = [
  {
    id: "bd186c69-a053-4f70-9202-d4f3031e24eb",
    title: "Neon Overdrive",
    price: 4.99,
    isFree: false,
    rating: 4.2,
    genre: "Racing",
    description: "High-octane neon racing through cyberpunk cityscapes.",
    longDescription:
      "Neon Overdrive is a heart-pounding racing game set in a sprawling cyberpunk metropolis. Compete in illegal street races, upgrade your ride with cutting-edge tech, and dominate the neon-lit highways. With 30+ tracks, fully customizable vehicles, and a pulse-hammering synthwave soundtrack, the future of racing is here.",
    gradientStyle:
      "background: linear-gradient(135deg, #001a2e 0%, #003366 40%, #00c8ff 100%)",
    accentColor: "#00F0FF",
    tags: ["Racing", "Cyberpunk", "Multiplayer"],
    systemReqs: {
      os: "Windows 10/11 64-bit",
      processor: "Intel Core i5-8400",
      memory: "8 GB RAM",
      graphics: "NVIDIA GTX 1060 6GB",
      storage: "15 GB available space",
    },
    downloadUrl: "https://nexusprime.io/downloads/neon-overdrive",
  },
  {
    id: "3bb9838f-eef4-491f-bc85-64d8550bbfb1",
    title: "Shadow Protocol",
    price: 9.99,
    isFree: false,
    rating: 4.6,
    genre: "Stealth / Action",
    description: "Infiltrate high-security installations in this tactical stealth thriller.",
    longDescription:
      "Shadow Protocol puts you in the boots of a rogue intelligence operative navigating a shadowy conspiracy that reaches the highest levels of government. Use gadgets, hacking tools, and lethal precision to dismantle a secret organization — one silent takedown at a time. Featuring branching missions and multiple operative styles.",
    gradientStyle:
      "background: linear-gradient(135deg, #0a0a0a 0%, #1a0a2e 50%, #6600cc 100%)",
    accentColor: "#AA00FF",
    tags: ["Stealth", "Action", "Thriller"],
    systemReqs: {
      os: "Windows 10 64-bit",
      processor: "AMD Ryzen 5 3600",
      memory: "12 GB RAM",
      graphics: "NVIDIA RTX 2060",
      storage: "22 GB available space",
    },
    downloadUrl: "https://nexusprime.io/downloads/shadow-protocol",
  },
  {
    id: "083925e9-5683-4639-8f2d-4e85f577c241",
    title: "Aetheria: Fragmented Isles",
    price: 14.99,
    isFree: false,
    rating: 4.8,
    genre: "RPG / Adventure",
    description: "Explore breathtaking floating islands in an epic fantasy RPG.",
    longDescription:
      "Aetheria: Fragmented Isles is a vast open-world RPG where gravity-defying island chains hide ancient mysteries and forgotten civilizations. Build your own skyship, recruit companions, master arcane combat systems, and unravel the secret that shattered the world. Over 60 hours of content with a fully voiced cast.",
    gradientStyle:
      "background: linear-gradient(135deg, #001a33 0%, #004080 40%, #00aaff 70%, #88ddff 100%)",
    accentColor: "#44CCFF",
    tags: ["RPG", "Open World", "Fantasy"],
    systemReqs: {
      os: "Windows 10/11 64-bit",
      processor: "Intel Core i7-8700K",
      memory: "16 GB RAM",
      graphics: "NVIDIA RTX 2070",
      storage: "45 GB available space",
    },
    downloadUrl: "https://nexusprime.io/downloads/aetheria",
  },
  {
    id: "bf077c0c-0a01-4906-9703-4328db31f3b0",
    title: "Void Miner",
    price: 0,
    isFree: true,
    rating: 3.9,
    genre: "Idle / Strategy",
    description: "Mine asteroids and build a galactic empire in deep space.",
    longDescription:
      "Void Miner is a free-to-play idle strategy game where you start with a single drill ship and grow your fleet into an interstellar mining empire. Research technologies, fend off space pirates, and unlock exotic minerals across dozens of star systems. Regular free content updates add new sectors every month.",
    gradientStyle:
      "background: linear-gradient(135deg, #050510 0%, #0a0a30 50%, #1a1a60 100%)",
    accentColor: "#3344FF",
    tags: ["Free", "Idle", "Strategy", "Space"],
    systemReqs: {
      os: "Windows 7/10/11",
      processor: "Intel Core i3-6100",
      memory: "4 GB RAM",
      graphics: "NVIDIA GTX 750 Ti",
      storage: "5 GB available space",
    },
    downloadUrl: "https://nexusprime.io/downloads/void-miner",
  },
  {
    id: "8c2bdd86-eb9f-4466-b9a8-133217f4c4ad",
    title: "Pixel Dungeon: Reborn",
    price: 2.99,
    isFree: false,
    rating: 4.1,
    genre: "Roguelike",
    description: "Classic pixel-art dungeon crawler reinvented with modern depth.",
    longDescription:
      "Pixel Dungeon: Reborn is a challenging roguelike that blends retro 16-bit aesthetics with deeply modern systems. Every run is procedurally generated — new floor layouts, enemy placements, and item pools ensure no two playthroughs are alike. Unlock over 12 character classes, hundreds of unique items, and master the art of permadeath.",
    gradientStyle:
      "background: linear-gradient(135deg, #1a0800 0%, #4a1500 50%, #ff6600 100%)",
    accentColor: "#FF6600",
    tags: ["Roguelike", "Pixel Art", "Hardcore"],
    systemReqs: {
      os: "Windows 7/10/11",
      processor: "Any dual-core 2GHz+",
      memory: "2 GB RAM",
      graphics: "Any GPU with 512MB VRAM",
      storage: "500 MB available space",
    },
    downloadUrl: "https://nexusprime.io/downloads/pixel-dungeon-reborn",
  },
  {
    id: "ec65a49e-446d-47ed-b01e-a77aec019472",
    title: "Echoes of Eternity",
    price: 7.49,
    isFree: false,
    rating: 4.4,
    genre: "Puzzle / Narrative",
    description: "Bend time and memory to solve hauntingly beautiful puzzles.",
    longDescription:
      "Echoes of Eternity is an award-winning puzzle narrative experience where you play as a temporal archaeologist piecing together fragmented echoes of the past. Manipulate time overlays, reconstruct lost memories, and uncover a profound story about grief, identity, and the weight of history. Features an original orchestral score.",
    gradientStyle:
      "background: linear-gradient(135deg, #0a0015 0%, #220033 50%, #8800cc 80%, #ff44cc 100%)",
    accentColor: "#CC44FF",
    tags: ["Puzzle", "Narrative", "Art"],
    systemReqs: {
      os: "Windows 10 64-bit",
      processor: "Intel Core i5-6500",
      memory: "8 GB RAM",
      graphics: "NVIDIA GTX 970",
      storage: "12 GB available space",
    },
    downloadUrl: "https://nexusprime.io/downloads/echoes-of-eternity",
  },
  {
    id: "550f3bfd-6789-4f5f-8ec9-aea0c1d2b20d",
    title: "Velocity X",
    price: 11.99,
    isFree: false,
    rating: 4.3,
    genre: "Platformer / Action",
    description: "Breakneck speed platforming with physics-driven momentum.",
    longDescription:
      "Velocity X is a physics-driven momentum platformer where speed is your weapon. Chain together wall-runs, hyperdashes, and gravity flips to blaze through 80 handcrafted levels at superhuman velocities. Compete globally on leaderboards, unlock cosmetic speed-suits, and challenge daily time-attack stages.",
    gradientStyle:
      "background: linear-gradient(135deg, #001100 0%, #003300 50%, #00cc44 100%)",
    accentColor: "#00FF66",
    tags: ["Platformer", "Speed-Run", "Action"],
    systemReqs: {
      os: "Windows 10 64-bit",
      processor: "Intel Core i5-7400",
      memory: "8 GB RAM",
      graphics: "NVIDIA GTX 1050 Ti",
      storage: "8 GB available space",
    },
    downloadUrl: "https://nexusprime.io/downloads/velocity-x",
  },
  {
    id: "4a6928ff-eba3-490f-b991-88c640877a7f",
    title: "Chronos Paradox",
    price: 5.99,
    isFree: false,
    rating: 4.0,
    genre: "Strategy / Puzzle",
    description: "Rewind time to outsmart your enemies in this mind-bending strategy game.",
    longDescription:
      "Chronos Paradox is a turn-based strategy game with a unique time-rewind mechanic. Every unit action records a temporal trace — use these echoes to create paradoxical flanking maneuvers, bait enemy attacks, and pull off impossible victories. Over 40 campaign missions and a vibrant multiplayer mode.",
    gradientStyle:
      "background: linear-gradient(135deg, #0d0a00 0%, #332200 50%, #cc8800 100%)",
    accentColor: "#FFAA00",
    tags: ["Strategy", "Puzzle", "Turn-Based"],
    systemReqs: {
      os: "Windows 8.1/10/11",
      processor: "Intel Core i3-7100",
      memory: "6 GB RAM",
      graphics: "NVIDIA GTX 960",
      storage: "6 GB available space",
    },
    downloadUrl: "https://nexusprime.io/downloads/chronos-paradox",
  },
  {
    id: "005ff0ed-a364-4d9f-ac9a-79e59a75c53d",
    title: "Cyber Strike: Arena",
    price: 0,
    isFree: true,
    rating: 4.5,
    genre: "Shooter / Battle Royale",
    description: "Free-to-play tactical cyberpunk shooter — dominate the arena.",
    longDescription:
      "Cyber Strike: Arena is a free-to-play tactical battle royale set in a devastated megacity. Choose from 20+ operators with unique augmentations, scavenge advanced weapons, and be the last unit standing. Seasons bring new maps, operators, and cosmetics. Fully cross-platform with rollback netcode for silky-smooth online play.",
    gradientStyle:
      "background: linear-gradient(135deg, #0a0010 0%, #1a0030 40%, #cc0066 80%, #ff0088 100%)",
    accentColor: "#FF007F",
    tags: ["Free", "Shooter", "Battle Royale", "Online"],
    systemReqs: {
      os: "Windows 10/11 64-bit",
      processor: "AMD Ryzen 5 1600",
      memory: "8 GB RAM",
      graphics: "NVIDIA GTX 1060 3GB",
      storage: "20 GB available space",
    },
    downloadUrl: "https://nexusprime.io/downloads/cyber-strike-arena",
  },
  {
    id: "4f5d1669-ae7a-46d1-8d40-e27dbc0c813c",
    title: "Bio-Hazard: Extraction",
    price: 8.99,
    isFree: false,
    rating: 4.2,
    genre: "Survival Horror",
    description: "Extract survivors from a quarantine zone overrun by mutants.",
    longDescription:
      "Bio-Hazard: Extraction is a co-op survival horror game for 1-4 players. Navigate a nightmarish quarantine zone, scavenge resources, barricade positions, and extract civilians before the timer runs out. Each mission procedurally generates the hazard spread and loot placement. Dozens of mutant types demand adaptive strategies.",
    gradientStyle:
      "background: linear-gradient(135deg, #000a00 0%, #001400 50%, #004400 80%, #00cc22 100%)",
    accentColor: "#00CC44",
    tags: ["Survival", "Horror", "Co-op"],
    systemReqs: {
      os: "Windows 10 64-bit",
      processor: "Intel Core i5-8300H",
      memory: "12 GB RAM",
      graphics: "NVIDIA GTX 1660",
      storage: "18 GB available space",
    },
    downloadUrl: "https://nexusprime.io/downloads/bio-hazard-extraction",
  },
]
