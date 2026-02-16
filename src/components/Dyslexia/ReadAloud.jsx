import { useState, useEffect, useRef } from 'react';
import { useAppStore } from '../../store/useAppStore';
import './ReadAloud.css';

export default function ReadAloud() {
    const { preferences, updatePreferences, readingState, startReading, pauseReading, resumeReading, stopReading, updateWordIndex } = useAppStore();

    const [text, setText] = useState('');
    const [voices, setVoices] = useState([]);
    const [selectedVoice, setSelectedVoice] = useState(preferences.voiceIndex || 0);
    const [speed, setSpeed] = useState(preferences.readingSpeed || 1.0);
    const [highlightedWord, setHighlightedWord] = useState(-1);

    const synthRef = useRef(window.speechSynthesis);
    const utteranceRef = useRef(null);

    // Load available voices
    useEffect(() => {
        const loadVoices = () => {
            const availableVoices = synthRef.current.getVoices();
            setVoices(availableVoices);
        };

        loadVoices();
        if (synthRef.current.onvoiceschanged !== undefined) {
            synthRef.current.onvoiceschanged = loadVoices;
        }
    }, []);

    const handleStartReading = () => {
        if (!text.trim()) return;

        // Cancel any ongoing speech
        synthRef.current.cancel();

        // Create utterance
        const utterance = new SpeechSynthesisUtterance(text);
        utterance.voice = voices[selectedVoice] || null;
        utterance.rate = speed;

        // Word boundary highlighting
        const words = text.split(/\s+/);
        let wordIndex = 0;

        utterance.onboundary = (event) => {
            if (event.name === 'word') {
                setHighlightedWord(wordIndex);
                updateWordIndex(wordIndex);
                wordIndex++;
            }
        };

        utterance.onend = () => {
            stopReading();
            setHighlightedWord(-1);
        };

        utterance.onerror = (event) => {
            console.error('Speech synthesis error:', event);
            stopReading();
        };

        utteranceRef.current = utterance;
        synthRef.current.speak(utterance);
        startReading(text);

        // Save preferences
        updatePreferences({
            voiceIndex: selectedVoice,
            readingSpeed: speed
        });
    };

    const handlePause = () => {
        synthRef.current.pause();
        pauseReading();
    };

    const handleResume = () => {
        synthRef.current.resume();
        resumeReading();
    };

    const handleStop = () => {
        synthRef.current.cancel();
        stopReading();
        setHighlightedWord(-1);
    };

    const renderTextWithHighlight = () => {
        if (!text) return null;

        const words = text.split(/(\s+)/);
        let wordIndex = 0;

        return words.map((word, index) => {
            if (word.trim()) {
                const isHighlighted = wordIndex === highlightedWord;
                const element = (
                    <span
                        key={index}
                        className={`read-word ${isHighlighted ? 'highlighted' : ''}`}
                    >
                        {word}
                    </span>
                );
                wordIndex++;
                return element;
            }
            return <span key={index}>{word}</span>;
        });
    };

    return (
        <div className="read-aloud">
            <div className="reader-header">
                <h2>🔊 Read Aloud</h2>
                <p className="reader-subtitle">
                    Listen to text with adjustable speed and voice
                </p>
            </div>

            <div className="reader-controls">
                <div className="control-group">
                    <label htmlFor="voice-select">Voice:</label>
                    <select
                        id="voice-select"
                        className="input"
                        value={selectedVoice}
                        onChange={(e) => setSelectedVoice(Number(e.target.value))}
                        disabled={readingState.isReading}
                    >
                        {voices.map((voice, index) => (
                            <option key={index} value={index}>
                                {voice.name} ({voice.lang})
                            </option>
                        ))}
                    </select>
                </div>

                <div className="control-group">
                    <label htmlFor="speed-slider">
                        Speed: {speed.toFixed(1)}x
                    </label>
                    <input
                        id="speed-slider"
                        type="range"
                        min="0.5"
                        max="2.0"
                        step="0.1"
                        value={speed}
                        onChange={(e) => setSpeed(Number(e.target.value))}
                        className="speed-slider"
                        disabled={readingState.isReading}
                    />
                    <div className="speed-labels">
                        <span>0.5x</span>
                        <span>1.0x</span>
                        <span>2.0x</span>
                    </div>
                </div>
            </div>

            <div className="reader-workspace">
                <div className="text-input-section">
                    <h3>Text to Read</h3>
                    <textarea
                        className="input text-area"
                        value={text}
                        onChange={(e) => setText(e.target.value)}
                        placeholder="Paste or type the text you want to hear..."
                        rows="8"
                        disabled={readingState.isReading}
                    />
                </div>

                {text && readingState.isReading && (
                    <div className="reading-display">
                        <h3>Now Reading</h3>
                        <div className="reading-text">
                            {renderTextWithHighlight()}
                        </div>
                    </div>
                )}
            </div>

            <div className="playback-controls">
                {!readingState.isReading ? (
                    <button
                        className="btn btn-primary btn-lg"
                        onClick={handleStartReading}
                        disabled={!text.trim()}
                    >
                        ▶️ Start Reading
                    </button>
                ) : readingState.isPaused ? (
                    <>
                        <button
                            className="btn btn-primary btn-lg"
                            onClick={handleResume}
                        >
                            ▶️ Resume
                        </button>
                        <button
                            className="btn btn-outline"
                            onClick={handleStop}
                        >
                            ⏹️ Stop
                        </button>
                    </>
                ) : (
                    <>
                        <button
                            className="btn btn-secondary btn-lg"
                            onClick={handlePause}
                        >
                            ⏸️ Pause
                        </button>
                        <button
                            className="btn btn-outline"
                            onClick={handleStop}
                        >
                            ⏹️ Stop
                        </button>
                    </>
                )}
            </div>

            <div className="reader-tips">
                <h3>💡 Reading Tips</h3>
                <ul>
                    <li>Adjust speed to match your comfort level</li>
                    <li>Try different voices to find what works best</li>
                    <li>Follow along with word highlighting</li>
                    <li>Use headphones for better focus</li>
                </ul>
            </div>
        </div>
    );
}
