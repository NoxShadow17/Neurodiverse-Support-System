import { useEffect } from 'react';
import { useAppStore } from '../../store/useAppStore';
import { createAgent } from '../../ai/AgentCore';
import './QuickActions.css';

export default function QuickActions() {
    const { showNotification, setActiveTool, setCurrentMode } = useAppStore();
    const agent = createAgent(useAppStore);

    // Register keyboard shortcuts
    useEffect(() => {
        const handleKeyPress = (e) => {
            // Alt+S: I'm stuck
            if (e.altKey && e.key.toLowerCase() === 's') {
                e.preventDefault();
                handleStuck();
            }
            // Alt+D: I'm distracted
            if (e.altKey && e.key.toLowerCase() === 'd') {
                e.preventDefault();
                handleDistracted();
            }
            // Alt+H: Simplify this
            if (e.altKey && e.key.toLowerCase() === 'h') {
                e.preventDefault();
                handleSimplify();
            }
        };

        window.addEventListener('keydown', handleKeyPress);
        return () => window.removeEventListener('keydown', handleKeyPress);
    }, []);

    const handleStuck = () => {
        const result = agent.handleQuickAction('stuck');

        showNotification({
            type: 'info',
            title: 'Let\'s Break It Down',
            message: result.message,
            duration: 5000
        });

        // Navigate to task breakdown
        setCurrentMode('adhd');
        setActiveTool('tasks');
    };

    const handleDistracted = () => {
        const result = agent.handleQuickAction('distracted');

        showNotification({
            type: 'success',
            title: 'Context Saved',
            message: result.message,
            duration: 5000
        });

        // Navigate to timer
        setCurrentMode('adhd');
        setActiveTool('timer');
    };

    const handleSimplify = () => {
        const result = agent.handleQuickAction('simplify');

        showNotification({
            type: 'info',
            title: 'Text Simplifier',
            message: result.message,
            duration: 5000
        });

        // Navigate to simplifier
        setCurrentMode('dyslexia');
        setActiveTool('simplifier');
    };

    return (
        <div className="quick-actions">
            <button
                className="quick-action-btn stuck-btn"
                onClick={handleStuck}
                aria-label="I'm stuck - Get help with tasks (Alt+S)"
                title="I'm stuck (Alt+S)"
            >
                <span className="btn-icon">🤔</span>
                <span className="btn-label">Stuck</span>
            </button>

            <button
                className="quick-action-btn distracted-btn"
                onClick={handleDistracted}
                aria-label="I'm distracted - Save context (Alt+D)"
                title="I'm distracted (Alt+D)"
            >
                <span className="btn-icon">💭</span>
                <span className="btn-label">Distracted</span>
            </button>

            <button
                className="quick-action-btn simplify-btn"
                onClick={handleSimplify}
                aria-label="Simplify this - Simplify text (Alt+H)"
                title="Simplify (Alt+H)"
            >
                <span className="btn-icon">📝</span>
                <span className="btn-label">Simplify</span>
            </button>
        </div>
    );
}
