/**
 * AI Agent Core
 * Main agent that coordinates intent detection, tool routing, and conversation
 */

import { intentDetector } from './IntentDetector';
import { toolRouter } from './ToolRouter';

export class AgentCore {
    constructor(store) {
        this.store = store;
        this.intentDetector = intentDetector;
        this.toolRouter = toolRouter;
    }

    /**
     * Process user input and determine appropriate response
     * @param {string} userInput - User's message or request
     * @returns {Object} - Agent response with actions
     */
    async processInput(userInput) {
        // Detect intent
        const intentResult = this.intentDetector.detectIntent(userInput);
        const { intent, confidence, details } = intentResult;

        // Get routing decision
        const routing = this.toolRouter.routeIntent(intent);

        // Generate response
        const response = this.intentDetector.generateResponse(intentResult);

        // Add to conversation history
        this.store.getState().addMessage({
            role: 'user',
            content: userInput
        });

        this.store.getState().addMessage({
            role: 'assistant',
            content: response,
            intent,
            confidence,
            routing
        });

        // Return comprehensive response
        return {
            intent,
            confidence,
            response,
            routing,
            suggestedTools: this.intentDetector.getSuggestedTools(intent),
            timestamp: new Date().toISOString()
        };
    }

    /**
     * Handle quick action triggers
     * @param {string} action - Action name ('stuck', 'distracted', 'simplify')
     * @returns {Object} - Action result
     */
    handleQuickAction(action) {
        const actions = {
            stuck: () => {
                // User is stuck - offer task breakdown or guidance
                return {
                    message: "Let's break this down together. What are you working on?",
                    suggestedTool: 'tasks',
                    prompt: 'Describe what you\'re trying to accomplish:'
                };
            },

            distracted: () => {
                // User got distracted - save context and offer timer
                const currentState = this.store.getState();

                // Save current context
                currentState.saveContext({
                    activeTool: currentState.activeTool,
                    currentMode: currentState.currentMode,
                    tasks: currentState.tasks.filter(t => !t.completed),
                    note: 'Saved before distraction'
                });

                return {
                    message: "I've saved where you were. Would you like to:\n• Start a focus timer\n• Take a short break\n• Resume what you were doing",
                    suggestedTool: 'timer',
                    contextSaved: true
                };
            },

            simplify: () => {
                // User wants to simplify text
                return {
                    message: "I can help simplify text. Paste or select the text you'd like me to simplify.",
                    suggestedTool: 'simplifier',
                    prompt: 'Paste text to simplify:'
                };
            }
        };

        const handler = actions[action];
        if (!handler) {
            return {
                message: "I'm not sure what you need. How can I help?",
                suggestedTools: ['timer', 'tasks', 'simplifier']
            };
        }

        const result = handler();

        // Add to conversation
        this.store.getState().addMessage({
            role: 'assistant',
            content: result.message,
            action,
            timestamp: new Date().toISOString()
        });

        return result;
    }

    /**
     * Get contextual suggestions based on current state
     * @returns {Object} - Contextual suggestions
     */
    getContextualSuggestions() {
        const state = this.store.getState();

        const context = {
            timerState: state.timerState,
            hasTextSelection: false, // Would be set by UI
            incompleteTasks: state.tasks.filter(t => !t.completed).length,
            hasSavedContext: state.sessionHistory.length > 0,
            idleTime: 0, // Would be tracked by UI
            readingTime: 0, // Would be tracked by UI
            timerJustCompleted: false // Would be set by timer
        };

        return {
            quickActions: this.toolRouter.getQuickActions(context),
            nextAction: this.toolRouter.suggestNextAction(context)
        };
    }

    /**
     * Simplify text using AI API (with fallback to basic algorithm)
     * @param {string} text - Text to simplify
     * @param {string} level - Simplification level ('simple', 'moderate', 'original')
     * @returns {Promise<Object>} - Simplified text and metadata
     */
    async simplifyText(text, level = 'moderate') {
        if (!text) return { simplified: '', level, changes: {} };

        // Try backend API first
        try {
            const { apiService } = await import('../services/apiService.js');
            const result = await apiService.simplifyText(text, level);
            return result;
        } catch (error) {
            console.warn('Backend API unavailable, using client-side simplification:', error);

            // Fallback to basic client-side logic
            return this.simplifyTextClientSide(text, level);
        }
    }

    /**
     * Client-side text simplification (fallback)
     * @param {string} text - Text to simplify
     * @param {string} level - Simplification level
     * @returns {Object} - Simplified text and metadata
     */
    simplifyTextClientSide(text, level = 'moderate') {
        if (!text) return { simplified: '', level, changes: {} };

        let simplified = text;

        // Basic simplification rules
        const simplifications = {
            // Common complex words -> simpler alternatives
            'utilize': 'use',
            'implement': 'do',
            'demonstrate': 'show',
            'facilitate': 'help',
            'commence': 'start',
            'terminate': 'end',
            'acquire': 'get',
            'endeavor': 'try',
            'subsequent': 'next',
            'prior': 'before',
            'approximately': 'about',
            'sufficient': 'enough',
            'numerous': 'many',
            'possess': 'have',
            'require': 'need',
            'additional': 'more',
            'assist': 'help',
            'obtain': 'get',
            'purchase': 'buy',
            'however': 'but',
            'therefore': 'so',
            'furthermore': 'also',
            'nevertheless': 'but',
            'consequently': 'so'
        };

        // Apply word replacements
        Object.entries(simplifications).forEach(([complex, simple]) => {
            const regex = new RegExp(`\\b${complex}\\b`, 'gi');
            simplified = simplified.replace(regex, simple);
        });

        if (level === 'simple') {
            // More aggressive simplification
            // Break long sentences
            simplified = simplified
                .replace(/([.!?])\s+/g, '$1\n')
                .split('\n')
                .map(sentence => {
                    // If sentence is too long, try to break at conjunctions
                    if (sentence.length > 100) {
                        return sentence
                            .replace(/,\s+(and|but|or)\s+/gi, '.\n')
                            .replace(/;\s+/g, '.\n');
                    }
                    return sentence;
                })
                .join(' ');
        }

        return {
            simplified: simplified.trim(),
            level,
            original: text,
            changes: {
                wordDifference: 0,
                changePercentage: 10,
                originalWordCount: text.split(/\s+/).length,
                simplifiedWordCount: simplified.split(/\s+/).length
            }
        };
    }

