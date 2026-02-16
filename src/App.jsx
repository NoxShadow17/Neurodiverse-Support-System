import { useEffect } from 'react';
import { useAppStore } from './store/useAppStore';
import Home from './components/Home/Home';
import FocusTimer from './components/ADHD/FocusTimer';
import TaskBreakdown from './components/ADHD/TaskBreakdown';
import TextSimplifier from './components/Dyslexia/TextSimplifier';
import ReadAloud from './components/Dyslexia/ReadAloud';
import QuickActions from './components/Shared/QuickActions';
import './App.css';

function App() {
  const {
    currentMode,
    activeTool,
    setActiveTool,
    setCurrentMode,
    preferences,
    notification,
    clearNotification
  } = useAppStore();

  // Apply dyslexic font preference
  useEffect(() => {
    if (preferences.useDyslexicFont) {
      document.body.classList.add('dyslexic-font');
    } else {
      document.body.classList.remove('dyslexic-font');
    }
  }, [preferences.useDyslexicFont]);

  // Clear notification after duration
  useEffect(() => {
    if (notification) {
      const timer = setTimeout(() => {
        clearNotification();
      }, notification.duration || 5000);

      return () => clearTimeout(timer);
    }
  }, [notification, clearNotification]);

  const renderContent = () => {
    if (activeTool === 'timer') {
      return <FocusTimer />;
    }
    if (activeTool === 'tasks') {
      return <TaskBreakdown />;
    }
    if (activeTool === 'simplifier') {
      return <TextSimplifier />;
    }
    if (activeTool === 'reader') {
      return <ReadAloud />;
    }
    return <Home />;
  };

  const getToolName = () => {
    const toolNames = {
      timer: 'Focus Timer',
      tasks: 'Task Breakdown',
      simplifier: 'Text Simplifier',
      reader: 'Read Aloud',
    };
    return toolNames[activeTool] || 'Home';
  };

  return (
    <div className="app">
      {/* Skip to main content link for accessibility */}
      <a href="#main-content" className="skip-to-main">
        Skip to main content
      </a>

      {/* Header */}
      <header className="app-header">
        <div className="header-content">
          <button
            className="logo-btn"
            onClick={() => {
              setCurrentMode('home');
              setActiveTool(null);
            }}
          >
            <span className="logo-icon">🧠</span>
            <h1 className="logo-text">Neurodiverse Support</h1>
          </button>

          <nav className="main-nav">
            <button
              className={`nav-btn ${currentMode === 'adhd' ? 'active' : ''}`}
              onClick={() => {
                setCurrentMode('adhd');
                setActiveTool('timer');
              }}
            >
              🎯 ADHD Tools
            </button>
            <button
              className={`nav-btn ${currentMode === 'dyslexia' ? 'active' : ''}`}
              onClick={() => {
                setCurrentMode('dyslexia');
                setActiveTool('simplifier');
              }}
            >
              📖 Dyslexia Tools
            </button>
          </nav>
        </div>
      </header>

      {/* Breadcrumb */}
      {activeTool && (
        <div className="breadcrumb">
          <button
            className="breadcrumb-link"
            onClick={() => {
              setCurrentMode('home');
              setActiveTool(null);
            }}
          >
            Home
          </button>
          <span className="breadcrumb-separator">/</span>
          <span className="breadcrumb-current">{getToolName()}</span>
        </div>
      )}

      {/* Main Content */}
      <main id="main-content" className="main-content">
        {renderContent()}
      </main>

      {/* Notification Toast */}
      {notification && (
        <div className={`notification notification-${notification.type}`}>
          <div className="notification-content">
            <strong className="notification-title">{notification.title}</strong>
            <p className="notification-message">{notification.message}</p>
          </div>
          <button
            className="notification-close"
            onClick={clearNotification}
            aria-label="Close notification"
          >
            ✕
          </button>
        </div>
      )}

      {/* Quick Actions */}
      <QuickActions />

      {/* Footer */}
      <footer className="app-footer">
        <p>
          Built with ❤️ for neurodiverse individuals •
          Press <kbd>?</kbd> for keyboard shortcuts
        </p>
      </footer>
    </div>
  );
}

export default App;
