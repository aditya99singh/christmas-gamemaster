import React, { useState, useRef, useCallback, useEffect } from 'react';
import { useGame } from '../../context/GameContext';
import './CallerMode.css';

interface CallerModeProps {
  onClose: () => void;
}

const BODY_PARTS = ['Head', 'Shoulders', 'Knees', 'Toes'];
const DROP_WORD = 'DROP!';

type Speed = 'slow' | 'medium' | 'fast';

const SPEED_DELAYS: Record<Speed, number> = {
  slow: 1200,
  medium: 800,
  fast: 500,
};

export const CallerMode: React.FC<CallerModeProps> = ({ onClose }) => {
  const { state, dispatch } = useGame();
  const [isRunning, setIsRunning] = useState(false);
  const [transcript, setTranscript] = useState<string[]>([]);
  const [currentWord, setCurrentWord] = useState<string | null>(null);
  const [showDrop, setShowDrop] = useState(false);
  const [voiceEnabled, setVoiceEnabled] = useState(state.settings.voiceEnabled);
  const [speed, setSpeed] = useState<Speed>(state.settings.callerSpeed);
  const [lastSequence, setLastSequence] = useState<string[]>([]);

  const timeoutRef = useRef<number | null>(null);
  const sequenceRef = useRef<string[]>([]);
  const indexRef = useRef(0);

  const speechSupported = typeof window !== 'undefined' && 'speechSynthesis' in window;

  const speak = useCallback((text: string) => {
    if (!voiceEnabled || !speechSupported) return;

    // Cancel any ongoing speech
    window.speechSynthesis.cancel();

    const utterance = new SpeechSynthesisUtterance(text);
    utterance.rate = speed === 'slow' ? 0.8 : speed === 'fast' ? 1.2 : 1;
    utterance.pitch = text === DROP_WORD ? 1.3 : 1;
    utterance.volume = 1;

    // Try to use a clear voice
    const voices = window.speechSynthesis.getVoices();
    const englishVoice = voices.find(v => v.lang.startsWith('en') && v.name.includes('English'));
    if (englishVoice) {
      utterance.voice = englishVoice;
    }

    window.speechSynthesis.speak(utterance);
  }, [voiceEnabled, speechSupported, speed]);

  const generateSequence = useCallback((): string[] => {
    // Random length between 6 and 14
    const length = Math.floor(Math.random() * 9) + 6;
    const sequence: string[] = [];

    for (let i = 0; i < length; i++) {
      // Weighted random - slightly favor variety
      const randomIndex = Math.floor(Math.random() * BODY_PARTS.length);
      sequence.push(BODY_PARTS[randomIndex]);
    }

    sequence.push(DROP_WORD);
    return sequence;
  }, []);

  const runSequence = useCallback(() => {
    const currentIndex = indexRef.current;
    const sequence = sequenceRef.current;

    if (currentIndex >= sequence.length) {
      setIsRunning(false);
      setCurrentWord(null);
      return;
    }

    const word = sequence[currentIndex];
    setCurrentWord(word);
    setTranscript(prev => [...prev, word]);

    if (word === DROP_WORD) {
      setShowDrop(true);
      speak(word);
      setTimeout(() => setShowDrop(false), 1500);
      setIsRunning(false);
      setCurrentWord(null);
      return;
    }

    speak(word);
    indexRef.current++;

    timeoutRef.current = window.setTimeout(runSequence, SPEED_DELAYS[speed]);
  }, [speak, speed]);

  const handleStart = useCallback(() => {
    // Clear previous state
    if (timeoutRef.current) {
      clearTimeout(timeoutRef.current);
    }
    window.speechSynthesis.cancel();

    const newSequence = generateSequence();
    sequenceRef.current = newSequence;
    setLastSequence(newSequence);
    indexRef.current = 0;

    setTranscript([]);
    setShowDrop(false);
    setIsRunning(true);

    // Small delay before starting
    timeoutRef.current = window.setTimeout(runSequence, 500);
  }, [generateSequence, runSequence]);

  const handleStop = useCallback(() => {
    if (timeoutRef.current) {
      clearTimeout(timeoutRef.current);
    }
    window.speechSynthesis.cancel();
    setIsRunning(false);
    setCurrentWord(null);
  }, []);

  const handleReplay = useCallback(() => {
    if (lastSequence.length === 0) return;

    if (timeoutRef.current) {
      clearTimeout(timeoutRef.current);
    }
    window.speechSynthesis.cancel();

    sequenceRef.current = lastSequence;
    indexRef.current = 0;

    setTranscript([]);
    setShowDrop(false);
    setIsRunning(true);

    timeoutRef.current = window.setTimeout(runSequence, 500);
  }, [lastSequence, runSequence]);

  // Cleanup on unmount
  useEffect(() => {
    return () => {
      if (timeoutRef.current) {
        clearTimeout(timeoutRef.current);
      }
      window.speechSynthesis.cancel();
    };
  }, []);

  // Update settings when changed
  useEffect(() => {
    dispatch({
      type: 'UPDATE_SETTINGS',
      settings: { voiceEnabled, callerSpeed: speed },
    });
  }, [voiceEnabled, speed, dispatch]);

  return (
    <div className={`caller-mode ${showDrop ? 'drop-active' : ''}`}>
      <div className="caller-header">
        <h2>🎤 Caller Mode</h2>
        <button onClick={onClose} className="modal-close">×</button>
      </div>

      <div className="caller-body">
        <div className={`transcript-area ${isRunning ? 'running' : ''}`}>
          {transcript.length === 0 && !isRunning && (
            <p className="transcript-placeholder">
              Press Start to begin calling!
            </p>
          )}
          {transcript.map((word, index) => (
            <span
              key={index}
              className={`transcript-word ${word === DROP_WORD ? 'drop-word' : ''} ${
                index === transcript.length - 1 ? 'current' : ''
              }`}
            >
              {word}
            </span>
          ))}
        </div>

        {currentWord && currentWord !== DROP_WORD && (
          <div className="current-word-display">
            {currentWord}
          </div>
        )}

        {showDrop && (
          <div className="drop-overlay">
            <span className="drop-text">DROP!</span>
            <div className="confetti">
              {[...Array(20)].map((_, i) => (
                <div key={i} className="confetti-piece" style={{
                  left: `${Math.random() * 100}%`,
                  animationDelay: `${Math.random() * 0.5}s`,
                  backgroundColor: ['#ff0000', '#00ff00', '#ffd700', '#ffffff'][Math.floor(Math.random() * 4)],
                }} />
              ))}
            </div>
          </div>
        )}
      </div>

      <div className="caller-controls">
        <div className="control-row">
          <div className="control-buttons">
            {!isRunning ? (
              <button onClick={handleStart} className="btn btn-primary btn-large">
                ▶️ Start
              </button>
            ) : (
              <button onClick={handleStop} className="btn btn-danger btn-large">
                ⏹️ Stop
              </button>
            )}
            <button
              onClick={handleReplay}
              className="btn btn-secondary"
              disabled={isRunning || lastSequence.length === 0}
            >
              🔄 Replay
            </button>
          </div>
        </div>

        <div className="settings-row">
          <label className="voice-toggle">
            <input
              type="checkbox"
              checked={voiceEnabled}
              onChange={(e) => setVoiceEnabled(e.target.checked)}
              disabled={!speechSupported}
            />
            <span>🔊 Voice {!speechSupported && '(unavailable)'}</span>
          </label>

          <div className="speed-control">
            <span>Speed:</span>
            <select
              value={speed}
              onChange={(e) => setSpeed(e.target.value as Speed)}
              disabled={isRunning}
              className="speed-select"
            >
              <option value="slow">Slow</option>
              <option value="medium">Medium</option>
              <option value="fast">Fast</option>
            </select>
          </div>
        </div>
      </div>
    </div>
  );
};
