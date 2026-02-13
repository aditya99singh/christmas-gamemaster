import React, { useState } from 'react';
import { useGame } from '../../context/GameContext';

export const TeamCards: React.FC = () => {
  const { state } = useGame();

  return (
    <div className="team-cards">
      {state.teams.map((team) => (
        <TeamCard key={team.id} teamId={team.id} />
      ))}
    </div>
  );
};

const TeamCard: React.FC<{ teamId: string }> = ({ teamId }) => {
  const { state, dispatch } = useGame();
  const [isEditing, setIsEditing] = useState(false);
  const [editName, setEditName] = useState('');

  const team = state.teams.find(t => t.id === teamId);
  if (!team) return null;

  const teamPlayers = state.players.filter(p => p.teamId === teamId);

  const handleEditStart = () => {
    setEditName(team.name);
    setIsEditing(true);
  };

  const handleEditSave = () => {
    if (editName.trim()) {
      dispatch({ type: 'UPDATE_TEAM_NAME', teamId, name: editName.trim() });
    }
    setIsEditing(false);
  };

  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === 'Enter') {
      handleEditSave();
    } else if (e.key === 'Escape') {
      setIsEditing(false);
    }
  };

  return (
    <div className={`team-card team-card-${teamId}`}>
      <div className="team-card-header">
        <span className="team-emoji">{team.emoji}</span>
        {isEditing ? (
          <input
            type="text"
            value={editName}
            onChange={(e) => setEditName(e.target.value)}
            onBlur={handleEditSave}
            onKeyDown={handleKeyDown}
            className="team-name-input"
            autoFocus
            maxLength={20}
          />
        ) : (
          <h3 className="team-name" onClick={handleEditStart}>
            {team.name}
            <span className="edit-hint">✏️</span>
          </h3>
        )}
      </div>

      <div className="team-players">
        {teamPlayers.length === 0 ? (
          <p className="no-players">No players yet</p>
        ) : (
          <ul>
            {teamPlayers.map((player) => (
              <li key={player.id}>{player.name}</li>
            ))}
          </ul>
        )}
      </div>

      <div className="team-count">
        {teamPlayers.length} player{teamPlayers.length !== 1 ? 's' : ''}
      </div>
    </div>
  );
};
