import React from 'react';
import type { Game } from '../../types';
import { useGame } from '../../context/GameContext';

interface GameCardProps {
  game: Game;
  gameNumber: number;
  onScore: () => void;
  showRemove?: boolean;
}

const getGameTypeLabel = (type: Game['type']): string => {
  switch (type) {
    case 'team-vs-team':
      return 'Team vs Team';
    case 'h2h':
      return 'Head to Head';
    case 'ffa':
      return 'Free for All';
    case 'tiebreak':
      return 'Tiebreaker';
    default:
      return type;
  }
};

export const GameCard: React.FC<GameCardProps> = ({ game, gameNumber, onScore, showRemove }) => {
  const { dispatch } = useGame();

  const handleUndo = () => {
    dispatch({ type: 'UNDO_GAME', gameId: game.id });
  };

  const handleRemove = () => {
    dispatch({ type: 'REMOVE_GAME', gameId: game.id });
  };

  const isCompleted = game.status === 'completed';

  return (
    <div className={`game-card ${isCompleted ? 'completed' : ''} ${game.isCustom ? 'custom' : ''}`}>
      <div className="game-card-left">
        <span className="game-number">{gameNumber}</span>
        <span className="game-icon">{game.icon}</span>
        <div className="game-info">
          <h3 className="game-name">
            {game.name}
            {game.isCustom && <span className="custom-badge">Custom</span>}
          </h3>
          <span className="game-type">{getGameTypeLabel(game.type)}</span>
        </div>
      </div>

      <div className="game-card-right">
        <span className={`game-status ${game.status}`}>
          {isCompleted ? '✓ Completed' : 'Not Started'}
        </span>
        <div className="game-actions">
          {!isCompleted ? (
            <button onClick={onScore} className="btn btn-primary btn-small">
              Score Game
            </button>
          ) : (
            <button onClick={handleUndo} className="btn btn-secondary btn-small">
              Undo
            </button>
          )}
          {showRemove && (
            <button
              onClick={handleRemove}
              className="btn-remove-game"
              title="Remove game"
            >
              ×
            </button>
          )}
        </div>
      </div>
    </div>
  );
};
