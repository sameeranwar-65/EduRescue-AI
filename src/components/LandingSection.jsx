/**
 * Landing Page Sections (Hero, Live AI Clarity Preview, Core Capabilities, How It Works)
 * Preserved verbatim from Google Stitch EduRescueAI.html with interactive navigation hooks.
 */
(function (global) {
  function LandingSection({ onLaunchWorkspace, latestAttempt, planCompletionPct, completedMinutes }) {
    const latestPct = latestAttempt ? `${latestAttempt.percentage}%` : '92%';
    const latestRatio = latestAttempt
      ? `${latestAttempt.score}/${latestAttempt.total} Mastered`
      : '5/5 Mastered';

    return (
      <React.Fragment>
        {/* Hero Section */}
        <section id="home" className="relative overflow-hidden pt-12 pb-16 lg:pt-20 lg:pb-24">
          <div
            aria-hidden="true"
            className="pointer-events-none absolute -top-24 -left-24 w-96 h-96 rounded-full bg-purple/10 blur-3xl"
          />
          <div
            aria-hidden="true"
            className="pointer-events-none absolute top-12 -right-24 w-96 h-96 rounded-full bg-electric-blue/10 blur-3xl"
          />

          <div className="max-w-7xl mx-auto px-gutter-md sm:px-gutter-lg relative z-10">
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 items-center">
              {/* Left Column: Copy & CTAs */}
              <div className="lg:col-span-6 flex flex-col items-start gap-gutter-lg">
                <div className="inline-flex items-center gap-gutter-sm px-3.5 py-1.5 rounded-full bg-primary-container border border-primary/20 text-on-primary-container">
                  <span className="material-symbols-outlined text-[16px] text-primary" aria-hidden="true">
                    auto_awesome
                  </span>
                  <span className="font-label text-label-md">AI-Powered Learning Assistant</span>
                </div>

                <div className="flex flex-col gap-gutter-md">
                  <h1 className="font-display text-display-lg-mobile md:text-display-lg text-primary-navy text-balance">
                    Stop Struggling. Start{' '}
                    <span className="bg-gradient-to-r from-purple to-blue-deep bg-clip-text text-transparent">
                      Understanding.
                    </span>
                  </h1>
                  <p className="font-body text-body-lg text-on-surface max-w-prose text-pretty">
                    Your personal AI learning companion. Understand difficult topics, practice smarter, and achieve more.
                  </p>
                </div>

                <div className="flex flex-wrap items-center gap-gutter-md pt-1">
                  <a
                    href="#dashboard"
                    id="hero-start-btn"
                    onClick={(e) => {
                      e.preventDefault();
                      onLaunchWorkspace('ai-explainer');
                    }}
                    className="inline-flex items-center justify-center gap-gutter-sm px-6 py-3.5 rounded-md bg-gradient-to-r from-purple to-blue-deep text-on-primary shadow-md hover:opacity-95 hover:-translate-y-0.5 transition-transform duration-state-change ease-state-change focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary focus-visible:ring-offset-2"
                  >
                    <span className="font-label text-label-lg">Start Learning</span>
                    <span className="material-symbols-outlined text-[18px]" aria-hidden="true">
                      arrow_forward
                    </span>
                  </a>
                  <a
                    href="#features"
                    onClick={(e) => {
                      e.preventDefault();
                      document.getElementById('features')?.scrollIntoView({ behavior: 'smooth' });
                    }}
                    className="inline-flex items-center justify-center gap-gutter-sm px-6 py-3.5 rounded-md bg-surface-container-lowest text-primary-navy border border-outline-variant shadow-sm hover:bg-surface-container-low hover:-translate-y-0.5 transition-transform duration-state-change ease-state-change focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary focus-visible:ring-offset-2"
                  >
                    <span className="font-label text-label-lg">Explore Features</span>
                  </a>
                </div>

                {/* Subtle trust/tagline strip */}
                <div className="flex flex-wrap items-center gap-gutter-lg pt-2 text-on-surface-variant">
                  <div className="flex items-center gap-gutter-xs">
                    <span className="material-symbols-outlined text-[18px] text-success" aria-hidden="true">
                      verified
                    </span>
                    <span className="font-label text-label-md text-on-surface">
                      Turn Confusion Into Clarity.
                    </span>
                  </div>
                  <div className="flex items-center gap-gutter-xs">
                    <span className="material-symbols-outlined text-[18px] text-primary" aria-hidden="true">
                      bolt
                    </span>
                    <span className="font-label text-label-md text-on-surface">
                      30-Min Mastery Plans
                    </span>
                  </div>
                </div>
              </div>

              {/* Right Column: Floating Dashboard Preview */}
              <div className="lg:col-span-6 relative">
                <div className="relative rounded-xl bg-surface-container-lowest border border-outline-variant p-6 shadow-xl flex flex-col gap-gutter-md">
                  <div className="flex items-center justify-between border-b border-outline-variant pb-4">
                    <div className="flex items-center gap-gutter-sm">
                      <div className="w-8 h-8 rounded-md bg-primary-container text-primary flex items-center justify-center">
                        <span className="material-symbols-outlined text-[18px]" aria-hidden="true">
                          psychology
                        </span>
                      </div>
                      <div>
                        <p className="font-headline text-title-md text-primary-navy">
                          Live AI Clarity Preview
                        </p>
                        <p className="font-body text-body-sm text-on-surface-variant">
                          Computer Science · Intermediate
                        </p>
                      </div>
                    </div>
                    <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full bg-tertiary-container text-on-tertiary-container font-label text-label-sm">
                      <span className="material-symbols-outlined text-[14px]" aria-hidden="true">
                        check_circle
                      </span>
                      Ready
                    </span>
                  </div>

                  {/* Preview 1: AI-Generated Topic Explanation */}
                  <div className="rounded-lg bg-surface-container-low border border-outline-variant p-4 flex flex-col gap-gutter-xs">
                    <div className="flex items-center justify-between">
                      <span className="font-label text-label-md text-primary">
                        AI Topic Explanation
                      </span>
                      <span className="font-mono text-mono-sm text-on-surface">2 min read</span>
                    </div>
                    <h2 className="font-headline text-title-lg text-primary-navy">
                      Recursion &amp; Call Stack
                    </h2>
                    <p className="font-body text-body-sm text-on-surface">
                      Think of recursion like nested Russian dolls: each function call opens a smaller version of the same problem until it hits a base case, then returns answers back up the stack.
                    </p>
                  </div>

                  {/* Preview 2 & 3: Quiz Score Card + Study Progress Indicator */}
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-gutter-md">
                    <div className="rounded-lg bg-surface-container-lowest border border-outline-variant p-4 shadow-sm flex flex-col justify-between gap-gutter-sm">
                      <div className="flex items-center justify-between">
                        <span className="font-label text-label-md text-on-surface-variant">
                          Quiz Score
                        </span>
                        <span className="material-symbols-outlined text-[18px] text-success" aria-hidden="true">
                          workspace_premium
                        </span>
                      </div>
                      <div className="flex items-center gap-gutter-sm">
                        <span className="font-display text-headline-lg text-primary-navy tabular-nums">
                          {latestPct}
                        </span>
                        <span className="font-label text-label-md text-success tabular-nums">
                          {latestRatio}
                        </span>
                      </div>
                      <p className="font-body text-body-sm text-on-surface-variant">
                        Smart MCQ check passed
                      </p>
                    </div>

                    <div className="rounded-lg bg-surface-container-lowest border border-outline-variant p-4 shadow-sm flex flex-col justify-between gap-gutter-sm">
                      <div className="flex items-center justify-between">
                        <span className="font-label text-label-md text-on-surface-variant">
                          Study Progress
                        </span>
                        <span className="font-mono text-mono-sm text-primary tabular-nums">
                          {completedMinutes} / 30 min
                        </span>
                      </div>
                      <div className="flex flex-col gap-gutter-xs">
                        <div className="w-full h-2.5 rounded-full bg-surface-container-low overflow-hidden">
                          <div
                            className="h-full rounded-full bg-gradient-to-r from-purple to-blue-deep transition-all duration-surface-enter"
                            style={{ width: `${Math.max(planCompletionPct, 25)}%` }}
                          />
                        </div>
                        <div className="flex items-center justify-between">
                          <span className="font-body text-body-sm text-on-surface">
                            30-min sprint tracker
                          </span>
                          <span className="font-label text-label-md text-primary tabular-nums">
                            {planCompletionPct}%
                          </span>
                        </div>
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* Features Section */}
        <section
          id="features"
          className="py-16 lg:py-20 bg-surface-container-lowest border-y border-outline-variant"
        >
          <div className="max-w-7xl mx-auto px-gutter-md sm:px-gutter-lg">
            <div className="max-w-2xl mb-12 flex flex-col gap-gutter-sm">
              <span className="font-label text-label-md text-primary">Core Capabilities</span>
              <h2 className="font-headline text-headline-lg-mobile md:text-headline-lg text-primary-navy text-balance">
                Everything you need to master complex subjects
              </h2>
              <p className="font-body text-body-md text-on-surface-variant">
                Built to replace scattered notes and passive reading with structured clarity, active recall, and focused 30-minute sessions.
              </p>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6 items-stretch">
              <button
                type="button"
                onClick={() => onLaunchWorkspace('ai-explainer')}
                className="text-left h-full bg-surface-container-lowest rounded-lg border border-outline-variant p-6 shadow-sm hover:shadow-md hover:border-primary/40 hover:-translate-y-1 transition-transform duration-state-change ease-state-change flex flex-col gap-gutter-md"
              >
                <div className="w-12 h-12 rounded-md bg-primary-container text-primary flex items-center justify-center shrink-0">
                  <span className="material-symbols-outlined text-[24px]" aria-hidden="true">
                    menu_book
                  </span>
                </div>
                <div className="flex flex-col gap-gutter-xs">
                  <h3 className="font-headline text-title-lg text-primary-navy">
                    AI Topic Explainer
                  </h3>
                  <p className="font-body text-body-md text-on-surface-variant">
                    Convert difficult concepts into simple explanations.
                  </p>
                </div>
              </button>

              <button
                type="button"
                onClick={() => onLaunchWorkspace('practice-quiz')}
                className="text-left h-full bg-surface-container-lowest rounded-lg border border-outline-variant p-6 shadow-sm hover:shadow-md hover:border-primary/40 hover:-translate-y-1 transition-transform duration-state-change ease-state-change flex flex-col gap-gutter-md"
              >
                <div className="w-12 h-12 rounded-md bg-secondary-container text-on-secondary-container flex items-center justify-center shrink-0">
                  <span className="material-symbols-outlined text-[24px]" aria-hidden="true">
                    psychology
                  </span>
                </div>
                <div className="flex flex-col gap-gutter-xs">
                  <h3 className="font-headline text-title-lg text-primary-navy">
                    Smart MCQ Generator
                  </h3>
                  <p className="font-body text-body-md text-on-surface-variant">
                    Generate interactive quizzes to test your knowledge.
                  </p>
                </div>
              </button>

              <button
                type="button"
                onClick={() => onLaunchWorkspace('study-planner')}
                className="text-left h-full bg-surface-container-lowest rounded-lg border border-outline-variant p-6 shadow-sm hover:shadow-md hover:border-primary/40 hover:-translate-y-1 transition-transform duration-state-change ease-state-change flex flex-col gap-gutter-md"
              >
                <div className="w-12 h-12 rounded-md bg-primary-container text-primary flex items-center justify-center shrink-0">
                  <span className="material-symbols-outlined text-[24px]" aria-hidden="true">
                    calendar_month
                  </span>
                </div>
                <div className="flex flex-col gap-gutter-xs">
                  <h3 className="font-headline text-title-lg text-primary-navy">
                    Personalized Study Planner
                  </h3>
                  <p className="font-body text-body-md text-on-surface-variant">
                    Create an effective study schedule with AI.
                  </p>
                </div>
              </button>

              <button
                type="button"
                onClick={() => onLaunchWorkspace('my-progress')}
                className="text-left h-full bg-surface-container-lowest rounded-lg border border-outline-variant p-6 shadow-sm hover:shadow-md hover:border-primary/40 hover:-translate-y-1 transition-transform duration-state-change ease-state-change flex flex-col gap-gutter-md"
              >
                <div className="w-12 h-12 rounded-md bg-tertiary-container text-on-tertiary-container flex items-center justify-center shrink-0">
                  <span className="material-symbols-outlined text-[24px]" aria-hidden="true">
                    monitoring
                  </span>
                </div>
                <div className="flex flex-col gap-gutter-xs">
                  <h3 className="font-headline text-title-lg text-primary-navy">
                    Learning Progress
                  </h3>
                  <p className="font-body text-body-md text-on-surface-variant">
                    Track your learning activities and quiz scores.
                  </p>
                </div>
              </button>
            </div>
          </div>
        </section>

        {/* How It Works Section */}
        <section id="how-it-works" className="py-14 lg:py-16">
          <div className="max-w-7xl mx-auto px-gutter-md sm:px-gutter-lg">
            <div className="flex flex-col md:flex-row md:items-end justify-between gap-gutter-md mb-10">
              <div className="flex flex-col gap-gutter-xs">
                <span className="font-label text-label-md text-primary">How It Works</span>
                <h2 className="font-headline text-headline-md text-primary-navy">
                  From stuck to confident in three steps
                </h2>
              </div>
              <p className="font-body text-body-md text-on-surface-variant max-w-md">
                Enter any difficult concept below and EduRescue AI builds your complete clarity pack in seconds.
              </p>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
              <div className="rounded-lg bg-surface-container-lowest border border-outline-variant p-6 flex items-start gap-gutter-md">
                <span className="w-8 h-8 rounded-full bg-primary text-on-primary font-mono text-mono-sm flex items-center justify-center shrink-0 tabular-nums">
                  1
                </span>
                <div className="flex flex-col gap-gutter-xs">
                  <h3 className="font-headline text-title-md text-primary-navy">
                    Choose Subject &amp; Topic
                  </h3>
                  <p className="font-body text-body-sm text-on-surface-variant">
                    Select your subject, type any confusing concept, and pick Beginner, Intermediate, or Advanced depth.
                  </p>
                </div>
              </div>
              <div className="rounded-lg bg-surface-container-lowest border border-outline-variant p-6 flex items-start gap-gutter-md">
                <span className="w-8 h-8 rounded-full bg-primary text-on-primary font-mono text-mono-sm flex items-center justify-center shrink-0 tabular-nums">
                  2
                </span>
                <div className="flex flex-col gap-gutter-xs">
                  <h3 className="font-headline text-title-md text-primary-navy">
                    Read &amp; Practice
                  </h3>
                  <p className="font-body text-body-sm text-on-surface-variant">
                    Digest the plain-English explanation, key definitions, and real-world analogies, then test yourself with MCQs.
                  </p>
                </div>
              </div>
              <div className="rounded-lg bg-surface-container-lowest border border-outline-variant p-6 flex items-start gap-gutter-md">
                <span className="w-8 h-8 rounded-full bg-primary text-on-primary font-mono text-mono-sm flex items-center justify-center shrink-0 tabular-nums">
                  3
                </span>
                <div className="flex flex-col gap-gutter-xs">
                  <h3 className="font-headline text-title-md text-primary-navy">
                    Execute Your 30-Min Plan
                  </h3>
                  <p className="font-body text-body-sm text-on-surface-variant">
                    Follow the timed 30-minute study timeline and check off each block as your mastery score climbs.
                  </p>
                </div>
              </div>
            </div>
          </div>
        </section>
      </React.Fragment>
    );
  }

  global.EduRescueComponents = global.EduRescueComponents || {};
  global.EduRescueComponents.LandingSection = LandingSection;
})(window);
