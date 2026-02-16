# Backend API Fix - Quick Test Guide

## Issue Fixed
The backend was returning 500 errors because:
1. The model name `grok-beta` may not have been the correct identifier
2. The `response_format` parameter was not supported

## Changes Made
- Updated model from `grok-beta` to `grok-2-1212` (stable model)
- Removed `response_format: { type: 'json_object' }` parameter
- Updated system prompts to explicitly request JSON-only responses

## How to Test

### 1. Check Server is Running
The backend server should now be running on http://localhost:3001

### 2. Test in the Frontend
1. Open http://localhost:5173 in your browser
2. Navigate to "Dyslexia Tools" → Text Simplifier
3. Paste this test text:
   ```
   The implementation of this sophisticated methodology facilitates 
   the optimization of operational efficiency.
   ```
4. Click "Simplify Text"
5. **Expected**: Should work without errors and return simplified text

### 3. Test with curl (Optional)
```bash
curl -X POST http://localhost:3001/api/simplify \
  -H "Content-Type: application/json" \
  -d "{\"text\":\"The implementation of this methodology facilitates optimization.\",\"level\":\"simple\"}"
```

## If Still Getting Errors

### Check Server Logs
Look at the terminal running `npm run server` for error messages.

### Common Issues

**Error: "model not found"**
- The API key might not have access to `grok-2-1212`
- Try updating to `grok-beta` or another model from the list

**Error: "unauthorized" or "invalid API key"**
- Check that the API key in `.env` is correct
- Verify the key has not expired

**Error: "rate limit exceeded"**
- Wait a few minutes
- The free tier has usage limits

### Fallback Behavior
If the API continues to fail, the app will automatically use client-side simplification (basic word replacement). This ensures the app remains functional even if the backend is unavailable.

## Next Steps
1. Test the text simplification feature
2. Test the task breakdown feature
3. If working, you're all set!
4. If not working, check the server logs and let me know the error message
