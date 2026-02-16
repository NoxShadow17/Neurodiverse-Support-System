import { useEffect, useRef } from 'react';
import { useAppStore } from '../../store/useAppStore';
import './FocusTimer.css';

export default function FocusTimer() {
    const {
        timerState,
        preferences,
        startTimer,
        pauseTimer,
        resumeTimer,
        stopTimer,
        tickTimer,
        completeSession,
        showNotification
    } = useAppStore();

    const intervalRef = useRef(null);
    const audioRef = useRef(null);

    // Timer tick effect
    useEffect(() => {
        if (timerState.isRunning && !timerState.isPaused) {
            intervalRef.current = setInterval(() => {
                tickTimer();
            }, 1000);
        } else {
            if (intervalRef.current) {
                clearInterval(intervalRef.current);
                intervalRef.current = null;
            }
        }

        return () => {
            if (intervalRef.current) {
                clearInterval(intervalRef.current);
            }
        };
    }, [timerState.isRunning, timerState.isPaused, tickTimer]);

    // Check for session completion
    useEffect(() => {
        if (timerState.timeRemaining === 0 && timerState.isRunning) {
            handleSessionComplete();
        }
    }, [timerState.timeRemaining, timerState.isRunning]);

    const handleSessionComplete = () => {
        // Play notification sound
        playNotificationSound();

        // Show notification
        const isBreak = timerState.currentSession !== 'focus';
        showNotification({
            type: 'success',
            title: isBreak ? 'Break Complete!' : 'Focus Session Complete!',
            message: isBreak
                ? 'Great job resting! Ready for another focus session?'
                : 'Excellent work! Time for a break.',
            duration: 5000
        });

        // Complete the session
        completeSession();

        // Auto-start next session if enabled
        if (preferences.autoStartPomodoros || preferences.autoStartBreaks) {
            const shouldAutoStart = timerState.currentSession === 'focus'
                ? preferences.autoStartBreaks
                : preferences.autoStartPomodoros;

            if (shouldAutoStart) {
                setTimeout(() => startTimer(), 3000);
            }
        }
    };

    const playNotificationSound = () => {
        // Create a simple beep sound using Web Audio API
        const audioContext = new (window.AudioContext || window.webkitAudioContext)();
        const oscillator = audioContext.createOscillator();
        const gainNode = audioContext.createGain();

        oscillator.connect(gainNode);
        gainNode.connect(audioContext.destination);

        oscillator.frequency.value = 800;
        oscillator.type = 'sine';

        gainNode.gain.setValueAtTime(0.3, audioContext.currentTime);
        gainNode.gain.exponentialRampToValueAtTime(0.01, audioContext.currentTime + 0.5);

        oscillator.start(audioContext.currentTime);
        oscillator.stop(audioContext.currentTime + 0.5);
    };

    const formatTime = (seconds) => {
        const mins = Math.floor(seconds / 60);
        const secs = seconds % 60;
        return `${mins.toString().padStart(2, '0')}:${secs.toString().padStart(2, '0')}`;
    };

    const getSessionLabel = () => {
        switch (timerState.currentSession) {
            case 'focus':
                return 'Focus Time';
            case 'shortBreak':
                return 'Short Break';
            case 'longBreak':
                return 'Long Break';
            default:
                return 'Timer';
        }
    };

    const getSessionColor = () => {
        switch (timerState.currentSession) {
            case 'focus':
                return 'var(--color-primary)';
            case 'shortBreak':
                return 'var(--color-secondary)';
            case 'longBreak':
                return 'var(--color-accent)';
            default:
                return 'var(--color-primary)';
        }
    };

    const totalSeconds = timerState.currentSession === 'focus'
        ? preferences.focusDuration * 60
        : timerState.currentSession === 'shortBreak'
            ? preferences.shortBreakDuration * 60
            : preferences.longBreakDuration * 60;

    const progress = ((totalSeconds - timerState.timeRemaining) / totalSeconds) * 100;

    return (
        <div className="focus-timer">
            <div className="timer-header">
                <h2>{getSessionLabel()}</h2>
                <div className="session-counter">
                    <span className="counter-label">Sessions completed:</span>
                    <span className="counter-value">{timerState.sessionsCompleted}</span>
                </div>
            </div>

            <div className="timer-display">
                <svg className="timer-ring" viewBox="0 0 200 200">
                    <circle
                        className="timer-ring-background"
                        cx="100"
                        cy="100"
                        r="90"
                        fill="none"
                        stroke="var(--color-border)"
                        strokeWidth="8"
                    />
                    <circle
                        className="timer-ring-progress"
                        cx="100"
                        cy="100"
                        r="90"
                        fill="none"
                        stroke={getSessionColor()}
                        strokeWidth="8"
                        strokeLinecap="round"
                        strokeDasharray={`${2 * Math.PI * 90}`}
                        strokeDashoffset={`${2 * Math.PI * 90 * (1 - progress / 100)}`}
                        transform="rotate(-90 100 100)"
                    />
                </svg>
                <div className="timer-time">
                    {formatTime(timerState.timeRemaining)}
                </div>
            </div>

            <div className="timer-controls">
                {!timerState.isRunning ? (
                    <button
                        className="btn btn-primary btn-lg"
                        onClick={startTimer}
                        aria-label="Start timer"
                    >
                        ▶️ Start
                    </button>
                ) : timerState.isPaused ? (
                    <>
                        <button
                            className="btn btn-primary btn-lg"
                            onClick={resumeTimer}
                            aria-label="Resume timer"
                        >
                            ▶️ Resume
                        </button>
                        <button
                            className="btn btn-outline"
                            onClick={stopTimer}
                            aria-label="Stop timer"
                        >
                            ⏹️ Stop
                        </button>
                    </>
                ) : (
                    <>
                        <button
                            className="btn btn-secondary btn-lg"
                            onClick={pauseTimer}
                            aria-label="Pause timer"
                        >
                            ⏸️ Pause
                        </button>
                        <button
                            className="btn btn-outline"
                            onClick={stopTimer}
                            aria-label="Stop timer"
                        >
                            ⏹️ Stop
                        </button>
                    </>
                )}
            </div>

            <div className="timer-stats">
                <div className="stat-item">
                    <span className="stat-label">Total Focus Time Today</span>
                    <span className="stat-value">
                        {Math.floor(timerState.totalFocusTime / 60)} min
                    </span>
                </div>
                <div className="stat-item">
                    <span className="stat-label">Current Streak</span>
                    <span className="stat-value">
                        {timerState.sessionsCompleted % 4} / 4
                    </span>
                </div>
            </div>

            <div className="timer-tips">
                <h3>💡 Focus Tips</h3>
                <ul>
                    <li>Eliminate distractions before starting</li>
                    <li>Keep a notepad for intrusive thoughts</li>
                    <li>Take breaks seriously - they help!</li>
                    <li>Adjust timer length in settings if needed</li>
                </ul>
            </div>
        </div>
    );
}
