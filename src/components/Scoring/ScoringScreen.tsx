import React, { useState, useEffect } from 'react';
import { useGame } from '../../context/GameContext';
import type { Game, GameType } from '../../types';
import { GameCard } from './GameCard';
import { ScoreModal } from './ScoreModal';
import { ConfirmModal } from '../common/ConfirmModal';
import './ScoringScreen.css';

export const ScoringScreen: React.FC = () => {
  const { state, dispatch, isTied } = useGame();
  const [selectedGame, setSelectedGame] = useState<Game | null>(null);
  const [showResetConfirm, setShowResetConfirm] = useState(false);
  const [showTiePrompt, setShowTiePrompt] = useState(false);
  const [editingTeamId, setEditingTeamId] = useState<string | null>(null);
  const [editScore, setEditScore] = useState('');
  const [showAddGame, setShowAddGame] = useState(false);
  const [newGameName, setNewGameName] = useState('');
  const [newGameIcon, setNewGameIcon] = useState('🎮');
  const [newGameType, setNewGameType] = useState<GameType>('team-vs-team');
  const [showRemovedGames, setShowRemovedGames] = useState(false);

  // Check for tie after Charades (last main game before tiebreaker)
  useEffect(() => {
    const charadesGame = state.games.find(g => g.name === 'Charades');
    const activeMainGames = state.games.filter(g => g.type !== 'tiebreak' && !g.isRemoved);
    const allMainGamesComplete = activeMainGames.every(g => g.status === 'completed');

    if (charadesGame?.status === 'completed' && allMainGamesComplete && isTied() && !state.tiebreakerEnabled) {
      setShowTiePrompt(true);
    }
  }, [state.games, isTied, state.tiebreakerEnabled]);

  const handleBack = () => {
    dispatch({ type: 'NAVIGATE', screen: 'setup' });
  };

  const handleReset = () => {
    dispatch({ type: 'RESET_NIGHT' });
  };

  const handleEnableTiebreaker = () => {
    dispatch({ type: 'TOGGLE_TIEBREAKER', enabled: true });
    setShowTiePrompt(false);
  };

  const handleScoreEdit = (teamId: string, currentScore: number) => {
    setEditingTeamId(teamId);
    setEditScore(currentScore.toString());
  };

  const handleScoreSave = () => {
    if (editingTeamId) {
      const newScore = parseInt(editScore) || 0;
      dispatch({ type: 'SET_TEAM_SCORE', teamId: editingTeamId, score: newScore });
      setEditingTeamId(null);
    }
  };

  const handleScoreKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === 'Enter') {
      handleScoreSave();
    } else if (e.key === 'Escape') {
      setEditingTeamId(null);
    }
  };

  const handleAddGame = () => {
    if (newGameName.trim()) {
      dispatch({
        type: 'ADD_CUSTOM_GAME',
        name: newGameName.trim(),
        icon: newGameIcon,
        gameType: newGameType,
      });
      setNewGameName('');
      setNewGameIcon('🎮');
      setNewGameType('team-vs-team');
      setShowAddGame(false);
    }
  };

  const mainGames = state.games.filter(g => g.type !== 'tiebreak' && !g.isRemoved);
  const removedGames = state.games.filter(g => g.isRemoved);
  const tiebreakerGame = state.games.find(g => g.type === 'tiebreak' && !g.isRemoved);

  return (
    <div className="scoring-screen">
      <header className="scoring-header">
        <div className="header-top">
          <button onClick={handleBack} className="btn btn-secondary btn-small">
            ← Setup
          </button>
          <h1>🎄 Game Night</h1>
          <button onClick={() => setShowResetConfirm(true)} className="btn btn-danger btn-small">
            Reset
          </button>
        </div>

        <div className="score-chips">
          {state.teams.map((team) => (
            <div key={team.id} className={`score-chip score-chip-${team.id}`}>
              <span className="chip-emoji">{team.emoji}</span>
              <span className="chip-name">{team.name}</span>
              {editingTeamId === team.id ? (
                <input
                  type="number"
                  value={editScore}
                  onChange={(e) => setEditScore(e.target.value)}
                  onBlur={handleScoreSave}
                  onKeyDown={handleScoreKeyDown}
                  className="score-edit-input"
                  autoFocus
                />
              ) : (
                <span
                  className="chip-score editable"
                  onClick={() => handleScoreEdit(team.id, team.score)}
                  title="Click to edit score"
                >
                  {team.score}
                </span>
              )}
            </div>
          ))}
        </div>
      </header>

      <main className="games-list">
        <div className="games-header">
          <h2>Games</h2>
          <button onClick={() => setShowAddGame(true)} className="btn btn-secondary btn-small">
            + Add Game
          </button>
        </div>

        {mainGames.map((game, index) => (
          <GameCard
            key={game.id}
            game={game}
            gameNumber={index + 1}
            onScore={() => setSelectedGame(game)}
            showRemove
          />
        ))}

        {tiebreakerGame && (
          <div className="tiebreaker-section">
            <div className="tiebreaker-header">
              <h3>🎵 Tiebreaker</h3>
              {!state.tiebreakerEnabled && (
                <label className="tiebreaker-toggle">
                  <input
                    type="checkbox"
                    checked={state.tiebreakerEnabled}
                    onChange={(e) => dispatch({ type: 'TOGGLE_TIEBREAKER', enabled: e.target.checked })}
                  />
                  <span>Enable Tiebreaker</span>
                </label>
              )}
            </div>
            {state.tiebreakerEnabled && (
              <GameCard
                game={tiebreakerGame}
                gameNumber={mainGames.length + 1}
                onScore={() => setSelectedGame(tiebreakerGame)}
                showRemove
              />
            )}
          </div>
        )}

        {removedGames.length > 0 && (
          <div className="removed-games-section">
            <button
              onClick={() => setShowRemovedGames(!showRemovedGames)}
              className="removed-toggle"
            >
              {showRemovedGames ? '▼' : '▶'} Removed Games ({removedGames.length})
            </button>
            {showRemovedGames && (
              <div className="removed-games-list">
                {removedGames.map((game) => (
                  <div key={game.id} className="removed-game-item">
                    <span>{game.icon} {game.name}</span>
                    <button
                      onClick={() => dispatch({ type: 'RESTORE_GAME', gameId: game.id })}
                      className="btn btn-secondary btn-small"
                    >
                      Restore
                    </button>
                  </div>
                ))}
              </div>
            )}
          </div>
        )}
      </main>

      {selectedGame && (
        <ScoreModal
          game={selectedGame}
          onClose={() => setSelectedGame(null)}
        />
      )}

      {showResetConfirm && (
        <ConfirmModal
          title="Reset Game Night?"
          message="This will clear all scores and player assignments. Are you sure?"
          confirmText="Reset Everything"
          onConfirm={handleReset}
          onCancel={() => setShowResetConfirm(false)}
        />
      )}

      {showTiePrompt && (
        <ConfirmModal
          title="It's a Tie! 🎉"
          message="Scores are tied after all main games. Would you like to enable the Musical Spoons tiebreaker?"
          confirmText="Enable Tiebreaker"
          cancelText="Not Now"
          onConfirm={handleEnableTiebreaker}
          onCancel={() => setShowTiePrompt(false)}
        />
      )}

      {showAddGame && (
        <div className="modal-overlay" onClick={() => setShowAddGame(false)}>
          <div className="modal add-game-modal" onClick={e => e.stopPropagation()}>
            <div className="modal-header">
              <h2>Add Custom Game</h2>
              <button onClick={() => setShowAddGame(false)} className="modal-close">×</button>
            </div>
            <div className="modal-body">
              <div className="form-group">
                <label>Game Name</label>
                <input
                  type="text"
                  value={newGameName}
                  onChange={(e) => setNewGameName(e.target.value)}
                  placeholder="Enter game name..."
                  className="form-input"
                  maxLength={40}
                />
              </div>
              <div className="form-group">
                <label>Icon (emoji)</label>
                <input
                  type="text"
                  value={newGameIcon}
                  onChange={(e) => setNewGameIcon(e.target.value)}
                  className="form-input icon-input"
                  maxLength={4}
                />
              </div>
              <div className="form-group">
                <label>Game Type</label>
                <select
                  value={newGameType}
                  onChange={(e) => setNewGameType(e.target.value as GameType)}
                  className="form-select"
                >
                  <option value="team-vs-team">Team vs Team (+2 to winner)</option>
                  <option value="h2h">Head to Head (+2 to winner)</option>
                  <option value="ffa">Free for All (+2/+1 for 1st/2nd)</option>
                </select>
              </div>
            </div>
            <div className="modal-footer">
              <button onClick={() => setShowAddGame(false)} className="btn btn-secondary">
                Cancel
              </button>
              <button
                onClick={handleAddGame}
                className="btn btn-primary"
                disabled={!newGameName.trim()}
              >
                Add Game
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
