import React, { useState } from 'react';
import type { Game, ScoreEvent } from '../../types';
import { useGame } from '../../context/GameContext';
import { CallerMode } from '../CallerMode/CallerMode';

interface ScoreModalProps {
  game: Game;
  onClose: () => void;
}

export const ScoreModal: React.FC<ScoreModalProps> = ({ game, onClose }) => {
  const { state, dispatch, getTeamForPlayer } = useGame();
  const [winnerTeam, setWinnerTeam] = useState('');
  const [firstPlace, setFirstPlace] = useState('');
  const [secondPlace, setSecondPlace] = useState('');
  const [bonusTeam, setBonusTeam] = useState('');
  const [showCallerMode, setShowCallerMode] = useState(false);

  const handleSubmit = () => {
    const pointsAwarded: Record<string, number> = {};
    state.teams.forEach(t => { pointsAwarded[t.id] = 0; });

    const details: ScoreEvent['details'] = {};

    if (game.type === 'team-vs-team' || game.type === 'h2h') {
      if (!winnerTeam) return;
      pointsAwarded[winnerTeam] = 2;
      details.winner = winnerTeam;
    } else if (game.type === 'ffa' || game.type === 'tiebreak') {
      if (!firstPlace) return;
      const firstTeam = getTeamForPlayer(firstPlace);
      if (firstTeam) {
        pointsAwarded[firstTeam.id] += 2;
      }
      details.winner = firstPlace;

      if (secondPlace) {
        const secondTeam = getTeamForPlayer(secondPlace);
        if (secondTeam) {
          pointsAwarded[secondTeam.id] += 1;
        }
        details.second = secondPlace;
      }
    }

    // Add bonus
    if (bonusTeam) {
      pointsAwarded[bonusTeam] = (pointsAwarded[bonusTeam] || 0) + 1;
      details.bonusTeam = bonusTeam;
    }

    const scoreEvent: ScoreEvent = {
      gameId: game.id,
      timestamp: Date.now(),
      pointsAwarded,
      details,
    };

    dispatch({ type: 'SCORE_GAME', gameId: game.id, scoreEvent });
    onClose();
  };

  const canSubmit = () => {
    if (game.type === 'team-vs-team' || game.type === 'h2h') {
      return !!winnerTeam;
    }
    if (game.type === 'ffa' || game.type === 'tiebreak') {
      return !!firstPlace;
    }
    return false;
  };

  if (showCallerMode) {
    return (
      <div className="modal-overlay">
        <div className="modal modal-large">
          <CallerMode onClose={() => setShowCallerMode(false)} />
        </div>
      </div>
    );
  }

  return (
    <div className="modal-overlay" onClick={onClose}>
      <div className="modal score-modal" onClick={e => e.stopPropagation()}>
        <div className="modal-header">
          <h2>{game.icon} {game.name}</h2>
          <button onClick={onClose} className="modal-close">×</button>
        </div>

        <div className="modal-body">
          {game.hasCallerMode && (
            <div className="caller-mode-section">
              <button
                onClick={() => setShowCallerMode(true)}
                className="btn btn-caller"
              >
                🎤 Open Caller Mode
              </button>
            </div>
          )}

          {(game.type === 'team-vs-team' || game.type === 'h2h') && (
            <div className="score-section">
              <label>Which team won?</label>
              <div className="team-buttons">
                {state.teams.map((team) => (
                  <button
                    key={team.id}
                    className={`team-btn ${winnerTeam === team.id ? 'selected' : ''}`}
                    onClick={() => setWinnerTeam(team.id)}
                  >
                    <span className="team-btn-emoji">{team.emoji}</span>
                    <span className="team-btn-name">{team.name}</span>
                    <span className="team-btn-points">+2 pts</span>
                  </button>
                ))}
              </div>
            </div>
          )}

          {(game.type === 'ffa' || game.type === 'tiebreak') && (
            <div className="score-section">
              <label>Select 1st Place (+2 to their team)</label>
              <select
                value={firstPlace}
                onChange={(e) => {
                  setFirstPlace(e.target.value);
                  if (secondPlace === e.target.value) setSecondPlace('');
                }}
                className="player-select"
              >
                <option value="">Select player...</option>
                {state.players.map((player) => {
                  const team = state.teams.find(t => t.id === player.teamId);
                  return (
                    <option key={player.id} value={player.id}>
                      {player.name} {team ? `(${team.emoji} ${team.name})` : ''}
                    </option>
                  );
                })}
              </select>

              <label>Select 2nd Place (+1 to their team)</label>
              <select
                value={secondPlace}
                onChange={(e) => setSecondPlace(e.target.value)}
                className="player-select"
              >
                <option value="">Select player (optional)...</option>
                {state.players
                  .filter(p => p.id !== firstPlace)
                  .map((player) => {
                    const team = state.teams.find(t => t.id === player.teamId);
                    return (
                      <option key={player.id} value={player.id}>
                        {player.name} {team ? `(${team.emoji} ${team.name})` : ''}
                      </option>
                    );
                  })}
              </select>
            </div>
          )}

          <div className="bonus-section">
            <label>
              <span className="bonus-label">🌟 Holiday Bonus (+1 pt)</span>
              <span className="bonus-desc">Award to a team for crowd favorite moment</span>
            </label>
            <select
              value={bonusTeam}
              onChange={(e) => setBonusTeam(e.target.value)}
              className="bonus-select"
            >
              <option value="">No bonus</option>
              {state.teams.map((team) => (
                <option key={team.id} value={team.id}>
                  {team.emoji} {team.name}
                </option>
              ))}
            </select>
          </div>
        </div>

        <div className="modal-footer">
          <button onClick={onClose} className="btn btn-secondary">
            Cancel
          </button>
          <button
            onClick={handleSubmit}
            className="btn btn-primary"
            disabled={!canSubmit()}
          >
            Submit Score
          </button>
        </div>
      </div>
    </div>
  );
};
