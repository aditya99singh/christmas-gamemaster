# Christmas Gamemaster

A festive scorekeeper app for Christmas game nights. Manage teams, track scores across multiple party games, and crown the ultimate holiday champions.

## Features

- **Team Management**: Create 2-4 teams with customizable names and festive defaults (Team Tinsel, Team Jingle, Team Holly, Team Snowflake)
- **Player Assignment**: Add players and assign them to teams randomly or manually
- **Pre-loaded Games**: Comes with 10 classic party games ready to play:
  - Christmas Tree Stack
  - Head, Shoulders, Knees, Toes Cup (with caller mode)
  - Candy Cane Jangle Dangle
  - Lights Out
  - Jingle Butts
  - Christmas Drop
  - Spoons
  - Balloon Stomp
  - Bow Battle
  - Charades
- **Multiple Game Types**: Supports team-vs-team, head-to-head, and free-for-all scoring
- **Custom Games**: Add your own games to the lineup
- **Tiebreaker**: Musical Spoons tiebreaker game when teams are tied
- **Persistent State**: Your game night progress is saved automatically
- **Festive UI**: Snowfall animation and holiday-themed design

## Getting Started

### Prerequisites

- Node.js 18+
- npm or yarn

### Installation

```bash
# Clone the repository
git clone https://github.com/YOUR_USERNAME/christmas-gamemaster.git
cd christmas-gamemaster

# Install dependencies
npm install

# Start the development server
npm run dev
```

The app will be available at `http://localhost:5173`

### Build for Production

```bash
npm run build
```

The built files will be in the `dist` folder.

### Preview Production Build

```bash
npm run preview
```

## Usage

1. **Setup**: Add player names and choose the number of teams (2-4)
2. **Assign Teams**: Shuffle randomly or manually drag players to teams
3. **Play Games**: Click on each game card to record the winner and award points
4. **Track Scores**: Watch the leaderboard update in real-time
5. **Tiebreaker**: If teams are tied at the end, enable the Musical Spoons tiebreaker

## Tech Stack

- React 19
- TypeScript
- Vite
- CSS (no framework)

## License

MIT
