import express from 'express';
import cors from 'cors';
import dotenv from 'dotenv';
import OpenAI from 'openai';

// Load environment variables
dotenv.config();

const app = express();
const PORT = process.env.PORT || 3001;

// Initialize Groq API client (uses OpenAI SDK compatible with Groq)
const groq = new OpenAI({
    apiKey: process.env.GROQ_API_KEY,
    baseURL: process.env.GROQ_API_BASE_URL || 'https://api.groq.com/openai/v1',
});

// Middleware
app.use(cors({
    origin: process.env.FRONTEND_URL || 'http://localhost:5173',
    credentials: true
}));
app.use(express.json({ limit: '10mb' }));

// Health check endpoint
app.get('/api/health', (req, res) => {
    res.json({ status: 'ok', message: 'Neurodiverse Support API is running' });
});

// ===================================
// Text Simplification Endpoint
// ===================================
app.post('/api/simplify', async (req, res) => {
    try {
        const { text, level = 'moderate', context } = req.body;

        if (!text || text.trim().length === 0) {
            return res.status(400).json({ error: 'Text is required' });
        }

        if (text.length > 10000) {
            return res.status(400).json({ error: 'Text is too long (max 10,000 characters)' });
        }

        // Create prompt based on simplification level
        const prompts = {
            simple: `You are a text simplification expert helping people with dyslexia. Simplify the following text to a 5th-grade reading level. Use:
- Very simple words (replace complex words with common alternatives)
- Short sentences (max 15 words)
- Active voice
- Clear, direct language
- Break long sentences into multiple shorter ones

Original text:
${text}

Simplified text:`,

            moderate: `You are a text simplification expert helping people with dyslexia. Simplify the following text to an 8th-grade reading level. Use:
- Simpler words where possible
- Shorter sentences (max 20 words)
- Clear structure
- Preserve important details

Original text:
${text}

Simplified text:`,

            original: text // Just return original
        };

        if (level === 'original') {
            return res.json({ simplified: text, level, changes: 0 });
        }

        const completion = await groq.chat.completions.create({
            model: 'llama-3.3-70b-versatile',
            messages: [
                {
                    role: 'system',
                    content: 'You are a helpful assistant that simplifies text for people with dyslexia. Always maintain the original meaning while making text clearer and easier to read.'
                },
                {
                    role: 'user',
                    content: prompts[level]
                }
            ],
            temperature: 0.3,
            max_tokens: 2000,
        });

        const simplified = completion.choices[0].message.content.trim();

        res.json({
            simplified,
            level,
            original: text,
            changes: calculateChanges(text, simplified)
        });

    } catch (error) {
        console.error('Simplification error:', error);
        console.error('Error details:', {
            message: error.message,
            status: error.status,
            code: error.code,
            type: error.type,
            response: error.response?.data
        });
        res.status(500).json({
            error: 'Failed to simplify text',
            message: error.message,
            details: process.env.NODE_ENV === 'development' ? error.toString() : undefined
        });
    }
});

// ===================================
// Task Breakdown Endpoint
// ===================================
app.post('/api/breakdown', async (req, res) => {
    try {
        const { task, context } = req.body;

        if (!task || task.trim().length === 0) {
            return res.status(400).json({ error: 'Task description is required' });
        }

        if (task.length > 5000) {
            return res.status(400).json({ error: 'Task description is too long (max 5,000 characters)' });
        }

        const prompt = `You are an ADHD coach helping someone break down an overwhelming task into manageable steps.

Task to break down: "${task}"

Please break this down into 3-6 clear, actionable steps. For each step:
1. Make it specific and actionable (start with a verb)
2. Keep it focused on ONE thing
3. Estimate realistic time needed (in minutes)
4. Order steps logically

Respond in this exact JSON format:
{
  "steps": [
    {
      "description": "Step description starting with action verb",
      "estimatedMinutes": 15,
      "tips": "Optional helpful tip for this step"
    }
  ]
}

Remember: Steps should be small enough to feel achievable, not overwhelming.`;

        const completion = await groq.chat.completions.create({
            model: 'llama-3.3-70b-versatile',
            messages: [
                {
                    role: 'system',
                    content: 'You are an ADHD coach specializing in task breakdown. You help people with ADHD by breaking overwhelming tasks into small, manageable steps. Always respond with valid JSON only, no other text.'
                },
                {
                    role: 'user',
                    content: prompt
                }
            ],
            temperature: 0.4,
            max_tokens: 1500
        });

        const result = JSON.parse(completion.choices[0].message.content);

        // Ensure all steps have required fields
        const steps = result.steps.map(step => ({
            description: step.description,
            estimatedMinutes: step.estimatedMinutes || 15,
            tips: step.tips || '',
            completed: false
        }));

        res.json({
            task,
            steps,
            totalEstimatedMinutes: steps.reduce((sum, s) => sum + s.estimatedMinutes, 0)
        });

    } catch (error) {
        console.error('Task breakdown error:', error);
        res.status(500).json({
            error: 'Failed to break down task',
            message: error.message
        });
    }
});

