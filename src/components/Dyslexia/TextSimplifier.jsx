import { useState } from 'react';
import { useAppStore } from '../../store/useAppStore';
import { createAgent } from '../../ai/AgentCore';
import './TextSimplifier.css';

export default function TextSimplifier() {
    const { preferences, updatePreferences } = useAppStore();
    const [inputText, setInputText] = useState('');
    const [simplifiedText, setSimplifiedText] = useState('');
    const [isSimplifying, setIsSimplifying] = useState(false);
    const [level, setLevel] = useState(preferences.simplificationLevel || 'moderate');

    const agent = createAgent(useAppStore);

    const handleSimplify = async () => {
        if (!inputText.trim()) return;

        setIsSimplifying(true);
        setSimplifiedText(''); // Clear previous result

        try {
            const result = await agent.simplifyText(inputText, level);
            // Handle both object response and string response
            const simplified = result.simplified || result;
            setSimplifiedText(simplified);

            // Remember preference
            updatePreferences({ simplificationLevel: level });
        } catch (error) {
            console.error('Simplification error:', error);
            setSimplifiedText('Error: Failed to simplify text. Please try again.');
        } finally {
            setIsSimplifying(false);
        }
    };

    const handleCopy = () => {
        navigator.clipboard.writeText(simplifiedText);
        // Could show a toast notification here
    };

    const handleClear = () => {
        setInputText('');
        setSimplifiedText('');
    };

    return (
        <div className="text-simplifier">
            <div className="simplifier-header">
                <h2>📝 Text Simplifier</h2>
                <p className="simplifier-subtitle">
                    Make complex text easier to understand
                </p>
            </div>

            <div className="simplification-controls">
                <label className="control-label">
                    Simplification Level:
                </label>
                <div className="level-buttons">
                    <button
                        className={`btn ${level === 'simple' ? 'btn-primary' : 'btn-outline'}`}
                        onClick={() => setLevel('simple')}
                    >
                        Simple
                    </button>
                    <button
                        className={`btn ${level === 'moderate' ? 'btn-primary' : 'btn-outline'}`}
                        onClick={() => setLevel('moderate')}
                    >
                        Moderate
                    </button>
                    <button
                        className={`btn ${level === 'original' ? 'btn-primary' : 'btn-outline'}`}
                        onClick={() => setLevel('original')}
                    >
                        Original
                    </button>
                </div>
            </div>

            <div className="simplifier-workspace">
                <div className="text-panel">
                    <div className="panel-header">
                        <h3>Original Text</h3>
                        <span className="word-count">
                            {inputText.split(/\s+/).filter(w => w).length} words
                        </span>
                    </div>
                    <textarea
                        className="input text-input"
                        value={inputText}
                        onChange={(e) => setInputText(e.target.value)}
                        placeholder="Paste or type the text you want to simplify..."
                        rows="12"
                    />
                    <div className="panel-actions">
                        <button
                            className="btn btn-primary btn-lg"
                            onClick={handleSimplify}
                            disabled={!inputText.trim() || isSimplifying}
                        >
                            {isSimplifying ? '⏳ Simplifying...' : '✨ Simplify Text'}
                        </button>
                        <button
                            className="btn btn-outline"
                            onClick={handleClear}
                            disabled={!inputText}
                        >
                            Clear
                        </button>
                    </div>
                </div>

                {simplifiedText && (
                    <div className="text-panel">
                        <div className="panel-header">
                            <h3>Simplified Text</h3>
                            <span className="word-count">
                                {simplifiedText.split(/\s+/).filter(w => w).length} words
                            </span>
                        </div>
                        <div className="simplified-output">
                            {simplifiedText}
                        </div>
                        <div className="panel-actions">
                            <button
                                className="btn btn-secondary"
                                onClick={handleCopy}
                            >
                                📋 Copy
                            </button>
                        </div>
                    </div>
                )}
            </div>

            <div className="simplifier-tips">
                <h3>💡 How It Works</h3>
                <ul>
                    <li><strong>Simple:</strong> Maximum simplification with shorter sentences and basic words</li>
                    <li><strong>Moderate:</strong> Balanced simplification that keeps some detail</li>
                    <li><strong>Original:</strong> Shows the text as-is for comparison</li>
                </ul>
                <p className="tip-note">
                    The meaning stays the same - just clearer and easier to read!
                </p>
            </div>
        </div>
    );
}
