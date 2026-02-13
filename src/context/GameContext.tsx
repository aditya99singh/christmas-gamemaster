import React, { createContext, useContext, useReducer, useEffect } from 'react';
import type { ReactNode } from 'react';
import type { GameState, Player, Team, Settings, ScoreEvent, GameType } from '../types';
import { DEFAULT_TEAMS } from '../types';
import { loadState, saveState, clearState, generateId, getInitialState } from '../utils/storage';

type Action =
  | { type: 'ADD_PLAYER'; name: string }
  | { type: 'REMOVE_PLAYER'; id: string }
  | { type: 'ASSIGN_PLAYER_TO_TEAM'; playerId: string; teamId: string | null }
  | { type: 'SHUFFLE_TEAMS' }
  | { type: 'SET_NUM_TEAMS'; count: number }
  | { type: 'UPDATE_TEAM_NAME'; teamId: string; name: string }
  | { type: 'SET_TEAM_SCORE'; teamId: string; score: number }
  | { type: 'SET_ASSIGNMENT_MODE'; mode: 'random' | 'manual' }
  | { type: 'NAVIGATE'; screen: 'setup' | 'scoring' }
  | { type: 'SCORE_GAME'; gameId: string; scoreEvent: ScoreEvent }
  | { type: 'UNDO_GAME'; gameId: string }
  | { type: 'TOGGLE_TIEBREAKER'; enabled: boolean }
  | { type: 'UPDATE_SETTINGS'; settings: Partial<Settings> }
  | { type: 'ADD_CUSTOM_GAME'; name: string; icon: string; gameType: GameType }
  | { type: 'REMOVE_GAME'; gameId: string }
  | { type: 'RESTORE_GAME'; gameId: string }
  | { type: 'RESET_NIGHT' };

