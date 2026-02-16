/**
 * Intent Detector
 * Classifies user input to determine what kind of help they need
 */

export class IntentDetector {
    constructor() {
        // Keywords for different intents
        this.patterns = {
            adhd: {
                keywords: [
                    'focus', 'concentrate', 'distracted', 'attention', 'task', 'break down',
                    'organize', 'overwhelmed', 'procrastinating', 'stuck', 'timer', 'pomodoro',
                    'productivity', 'motivation', 'start', 'finish', 'complete'
                ],
                phrases: [
                    'can\'t focus', 'losing focus', 'getting distracted', 'break this down',
                    'where do i start', 'too much', 'can\'t concentrate', 'help me focus'
                ]
            },
            dyslexia: {
                keywords: [
                    'read', 'reading', 'text', 'simplify', 'understand', 'comprehend',
                    'difficult', 'complex', 'confusing', 'words', 'sentence', 'paragraph',
                    'aloud', 'listen', 'hear', 'font', 'spacing'
                ],
                phrases: [
                    'hard to read', 'difficult to understand', 'too complex', 'simplify this',
                    'read this to me', 'make it easier', 'break it down', 'simpler words'
                ]
            },
            context: {
                keywords: [
                    'resume', 'continue', 'where was i', 'what was i doing', 'lost',
                    'forgot', 'remember', 'back', 'return', 'previous'
                ],
                phrases: [
                    'where was i', 'what was i doing', 'lost my place', 'got distracted',
                    'help me resume', 'go back'
                ]
            },
            settings: {
                keywords: [
                    'settings', 'preferences', 'change', 'adjust', 'customize', 'configure',
                    'speed', 'duration', 'font', 'color', 'theme'
                ],
                phrases: [
                    'change settings', 'adjust preferences', 'customize', 'make it'
                ]
            }
        };
    }

    /**
     * Detect intent from user input
     * @param {string} input - User's input text
     * @returns {Object} - Detected intent and confidence
     */
    detectIntent(input) {
        const normalizedInput = input.toLowerCase().trim();

        // Check for empty input
        if (!normalizedInput) {
            return { intent: 'unknown', confidence: 0, details: {} };
        }

        // Score each intent category
        const scores = {
            adhd: this.scoreIntent(normalizedInput, this.patterns.adhd),
            dyslexia: this.scoreIntent(normalizedInput, this.patterns.dyslexia),
            context: this.scoreIntent(normalizedInput, this.patterns.context),
            settings: this.scoreIntent(normalizedInput, this.patterns.settings),
        };

        // Find highest scoring intent
        const entries = Object.entries(scores);
        const [topIntent, topScore] = entries.reduce((max, current) =>
            current[1] > max[1] ? current : max
        );

        // Check if multiple intents are present (combined need)
        const significantIntents = entries
            .filter(([_, score]) => score > 0.3)
            .map(([intent, _]) => intent);

        // Determine primary intent
        let primaryIntent = topIntent;
        let confidence = topScore;

        // Special case: both ADHD and Dyslexia
        if (significantIntents.includes('adhd') && significantIntents.includes('dyslexia')) {
            primaryIntent = 'both';
            confidence = (scores.adhd + scores.dyslexia) / 2;
        }

        // If confidence is too low, mark as unknown
        if (confidence < 0.2) {
            primaryIntent = 'unknown';
        }

        return {
            intent: primaryIntent,
            confidence,
            details: {
                scores,
                significantIntents,
                input: normalizedInput
            }
        };
    }

    /**
     * Score an intent based on keyword and phrase matching
     * @param {string} input - Normalized user input
     * @param {Object} pattern - Pattern object with keywords and phrases
     * @returns {number} - Score between 0 and 1
     */
    scoreIntent(input, pattern) {
        let score = 0;
        const words = input.split(/\s+/);

        // Check keyword matches
        const keywordMatches = pattern.keywords.filter(keyword =>
            input.includes(keyword)
        ).length;

        // Keyword score (max 0.6)
        score += Math.min(keywordMatches * 0.15, 0.6);

        // Check phrase matches (higher weight)
        const phraseMatches = pattern.phrases.filter(phrase =>
            input.includes(phrase)
        ).length;

        // Phrase score (max 0.4)
        score += Math.min(phraseMatches * 0.4, 0.4);

        return Math.min(score, 1.0);
    }

    /**
     * Get suggested tools based on intent
     * @param {string} intent - Detected intent
     * @returns {Array} - Array of suggested tool names
     */
    getSuggestedTools(intent) {
        const toolMap = {
            adhd: ['timer', 'tasks', 'context'],
            dyslexia: ['simplifier', 'reader', 'guided'],
            both: ['timer', 'tasks', 'simplifier', 'reader'],
            context: ['context'],
            settings: ['settings'],
            unknown: []
        };

        return toolMap[intent] || [];
    }

    /**
     * Generate a helpful response based on intent
     * @param {Object} intentResult - Result from detectIntent
     * @returns {string} - Helpful response message
     */
    generateResponse(intentResult) {
        const { intent, confidence } = intentResult;

        const responses = {
            adhd: "I can help you focus! Would you like to:\n• Start a focus timer\n• Break down a task into steps\n• Resume where you left off",
            dyslexia: "I can help make reading easier! Would you like to:\n• Simplify complex text\n• Have text read aloud\n• Use guided reading mode",
            both: "I can help with both focus and reading! Let me know what you need:\n• Focus timer and task breakdown\n• Text simplification and read-aloud\n• Any combination of tools",
            context: "Let me help you get back on track! I can show you:\n• What you were working on\n• Your recent activities\n• Quick resume options",
            settings: "I can help you customize your experience! You can adjust:\n• Timer durations\n• Reading speed and voice\n• Text simplification level\n• Fonts and spacing",
            unknown: "I'm here to help! I can assist with:\n• **Focus & Tasks** (ADHD support)\n• **Reading & Comprehension** (Dyslexia support)\n• **Getting back on track** after distractions\n\nWhat would you like help with?"
        };

        return responses[intent] || responses.unknown;
    }
}

// Export singleton instance
export const intentDetector = new IntentDetector();
