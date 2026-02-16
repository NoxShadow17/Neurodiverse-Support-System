# Neurodiverse Support System

A comprehensive web application that adaptively supports neurodiverse individuals with ADHD and Dyslexia by reducing cognitive load through intelligent task management, text simplification, and personalized assistance.

## 🌟 Features

### ADHD Support
- **Adaptive Focus Timer**: Pomodoro-style timer with customizable intervals
- **AI-Powered Task Breakdown**: Breaks overwhelming tasks into manageable steps
- **Context Resume**: Save and restore your work state when distracted
- **Session Tracking**: Monitor your focus time and productivity

### Dyslexia Support
- **Text Simplification**: AI-powered text rewriting with 3 levels (Simple, Moderate, Original)
- **Read Aloud**: Text-to-speech with adjustable speed and word highlighting
- **Dyslexia-Friendly Fonts**: Lexend and OpenDyslexic fonts
- **Guided Reading**: Focus overlays and line-by-line progression (coming soon)

### AI/Agent Capabilities
- **Intent Detection**: Automatically classifies your needs (ADHD vs Dyslexia vs both)
- **Tool Routing**: Intelligently routes you to the right tool
- **Stateful Conversation**: Remembers context and preferences
- **Grok AI Integration**: Powered by xAI's Grok for high-quality text processing

### Accessibility
- **Full Keyboard Navigation**: Navigate the entire app without a mouse
- **Quick Actions**: Floating buttons with keyboard shortcuts (Alt+S, Alt+D, Alt+H)
- **Low-Distraction Interface**: Calming colors and minimal clutter
- **ARIA Labels**: Screen reader friendly
- **Responsive Design**: Works on desktop, tablet, and mobile

## 🚀 Getting Started

### Prerequisites
- Node.js 18+ installed
- npm or yarn package manager
- Grok API key from xAI (already configured in `.env`)

### Installation

1. **Install dependencies**:
```bash
npm install
```

2. **Environment Setup**:
The `.env` file is already configured with your Grok API key:
```env
GROK_API_KEY=your_grok_api_key_here
GROK_API_BASE_URL=https://api.x.ai/v1
PORT=3001
FRONTEND_URL=http://localhost:5173
```

### Running the Application

#### Option 1: Run Frontend and Backend Together (Recommended)
```bash
npm run dev:all
```
This starts both the frontend (port 5173) and backend (port 3001) concurrently.

#### Option 2: Run Separately
```bash
# Terminal 1 - Frontend
npm run dev

# Terminal 2 - Backend
npm run server
```

### Access the Application
- **Frontend**: http://localhost:5173
- **Backend API**: http://localhost:3001/api
- **Health Check**: http://localhost:3001/api/health

## 📚 Usage

### Quick Actions (Keyboard Shortcuts)
- `Alt+S` - "I'm stuck" - Opens task breakdown
- `Alt+D` - "I'm distracted" - Saves context
- `Alt+H` - "Simplify this" - Opens text simplifier
- `Tab` - Navigate between elements
- `Ctrl+Enter` - Submit task for breakdown

### ADHD Tools

#### Focus Timer
1. Click "ADHD Tools" in the header
2. Timer loads automatically
3. Click "Start" to begin a 25-minute focus session
4. Take breaks when prompted
5. Track your productivity over time

#### Task Breakdown
1. Navigate to "Task Breakdown" from home
2. Describe your task (e.g., "Write a research paper")
3. Click "Break It Down" or press Ctrl+Enter
4. AI breaks it into 3-6 manageable steps
5. Check off steps as you complete them

### Dyslexia Tools

#### Text Simplifier
1. Click "Dyslexia Tools" in the header
2. Paste complex text
3. Choose simplification level (Simple/Moderate/Original)
4. Click "Simplify Text"
5. AI rewrites the text to be clearer
6. Copy the simplified version

#### Read Aloud
1. Navigate to "Read Aloud" from home
2. Paste text to read
3. Select voice and adjust speed
4. Click "Start Reading"
5. Follow along with word highlighting
6. Pause/resume as needed

## 🏗️ Project Structure

```
├── server/
│   └── index.js              # Express backend with Grok API
├── src/
│   ├── ai/
│   │   ├── AgentCore.js      # Main AI agent
│   │   ├── IntentDetector.js # Intent classification
│   │   └── ToolRouter.js     # Tool routing logic
│   ├── components/
│   │   ├── ADHD/
│   │   │   ├── FocusTimer.jsx
│   │   │   └── TaskBreakdown.jsx
│   │   ├── Dyslexia/
│   │   │   ├── TextSimplifier.jsx
│   │   │   └── ReadAloud.jsx
│   │   ├── Home/
│   │   │   └── Home.jsx
│   │   └── Shared/
│   │       └── QuickActions.jsx
│   ├── services/
│   │   └── apiService.js     # Backend API client
│   ├── store/
│   │   └── useAppStore.js    # Zustand state management
│   ├── App.jsx               # Main app component
│   ├── index.css             # Design system
│   └── main.jsx              # Entry point
├── .env                      # Environment variables
├── package.json
└── README.md
```

