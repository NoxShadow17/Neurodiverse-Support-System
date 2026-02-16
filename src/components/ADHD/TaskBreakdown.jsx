import { useState } from 'react';
import { useAppStore } from '../../store/useAppStore';
import { createAgent } from '../../ai/AgentCore';
import './TaskBreakdown.css';

export default function TaskBreakdown() {
    const { tasks, addTask, updateTask, deleteTask, toggleTaskComplete } = useAppStore();
    const [taskInput, setTaskInput] = useState('');
    const [isBreakingDown, setIsBreakingDown] = useState(false);
    const [expandedTask, setExpandedTask] = useState(null);

    const agent = createAgent(useAppStore);

    const handleBreakdownTask = async () => {
        if (!taskInput.trim()) return;

        setIsBreakingDown(true);

        try {
            // Use AI agent to break down the task
            const steps = await agent.breakDownTask(taskInput);

            // Create the main task with steps
            const newTask = {
                title: taskInput,
                steps: steps,
                completed: false,
                createdAt: new Date().toISOString()
            };

            addTask(newTask);
            setTaskInput('');
        } catch (error) {
            console.error('Task breakdown error:', error);
            // Still create task even if breakdown fails, with a basic step
            const newTask = {
                title: taskInput,
                steps: [{
                    description: taskInput,
                    estimatedMinutes: 30,
                    completed: false
                }],
                completed: false,
                createdAt: new Date().toISOString()
            };
            addTask(newTask);
            setTaskInput('');
        } finally {
            setIsBreakingDown(false);
        }
    };

    const handleToggleStep = (taskId, stepIndex) => {
        const task = tasks.find(t => t.id === taskId);
        if (!task) return;

        const updatedSteps = [...task.steps];
        updatedSteps[stepIndex].completed = !updatedSteps[stepIndex].completed;

        // Check if all steps are completed
        const allCompleted = updatedSteps.every(step => step.completed);

        updateTask(taskId, {
            steps: updatedSteps,
            completed: allCompleted
        });
    };

    const incompleteTasks = tasks.filter(t => !t.completed);
    const completedTasks = tasks.filter(t => t.completed);

    const getTotalEstimatedTime = (task) => {
        if (!task.steps) return 0;
        return task.steps.reduce((total, step) => total + (step.estimatedMinutes || 0), 0);
    };

    const getCompletedSteps = (task) => {
        if (!task.steps) return 0;
        return task.steps.filter(step => step.completed).length;
    };

    return (
        <div className="task-breakdown">
            <div className="task-header">
                <h2>📋 Task Breakdown</h2>
                <p className="task-subtitle">
                    Break overwhelming tasks into manageable steps
                </p>
            </div>

            <div className="task-input-section">
                <div className="input-group">
                    <textarea
                        className="input task-textarea"
                        value={taskInput}
                        onChange={(e) => setTaskInput(e.target.value)}
                        placeholder="Describe what you want to accomplish... (e.g., 'Write a research paper on climate change')"
                        rows="3"
                        onKeyDown={(e) => {
                            if (e.key === 'Enter' && e.ctrlKey) {
                                handleBreakdownTask();
                            }
                        }}
                    />
                    <button
                        className="btn btn-primary btn-lg"
                        onClick={handleBreakdownTask}
                        disabled={!taskInput.trim() || isBreakingDown}
                    >
                        {isBreakingDown ? '⏳ Breaking down...' : '✨ Break It Down'}
                    </button>
                </div>
                <p className="input-hint">
                    💡 Tip: Press Ctrl+Enter to quickly break down your task
                </p>
            </div>

            {incompleteTasks.length > 0 && (
                <div className="tasks-section">
                    <h3>Active Tasks ({incompleteTasks.length})</h3>
                    <div className="tasks-list">
                        {incompleteTasks.map((task) => (
                            <div key={task.id} className="task-card">
                                <div className="task-card-header">
                                    <div className="task-title-row">
                                        <h4>{task.title}</h4>
                                        <button
                                            className="btn btn-icon btn-ghost"
                                            onClick={() => deleteTask(task.id)}
                                            aria-label="Delete task"
                                        >
                                            🗑️
                                        </button>
                                    </div>
                                    {task.steps && (
                                        <div className="task-meta">
                                            <span className="task-progress">
                                                {getCompletedSteps(task)} / {task.steps.length} steps
                                            </span>
                                            <span className="task-time">
                                                ⏱️ ~{getTotalEstimatedTime(task)} min
                                            </span>
                                        </div>
                                    )}
                                </div>

                                {task.steps && task.steps.length > 0 && (
                                    <div className="task-steps">
                                        {task.steps.map((step, index) => (
                                            <div
                                                key={index}
                                                className={`task-step ${step.completed ? 'completed' : ''}`}
                                            >
                                                <label className="step-checkbox">
                                                    <input
                                                        type="checkbox"
                                                        checked={step.completed}
                                                        onChange={() => handleToggleStep(task.id, index)}
                                                    />
                                                    <span className="step-checkmark"></span>
                                                    <span className="step-description">
                                                        {step.description}
                                                    </span>
                                                </label>
                                                <span className="step-time">
                                                    {step.estimatedMinutes} min
                                                </span>
                                            </div>
                                        ))}
                                    </div>
                                )}

                                <div className="task-progress-bar">
                                    <div
                                        className="task-progress-fill"
                                        style={{
                                            width: `${(getCompletedSteps(task) / (task.steps?.length || 1)) * 100}%`
                                        }}
                                    ></div>
                                </div>
                            </div>
                        ))}
                    </div>
                </div>
            )}

            {completedTasks.length > 0 && (
                <div className="tasks-section">
                    <details>
                        <summary>
                            <h3>Completed Tasks ({completedTasks.length}) ✓</h3>
                        </summary>
                        <div className="tasks-list">
                            {completedTasks.map((task) => (
                                <div key={task.id} className="task-card completed">
                                    <div className="task-card-header">
                                        <div className="task-title-row">
                                            <h4>{task.title}</h4>
                                            <button
                                                className="btn btn-icon btn-ghost"
                                                onClick={() => deleteTask(task.id)}
                                                aria-label="Delete task"
                                            >
                                                🗑️
                                            </button>
                                        </div>
                                    </div>
                                </div>
                            ))}
                        </div>
                    </details>
                </div>
            )}

            {tasks.length === 0 && (
                <div className="empty-state">
                    <div className="empty-icon">📝</div>
                    <h3>No tasks yet</h3>
                    <p>Describe a task above and I'll break it down into manageable steps for you!</p>
                </div>
            )}
        </div>
    );
}
