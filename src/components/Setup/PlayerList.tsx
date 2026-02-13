import React from 'react';
import { useGame } from '../../context/GameContext';

export const PlayerList: React.FC = () => {
  const { state, dispatch } = useGame();

  const handleRemove = (id: string) => {
    dispatch({ type: 'REMOVE_PLAYER', id });
  };

  const handleTeamAssign = (playerId: string, teamId: string) => {
    dispatch({
      type: 'ASSIGN_PLAYER_TO_TEAM',
      playerId,
      teamId: teamId || null,
    });
  };

  if (state.players.length === 0) {
    return <p className="empty-list">No players added yet. Add some players above!</p>;
  }

  return (
    <ul className="player-list">
      {state.players.map((player) => {
        const team = state.teams.find(t => t.id === player.teamId);
        return (
          <li key={player.id} className="player-item">
            <span className="player-name">{player.name}</span>

            {state.settings.assignmentMode === 'manual' && (
              <select
                value={player.teamId || ''}
                onChange={(e) => handleTeamAssign(player.id, e.target.value)}
                className="team-assign-select"
              >
                <option value="">Unassigned</option>
                {state.teams.map((t) => (
                  <option key={t.id} value={t.id}>
                    {t.emoji} {t.name}
                  </option>
                ))}
              </select>
            )}

            {state.settings.assignmentMode === 'random' && team && (
              <span className="player-team-badge" style={{ background: getTeamColor(team.id) }}>
                {team.emoji} {team.name}
              </span>
            )}

            <button
              onClick={() => handleRemove(player.id)}
              className="btn-remove"
              aria-label={`Remove ${player.name}`}
            >
              ❌
            </button>
          </li>
        );
      })}
    </ul>
  );
};

const getTeamColor = (teamId: string): string => {
  const colors: Record<string, string> = {
    'team-1': 'rgba(34, 139, 34, 0.3)',
    'team-2': 'rgba(178, 34, 34, 0.3)',
    'team-3': 'rgba(0, 100, 0, 0.3)',
    'team-4': 'rgba(70, 130, 180, 0.3)',
  };
  return colors[teamId] || 'rgba(128, 128, 128, 0.3)';
};