## 🔧 API Endpoints

### POST /api/simplify
Simplify text using Grok AI.

**Request**:
```json
{
  "text": "Complex text to simplify",
  "level": "simple" | "moderate" | "original",
  "context": "Optional context"
}
```

**Response**:
```json
{
  "simplified": "Simplified text",
  "level": "simple",
  "original": "Original text",
  "changes": {
    "wordDifference": 10,
    "changePercentage": 25,
    "originalWordCount": 50,
    "simplifiedWordCount": 40
  }
}
```

### POST /api/breakdown
Break down a task into steps using Grok AI.

**Request**:
```json
{
  "task": "Write a research paper",
  "context": "Optional context"
}
```

**Response**:
```json
{
  "task": "Write a research paper",
  "steps": [
    {
      "description": "Research and gather sources",
      "estimatedMinutes": 30,
      "tips": "Start with academic databases",
      "completed": false
    }
  ],
  "totalEstimatedMinutes": 120
}
```

### POST /api/detect-intent
Detect user intent using Grok AI.

**Request**:
```json
{
  "input": "I can't focus on my work"
}
```

**Response**:
```json
{
  "intent": "adhd",
  "confidence": 0.85,
  "suggestedTools": ["timer", "tasks"],
  "explanation": "User needs help with focus and productivity"
}
```

## 🎨 Design System

### Colors
- **Primary**: `#4A90E2` (Calming blue)
- **Success**: `#52C41A` (Green)
- **Warning**: `#FAAD14` (Orange)
- **Error**: `#F5222D` (Red)
- **Background**: `#F5F7FA` (Light gray)

### Typography
- **Primary Font**: Lexend (highly readable)
- **Dyslexic Font**: OpenDyslexic (optional)
- **Monospace**: 'Courier New', monospace

### Spacing
Based on 4px grid: 4px, 8px, 12px, 16px, 24px, 32px, 48px, 64px

## 🔒 Privacy & Security

- **Local-First**: All user data stored locally (LocalStorage + IndexedDB)
- **No Tracking**: No analytics or user tracking
- **API Key Protection**: Environment variables, never exposed to client
- **CORS**: Configured to only accept requests from localhost:5173
- **Input Validation**: All API inputs are validated and sanitized

## 🧪 Testing

### Manual Testing Checklist
- [ ] Start both frontend and backend servers
- [ ] Test text simplification with Grok API
- [ ] Test task breakdown with Grok API
- [ ] Verify fallback to client-side logic if API fails
- [ ] Test all keyboard shortcuts
- [ ] Verify data persistence across page refreshes
- [ ] Test responsive design on mobile

### Testing the Backend
```bash
# Health check
curl http://localhost:3001/api/health

# Test simplification
curl -X POST http://localhost:3001/api/simplify \
  -H "Content-Type: application/json" \
  -d '{"text":"The implementation of this methodology facilitates optimization.","level":"simple"}'

# Test task breakdown
curl -X POST http://localhost:3001/api/breakdown \
  -H "Content-Type: application/json" \
  -d '{"task":"Write a research paper on climate change"}'
```

## 📦 Building for Production

```bash
# Build frontend
npm run build

# Preview production build
npm run preview
```

The production build will be in the `dist/` folder.

## 🛠️ Troubleshooting

### Backend won't start
- Check that port 3001 is not in use
- Verify `.env` file exists with your API key
- Check Node.js version (18+ required)

### Frontend can't connect to backend
- Ensure backend is running on port 3001
- Check CORS configuration in `server/index.js`
- Verify `VITE_API_URL` in frontend (defaults to http://localhost:3001/api)

### Grok API errors
- Verify API key is correct in `.env`
- Check API rate limits
- Review error messages in server console
- Fallback to client-side logic should work automatically

## 📝 License

This project is for personal use.

## 🙏 Acknowledgments

- **xAI Grok**: AI-powered text processing
- **Lexend Font**: Designed for readability
- **OpenDyslexic Font**: Designed for dyslexia
- **Zustand**: State management
- **Vite**: Build tool
- **Express**: Backend framework

## 📞 Support

For issues or questions:
1. Check the troubleshooting section
2. Review the walkthrough documentation
3. Check browser console for errors
4. Verify backend logs for API errors

---

**Built with ❤️ for neurodiverse individuals**
