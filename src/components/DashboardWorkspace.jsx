/**
 * Student Study Workspace Shell (12-column Stitch layout with persistent sidebar & live workspace views)
 */
(function (global) {
  function DashboardWorkspace({
    activeSidebarTab,
    onSelectSidebarTab,
    appState,
    serverHealth,
    explanation,
    quizQuestions,
    quizSource,
    planSource,
    isGenerating,
    onChangeSubject,
    onChangeTopic,
    onChangeDifficulty,
    onGenerateAll,
    onLogQuizScore,
    onToggleSprintBlock,
    onToggleWeeklyBlock,
    onAddWeeklyBlock,
    onPrependPrioritySprint,
    onUpdateThirtyMinPlan,
    onOpenExplainerForTopic,
    onOpenQuizForTopic,
    onResetDemoData,
  }) {
    const {
      TopicExplainer,
      AITutorChat,
      PracticeQuiz,
      StudyPlanner,
      LearningProgress,
    } = global.EduRescueComponents;

    const navItems = [
      { id: 'overview', icon: 'dashboard', label: 'Overview' },
      { id: 'ai-explainer', icon: 'auto_stories', label: 'AI Topic Explainer' },
      { id: 'ai-tutor', icon: 'auto_awesome', label: 'AI Tutor Chat' },
      { id: 'practice-quiz', icon: 'quiz', label: 'Practice Quiz' },
      { id: 'study-planner', icon: 'calendar_today', label: 'Study Planner' },
      { id: 'my-progress', icon: 'insights', label: 'My Progress' },
    ];

    const masteredCount = appState.studiedTopics.length;
    const progressRatio = Math.min(100, Math.round((masteredCount / 6) * 100));

    return (
      <section id="dashboard" className="pb-20 pt-4">
        <div className="max-w-7xl mx-auto px-gutter-md sm:px-gutter-lg">
          <div className="rounded-xl bg-surface-container-lowest border border-outline-variant shadow-xl overflow-hidden grid grid-cols-1 lg:grid-cols-12">
            {/* Left Sidebar (Desktop) / Compact Bar (Mobile & Tablet) */}
            <aside
              aria-label="Dashboard navigation"
              className="lg:col-span-3 bg-surface-container-low border-b lg:border-b-0 lg:border-r border-outline-variant p-4 lg:p-6 flex flex-col justify-between gap-gutter-lg"
            >
              <div className="flex flex-col gap-gutter-md">
                <div className="hidden lg:flex items-center justify-between px-2">
                  <span className="font-label text-label-md text-on-surface">
                    Study Workspace
                  </span>
                  <span className="px-2 py-0.5 rounded-full bg-primary-container text-on-primary-container font-label text-label-sm">
                    {serverHealth?.configured ? 'Gemini Live' : 'Offline Mode'}
                  </span>
                </div>

                <nav
                  className="flex lg:flex-col gap-gutter-xs overflow-x-auto pb-1 lg:pb-0"
                  aria-label="Dashboard sections"
                >
                  {navItems.map((item) => {
                    const active = activeSidebarTab === item.id;
                    return (
                      <button
                        key={item.id}
                        type="button"
                        onClick={() => onSelectSidebarTab(item.id)}
                        className={`inline-flex items-center gap-gutter-sm px-3.5 py-2.5 rounded-md font-label text-label-lg transition-colors duration-state-change whitespace-nowrap ${
                          active
                            ? 'bg-surface-container-lowest text-primary shadow-sm border border-outline-variant'
                            : 'text-on-surface hover:bg-surface-container-lowest hover:text-primary-navy'
                        }`}
                      >
                        <span className="material-symbols-outlined text-[20px]" aria-hidden="true">
                          {item.icon}
                        </span>
                        <span>{item.label}</span>
                      </button>
                    );
                  })}
                </nav>
              </div>

              {/* Sidebar Quick Stats Card (Desktop) */}
              <div className="hidden lg:flex flex-col gap-gutter-sm rounded-lg bg-surface-container-lowest border border-outline-variant p-4">
                <div className="flex items-center justify-between">
                  <span className="font-label text-label-md text-on-surface-variant">
                    Weekly Streak
                  </span>
                  <span className="font-label text-label-md text-success tabular-nums">
                    5 Days
                  </span>
                </div>
                <div className="w-full h-2 rounded-full bg-surface-container-low overflow-hidden">
                  <div
                    className="h-full rounded-full bg-gradient-to-r from-purple to-blue-deep transition-all duration-surface-enter"
                    style={{ width: `${Math.max(progressRatio, 35)}%` }}
                  />
                </div>
                <p className="font-body text-body-sm text-on-surface-variant tabular-nums">
                  {masteredCount} {masteredCount === 1 ? 'topic' : 'topics'} studied this week
                </p>
              </div>
            </aside>

            {/* Main Dashboard Area */}
            <div className="lg:col-span-9 p-6 lg:p-8 flex flex-col gap-gutter-lg bg-surface-container-lowest">
              {/* Welcome Header */}
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-gutter-md border-b border-outline-variant pb-6">
                <div className="flex flex-col gap-gutter-xs">
                  <h2 className="font-headline text-headline-md text-primary-navy">
                    Welcome to Your Learning Space{appState.userName ? `, ${appState.userName}` : ''} 👋
                  </h2>
                  <p className="font-body text-body-md text-on-surface-variant">
                    What would you like to learn today?
                  </p>
                </div>
                <div className="flex items-center gap-gutter-sm">
                  <span className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-primary-container text-on-primary-container font-label text-label-md">
                    <span className="material-symbols-outlined text-[16px]" aria-hidden="true">
                      school
                    </span>
                    <span>
                      {appState.subject} · {appState.difficulty}
                    </span>
                  </span>
                </div>
              </div>

              {/* Dynamic Workspace Content */}
              {(activeSidebarTab === 'overview' || activeSidebarTab === 'my-progress') && (
                <LearningProgress
                  studiedTopics={appState.studiedTopics}
                  quizAttempts={appState.quizAttempts}
                  thirtyMinPlan={appState.thirtyMinPlan}
                  weeklySchedule={appState.weeklySchedule}
                  onOpenExplainerForTopic={onOpenExplainerForTopic}
                  onOpenQuizForTopic={onOpenQuizForTopic}
                  onBackToExplainer={() => onSelectSidebarTab('ai-explainer')}
                  onResetDemoData={onResetDemoData}
                />
              )}

              {activeSidebarTab === 'ai-explainer' && (
                <TopicExplainer
                  subject={appState.subject}
                  topic={appState.topic}
                  difficulty={appState.difficulty}
                  explanation={explanation}
                  quizQuestions={quizQuestions}
                  quizSource={quizSource}
                  planSource={planSource}
                  thirtyMinPlan={appState.thirtyMinPlan}
                  onChangeSubject={onChangeSubject}
                  onChangeTopic={onChangeTopic}
                  onChangeDifficulty={onChangeDifficulty}
                  onGenerateAll={onGenerateAll}
                  isGenerating={isGenerating}
                  onLogQuizScore={onLogQuizScore}
                  onToggleSprintBlock={onToggleSprintBlock}
                  onOpenFullQuiz={() => onSelectSidebarTab('practice-quiz')}
                  onOpenFullPlanner={() => onSelectSidebarTab('study-planner')}
                />
              )}

              {activeSidebarTab === 'ai-tutor' && (
                <AITutorChat
                  initialSubject={appState.subject}
                  initialTopic={appState.topic}
                />
              )}

              {activeSidebarTab === 'practice-quiz' && (
                <PracticeQuiz
                  initialSubject={appState.subject}
                  initialTopic={appState.topic}
                  initialDifficulty={appState.difficulty}
                  onLogQuizScore={onLogQuizScore}
                />
              )}

              {activeSidebarTab === 'study-planner' && (
                <StudyPlanner
                  weeklySchedule={appState.weeklySchedule}
                  thirtyMinPlan={appState.thirtyMinPlan}
                  activeTopic={appState.topic}
                  activeDifficulty={appState.difficulty}
                  planSource={planSource}
                  onToggleWeeklyBlock={onToggleWeeklyBlock}
                  onAddWeeklyBlock={onAddWeeklyBlock}
                  onPrependPrioritySprint={onPrependPrioritySprint}
                  onUpdateThirtyMinPlan={onUpdateThirtyMinPlan}
                  onToggleSprintBlock={onToggleSprintBlock}
                />
              )}
            </div>
          </div>
        </div>
      </section>
    );
  }

  global.EduRescueComponents = global.EduRescueComponents || {};
  global.EduRescueComponents.DashboardWorkspace = DashboardWorkspace;
})(window);
