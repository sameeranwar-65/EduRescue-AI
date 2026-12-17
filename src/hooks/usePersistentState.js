/**
 * Persistent Learning State Hook (localStorage key: edurescue_state_v1)
 * Implements PRD.md Section 14 client-side storage for topics, quizzes, and study plans.
 * Security: Never stores API keys or secrets in browser storage.
 */
(function (global) {
  const STORAGE_KEY = 'edurescue_state_v1';

  function getDefaultState() {
    const {
      INITIAL_WEEKLY_SCHEDULE,
      buildThirtyMinuteBlocks,
    } = global.EduRescueData;

    return {
      subject: 'Computer Science',
      topic: 'Recursion & Memoization',
      difficulty: 'Intermediate',
      studiedTopics: [
        {
          id: 'seed-1',
          topic: 'Dynamic Programming',
          subject: 'Computer Science',
          difficulty: 'Intermediate',
          timestamp: 'Today',
        },
        {
          id: 'seed-2',
          topic: 'Quantum Entanglement',
          subject: 'Physics',
          difficulty: 'Beginner',
          timestamp: 'Yesterday',
        },
        {
          id: 'seed-3',
          topic: 'Recursion & Memoization',
          subject: 'Computer Science',
          difficulty: 'Intermediate',
          timestamp: 'Just now',
        },
      ],
      quizAttempts: [
        {
          id: 'quiz-seed-1',
          topic: 'Dynamic Programming',
          subject: 'Computer Science',
          difficulty: 'Intermediate',
          score: 5,
          total: 5,
          percentage: 100,
          completedAt: 'Today',
        },
        {
          id: 'quiz-seed-2',
          topic: 'Quantum Entanglement',
          subject: 'Physics',
          difficulty: 'Beginner',
          score: 3,
          total: 5,
          percentage: 60,
          completedAt: 'Yesterday',
        },
      ],
      thirtyMinPlan: buildThirtyMinuteBlocks(
        'Recursion & Memoization',
        'Computer Science',
        'Intermediate'
      ),
      weeklySchedule: JSON.parse(JSON.stringify(INITIAL_WEEKLY_SCHEDULE)),
      userName: '',
    };
  }

  function loadInitialState() {
    try {
      const raw = global.localStorage.getItem(STORAGE_KEY);
      if (!raw) return getDefaultState();
      const parsed = JSON.parse(raw);
      if (parsed && 'apiKey' in parsed) {
        delete parsed.apiKey;
      }
      return { ...getDefaultState(), ...parsed };
    } catch {
      return getDefaultState();
    }
  }

  function usePersistentState() {
    const [appState, setAppState] = React.useState(loadInitialState);

    React.useEffect(() => {
      try {
        global.localStorage.setItem(STORAGE_KEY, JSON.stringify(appState));
      } catch {
        // Ignore storage quota issues
      }
    }, [appState]);

    const resetDemoData = React.useCallback(() => {
      const fresh = getDefaultState();
      setAppState(fresh);
      try {
        global.localStorage.setItem(STORAGE_KEY, JSON.stringify(fresh));
      } catch {
        // Ignore
      }
    }, []);

    return [appState, setAppState, resetDemoData];
  }

  global.EduRescueStore = {
    usePersistentState,
    getDefaultState,
  };
})(window);