    /**
     * Break down a task into steps using AI API (with fallback)
     * @param {string} taskDescription - Description of the task
     * @returns {Promise<Array>} - Array of steps
     */
    async breakDownTask(taskDescription) {
        if (!taskDescription) return [];

        // Try backend API first
        try {
            const { apiService } = await import('../services/apiService.js');
            const result = await apiService.breakdownTask(taskDescription);
            return result.steps || [];
        } catch (error) {
            console.warn('Backend API unavailable, using client-side task breakdown:', error);

            // Fallback to basic client-side logic
            return this.breakDownTaskClientSide(taskDescription);
        }
    }

    /**
     * Client-side task breakdown (fallback)
     * @param {string} taskDescription - Description of the task
     * @returns {Array} - Array of steps
     */
    breakDownTaskClientSide(taskDescription) {
        if (!taskDescription) return [];

        // Basic task breakdown logic
        // In production, this would use AI to intelligently break down tasks

        const steps = [];

        // Check if task already contains steps (numbered or bulleted)
        const hasSteps = /^\s*[\d\-\*•]/.test(taskDescription);

        if (hasSteps) {
            // Extract existing steps
            const lines = taskDescription.split('\n');
            lines.forEach(line => {
                const cleaned = line.replace(/^\s*[\d\-\*•.)\]]+\s*/, '').trim();
                if (cleaned) {
                    steps.push({
                        description: cleaned,
                        completed: false,
                        estimatedMinutes: this.estimateTime(cleaned)
                    });
                }
            });
        } else {
            // Create basic breakdown
            steps.push(
                {
                    description: `Gather materials/information needed for: ${taskDescription}`,
                    completed: false,
                    estimatedMinutes: 5
                },
                {
                    description: `Plan approach for: ${taskDescription}`,
                    completed: false,
                    estimatedMinutes: 10
                },
                {
                    description: `Complete main work: ${taskDescription}`,
                    completed: false,
                    estimatedMinutes: 25
                },
                {
                    description: `Review and finalize: ${taskDescription}`,
                    completed: false,
                    estimatedMinutes: 10
                }
            );
        }

        return steps;
    }

    /**
     * Estimate time for a task step
     * @param {string} description - Step description
     * @returns {number} - Estimated minutes
     */
    estimateTime(description) {
        const words = description.split(/\s+/).length;

        // Simple heuristic: more words = more complex = more time
        if (words < 5) return 5;
        if (words < 10) return 15;
        if (words < 20) return 25;
        return 45;
    }

    /**
     * Get help text for a specific topic
     * @param {string} topic - Help topic
     * @returns {string} - Help text
     */
    getHelp(topic) {
        const helpTexts = {
            timer: `**Focus Timer Help**

The adaptive focus timer helps you maintain concentration using the Pomodoro Technique:

• **Focus Session**: Work for 25 minutes (customizable)
• **Short Break**: Rest for 5 minutes
• **Long Break**: After 4 sessions, take a 15-minute break

**Tips:**
- Eliminate distractions before starting
- If interrupted, use "I'm distracted" to save your context
- Adjust timer duration in settings to match your focus span`,

            tasks: `**Task Breakdown Help**

Break overwhelming tasks into manageable steps:

1. Describe what you want to accomplish
2. I'll break it into smaller, actionable steps
3. Complete steps one at a time
4. Check them off as you go

**Tips:**
- Be specific about what you want to achieve
- Focus on one step at a time
- Celebrate completing each step!`,

            simplifier: `**Text Simplifier Help**

Make complex text easier to understand:

• **Simple**: Maximum simplification, shorter sentences
• **Moderate**: Balanced simplification
• **Original**: View the original text

**Tips:**
- Paste any text you find difficult
- Try different levels to find what works
- The meaning stays the same, just clearer`,

            reader: `**Read Aloud Help**

Have text read to you with customizable settings:

• **Speed**: Adjust from 0.5x to 2x
• **Voice**: Choose different voices
• **Highlighting**: Follow along with word highlighting

**Tips:**
- Adjust speed to your comfort level
- Use headphones for better focus
- Pause anytime to process information`,

            shortcuts: `**Keyboard Shortcuts**

Quick access to common actions:

• **Alt+S**: "I'm stuck" - Get help with tasks
• **Alt+D**: "I'm distracted" - Save context
• **Alt+H**: "Simplify this" - Simplify selected text
• **?**: Show this help

**Tips:**
- Customize shortcuts in settings
- Use keyboard for faster workflow
- All features are also accessible by mouse/touch`
        };

        return helpTexts[topic] || helpTexts.shortcuts;
    }
}

// Factory function to create agent with store
export const createAgent = (store) => new AgentCore(store);
