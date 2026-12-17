/**
 * Root EduRescue AI Application
 * Connects Landing Page, Student Dashboard, AI Topic Explainer, AI Tutor Chat,
 * 5-MCQ Quiz Generator, Smart Study Planner, and Learning Progress via secure server API.
 */
(function (global) {
  function App() {
    const { usePersistentState } = global.EduRescueStore;
    const { KNOWLEDGE_BASE } = global.EduRescueData;
    const {
      checkServerHealth,
      generateTopicExplanation,
      generateQuizQuestions,
      generateStudyPlan,
    } = global.EduRescueAI;
    const {
      Navbar,
      LandingSection,
      DashboardWorkspace,
      Footer,
      SignInModal,
      ContactModal,
      AiStatusModal,
    } = global.EduRescueComponents;

    const [appState, setAppState, resetDemoData] = usePersistentState();
    const [activeSection, setActiveSection] = React.useState('home');
    const [activeSidebarTab, setActiveSidebarTab] = React.useState('ai-explainer');
    const [isGenerating, setIsGenerating] = React.useState(false);

    const [serverHealth, setServerHealth] = React.useState({
      ok: true,
      configured: false,
      model: 'gemini-2.5-flash',
      mode: 'fallback',
    });

    const [signInOpen, setSignInOpen] = React.useState(false);
    const [contactOpen, setContactOpen] = React.useState(false);
    const [aiStatusOpen, setAiStatusOpen] = React.useState(false);

    const [explanation, setExplanation] = React.useState(() => {
      const base = KNOWLEDGE_BASE[appState.subject] || KNOWLEDGE_BASE['Computer Science'];
      return {
        topic: appState.topic || base.defaultTopic,
        subject: appState.subject,
        difficulty: appState.difficulty,
        summary: base.simple,
        steps: base.steps || [],
        definitions: base.definitions,
        example: base.example,
        takeaways: base.takeaways,
        examTip: base.examTip,
        source: 'fallback',
      };
    });

    const [quizQuestions, setQuizQuestions] = React.useState(() => {
      const base = KNOWLEDGE_BASE[appState.subject] || KNOWLEDGE_BASE['Computer Science'];
      return base.quiz.slice(0, 5);
    });
    const [quizSource, setQuizSource] = React.useState('fallback');
    const [planSource, setPlanSource] = React.useState('fallback');

    const refreshHealth = React.useCallback(async () => {
      const health = await checkServerHealth();
      setServerHealth(health);
    }, []);

    React.useEffect(() => {
      refreshHealth();
    }, [refreshHealth]);

    const navigateToSection = React.useCallback((sectionId, sidebarTab) => {
      setActiveSection(sectionId);
      if (sidebarTab) {
        setActiveSidebarTab(sidebarTab);
      }
      setTimeout(() => {
        const target = document.getElementById(sectionId);
        if (target) {
          target.scrollIntoView({ behavior: 'smooth', block: 'start' });
        }
      }, 40);
    }, []);

    const handleLaunchWorkspace = React.useCallback(
      (sidebarTab) => {
        navigateToSection('dashboard', sidebarTab || 'ai-explainer');
      },
      [navigateToSection]
    );

    const handleGenerateAll = React.useCallback(
      async (subject, topic, difficulty) => {
        setIsGenerating(true);
        try {
          const [expResult, quizResult, planResult] = await Promise.all([
            generateTopicExplanation({ subject, topic, difficulty }),
            generateQuizQuestions({ subject, topic, difficulty, count: 5 }),
            generateStudyPlan({ subject, topic, difficulty, dailyBudget: 30 }),
          ]);

          setExplanation(expResult);
          setQuizQuestions(quizResult.questions);
          setQuizSource(quizResult.source || 'fallback');
          setPlanSource(planResult.source || 'fallback');

          setAppState((prev) => {
            const alreadyTracked = prev.studiedTopics.some(
              (t) => t.topic.toLowerCase() === topic.toLowerCase()
            );
            const updatedTopics = alreadyTracked
              ? prev.studiedTopics
              : [
                  {
                    id: `topic-${Date.now()}`,
                    topic,
                    subject,
                    difficulty,
                    timestamp: 'Just now',
                  },
                  ...prev.studiedTopics,
                ];
            return {
              ...prev,
              subject,
              topic,
              difficulty,
              studiedTopics: updatedTopics,
              thirtyMinPlan:
                planResult.thirtyMinPlan && planResult.thirtyMinPlan.length
                  ? planResult.thirtyMinPlan
                  : prev.thirtyMinPlan,
            };
          });
        } finally {
          setIsGenerating(false);
        }
      },
      [setAppState]
    );

    const handleLogQuizScore = React.useCallback(
      ({ topic, subject, difficulty, score, total }) => {
        const percentage = total ? Math.round((score / total) * 100) : 0;
        setAppState((prev) => ({
          ...prev,
          quizAttempts: [
            {
              id: `quiz-${Date.now()}`,
              topic,
              subject,
              difficulty,
              score,
              total,
              percentage,
              completedAt: 'Just now',
            },
            ...prev.quizAttempts,
          ],
        }));
      },
      [setAppState]
    );

    const handleToggleSprintBlock = React.useCallback(
      (idx) => {
        setAppState((prev) => {
          const next = prev.thirtyMinPlan.map((block, i) =>
            i === idx ? { ...block, done: !block.done } : block
          );
          return { ...prev, thirtyMinPlan: next };
        });
      },
      [setAppState]
    );

    const handleUpdateThirtyMinPlan = React.useCallback(
      (blocks, source) => {
        setPlanSource(source || 'fallback');
        setAppState((prev) => ({ ...prev, thirtyMinPlan: blocks }));
      },
      [setAppState]
    );

    const handleToggleWeeklyBlock = React.useCallback(
      (dayId, idx) => {
        setAppState((prev) => {
          const dayBlocks = prev.weeklySchedule[dayId] || [];
          const nextDayBlocks = dayBlocks.map((b, i) =>
            i === idx ? { ...b, done: !b.done } : b
          );
          return {
            ...prev,
            weeklySchedule: { ...prev.weeklySchedule, [dayId]: nextDayBlocks },
          };
        });
      },
      [setAppState]
    );

    const handleAddWeeklyBlock = React.useCallback(
      (dayId, newBlock) => {
        setAppState((prev) => ({
          ...prev,
          weeklySchedule: {
            ...prev.weeklySchedule,
            [dayId]: [...(prev.weeklySchedule[dayId] || []), newBlock],
          },
        }));
      },
      [setAppState]
    );

    const handlePrependPrioritySprint = React.useCallback(
      (dayId, block) => {
        setAppState((prev) => ({
          ...prev,
          weeklySchedule: {
            ...prev.weeklySchedule,
            [dayId]: [block, ...(prev.weeklySchedule[dayId] || [])],
          },
        }));
      },
      [setAppState]
    );

    const handleOpenExplainerForTopic = React.useCallback(
      (subject, topic, difficulty) => {
        setAppState((prev) => ({ ...prev, subject, topic, difficulty }));
        setActiveSidebarTab('ai-explainer');
        handleGenerateAll(subject, topic, difficulty);
      },
      [setAppState, handleGenerateAll]
    );

    const handleOpenQuizForTopic = React.useCallback(
      (subject, topic, difficulty) => {
        setAppState((prev) => ({ ...prev, subject, topic, difficulty }));
        setActiveSidebarTab('practice-quiz');
      },
      [setAppState]
    );

    const sprintDone = appState.thirtyMinPlan.filter((b) => b.done).length;
    const planCompletionPct = appState.thirtyMinPlan.length
      ? Math.round((sprintDone / appState.thirtyMinPlan.length) * 100)
      : 0;
    const completedMinutes = Math.round((planCompletionPct / 100) * 30);

    return (
      <div className="min-h-screen flex flex-col bg-surface text-on-surface font-body antialiased selection:bg-primary-container selection:text-on-primary-container">
        <Navbar
          activeSection={activeSection}
          onNavigateSection={navigateToSection}
          onOpenSignIn={() => setSignInOpen(true)}
          onOpenApiConfig={() => {
            refreshHealth();
            setAiStatusOpen(true);
          }}
          userName={appState.userName}
          serverConfigured={Boolean(serverHealth?.configured)}
        />

        <main className="flex-1">
          <LandingSection
            onLaunchWorkspace={handleLaunchWorkspace}
            latestAttempt={appState.quizAttempts[0]}
            planCompletionPct={planCompletionPct}
            completedMinutes={completedMinutes}
          />

          <DashboardWorkspace
            activeSidebarTab={activeSidebarTab}
            onSelectSidebarTab={setActiveSidebarTab}
            appState={appState}
            serverHealth={serverHealth}
            explanation={explanation}
            quizQuestions={quizQuestions}
            quizSource={quizSource}
            planSource={planSource}
            isGenerating={isGenerating}
            onChangeSubject={(subject) =>
              setAppState((prev) => ({ ...prev, subject }))
            }
            onChangeTopic={(topic) =>
              setAppState((prev) => ({ ...prev, topic }))
            }
            onChangeDifficulty={(difficulty) =>
              setAppState((prev) => ({ ...prev, difficulty }))
            }
            onGenerateAll={handleGenerateAll}
            onLogQuizScore={handleLogQuizScore}
            onToggleSprintBlock={handleToggleSprintBlock}
            onToggleWeeklyBlock={handleToggleWeeklyBlock}
            onAddWeeklyBlock={handleAddWeeklyBlock}
            onPrependPrioritySprint={handlePrependPrioritySprint}
            onUpdateThirtyMinPlan={handleUpdateThirtyMinPlan}
            onOpenExplainerForTopic={handleOpenExplainerForTopic}
            onOpenQuizForTopic={handleOpenQuizForTopic}
            onResetDemoData={resetDemoData}
          />
        </main>

        <Footer
          onNavigateSection={navigateToSection}
          onOpenContact={() => setContactOpen(true)}
        />

        <SignInModal
          isOpen={signInOpen}
          onClose={() => setSignInOpen(false)}
          onSignIn={(name) =>
            setAppState((prev) => ({ ...prev, userName: name }))
          }
        />

        <ContactModal
          isOpen={contactOpen}
          onClose={() => setContactOpen(false)}
        />

        <AiStatusModal
          isOpen={aiStatusOpen}
          onClose={() => setAiStatusOpen(false)}
          serverHealth={serverHealth}
          onRefreshHealth={refreshHealth}
        />
      </div>
    );
  }

  const rootEl = document.getElementById('root');
  if (rootEl) {
    ReactDOM.createRoot(rootEl).render(<App />);
  }
})(window);
