// Test script to find the correct Grok model name
import OpenAI from 'openai';
import dotenv from 'dotenv';

dotenv.config();

const grok = new OpenAI({
    apiKey: process.env.GROK_API_KEY,
    baseURL: process.env.GROK_API_BASE_URL || 'https://api.x.ai/v1',
});

async function testGrokAPI() {
    const modelsToTry = [
        'grok-beta',
        'grok-2-1212',
        'grok-2-vision-1212',
        'grok-3',
        'grok-3-mini',
        'grok-3-beta',
        'grok-3-mini-beta',
        'grok-4',
        'grok-4-1-fast-reasoning',
        'grok-4-1-fast-non-reasoning',
        'grok-4-fast-reasoning',
        'grok-4-fast-non-reasoning'
    ];

    console.log('Testing Grok API models...\n');

    for (const modelName of modelsToTry) {
        try {
            console.log(`Testing: ${modelName}...`);

            const completion = await grok.chat.completions.create({
                model: modelName,
                messages: [
                    {
                        role: 'user',
                        content: 'Say "Hello" and nothing else.'
                    }
                ],
                max_tokens: 10
            });

            console.log(`✅ SUCCESS with model: ${modelName}`);
            console.log(`Response: ${completion.choices[0].message.content}`);
            console.log(`\n🎉 Use "${modelName}" in your server!\n`);
            break; // Stop after first success
        } catch (error) {
            console.log(`❌ ${modelName}: ${error.message}`);
        }
    }
}

testGrokAPI();
