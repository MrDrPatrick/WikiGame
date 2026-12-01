export const categoryGroups = [
  {
    group: "Video Games",
    items: [
      { name: "BioWare games", label: "BioWare Games", sub: false },
      { name: "First-person shooters", label: "FPS Games", sub: false },
      { name: "Gacha games", label: "Gacha Games", sub: false },
      { name: "Nintendo 64 games", label: "Nintendo 64 Games", sub: false },
      { name: "PlayStation (console) games", label: "Playstation Games", sub: false },
      { name: "PlayStation 2 games", label: "PS2 Games", sub: false },
      { name: "Super Smash Bros. fighters", label: "Super Smash Bros. Fighters", sub: false },
      { name: "Turn-based role-playing video games", label: "Turn-Based RPGs", sub: false },
      { name: "Video game bosses", label: 'Video Game "Bosses"', sub: false },
      { name: "Female characters in video games", label: "Video Game Ladies", sub: false },
      { name: "Video game mascots", label: "Video Game Mascots", sub: false },
      { name: "Male characters in video games", label: "Video Game Men", sub: false },
      { name: "Video games", label: "Video Games", sub: true },
      { name: "Xbox 360 games", label: "Xbox 360 Games", sub: false },
    ],
  },
  {
    group: "TV, Film & Animation",
    items: [
      { name: "American fantasy adventure films", label: "American Fantasy Movies", sub: false },
      { name: "Adult Swim original programming", label: "Adult Swim Shows", sub: true },
      { name: "Arthur (TV series)", label: "Arthur", sub: true },
      { name: "American children's animated action television series", label: "Cartoons", sub: true },
      { name: "Television shows about murder", label: "Crime Shows", sub: false },
      { name: "Drama anime and manga", label: "Drama Anime and Manga", sub: false },
      { name: "How I Met Your Mother", label: "HIMYM", sub: true },
      { name: "Marvel Studios films", label: "Marvel Movies", sub: false },
      { name: "Film supervillains", label: "Movie Villains", sub: false },
      { name: "American science fiction horror films", label: "US Science Fiction Horror Films", sub: false },
    ],
  },
  {
    group: "Food",
    items: [
      { name: "American cuisine", label: "American Food", sub: false },
      { name: "Ice cream", label: "Ice Cream", sub: true },
      { name: "Fast-food chains of the United States", label: "US Fast-Food Chains", sub: false },
    ],
  },
  {
    group: "Music & Art",
    items: [
      { name: "Visual arts materials", label: "Art Materials", sub: false },
      { name: "Musical terminology", label: "Music Terms", sub: false },
      { name: "Trip hop groups", label: "Trip Hop Groups", sub: false },
    ],
  },
  {
    group: "Everything Else",
    items: [
      { name: "Concrete", label: "Concrete", sub: false },
      { name: "Fictional monsters", label: "Fictional Monsters", sub: false },
      { name: "Warhammer 40,000", label: "Warhammer", sub: true },
    ],
  },
];

export const blur_start = 45;
export const blur_step = 15;
export const blur_floor = 4;
export const guess_value = 7;

// The flat list the rest of the app uses: every item from every group, in order.
// flatMap = "for each group, take its items, and join them all into one list."
export const categories = categoryGroups.flatMap((g) => g.items);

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