// ===================================
// Intent Detection Endpoint
// ===================================
app.post('/api/detect-intent', async (req, res) => {
    try {
        const { input } = req.body;

        if (!input || input.trim().length === 0) {
            return res.status(400).json({ error: 'Input is required' });
        }

        const prompt = `You are an AI assistant for a neurodiverse support system. Analyze the user's input and determine their intent.

User input: "${input}"

Classify the intent as ONE of:
- "adhd" - User needs help with focus, tasks, or organization
- "dyslexia" - User needs help with reading or text comprehension
- "both" - User needs both ADHD and dyslexia support
- "context" - User wants to resume previous work or got distracted
- "settings" - User wants to change preferences
- "unknown" - Intent is unclear

Also provide:
- Confidence score (0-1)
- Suggested tools to help
- Brief explanation

Respond in this exact JSON format:
{
  "intent": "adhd",
  "confidence": 0.85,
  "suggestedTools": ["timer", "tasks"],
  "explanation": "User is asking for help with focus and productivity"
}`;

        const completion = await groq.chat.completions.create({
            model: 'llama-3.3-70b-versatile',
            messages: [
                {
                    role: 'system',
                    content: 'You are an intent classification assistant. Analyze user input and determine what kind of help they need. Always respond with valid JSON only, no other text.'
                },
                {
                    role: 'user',
                    content: prompt
                }
            ],
            temperature: 0.2,
            max_tokens: 500
        });

        const result = JSON.parse(completion.choices[0].message.content);

        res.json(result);

    } catch (error) {
        console.error('Intent detection error:', error);
        res.status(500).json({
            error: 'Failed to detect intent',
            message: error.message
        });
    }
});

// ===================================
// Helper Functions
// ===================================
function calculateChanges(original, simplified) {
    const originalWords = original.split(/\s+/).length;
    const simplifiedWords = simplified.split(/\s+/).length;
    const wordDifference = Math.abs(originalWords - simplifiedWords);

    // Simple heuristic: count how different the texts are
    const similarity = calculateSimilarity(original.toLowerCase(), simplified.toLowerCase());
    const changePercentage = Math.round((1 - similarity) * 100);

    return {
        wordDifference,
        changePercentage,
        originalWordCount: originalWords,
        simplifiedWordCount: simplifiedWords
    };
}

function calculateSimilarity(str1, str2) {
    const words1 = new Set(str1.split(/\s+/));
    const words2 = new Set(str2.split(/\s+/));

    const intersection = new Set([...words1].filter(x => words2.has(x)));
    const union = new Set([...words1, ...words2]);

    return intersection.size / union.size;
}

// Error handling middleware
app.use((err, req, res, next) => {
    console.error('Server error:', err);
    res.status(500).json({
        error: 'Internal server error',
        message: process.env.NODE_ENV === 'development' ? err.message : 'Something went wrong'
    });
});

// Start server
app.listen(PORT, () => {
    console.log(`🚀 Neurodiverse Support API running on http://localhost:${PORT}`);
    console.log(`📊 Health check: http://localhost:${PORT}/api/health`);
    console.log(`🔗 Frontend: ${process.env.FRONTEND_URL}`);
});

export default app;
