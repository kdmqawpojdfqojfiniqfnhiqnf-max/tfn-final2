/* ------------------------------------------------------------------ */
/*  Commander Data Engine                                              */
/*  Single source of truth for legendary commanders, their season      */
/*  availability, and Wheel of Fortune appearance info.                 */
/*  Admin-editable. Persisted to localStorage.                         */
/* ------------------------------------------------------------------ */

export type WheelSeason =
  | 'prep'        // Off-season before KvK 1 (Prep Season / Season 1)
  | 'kvk1'        // KvK 1
  | 'pre-kvk2'    // Off-season before KvK 2
  | 'kvk2'        // KvK 2
  | 'kvk3'        // KvK 3
  | 'soc'         // KvK 4+ / Season of Conquest

export const WHEEL_SEASON_LABELS: Record<WheelSeason, string> = {
  prep: 'Prep Season',
  kvk1: 'KvK 1',
  'pre-kvk2': 'Pre-KvK 2',
  kvk2: 'KvK 2',
  kvk3: 'KvK 3',
  soc: 'Season of Conquest',
}

export const WHEEL_SEASON_ORDER: WheelSeason[] = [
  'prep',
  'kvk1',
  'pre-kvk2',
  'kvk2',
  'kvk3',
  'soc',
]

export type LegendaryCommander = {
  id: string
  name: string
  seasons: WheelSeason[]
}

/* ------------------------------------------------------------------ */
/*  DEFAULT DATA                                                       */
/* ------------------------------------------------------------------ */

const DEFAULT_COMMANDERS: LegendaryCommander[] = [
  // Prep Season / Season 1
  { id: 'cao-cao', name: 'Cao Cao', seasons: ['prep', 'pre-kvk2'] },
  { id: 'richard-i', name: 'Richard I', seasons: ['prep', 'pre-kvk2'] },

  // KvK 1
  { id: 'yi-seong-gye', name: 'Yi Seong-Gye', seasons: ['kvk1', 'pre-kvk2'] },

  // Pre-KvK 2 (multi-choice wheel)
  { id: 'mulan', name: 'Mulan', seasons: ['pre-kvk2'] },

  // KvK 2 (multi-choice wheel)
  { id: 'cheok-jun-gyeong', name: 'Cheok Jun-gyeong', seasons: ['kvk2'] },
  { id: 'takeda-shingen', name: 'Takeda Shingen', seasons: ['kvk2'] },
  { id: 'bertrand-du-guesclin', name: 'Bertrand du Guesclin', seasons: ['kvk2'] },
  { id: 'mary-i', name: 'Mary I', seasons: ['kvk2'] },
  { id: 'archimedes', name: 'Archimedes', seasons: ['kvk2'] },
  { id: 'thutmose-iii', name: 'Thutmose III', seasons: ['kvk2'] },
  { id: 'cyrus-the-great', name: 'Cyrus the Great', seasons: ['kvk2'] },
  { id: 'edward-of-woodstock', name: 'Edward of Woodstock', seasons: ['kvk2'] },
  { id: 'alexander-the-great', name: 'Alexander the Great', seasons: ['kvk2'] },
  { id: 'saladin', name: 'Saladin', seasons: ['kvk2'] },

  // KvK 3 + SoC (same pool, rotated by troop type)
  { id: 'guan-yu', name: 'Guan Yu', seasons: ['kvk3', 'soc'] },
  { id: 'leonidas-i', name: 'Leonidas I', seasons: ['kvk3', 'soc'] },
  { id: 'attila', name: 'Attila', seasons: ['kvk3', 'soc'] },
  { id: 'genghis-khan', name: 'Genghis Khan', seasons: ['kvk3', 'soc'] },
  { id: 'ramesses-ii', name: 'Ramesses II', seasons: ['kvk3', 'soc'] },
  { id: 'tomyris', name: 'Tomyris', seasons: ['kvk3', 'soc'] },
  { id: 'william-i', name: 'William I', seasons: ['kvk3', 'soc'] },
  { id: 'artemisia-i', name: 'Artemisia I', seasons: ['kvk3', 'soc'] },
  { id: 'harald-sigurdsson', name: 'Harald Sigurdsson', seasons: ['kvk3', 'soc'] },
  { id: 'wu-zetian', name: 'Wu Zetian', seasons: ['kvk3', 'soc'] },
]

