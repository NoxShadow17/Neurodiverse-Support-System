import { useAppStore } from '../../store/useAppStore';
import './Home.css';

export default function Home() {
    const { setCurrentMode, setActiveTool } = useAppStore();

    const features = [
        {
            category: 'adhd',
            title: 'ADHD Support',
            icon: '🎯',
            description: 'Tools to help you focus and manage tasks',
            tools: [
                { id: 'timer', name: 'Focus Timer', icon: '⏱️', desc: 'Pomodoro-style focus sessions' },
                { id: 'tasks', name: 'Task Breakdown', icon: '✓', desc: 'Break tasks into steps' },
            ]
        },
        {
            category: 'dyslexia',
            title: 'Dyslexia Support',
            icon: '📖',
            description: 'Tools to make reading easier',
            tools: [
                { id: 'simplifier', name: 'Text Simplifier', icon: '📝', desc: 'Simplify complex text' },
                { id: 'reader', name: 'Read Aloud', icon: '🔊', desc: 'Text-to-speech with highlighting' },
            ]
        }
    ];

    const handleToolClick = (category, toolId) => {
        setCurrentMode(category);
        setActiveTool(toolId);
    };

    return (
        <div className="home">
            <div className="home-hero">
                <h1 className="hero-title">
                    Welcome to Your Support System
                </h1>
                <p className="hero-subtitle">
                    Adaptive tools designed to reduce cognitive load and help you thrive
                </p>
            </div>

            <div className="features-grid">
                {features.map((feature) => (
                    <div key={feature.category} className="feature-category">
                        <div className="category-header">
                            <span className="category-icon">{feature.icon}</span>
                            <h2>{feature.title}</h2>
                        </div>
                        <p className="category-description">{feature.description}</p>

                        <div className="tools-grid">
                            {feature.tools.map((tool) => (
                                <button
                                    key={tool.id}
                                    className="tool-card"
                                    onClick={() => handleToolClick(feature.category, tool.id)}
                                >
                                    <span className="tool-icon">{tool.icon}</span>
                                    <h3 className="tool-name">{tool.name}</h3>
                                    <p className="tool-desc">{tool.desc}</p>
                                </button>
                            ))}
                        </div>
                    </div>
                ))}
            </div>

            <div className="quick-tips">
                <h2>💡 Quick Tips</h2>
                <div className="tips-grid">
                    <div className="tip-card">
                        <h3>🤔 Feeling Stuck?</h3>
                        <p>Press <kbd>Alt+S</kbd> or click the "Stuck" button to get help breaking down your task</p>
                    </div>
                    <div className="tip-card">
                        <h3>💭 Got Distracted?</h3>
                        <p>Press <kbd>Alt+D</kbd> to save your context and start a focus timer</p>
                    </div>
                    <div className="tip-card">
                        <h3>📝 Text Too Complex?</h3>
                        <p>Press <kbd>Alt+H</kbd> to simplify any text you're reading</p>
                    </div>
                </div>
            </div>

            <div className="accessibility-note">
                <h3>♿ Fully Accessible</h3>
                <p>
                    This app is designed with accessibility in mind. Navigate with keyboard,
                    customize fonts and spacing, and use screen readers seamlessly.
                </p>
            </div>
        </div>
    );
}
