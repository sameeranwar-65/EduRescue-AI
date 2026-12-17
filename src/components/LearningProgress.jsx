/**
 * Learning Progress & Overview Dashboard
 * Preserves Google Stitch EduRescueAI.html overview-progress-panel and implements PRD.md FR-4.
 */
(function (global) {
  function LearningProgress({
    studiedTopics,
    quizAttempts,
    thirtyMinPlan,
    weeklySchedule,
    onOpenExplainerForTopic,
    onOpenQuizForTopic,
    onBackToExplainer,
    onResetDemoData,
  }) {
    const avgScore = quizAttempts.length
      ? Math.round(
          quizAttempts.reduce((sum, item) => sum + item.percentage, 0) / quizAttempts.length
        )
      : 0;

    const completedSprintBlocks = thirtyMinPlan.filter((b) => b.done).length;
    const completedWeeklyBlocks = Object.values(weeklySchedule)
      .flat()
      .filter((b) => b.done).length;
    const totalStudyMinutes = completedSprintBlocks * 8 + completedWeeklyBlocks * 30;

    const weakTopics = quizAttempts.filter((q) => q.percentage < 70);

    return (
      <div id="overview-progress-panel" className="animate-fade-up flex flex-col gap-gutter-lg">
        {/* Top KPI Cards (Stitch Parity) */}
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
          <div className="rounded-lg bg-surface border border-outline-variant p-5 flex flex-col gap-gutter-xs">
            <span className="font-label text-label-md text-on-surface-variant">
              Topics Studied
            </span>
            <span className="font-display text-headline-lg text-primary-navy tabular-nums">
              {studiedTopics.length}
            </span>
            <span className="font-body text-body-sm text-success">
              Tracked in active history
            </span>
          </div>

          <div className="rounded-lg bg-surface border border-outline-variant p-5 flex flex-col gap-gutter-xs">
            <span className="font-label text-label-md text-on-surface-variant">
              Average Quiz Score
            </span>
            <span className="font-display text-headline-lg text-primary-navy tabular-nums">
              {avgScore}%
            </span>
            <span className="font-body text-body-sm text-on-surface-variant tabular-nums">
              Across {quizAttempts.length} {quizAttempts.length === 1 ? 'quiz' : 'quizzes'}
            </span>
          </div>

          <div className="rounded-lg bg-surface border border-outline-variant p-5 flex flex-col gap-gutter-xs">
            <span className="font-label text-label-md text-on-surface-variant">
              Focused Study Time
            </span>
            <span className="font-display text-headline-lg text-primary-navy tabular-nums">
              {totalStudyMinutes} min
            </span>
            <span className="font-body text-body-sm text-primary tabular-nums">
              {completedSprintBlocks + completedWeeklyBlocks} completed study blocks
            </span>
          </div>
        </div>

        {/* Weak Topics Review Alert (PRD FR-4.2) */}
        {weakTopics.length > 0 && (
          <div className="rounded-lg bg-error-container/30 border border-error/30 p-5 flex flex-col gap-gutter-sm">
            <div className="flex items-center justify-between gap-2">
              <div className="flex items-center gap-gutter-sm">
                <span className="material-symbols-outlined text-[20px] text-error" aria-hidden="true">
                  priority_high
                </span>
                <h3 className="font-headline text-title-md text-primary-navy">
                  Needs Review (Score &lt; 70%)
                </h3>
              </div>
              <span className="font-label text-label-sm text-error">
                Recommended Focus
              </span>
            </div>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
              {weakTopics.map((item) => (
                <div
                  key={item.id}
                  className="rounded-md bg-surface-container-lowest border border-outline-variant p-4 flex items-center justify-between gap-3"
                >
                  <div>
                    <p className="font-headline text-title-md text-primary-navy">{item.topic}</p>
                    <p className="font-body text-body-sm text-on-surface-variant">
                      {item.subject} · {item.score}/{item.total} ({item.percentage}%)
                    </p>
                  </div>
                  <div className="flex items-center gap-2 shrink-0">
                    <button
                      type="button"
                      onClick={() => onOpenExplainerForTopic(item.subject, item.topic, item.difficulty)}
                      className="px-2.5 py-1.5 rounded-md border border-outline-variant font-label text-label-sm text-primary-navy hover:bg-surface-container-low"
                    >
                      Re-Explain
                    </button>
                    <button
                      type="button"
                      onClick={() => onOpenQuizForTopic(item.subject, item.topic, item.difficulty)}
                      className="px-2.5 py-1.5 rounded-md bg-primary text-on-primary font-label text-label-sm hover:opacity-95"
                    >
                      Retake
                    </button>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* Recent Completed Quizzes */}
        <div className="rounded-lg bg-surface border border-outline-variant p-6 flex flex-col gap-gutter-md">
          <div className="flex flex-wrap items-center justify-between gap-gutter-sm">
            <h3 className="font-headline text-title-lg text-primary-navy">
              Completed Quizzes &amp; Latest Scores
            </h3>
            <button
              type="button"
              onClick={onBackToExplainer}
              className="font-label text-label-lg text-primary hover:underline"
            >
              Open AI Explainer →
            </button>
          </div>

          {quizAttempts.length === 0 ? (
            <p className="font-body text-body-sm text-on-surface-variant">
              No quizzes completed yet. Take a 5-question quiz to log your first score!
            </p>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {quizAttempts.map((q) => (
                <div
                  key={q.id}
                  className="rounded-md bg-surface-container-lowest border border-outline-variant p-4 flex items-center justify-between gap-3"
                >
                  <div>
                    <p className="font-headline text-title-md text-primary-navy">{q.topic}</p>
                    <p className="font-body text-body-sm text-on-surface-variant">
                      {q.subject} · {q.difficulty} · {q.completedAt}
                    </p>
                  </div>
                  <span
                    className={`px-2.5 py-1 rounded-full font-label text-label-sm tabular-nums shrink-0 ${
                      q.percentage >= 70
                        ? 'bg-tertiary-container text-on-tertiary-container'
                        : 'bg-error-container text-on-error-container'
                    }`}
                  >
                    {q.score}/{q.total} ({q.percentage}%)
                  </span>
                </div>
              ))}
            </div>
          )}
        </div>

        {/* Studied Topics Tracker */}
        <div className="rounded-lg bg-surface border border-outline-variant p-6 flex flex-col gap-gutter-md">
          <div className="flex flex-wrap items-center justify-between gap-gutter-sm">
            <h3 className="font-headline text-title-lg text-primary-navy">Studied Topics</h3>
            <button
              type="button"
              onClick={onResetDemoData}
              className="px-3 py-1.5 rounded-md border border-outline-variant bg-surface-container-lowest font-label text-label-sm text-on-surface-variant hover:text-error hover:border-error/40 transition-colors"
            >
              Reset Demo Data
            </button>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
            {studiedTopics.map((item) => (
              <div
                key={item.id}
                className="rounded-md bg-surface-container-lowest border border-outline-variant p-4 flex items-center justify-between gap-3"
              >
                <div>
                  <p className="font-headline text-title-md text-primary-navy">{item.topic}</p>
                  <p className="font-body text-body-sm text-on-surface-variant">
                    {item.subject} · {item.difficulty} · {item.timestamp}
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() => onOpenExplainerForTopic(item.subject, item.topic, item.difficulty)}
                  className="px-3 py-1.5 rounded-md bg-primary-container text-on-primary-container font-label text-label-sm hover:opacity-90 shrink-0"
                >
                  Open
                </button>
              </div>
            ))}
          </div>
        </div>
      </div>
    );
  }

  global.EduRescueComponents = global.EduRescueComponents || {};
  global.EduRescueComponents.LearningProgress = LearningProgress;
})(window);
