/**
 * API Service
 * Handles all communication with the backend server
 */

const API_BASE_URL = import.meta.env.VITE_API_URL || 'http://localhost:3001/api';

class APIService {
    constructor() {
        this.baseURL = API_BASE_URL;
    }

    /**
     * Generic fetch wrapper with error handling
     */
    async fetch(endpoint, options = {}) {
        const url = `${this.baseURL}${endpoint}`;

        const config = {
            headers: {
                'Content-Type': 'application/json',
                ...options.headers,
            },
            ...options,
        };

        try {
            const response = await fetch(url, config);

            if (!response.ok) {
                const error = await response.json().catch(() => ({ error: 'Request failed' }));
                throw new Error(error.error || error.message || `HTTP ${response.status}`);
            }

            return await response.json();
        } catch (error) {
            console.error(`API Error (${endpoint}):`, error);
            throw error;
        }
    }

    /**
     * Health check
     */
    async healthCheck() {
        return this.fetch('/health');
    }

    /**
     * Simplify text using AI
     * @param {string} text - Text to simplify
     * @param {string} level - Simplification level ('simple', 'moderate', 'original')
     * @param {string} context - Optional context
     * @returns {Promise<Object>} Simplified text and metadata
     */
    async simplifyText(text, level = 'moderate', context = null) {
        return this.fetch('/simplify', {
            method: 'POST',
            body: JSON.stringify({ text, level, context }),
        });
    }

    /**
     * Break down a task into steps using AI
     * @param {string} task - Task description
     * @param {string} context - Optional context
     * @returns {Promise<Object>} Task breakdown with steps
     */
    async breakdownTask(task, context = null) {
        return this.fetch('/breakdown', {
            method: 'POST',
            body: JSON.stringify({ task, context }),
        });
    }

    /**
     * Detect user intent using AI
     * @param {string} input - User input
     * @returns {Promise<Object>} Intent classification and suggestions
     */
    async detectIntent(input) {
        return this.fetch('/detect-intent', {
            method: 'POST',
            body: JSON.stringify({ input }),
        });
    }
}

// Export singleton instance
export const apiService = new APIService();

// Export class for testing
export default APIService;
