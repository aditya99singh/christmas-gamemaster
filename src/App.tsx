import { GameProvider, useGame } from './context/GameContext';
import { SetupScreen } from './components/Setup/SetupScreen';
import { ScoringScreen } from './components/Scoring/ScoringScreen';
import { Snowfall } from './components/common/Snowfall';
import './App.css';

const AppContent = () => {
  const { state } = useGame();

  return (
    <div className="app">
      <Snowfall />
      {state.currentScreen === 'setup' ? <SetupScreen /> : <ScoringScreen />}
    </div>
  );
};

function App() {
  return (
    <GameProvider>
      <AppContent />
    </GameProvider>
  );
}

export default App;
