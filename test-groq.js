// Test Groq API with correct configuration
import OpenAI from 'openai';
import dotenv from 'dotenv';

dotenv.config();

const groq = new OpenAI({
    apiKey: process.env.GROQ_API_KEY,
    baseURL: process.env.GROQ_API_BASE_URL || 'https://api.groq.com/openai/v1',
});

async function testGroqAPI() {
    try {
        console.log('Testing Groq API...');
        console.log('API Key:', process.env.GROQ_API_KEY?.substring(0, 10) + '...');
        console.log('Base URL:', process.env.GROQ_API_BASE_URL);
        console.log('');

        const completion = await groq.chat.completions.create({
            model: 'llama-3.3-70b-versatile',
            messages: [
                {
                    role: 'user',
                    content: 'Say "Hello from Groq!" and nothing else.'
                }
            ],
            max_tokens: 20
        });

        console.log('✅ SUCCESS!');
        console.log('Model: llama-3.3-70b-versatile');
        console.log('Response:', completion.choices[0].message.content);
        console.log('\n🎉 Groq API is working correctly!');
    } catch (error) {
        console.error('❌ Error:', error.message);
        console.error('Status:', error.status);
        console.error('Details:', error);
    }
}

testGroqAPI();
