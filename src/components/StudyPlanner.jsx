/**
 * Personalized Study Planner (30-Minute AI Sprint + Weekly Adaptive Schedule)
 * Preserves Google Stitch personalized_study_planner/code.html UI and connects to /api/plan.
 */
(function (global) {
  function StudyPlanner({
    weeklySchedule,
    thirtyMinPlan,
    activeTopic,
    activeDifficulty,
    planSource,
    onToggleWeeklyBlock,
    onAddWeeklyBlock,
    onPrependPrioritySprint,
    onUpdateThirtyMinPlan,
    onToggleSprintBlock,
  }) {
    const { PLANNER_DAYS, SUBJECTS } = global.EduRescueData;
    const { generateStudyPlan } = global.EduRescueAI;
    const { SourceBadge } = global.EduRescueComponents;

    const [activeDay, setActiveDay] = React.useState('mon');
    const [goal, setGoal] = React.useState(activeTopic || 'Data Structures & Linear Algebra');
    const [prioritySubject, setPrioritySubject] = React.useState('Computer Science');
    const [dailyBudget, setDailyBudget] = React.useState(60);
    const [newBlockTitle, setNewBlockTitle] = React.useState('');
    const [newBlockSubject, setNewBlockSubject] = React.useState('Computer Science');
    const [isScheduling, setIsScheduling] = React.useState(false);
    const [plannerSource, setPlannerSource] = React.useState(planSource || 'fallback');
    const [plannerNotice, setPlannerNotice] = React.useState('');

    React.useEffect(() => {
      if (planSource) setPlannerSource(planSource);
    }, [planSource]);

    const blocks = weeklySchedule[activeDay] || [];
    const doneCount = blocks.filter((b) => b.done).length;
    const dayPct = blocks.length ? Math.round((doneCount / blocks.length) * 100) : 0;

    const allWeeklyBlocks = Object.values(weeklySchedule).flat();
    const totalWeeklyDone = allWeeklyBlocks.filter((b) => b.done).length;
    const adherencePct = allWeeklyBlocks.length
      ? Math.round((totalWeeklyDone / allWeeklyBlocks.length) * 100)
      : 0;

    const sprintDone = thirtyMinPlan.filter((b) => b.done).length;
    const sprintPct = thirtyMinPlan.length
      ? Math.round((sprintDone / thirtyMinPlan.length) * 100)
      : 0;

    const handleGenerateSprint = async (e) => {
      e.preventDefault();
      if ((goal || '').trim().length < 2) {
        setPlannerNotice('Please enter a study goal or topic (at least 2 characters).');
        return;
      }

      setPlannerNotice('');
      setIsScheduling(true);

      try {
        const res = await generateStudyPlan({
          subject: prioritySubject,
          topic: goal.trim(),
          difficulty: activeDifficulty || 'Intermediate',
          dailyBudget,
        });
        setPlannerSource(res.source || 'fallback');
        if (res.thirtyMinPlan && res.thirtyMinPlan.length) {
          onUpdateThirtyMinPlan(res.thirtyMinPlan, res.source || 'fallback');
        }
        if (res.priorityBlock) {
          onPrependPrioritySprint(activeDay, res.priorityBlock);
        }
        if (res.source === 'fallback' && res.fallbackReason && res.errorCode !== 'NO_API_KEY') {
          setPlannerNotice(`Offline fallback shown: ${res.fallbackReason}`);
        }
      } catch (err) {
        setPlannerNotice(err.message);
      } finally {
        setIsScheduling(false);
      }
    };

    const handleAutoSchedule = () => {
      setIsScheduling(true);
      setTimeout(() => {
        setIsScheduling(false);
        setActiveDay('mon');
      }, 320);
    };

    const handleAddCustom = (e) => {
      e.preventDefault();
      const title = newBlockTitle.trim();
      if (!title) return;
      onAddWeeklyBlock(activeDay, {
        id: `blk-${Date.now()}`,
        time: '21:00 – 21:30',
        duration: '30 min',
        subject: newBlockSubject,
        title,
        desc: 'Custom study block added to your personalized timeline.',
        done: false,
      });
      setNewBlockTitle('');
    };

    return (
      <div className="flex flex-col gap-gutter-lg animate-fade-up">
        {/* Page Header */}
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-gutter-md border-b border-outline-variant pb-6">
          <div className="flex flex-col gap-gutter-xs">
            <div className="flex flex-wrap items-center gap-gutter-sm">
              <h2 className="font-headline text-headline-md text-primary-navy">
                Personalized Study Planner
              </h2>
              <span className="px-2.5 py-0.5 rounded-full bg-primary-container text-on-primary-container font-label text-label-sm">
                Adaptive AI
              </span>
              <SourceBadge source={plannerSource} />
            </div>
            <p className="font-body text-body-md text-on-surface-variant">
              Build a focused, realistic study schedule tailored to your exam timeline and daily bandwidth.
            </p>
          </div>
          <button
            type="button"
            onClick={handleAutoSchedule}
            className={`inline-flex items-center justify-center gap-gutter-sm px-5 py-2.5 rounded-md bg-gradient-to-r from-purple to-blue-deep text-on-primary shadow-sm hover:opacity-95 hover:-translate-y-0.5 transition-transform duration-state-change ease-state-change whitespace-nowrap shrink-0 ${
              isScheduling ? 'opacity-75' : ''
            }`}
          >
            <span className="material-symbols-outlined text-[18px]" aria-hidden="true">
              auto_awesome
            </span>
            <span className="font-label text-label-lg">Auto-Schedule Week</span>
          </button>
        </div>

        {/* Top Glanceable Metrics */}
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
          <div className="rounded-lg bg-surface border border-outline-variant p-5 flex flex-col gap-gutter-xs">
            <div className="flex items-center justify-between">
              <span className="font-label text-label-md text-on-surface-variant">
                Weekly Study Target
              </span>
              <span className="material-symbols-outlined text-[18px] text-primary" aria-hidden="true">
                schedule
              </span>
            </div>
            <span className="font-display text-headline-lg text-primary-navy tabular-nums">
              {((dailyBudget * 7) / 60).toFixed(1)} hrs
            </span>
            <span className="font-body text-body-sm text-success tabular-nums">
              {doneCount} / {blocks.length} blocks done on {activeDay.toUpperCase()}
            </span>
          </div>

          <div className="rounded-lg bg-surface border border-outline-variant p-5 flex flex-col gap-gutter-xs">
            <div className="flex items-center justify-between">
              <span className="font-label text-label-md text-on-surface-variant">
                30-Min Active Sprint
              </span>
              <span className="material-symbols-outlined text-[18px] text-electric-blue" aria-hidden="true">
                bolt
              </span>
            </div>
            <span className="font-display text-headline-lg text-primary-navy tabular-nums">
              {sprintPct}%
            </span>
            <span className="font-body text-body-sm text-on-surface-variant tabular-nums">
              {sprintDone} / {thirtyMinPlan.length} sprint blocks done
            </span>
          </div>

          <div className="rounded-lg bg-surface border border-outline-variant p-5 flex flex-col gap-gutter-xs">
            <div className="flex items-center justify-between">
              <span className="font-label text-label-md text-on-surface-variant">
                Plan Adherence
              </span>
              <span className="material-symbols-outlined text-[18px] text-success" aria-hidden="true">
                verified
              </span>
            </div>
            <span className="font-display text-headline-lg text-primary-navy tabular-nums">
              {adherencePct}%
            </span>
            <span className="font-body text-body-sm text-on-surface-variant tabular-nums">
              {totalWeeklyDone} of {allWeeklyBlocks.length} weekly tasks done
            </span>
          </div>
        </div>

        {/* 30-Minute Focused Study Plan Card */}
        <div className="rounded-xl bg-surface border border-outline-variant p-6 flex flex-col gap-gutter-md">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-gutter-sm">
            <div>
              <h3 className="font-headline text-title-lg text-primary-navy">
                Current 30-Minute Study Plan
              </h3>
              <p className="font-body text-body-sm text-on-surface-variant">
                Time-boxed micro-blocks tailored to {activeTopic || 'your active topic'} ({activeDifficulty || 'Intermediate'}).
              </p>
            </div>
            <span className="font-mono text-mono-sm text-primary tabular-nums">
              {sprintDone}/{thirtyMinPlan.length} blocks · {sprintPct}%
            </span>
          </div>
          <div className="w-full h-2 rounded-full bg-surface-container-low overflow-hidden">
            <div
              className="h-full rounded-full bg-success transition-all duration-surface-enter"
              style={{ width: `${sprintPct}%` }}
            />
          </div>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
            {thirtyMinPlan.map((block, idx) => (
              <label
                key={block.id || idx}
                className={`p-3.5 rounded-lg border flex items-start gap-gutter-sm cursor-pointer transition-colors duration-state-change ${
                  block.done
                    ? 'border-success/40 bg-tertiary-container/25'
                    : 'border-outline-variant bg-surface-container-lowest hover:border-primary/40'
                }`}
              >
                <input
                  type="checkbox"
                  checked={!!block.done}
                  onChange={() => onToggleSprintBlock(idx)}
                  className="mt-1 w-4 h-4 rounded text-success focus:ring-success border-outline"
                />
                <div className="flex-1 flex flex-col gap-gutter-xs">
                  <div className="flex items-center justify-between gap-2">
                    <span
                      className={`font-headline text-title-md text-primary-navy ${
                        block.done ? 'line-through opacity-70' : ''
                      }`}
                    >
                      {block.title}
                    </span>
                    <span className="px-2 py-0.5 rounded-full bg-primary-container text-on-primary-container font-label text-label-sm tabular-nums shrink-0">
                      {block.duration}
                    </span>
                  </div>
                  <p className="font-body text-body-sm text-on-surface-variant">
                    {block.desc}
                  </p>
                </div>
              </label>
            ))}
          </div>
        </div>

        {/* AI Schedule Customizer Card */}
        <form
          onSubmit={handleGenerateSprint}
          className="rounded-xl bg-surface border border-outline-variant p-6 flex flex-col gap-gutter-md"
        >
          <div className="grid grid-cols-1 md:grid-cols-12 gap-gutter-md">
            <div className="md:col-span-5 flex flex-col gap-gutter-sm">
              <label htmlFor="goal-input" className="font-label text-label-md text-primary-navy">
                Study Goal / Exam Focus
              </label>
              <input
                id="goal-input"
                type="text"
                maxLength={200}
                value={goal}
                onChange={(e) => setGoal(e.target.value)}
                placeholder="e.g. Organic Chemistry Final"
                className="w-full rounded-md border border-outline-variant bg-surface-container-lowest px-4 py-2.5 font-body text-body-md text-on-surface focus:border-primary focus:ring-2 focus:ring-primary/20 focus:outline-none"
              />
            </div>

            <div className="md:col-span-4 flex flex-col gap-gutter-sm">
              <label htmlFor="priority-subject" className="font-label text-label-md text-primary-navy">
                Priority Subject
              </label>
              <select
                id="priority-subject"
                value={prioritySubject}
                onChange={(e) => setPrioritySubject(e.target.value)}
                className="w-full rounded-md border border-outline-variant bg-surface-container-lowest px-4 py-2.5 font-body text-body-md text-on-surface focus:border-primary focus:ring-2 focus:ring-primary/20 focus:outline-none"
              >
                <option value="All Subjects">All Subjects</option>
                {SUBJECTS.map((s) => (
                  <option key={s} value={s}>
                    {s}
                  </option>
                ))}
              </select>
            </div>

            <div className="md:col-span-3 flex flex-col gap-gutter-sm">
              <label htmlFor="daily-budget" className="font-label text-label-md text-primary-navy">
                Daily Budget
              </label>
              <select
                id="daily-budget"
                value={dailyBudget}
                onChange={(e) => setDailyBudget(Number(e.target.value))}
                className="w-full rounded-md border border-outline-variant bg-surface-container-lowest px-4 py-2.5 font-body text-body-md text-on-surface focus:border-primary focus:ring-2 focus:ring-primary/20 focus:outline-none"
              >
                <option value={30}>30 min / day</option>
                <option value={60}>60 min / day</option>
                <option value={90}>90 min / day</option>
              </select>
            </div>
          </div>

          <div className="flex flex-wrap items-center justify-between gap-gutter-md pt-1">
            <p className="font-body text-body-sm text-on-surface-variant">
              AI generates a fresh 30-minute study plan and prioritizes your weekly sprint.
            </p>
            <button
              type="submit"
              disabled={isScheduling}
              className="inline-flex items-center gap-gutter-sm px-5 py-2.5 rounded-md bg-secondary text-on-secondary font-label text-label-lg hover:opacity-90 transition-opacity duration-state-change whitespace-nowrap disabled:opacity-60"
            >
              <span className="material-symbols-outlined text-[18px]" aria-hidden="true">
                tune
              </span>
              <span>{isScheduling ? 'Generating AI Plan...' : 'Generate 30-Min AI Plan'}</span>
            </button>
          </div>
        </form>

        {plannerNotice && (
          <div className="rounded-lg border border-error/30 bg-error-container/30 px-4 py-3 font-body text-body-sm text-primary-navy">
            {plannerNotice}
          </div>
        )}

        {/* Day Selector Strip */}
        <div className="flex flex-col gap-gutter-md">
          <div className="flex items-center justify-between flex-wrap gap-gutter-sm">
            <h3 className="font-headline text-title-lg text-primary-navy">Weekly Schedule</h3>
            <span className="font-mono text-mono-sm text-primary tabular-nums">
              {dayPct}% completed ({doneCount}/{blocks.length})
            </span>
          </div>

          <div
            role="tablist"
            aria-label="Select study day"
            className="grid grid-cols-2 sm:grid-cols-4 md:grid-cols-7 gap-2"
          >
            {PLANNER_DAYS.map((d) => {
              const isActive = d.id === activeDay;
              const count = (weeklySchedule[d.id] || []).length;
              return (
                <button
                  key={d.id}
                  type="button"
                  role="tab"
                  aria-selected={isActive}
                  onClick={() => setActiveDay(d.id)}
                  className={`p-3 rounded-lg border text-left transition-colors duration-state-change flex flex-col gap-gutter-xs ${
                    isActive
                      ? 'border-primary bg-primary-container/60 text-primary-navy shadow-sm'
                      : 'border-outline-variant bg-surface text-on-surface hover:bg-surface-container-low'
                  }`}
                >
                  <div className="flex items-center justify-between gap-1">
                    <span
                      className={`font-headline text-title-md ${
                        isActive ? 'text-primary' : 'text-primary-navy'
                      }`}
                    >
                      {d.label}
                    </span>
                    {d.today ? (
                      <span className="px-1.5 py-0.5 rounded bg-primary text-on-primary font-label text-label-sm">
                        Today
                      </span>
                    ) : (
                      <span className="font-mono text-mono-sm text-on-surface-variant tabular-nums">
                        {count}
                      </span>
                    )}
                  </div>
                  <span className="font-body text-body-sm text-on-surface">{d.date}</span>
                </button>
              );
            })}
          </div>
        </div>

        {/* Active Day Timeline + Subject Readiness */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
          <div className="lg:col-span-8 flex flex-col gap-gutter-md">
            <div className="w-full h-2 rounded-full bg-surface-container-low overflow-hidden">
              <div
                className="h-full rounded-full bg-success transition-all duration-surface-enter"
                style={{ width: `${dayPct}%` }}
              />
            </div>

            <div className="flex flex-col gap-gutter-sm animate-fade-up">
              {blocks.map((b, idx) => (
                <label
                  key={b.id || idx}
                  className={`p-4 rounded-lg border flex items-center gap-gutter-md cursor-pointer hover:border-primary/40 transition-colors duration-state-change ${
                    b.done
                      ? 'border-success/40 bg-tertiary-container/25'
                      : 'border-outline-variant bg-surface-container-lowest'
                  }`}
                >
                  <input
                    type="checkbox"
                    checked={!!b.done}
                    onChange={() => onToggleWeeklyBlock(activeDay, idx)}
                    className="w-4 h-4 rounded text-success focus:ring-success border-outline shrink-0"
                  />
                  <div className="flex-1 flex flex-col gap-gutter-xs">
                    <div className="flex flex-wrap items-center justify-between gap-gutter-sm">
                      <span
                        className={`font-headline text-title-md text-primary-navy ${
                          b.done ? 'line-through opacity-70' : ''
                        }`}
                      >
                        {b.title}
                      </span>
                      <div className="flex items-center gap-gutter-sm">
                        <span className="px-2.5 py-0.5 rounded-full bg-secondary-container text-on-secondary-container font-label text-label-sm">
                          {b.subject}
                        </span>
                        <span className="font-mono text-mono-sm text-on-surface-variant tabular-nums">
                          {b.time}
                        </span>
                      </div>
                    </div>
                    <p className="font-body text-body-sm text-on-surface-variant">{b.desc}</p>
                  </div>
                </label>
              ))}
            </div>

            {/* Quick Add Custom Study Block */}
            <form
              onSubmit={handleAddCustom}
              className="rounded-lg bg-surface border border-dashed border-outline p-4 flex flex-col sm:flex-row items-stretch sm:items-center gap-gutter-sm"
            >
              <input
                type="text"
                required
                value={newBlockTitle}
                onChange={(e) => setNewBlockTitle(e.target.value)}
                placeholder="Add a custom 30-min study task..."
                className="flex-1 rounded-md border border-outline-variant bg-surface-container-lowest px-3.5 py-2 font-body text-body-sm text-on-surface focus:border-primary focus:ring-2 focus:ring-primary/20 focus:outline-none"
              />
              <select
                value={newBlockSubject}
                onChange={(e) => setNewBlockSubject(e.target.value)}
                className="rounded-md border border-outline-variant bg-surface-container-lowest px-3 py-2 font-body text-body-sm text-on-surface focus:border-primary focus-visible:ring-2 focus-visible:ring-primary focus:outline-none"
              >
                {SUBJECTS.map((s) => (
                  <option key={s} value={s}>
                    {s}
                  </option>
                ))}
              </select>
              <button
                type="submit"
                className="inline-flex items-center justify-center gap-gutter-xs px-4 py-2 rounded-md bg-primary text-on-primary font-label text-label-md hover:opacity-95 whitespace-nowrap"
              >
                <span className="material-symbols-outlined text-[16px]" aria-hidden="true">
                  add
                </span>
                <span>Add Block</span>
              </button>
            </form>
          </div>

          {/* Subject Readiness Sidebar Panel */}
          <div className="lg:col-span-4 rounded-lg bg-surface border border-outline-variant p-5 flex flex-col gap-gutter-md">
            <div className="flex items-center justify-between">
              <h3 className="font-headline text-title-md text-primary-navy">Subject Readiness</h3>
              <span className="material-symbols-outlined text-[18px] text-primary" aria-hidden="true">
                monitoring
              </span>
            </div>

            <div className="flex flex-col gap-gutter-md">
              <div className="flex flex-col gap-gutter-xs">
                <div className="flex items-center justify-between">
                  <span className="font-label text-label-md text-primary-navy">Computer Science</span>
                  <span className="font-mono text-mono-sm text-primary tabular-nums">82%</span>
                </div>
                <div className="w-full h-2 rounded-full bg-surface-container-low overflow-hidden">
                  <div className="h-full w-4/5 rounded-full bg-primary" />
                </div>
              </div>

              <div className="flex flex-col gap-gutter-xs">
                <div className="flex items-center justify-between">
                  <span className="font-label text-label-md text-primary-navy">Mathematics</span>
                  <span className="font-mono text-mono-sm text-blue-deep tabular-nums">68%</span>
                </div>
                <div className="w-full h-2 rounded-full bg-surface-container-low overflow-hidden">
                  <div className="h-full w-2/3 rounded-full bg-electric-blue" />
                </div>
              </div>

              <div className="flex flex-col gap-gutter-xs">
                <div className="flex items-center justify-between">
                  <span className="font-label text-label-md text-primary-navy">Physics</span>
                  <span className="font-mono text-mono-sm text-success tabular-nums">74%</span>
                </div>
                <div className="w-full h-2 rounded-full bg-surface-container-low overflow-hidden">
                  <div className="h-full w-3/4 rounded-full bg-success" />
                </div>
              </div>
            </div>

            <div className="pt-3 border-t border-outline-variant flex flex-col gap-gutter-xs">
              <span className="font-label text-label-md text-primary-navy">AI Recommendation</span>
              <p className="font-body text-body-sm text-on-surface-variant">
                Prioritize <strong className="text-primary-navy">Eigenvalues</strong> today—your quiz accuracy in Mathematics is 14% below your CS average.
              </p>
            </div>
          </div>
        </div>
      </div>
    );
  }

  global.EduRescueComponents = global.EduRescueComponents || {};
  global.EduRescueComponents.StudyPlanner = StudyPlanner;
})(window);
