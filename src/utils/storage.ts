import type { GameState } from '../types';
import { DEFAULT_SETTINGS, DEFAULT_TEAMS, GAMES } from '../types';

const STORAGE_KEY = 'christmas-gamemaster-state';

export const getInitialState = (): GameState => ({
  players: [],
  teams: DEFAULT_TEAMS.slice(0, 2).map(t => ({ ...t, score: 0 })),
  games: GAMES.map(g => ({ ...g, status: 'not-started' as const })),
  settings: DEFAULT_SETTINGS,
  currentScreen: 'setup',
  tiebreakerEnabled: false,
});

export const loadState = (): GameState => {
  try {
    const saved = localStorage.getItem(STORAGE_KEY);
    if (saved) {
      const parsed = JSON.parse(saved);
      // Ensure games array is complete (in case of updates)
      const savedGameIds = new Set(parsed.games?.map((g: { id: string }) => g.id) || []);
      const missingGames = GAMES
        .filter(g => !savedGameIds.has(g.id))
        .map(g => ({ ...g, status: 'not-started' as const }));

      return {
        ...getInitialState(),
        ...parsed,
        games: [...(parsed.games || []), ...missingGames],
      };
    }
  } catch (e) {
    console.error('Failed to load state from localStorage:', e);
  }
  return getInitialState();
};

export const saveState = (state: GameState): void => {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
  } catch (e) {
    console.error('Failed to save state to localStorage:', e);
  }
};

export const clearState = (): void => {
  try {
    localStorage.removeItem(STORAGE_KEY);
  } catch (e) {
    console.error('Failed to clear state from localStorage:', e);
  }
};

export const generateId = (): string => {
  return `${Date.now()}-${Math.random().toString(36).substr(2, 9)}`;
};