const gameReducer = (state: GameState, action: Action): GameState => {
  switch (action.type) {
    case 'ADD_PLAYER': {
      const newPlayer: Player = {
        id: generateId(),
        name: action.name,
        teamId: null,
      };
      return { ...state, players: [...state.players, newPlayer] };
    }

    case 'REMOVE_PLAYER': {
      return {
        ...state,
        players: state.players.filter(p => p.id !== action.id),
      };
    }

    case 'ASSIGN_PLAYER_TO_TEAM': {
      return {
        ...state,
        players: state.players.map(p =>
          p.id === action.playerId ? { ...p, teamId: action.teamId } : p
        ),
      };
    }

    case 'SHUFFLE_TEAMS': {
      const shuffled = [...state.players].sort(() => Math.random() - 0.5);
      const teamIds = state.teams.map(t => t.id);
      const assigned = shuffled.map((p, i) => ({
        ...p,
        teamId: teamIds[i % teamIds.length],
      }));
      return { ...state, players: assigned };
    }

    case 'SET_NUM_TEAMS': {
      const newTeams = DEFAULT_TEAMS.slice(0, action.count).map(t => {
        const existing = state.teams.find(et => et.id === t.id);
        return existing || { ...t, score: 0 };
      });
      // Unassign players from removed teams
      const validTeamIds = new Set(newTeams.map(t => t.id));
      const updatedPlayers = state.players.map(p => ({
        ...p,
        teamId: p.teamId && validTeamIds.has(p.teamId) ? p.teamId : null,
      }));
      return {
        ...state,
        teams: newTeams,
        players: updatedPlayers,
        settings: { ...state.settings, numTeams: action.count },
      };
    }

    case 'UPDATE_TEAM_NAME': {
      return {
        ...state,
        teams: state.teams.map(t =>
          t.id === action.teamId ? { ...t, name: action.name } : t
        ),
      };
    }

    case 'SET_TEAM_SCORE': {
      return {
        ...state,
        teams: state.teams.map(t =>
          t.id === action.teamId ? { ...t, score: action.score } : t
        ),
      };
    }

    case 'SET_ASSIGNMENT_MODE': {
      return {
        ...state,
        settings: { ...state.settings, assignmentMode: action.mode },
      };
    }

    case 'NAVIGATE': {
      return { ...state, currentScreen: action.screen };
    }

    case 'SCORE_GAME': {
      const updatedGames = state.games.map(g =>
        g.id === action.gameId
          ? { ...g, status: 'completed' as const, scoreEvent: action.scoreEvent }
          : g
      );
      const updatedTeams = state.teams.map(t => ({
        ...t,
        score: t.score + (action.scoreEvent.pointsAwarded[t.id] || 0),
      }));
      return { ...state, games: updatedGames, teams: updatedTeams };
    }

    case 'UNDO_GAME': {
      const game = state.games.find(g => g.id === action.gameId);
      if (!game?.scoreEvent) return state;

      const updatedGames = state.games.map(g =>
        g.id === action.gameId
          ? { ...g, status: 'not-started' as const, scoreEvent: undefined }
          : g
      );
      const updatedTeams = state.teams.map(t => ({
        ...t,
        score: t.score - (game.scoreEvent!.pointsAwarded[t.id] || 0),
      }));
      return { ...state, games: updatedGames, teams: updatedTeams };
    }

    case 'TOGGLE_TIEBREAKER': {
      return { ...state, tiebreakerEnabled: action.enabled };
    }

    case 'UPDATE_SETTINGS': {
      return {
        ...state,
        settings: { ...state.settings, ...action.settings },
      };
    }

    case 'ADD_CUSTOM_GAME': {
      const newGame = {
        id: generateId(),
        name: action.name,
        icon: action.icon,
        type: action.gameType,
        status: 'not-started' as const,
        isCustom: true,
      };
      // Insert before tiebreaker game if it exists
      const tiebreakerIndex = state.games.findIndex(g => g.type === 'tiebreak');
      if (tiebreakerIndex >= 0) {
        const newGames = [...state.games];
        newGames.splice(tiebreakerIndex, 0, newGame);
        return { ...state, games: newGames };
      }
      return { ...state, games: [...state.games, newGame] };
    }

    case 'REMOVE_GAME': {
      return {
        ...state,
        games: state.games.map(g =>
          g.id === action.gameId ? { ...g, isRemoved: true } : g
        ),
      };
    }

    case 'RESTORE_GAME': {
      return {
        ...state,
        games: state.games.map(g =>
          g.id === action.gameId ? { ...g, isRemoved: false } : g
        ),
      };
    }

    case 'RESET_NIGHT': {
      clearState();
      return getInitialState();
    }

    default:
      return state;
  }
};

interface GameContextType {
  state: GameState;
  dispatch: React.Dispatch<Action>;
  isTied: () => boolean;
  getTeamForPlayer: (playerId: string) => Team | undefined;
}

const GameContext = createContext<GameContextType | null>(null);

export const GameProvider: React.FC<{ children: ReactNode }> = ({ children }) => {
  const [state, dispatch] = useReducer(gameReducer, null, loadState);

  useEffect(() => {
    saveState(state);
  }, [state]);

  const isTied = (): boolean => {
    if (state.teams.length < 2) return false;
    const scores = state.teams.map(t => t.score);
    const maxScore = Math.max(...scores);
    return scores.filter(s => s === maxScore).length > 1;
  };

  const getTeamForPlayer = (playerId: string): Team | undefined => {
    const player = state.players.find(p => p.id === playerId);
    if (!player?.teamId) return undefined;
    return state.teams.find(t => t.id === player.teamId);
  };

  return (
    <GameContext.Provider value={{ state, dispatch, isTied, getTeamForPlayer }}>
      {children}
    </GameContext.Provider>
  );
};

export const useGame = (): GameContextType => {
  const context = useContext(GameContext);
  if (!context) {
    throw new Error('useGame must be used within a GameProvider');
  }
  return context;
};
