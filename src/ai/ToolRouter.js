/**
 * Tool Router
 * Routes user requests to appropriate tools based on detected intent
 */

export class ToolRouter {
    constructor() {
        this.toolDefinitions = {
            timer: {
                name: 'Focus Timer',
                description: 'Adaptive Pomodoro timer for maintaining focus',
                category: 'adhd',
                route: '/timer',
                icon: '⏱️'
            },
            tasks: {
                name: 'Task Breakdown',
                description: 'Break complex tasks into manageable steps',
                category: 'adhd',
                route: '/tasks',
                icon: '✓'
            },
            context: {
                name: 'Resume Context',
                description: 'Return to what you were doing after distraction',
                category: 'adhd',
                route: '/context',
                icon: '↺'
            },
            simplifier: {
                name: 'Text Simplifier',
                description: 'Simplify complex text while preserving meaning',
                category: 'dyslexia',
                route: '/simplifier',
                icon: '📝'
            },
            reader: {
                name: 'Read Aloud',
                description: 'Text-to-speech with adjustable speed',
                category: 'dyslexia',
                route: '/reader',
                icon: '🔊'
            },
            guided: {
                name: 'Guided Reading',
                description: 'Focus mode for easier reading',
                category: 'dyslexia',
                route: '/guided',
                icon: '👁️'
            },
            settings: {
                name: 'Settings',
                description: 'Customize your experience',
                category: 'general',
                route: '/settings',
                icon: '⚙️'
            }
        };
    }

    /**
     * Get tool definition by name
     * @param {string} toolName - Name of the tool
     * @returns {Object|null} - Tool definition or null
     */
    getTool(toolName) {
        return this.toolDefinitions[toolName] || null;
    }

    /**
     * Get all tools for a category
     * @param {string} category - Category name ('adhd', 'dyslexia', 'general')
     * @returns {Array} - Array of tool definitions
     */
    getToolsByCategory(category) {
        return Object.entries(this.toolDefinitions)
            .filter(([_, tool]) => tool.category === category)
            .map(([name, tool]) => ({ ...tool, id: name }));
    }

    /**
     * Get all tools
     * @returns {Array} - Array of all tool definitions
     */
    getAllTools() {
        return Object.entries(this.toolDefinitions)
            .map(([name, tool]) => ({ ...tool, id: name }));
    }

    /**
     * Route to appropriate tool based on intent
     * @param {string} intent - Detected intent
     * @returns {Object} - Routing decision
     */
    routeIntent(intent) {
        const routingMap = {
            adhd: {
                primaryTool: 'timer',
                suggestedTools: ['tasks', 'context'],
                message: 'Starting with the Focus Timer. You can also use Task Breakdown or Resume Context.'
            },
            dyslexia: {
                primaryTool: 'simplifier',
                suggestedTools: ['reader', 'guided'],
                message: 'Opening Text Simplifier. You can also use Read Aloud or Guided Reading.'
            },
            both: {
                primaryTool: null,
                suggestedTools: ['timer', 'tasks', 'simplifier', 'reader'],
                message: 'I can help with both focus and reading. Choose a tool to get started.'
            },
            context: {
                primaryTool: 'context',
                suggestedTools: [],
                message: 'Showing your recent context to help you resume.'
            },
            settings: {
                primaryTool: 'settings',
                suggestedTools: [],
                message: 'Opening settings.'
            },
            unknown: {
                primaryTool: null,
                suggestedTools: ['timer', 'simplifier'],
                message: 'Not sure what you need? Try the Focus Timer or Text Simplifier.'
            }
        };

        const routing = routingMap[intent] || routingMap.unknown;

        return {
            ...routing,
            intent,
            timestamp: new Date().toISOString()
        };
    }

    /**
     * Get quick actions based on current context
     * @param {Object} context - Current application context
     * @returns {Array} - Array of quick action suggestions
     */
    getQuickActions(context) {
        const actions = [];

        // If timer is not running, suggest starting it
        if (!context.timerState?.isRunning) {
            actions.push({
                id: 'start-timer',
                label: 'Start Focus Timer',
                tool: 'timer',
                action: 'start',
                icon: '▶️'
            });
        }

        // If there's text selected or in clipboard, suggest reading tools
        if (context.hasTextSelection) {
            actions.push({
                id: 'simplify-selection',
                label: 'Simplify Selected Text',
                tool: 'simplifier',
                action: 'simplify',
                icon: '📝'
            });
            actions.push({
                id: 'read-selection',
                label: 'Read Aloud',
                tool: 'reader',
                action: 'read',
                icon: '🔊'
            });
        }

        // If there are incomplete tasks, suggest task view
        if (context.incompleteTasks > 0) {
            actions.push({
                id: 'view-tasks',
                label: `View Tasks (${context.incompleteTasks})`,
                tool: 'tasks',
                action: 'view',
                icon: '✓'
            });
        }

        // If there's saved context, suggest resuming
        if (context.hasSavedContext) {
            actions.push({
                id: 'resume-context',
                label: 'Resume Where You Left Off',
                tool: 'context',
                action: 'resume',
                icon: '↺'
            });
        }

        return actions;
    }

    /**
     * Suggest next action based on current state
     * @param {Object} state - Current application state
     * @returns {Object} - Suggested next action
     */
    suggestNextAction(state) {
        // If timer just completed
        if (state.timerJustCompleted) {
            return {
                suggestion: 'Great job! Take a break or start the next session.',
                actions: ['start-break', 'start-next-session']
            };
        }

        // If user has been idle
        if (state.idleTime > 300) { // 5 minutes
            return {
                suggestion: 'You\'ve been away. Would you like to resume where you left off?',
                actions: ['resume-context', 'start-fresh']
            };
        }

        // If reading session is long
        if (state.readingTime > 1200) { // 20 minutes
            return {
                suggestion: 'You\'ve been reading for a while. Consider taking a break.',
                actions: ['take-break', 'continue-reading']
            };
        }

        // Default: encourage productivity
        return {
            suggestion: 'Ready to be productive?',
            actions: ['start-timer', 'add-task', 'read-something']
        };
    }
}

// Export singleton instance
export const toolRouter = new ToolRouter();