/* ------------------------------------------------------------------ */
/*  PERSISTENCE                                                        */
/* ------------------------------------------------------------------ */

const STORAGE_KEY = 'rok_legendary_commanders_v1'

export function loadCommanders(): LegendaryCommander[] {
  if (typeof window === 'undefined') return DEFAULT_COMMANDERS
  try {
    const raw = localStorage.getItem(STORAGE_KEY)
    if (!raw) return DEFAULT_COMMANDERS
    const parsed = JSON.parse(raw) as LegendaryCommander[]
    return parsed.length > 0 ? parsed : DEFAULT_COMMANDERS
  } catch {
    return DEFAULT_COMMANDERS
  }
}

export function saveCommanders(commanders: LegendaryCommander[]) {
  if (typeof window === 'undefined') return
  localStorage.setItem(STORAGE_KEY, JSON.stringify(commanders))
}

export function resetCommandersToDefaults(): LegendaryCommander[] {
  if (typeof window !== 'undefined') {
    localStorage.removeItem(STORAGE_KEY)
  }
  return DEFAULT_COMMANDERS
}

/* ------------------------------------------------------------------ */
/*  QUERY HELPERS                                                      */
/* ------------------------------------------------------------------ */

/** Get all commanders that appear in a given season */
export function getCommandersBySeason(
  commanders: LegendaryCommander[],
  season: WheelSeason,
): LegendaryCommander[] {
  return commanders.filter((c) => c.seasons.includes(season))
}

/** Get all seasons a commander appears in */
export function getCommanderSeasons(
  commanders: LegendaryCommander[],
  commanderName: string,
): WheelSeason[] {
  const nameNorm = commanderName.trim().toLowerCase()
  const found = commanders.find((c) => c.name.toLowerCase() === nameNorm)
  return found ? found.seasons : []
}

/** Build a human-readable string about where a commander appears on the Wheel */
export function getWheelAppearanceLabel(
  commanders: LegendaryCommander[],
  commanderName: string,
): string | null {
  const seasons = getCommanderSeasons(commanders, commanderName)
  if (seasons.length === 0) return null

  const labels = seasons.map((s) => WHEEL_SEASON_LABELS[s])

  if (labels.length === 1) {
    return `Appears on Wheel in ${labels[0]}.`
  }

  const last = labels.pop()!
  return `Appears on Wheel in ${labels.join(', ')} and ${last}.`
}

/** Get all unique commander names (for suggestion/autocomplete) */
export function getAllCommanderNames(commanders: LegendaryCommander[]): string[] {
  return commanders.map((c) => c.name).sort()
}

/* ------------------------------------------------------------------ */
/*  ADMIN CRUD                                                         */
/* ------------------------------------------------------------------ */

export function addCommander(
  commanders: LegendaryCommander[],
  name: string,
  seasons: WheelSeason[],
): LegendaryCommander[] {
  const id = `cmd-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`
  return [...commanders, { id, name, seasons }]
}

export function removeCommander(
  commanders: LegendaryCommander[],
  id: string,
): LegendaryCommander[] {
  return commanders.filter((c) => c.id !== id)
}

export function updateCommander(
  commanders: LegendaryCommander[],
  id: string,
  patch: Partial<Pick<LegendaryCommander, 'name' | 'seasons'>>,
): LegendaryCommander[] {
  return commanders.map((c) =>
    c.id === id ? { ...c, ...patch } : c,
  )
}
