import React, { useState } from 'react';
import { useGame } from '../../context/GameContext';
import { PlayerList } from './PlayerList';
import { TeamCards } from './TeamCards';
import './SetupScreen.css';

export const SetupScreen: React.FC = () => {
  const { state, dispatch } = useGame();
  const [newPlayerName, setNewPlayerName] = useState('');

  const handleAddPlayer = (e: React.FormEvent) => {
    e.preventDefault();
    const trimmed = newPlayerName.trim();
    if (trimmed) {
      dispatch({ type: 'ADD_PLAYER', name: trimmed });
      setNewPlayerName('');
    }
  };

  const handleNumTeamsChange = (count: number) => {
    dispatch({ type: 'SET_NUM_TEAMS', count });
  };

  const handleShuffle = () => {
    dispatch({ type: 'SHUFFLE_TEAMS' });
  };

  const handleStartGame = () => {
    dispatch({ type: 'NAVIGATE', screen: 'scoring' });
  };

  const allPlayersAssigned = state.players.length > 0 &&
    state.players.every(p => p.teamId !== null);

  const canStartGame = state.players.length >= 2 && allPlayersAssigned;

  return (
    <div className="setup-screen">
      <header className="setup-header">
        <h1>🎅 Christmas Gamemaster</h1>
        <p className="subtitle">Get ready for a festive game night!</p>
      </header>

      <section className="add-player-section">
        <h2>Add Players</h2>
        <form onSubmit={handleAddPlayer} className="add-player-form">
          <input
            type="text"
            value={newPlayerName}
            onChange={(e) => setNewPlayerName(e.target.value)}
            placeholder="Enter player name..."
            className="player-input"
            maxLength={30}
          />
          <button type="submit" className="btn btn-primary" disabled={!newPlayerName.trim()}>
            Add
          </button>
        </form>

        <PlayerList />
      </section>

      <section className="team-config-section">
        <h2>Team Configuration</h2>

        <div className="config-row">
          <label htmlFor="num-teams">Number of Teams:</label>
          <select
            id="num-teams"
            value={state.settings.numTeams}
            onChange={(e) => handleNumTeamsChange(parseInt(e.target.value))}
            className="team-select"
          >
            <option value={2}>2 Teams</option>
            <option value={3}>3 Teams</option>
            <option value={4}>4 Teams</option>
          </select>
        </div>

        <div className="config-row">
          <label>Assignment Mode:</label>
          <div className="mode-toggle">
            <button
              className={`mode-btn ${state.settings.assignmentMode === 'random' ? 'active' : ''}`}
              onClick={() => dispatch({ type: 'SET_ASSIGNMENT_MODE', mode: 'random' })}
            >
              Random
            </button>
            <button
              className={`mode-btn ${state.settings.assignmentMode === 'manual' ? 'active' : ''}`}
              onClick={() => dispatch({ type: 'SET_ASSIGNMENT_MODE', mode: 'manual' })}
            >
              Manual
            </button>
          </div>
        </div>

        {state.settings.assignmentMode === 'random' && state.players.length > 0 && (
          <button onClick={handleShuffle} className="btn btn-secondary shuffle-btn">
            🎲 Shuffle into Teams
          </button>
        )}
      </section>

      <section className="teams-section">
        <h2>Teams</h2>
        <TeamCards />
      </section>

      <div className="start-section">
        <button
          onClick={handleStartGame}
          className="btn btn-start"
          disabled={!canStartGame}
        >
          🎄 Start Game Night
        </button>
        {!canStartGame && (
          <p className="helper-text">
            {state.players.length < 2
              ? 'Add at least 2 players to start'
              : 'Assign all players to teams to start'}
          </p>
        )}
      </div>
    </div>
  );
};
