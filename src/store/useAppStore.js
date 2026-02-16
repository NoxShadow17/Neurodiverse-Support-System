import { create } from 'zustand';
import { persist } from 'zustand/middleware';

// Main application store with persistence
export const useAppStore = create(
  persist(
    (set, get) => ({
      // ===================================
      // User Preferences
      // ===================================
      preferences: {
        // Timer preferences
        focusDuration: 25, // minutes
        shortBreakDuration: 5,
        longBreakDuration: 15,
        autoStartBreaks: false,
        autoStartPomodoros: false,
        
        // Reading preferences
        readingSpeed: 1.0, // 0.5 to 2.0
        voiceIndex: 0,
        highlightCurrentWord: true,
        
        // Text simplification
        simplificationLevel: 'moderate', // 'simple', 'moderate', 'original'
        
        // UI preferences
        useDyslexicFont: false,
        fontSize: 'base', // 'sm', 'base', 'lg', 'xl'
        lineSpacing: 'normal', // 'tight', 'normal', 'relaxed', 'loose'
        theme: 'auto', // 'light', 'dark', 'auto'
        
        // Keyboard shortcuts
        shortcuts: {
          stuck: 'Alt+S',
          distracted: 'Alt+D',
          simplify: 'Alt+H',
          help: '?',
        },
      },
      
      // Update preferences
      updatePreferences: (updates) => set((state) => ({
        preferences: { ...state.preferences, ...updates }
      })),
      
      // ===================================
      // Current Mode & Active Tools
      // ===================================
      currentMode: 'home', // 'home', 'adhd', 'dyslexia', 'both'
      activeTool: null, // 'timer', 'tasks', 'simplifier', 'reader', 'guided'
      
      setCurrentMode: (mode) => set({ currentMode: mode }),
      setActiveTool: (tool) => set({ activeTool: tool }),
      
      // ===================================
      // Focus Timer State
      // ===================================
      timerState: {
        isRunning: false,
        isPaused: false,
        timeRemaining: 25 * 60, // seconds
        currentSession: 'focus', // 'focus', 'shortBreak', 'longBreak'
        sessionsCompleted: 0,
        totalFocusTime: 0, // total seconds focused today
      },
      
      startTimer: () => set((state) => ({
        timerState: { ...state.timerState, isRunning: true, isPaused: false }
      })),
      
      pauseTimer: () => set((state) => ({
        timerState: { ...state.timerState, isPaused: true }
      })),
      
      resumeTimer: () => set((state) => ({
        timerState: { ...state.timerState, isPaused: false }
      })),
      
      stopTimer: () => set((state) => ({
        timerState: { 
          ...state.timerState, 
          isRunning: false, 
          isPaused: false,
          timeRemaining: state.preferences.focusDuration * 60
        }
      })),
      
      tickTimer: () => set((state) => {
        if (!state.timerState.isRunning || state.timerState.isPaused) return state;
        
        const newTimeRemaining = Math.max(0, state.timerState.timeRemaining - 1);
        const updates = { timeRemaining: newTimeRemaining };
        
        // Track focus time
        if (state.timerState.currentSession === 'focus') {
          updates.totalFocusTime = state.timerState.totalFocusTime + 1;
        }
        
        return {
          timerState: { ...state.timerState, ...updates }
        };
      }),
      
      completeSession: () => set((state) => {
        const { currentSession, sessionsCompleted } = state.timerState;
        const { focusDuration, shortBreakDuration, longBreakDuration } = state.preferences;
        
        let nextSession;
        let nextDuration;
        let newSessionsCompleted = sessionsCompleted;
        
        if (currentSession === 'focus') {
          newSessionsCompleted += 1;
          // Every 4 focus sessions, take a long break
          nextSession = (newSessionsCompleted % 4 === 0) ? 'longBreak' : 'shortBreak';
          nextDuration = nextSession === 'longBreak' ? longBreakDuration : shortBreakDuration;
        } else {
          nextSession = 'focus';
          nextDuration = focusDuration;
        }
        
        return {
          timerState: {
            ...state.timerState,
            currentSession: nextSession,
            timeRemaining: nextDuration * 60,
            sessionsCompleted: newSessionsCompleted,
            isRunning: false,
            isPaused: false,
          }
        };
      }),
      
      // ===================================
      // Task Management
      // ===================================
      tasks: [],
      
      addTask: (task) => set((state) => ({
        tasks: [...state.tasks, { 
          id: Date.now().toString(), 
          ...task, 
          completed: false,
          createdAt: new Date().toISOString()
        }]
      })),
      
      updateTask: (id, updates) => set((state) => ({
        tasks: state.tasks.map(task => 
          task.id === id ? { ...task, ...updates } : task
        )
      })),
      
      deleteTask: (id) => set((state) => ({
        tasks: state.tasks.filter(task => task.id !== id)
      })),
      
      toggleTaskComplete: (id) => set((state) => ({
        tasks: state.tasks.map(task =>
          task.id === id ? { ...task, completed: !task.completed } : task
        )
      })),
      
      // ===================================
      // Context/Session Management
      // ===================================
      sessionHistory: [],
      currentContext: null,
      
      saveContext: (context) => set((state) => ({
        sessionHistory: [
          ...state.sessionHistory,
          {
            id: Date.now().toString(),
            timestamp: new Date().toISOString(),
            ...context
          }
        ].slice(-20), // Keep last 20 contexts
        currentContext: context
      })),
      
      resumeContext: (contextId) => set((state) => {
        const context = state.sessionHistory.find(c => c.id === contextId);
        return context ? { currentContext: context } : state;
      }),
      
      clearCurrentContext: () => set({ currentContext: null }),
      
      // ===================================
      // AI Conversation State
      // ===================================
      conversationHistory: [],
      
      addMessage: (message) => set((state) => ({
        conversationHistory: [
          ...state.conversationHistory,
          {
            id: Date.now().toString(),
            timestamp: new Date().toISOString(),
            ...message
          }
        ]
      })),
      
      clearConversation: () => set({ conversationHistory: [] }),
      
      // ===================================
      // UI State
      // ===================================
      sidebarOpen: true,
      modalOpen: null, // null or modal name
      notification: null,
      
      toggleSidebar: () => set((state) => ({ sidebarOpen: !state.sidebarOpen })),
      setSidebarOpen: (open) => set({ sidebarOpen: open }),
      
      openModal: (modalName) => set({ modalOpen: modalName }),
      closeModal: () => set({ modalOpen: null }),
      
      showNotification: (notification) => set({ 
        notification: {
          id: Date.now().toString(),
          ...notification
        }
      }),
      clearNotification: () => set({ notification: null }),
      
      // ===================================
      // Reading State
      // ===================================
      readingState: {
        isReading: false,
        currentText: '',
        currentWordIndex: 0,
        isPaused: false,
      },
      
      startReading: (text) => set({
        readingState: {
          isReading: true,
          currentText: text,
          currentWordIndex: 0,
          isPaused: false,
        }
      }),
      
      pauseReading: () => set((state) => ({
        readingState: { ...state.readingState, isPaused: true }
      })),
      
      resumeReading: () => set((state) => ({
        readingState: { ...state.readingState, isPaused: false }
      })),
      
      stopReading: () => set({
        readingState: {
          isReading: false,
          currentText: '',
          currentWordIndex: 0,
          isPaused: false,
        }
      }),
      
      updateWordIndex: (index) => set((state) => ({
        readingState: { ...state.readingState, currentWordIndex: index }
      })),
    }),
    {
      name: 'neurodiverse-support-storage',
      partialize: (state) => ({
        preferences: state.preferences,
        tasks: state.tasks,
        sessionHistory: state.sessionHistory,
        timerState: {
          sessionsCompleted: state.timerState.sessionsCompleted,
          totalFocusTime: state.timerState.totalFocusTime,
        },
      }),
    }
  )
);
