export const categories = [
  { name: "Video games", label: "Video Games", sub: true },
  { name: "Warhammer 40,000", label: "Warhammer", sub: true },
  { name: "Adult Swim original programming", label: "Adult Swim Shows", sub: true },
  { name: "Arthur (TV series)", label: "Arthur", sub: true },
  { name: "How I Met Your Mother", label: "HIMYM", sub: true },
  { name: "Concrete", label: "Concrete", sub: false },
  { name: "Super Smash Bros. fighters", label: "SSB", sub: false },
  { name: "Trip hop groups", label: "Trip Hop Groups", sub: false },
  { name: "BioWare games", label: "BioWare Games", sub: false },
  { name: "Visual arts materials", label: "Art Materials", sub: false },
  { name: "American children's animated action television series", label: "Cartoons", sub: true },
  { name: "Nintendo 64 games", label: "Nintendo 64 Games", sub: false },
  { name: "Fast-food chains of the United States", label: "US Fast-Food Chains", sub: false },
  { name: "American science fiction horror films", label: "US Science Fiction Horror Films", sub: false },
  { name: "Ice cream", label: "Ice Cream", sub: true },
  { name: "Film supervillains", label: "Movie Villains", sub: false },
  { name: "Fictional monsters", label: "Fictional Monsters", sub: false },
  { name: "Female characters in video games", label: "Video Game Ladies", sub: false },
  { name: "Male characters in video games", label: "Video Game Men", sub: false },
  { name: "Xbox 360 games", label: "Xbox 360 Games", sub: false },
  { name: "PlayStation (console) games", label: "Playstation Games", sub: false },
  { name: "Musical terminology", label: "Music Terms", sub: false },
  { name: "Gacha games", label: "Gacha Games", sub: false },
  { name: "Turn-based role-playing video games", label: "Turn-Based RPGs", sub: false },
  { name: "Drama anime and manga", label: "Drama Anime and Manga", sub: false },
  { name: "First-person shooters", label: "FPS Games", sub: false },
  { name: "Video game bosses", label: 'Video Game "Bosses"', sub: false },
  { name: "Video game mascots", label: "Video Game Mascots", sub: false },
  { name: "PlayStation 2 games", label: "PS2 Games", sub: false },
  { name: "Marvel Studios films", label: "Marvel Movies", sub: false },
  { name: "Television shows about murder", label: "Crime Shows", sub: false },
];

export const blur_start = 45;
export const blur_step = 15;
export const blur_floor = 4;
export const guess_value = 7;

export function tierValue(settings) {
  return settings.guesses * guess_value * 2;
}

export function roundPool(settings) {
  return tierValue(settings) * settings.tiers;
}

export function skipCost(used, settings) {
  const value = tierValue(settings);
  if (settings.guesses <= 1) return value;
  const u = Math.min(used, settings.guesses - 1);
  return Math.round(value * (1 - (0.5 * u) / (settings.guesses - 1)));
}

export function tierCost(entry, settings) {
  return entry.status === "failed" ? tierValue(settings) : skipCost(entry.guesses.length, settings);
}

export function scoreFor(tierLog, wrongCount, settings) {
  const lost = tierLog.reduce((sum, entry) => sum + tierCost(entry, settings), 0);
  const available = roundPool(settings) - lost;
  const lastStand = settings.guesses > 1 && wrongCount === settings.guesses - 1 ? guess_value * 2 : 0;
  return Math.min(available, available - guess_value * wrongCount + lastStand);
}

export function streakScore(wrongCount, settings) {
  const base = tierValue(settings);
  const lastStand = settings.guesses > 1 && wrongCount === settings.guesses - 1 ? guess_value * 2 : 0;
  return Math.min(base, base - guess_value * wrongCount + lastStand);
}
