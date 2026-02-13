export interface Player {
  id: string;
  name: string;
  teamId: string | null;
}

export interface Team {
  id: string;
  name: string;
  emoji: string;
  score: number;
}

export type GameType = 'team-vs-team' | 'h2h' | 'ffa' | 'tiebreak';
export type GameStatus = 'not-started' | 'completed';

export interface ScoreEvent {
  gameId: string;
  timestamp: number;
  pointsAwarded: Record<string, number>; // teamId -> points
  details: {
    winner?: string; // teamId or playerId
    second?: string; // playerId for FFA
    bonusTeam?: string; // teamId
  };
}

export interface Game {
  id: string;
  name: string;
  icon: string;
  type: GameType;
  status: GameStatus;
  scoreEvent?: ScoreEvent;
  hasCallerMode?: boolean;
  isCustom?: boolean;
  isRemoved?: boolean;
}

export interface Settings {
  numTeams: number;
  assignmentMode: 'random' | 'manual';
  voiceEnabled: boolean;
  callerSpeed: 'slow' | 'medium' | 'fast';
}

export interface GameState {
  players: Player[];
  teams: Team[];
  games: Game[];
  settings: Settings;
  currentScreen: 'setup' | 'scoring';
  tiebreakerEnabled: boolean;
}

export const DEFAULT_TEAMS: Omit<Team, 'score'>[] = [
  { id: 'team-1', name: 'Team Tinsel', emoji: '🎄' },
  { id: 'team-2', name: 'Team Jingle', emoji: '🔔' },
  { id: 'team-3', name: 'Team Holly', emoji: '🌿' },
  { id: 'team-4', name: 'Team Snowflake', emoji: '❄️' },
];

export const GAMES: Omit<Game, 'status' | 'scoreEvent'>[] = [
  { id: 'game-1', name: 'Christmas Tree Stack', icon: '🎄', type: 'team-vs-team' },
  { id: 'game-2', name: 'Head, Shoulders, Knees, Toes Cup', icon: '🏆', type: 'h2h', hasCallerMode: true },
  { id: 'game-3', name: 'Candy Cane Jangle Dangle', icon: '🍬', type: 'h2h' },
  { id: 'game-4', name: 'Lights Out', icon: '💡', type: 'team-vs-team' },
  { id: 'game-5', name: 'Jingle Butts', icon: '🔔', type: 'h2h' },
  { id: 'game-6', name: 'Christmas Drop', icon: '🎁', type: 'team-vs-team' },
  { id: 'game-7', name: 'Spoons', icon: '🥄', type: 'ffa' },
  { id: 'game-8', name: 'Balloon Stomp', icon: '🎈', type: 'ffa' },
  { id: 'game-9', name: 'Bow Battle', icon: '🎀', type: 'ffa' },
  { id: 'game-10', name: 'Charades', icon: '🎭', type: 'team-vs-team' },
  { id: 'game-11', name: 'Musical Spoons', icon: '🎵', type: 'tiebreak' },
];

export const DEFAULT_SETTINGS: Settings = {
  numTeams: 2,
  assignmentMode: 'random',
  voiceEnabled: true,
  callerSpeed: 'medium',
};
