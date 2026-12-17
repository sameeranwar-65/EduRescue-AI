/**
 * Smart Practice Quiz Generator (5 MCQs default, 4 options/question, rationale feedback)
 * Uses server-side Gemini API with clear real-AI vs offline-fallback indicator and error handling.
 */
(function (global) {
  function PracticeQuiz({
    initialSubject,
    initialTopic,
    initialDifficulty,
    onLogQuizScore,
  }) {
    const { SUBJECTS } = global.EduRescueData;
    const { generateQuizQuestions } = global.EduRescueAI;
    const { SourceBadge } = global.EduRescueComponents;

    const [subject, setSubject] = React.useState(initialSubject || 'Computer Science');
    const [topic, setTopic] = React.useState(initialTopic || 'Recursion & Memoization');
    const [count, setCount] = React.useState(5);
    const [difficulty, setDifficulty] = React.useState(initialDifficulty || 'Intermediate');
    const [questions, setQuestions] = React.useState(() => {
      const base =
        global.EduRescueData.KNOWLEDGE_BASE[initialSubject || 'Computer Science'] ||
        global.EduRescueData.KNOWLEDGE_BASE['Computer Science'];
      return base.quiz.slice(0, 5);
    });
    const [quizSource, setQuizSource] = React.useState('fallback');
    const [quizModel, setQuizModel] = React.useState('');
    const [errorBanner, setErrorBanner] = React.useState('');
    const [currentIdx, setCurrentIdx] = React.useState(0);
    const [answers, setAnswers] = React.useState([null, null, null, null, null]);
    const [submitted, setSubmitted] = React.useState(false);
    const [isGenerating, setIsGenerating] = React.useState(false);
    const [seconds, setSeconds] = React.useState(0);

    React.useEffect(() => {
      setSubject(initialSubject || 'Computer Science');
      setTopic(initialTopic || 'Recursion & Memoization');
      setDifficulty(initialDifficulty || 'Intermediate');
    }, [initialSubject, initialTopic, initialDifficulty]);

    React.useEffect(() => {
      if (submitted) return undefined;
      const timer = setInterval(() => {
        setSeconds((s) => s + 1);
      }, 1000);
      return () => clearInterval(timer);
    }, [submitted]);

    const formatTime = (totalSec) => {
      const m = String(Math.floor(totalSec / 60)).padStart(2, '0');
      const s = String(totalSec % 60).padStart(2, '0');
      return `${m}:${s}`;
    };

    const runGenerate = async (e) => {
      if (e) e.preventDefault();
      if ((topic || '').trim().length < 2) {
        setErrorBanner('Please enter a topic (at least 2 characters) to generate MCQs.');
        return;
      }

      setErrorBanner('');
      setIsGenerating(true);
      setSubmitted(false);
      setCurrentIdx(0);
      setSeconds(0);

      try {
        const res = await generateQuizQuestions({
          subject,
          topic: topic.trim(),
          difficulty,
          count,
        });
        setQuestions(res.questions);
        setQuizSource(res.source || 'fallback');
        setQuizModel(res.model || '');
        if (res.source === 'fallback' && res.fallbackReason && res.errorCode !== 'NO_API_KEY') {
          setErrorBanner(`Offline fallback shown: ${res.fallbackReason}`);
        }
        setAnswers(new Array(res.questions.length).fill(null));
      } catch (err) {
        setErrorBanner(err.message);
      } finally {
        setIsGenerating(false);
      }
    };

    const handleSubmitQuiz = () => {
      let correct = 0;
      questions.forEach((qObj, idx) => {
        if (answers[idx] === qObj.answer) correct += 1;
      });
      setSubmitted(true);
      onLogQuizScore({
        topic: topic.trim() || subject,
        subject,
        difficulty,
        score: correct,
        total: questions.length,
      });
    };

    const handleRetake = () => {
      setCurrentIdx(0);
      setAnswers(new Array(questions.length).fill(null));
      setSeconds(0);
      setSubmitted(false);
    };

    const letters = ['A', 'B', 'C', 'D'];
    const answeredCount = answers.slice(0, questions.length).filter((a) => a !== null).length;
    const correctCount = questions.reduce(
      (acc, qObj, idx) => (answers[idx] === qObj.answer ? acc + 1 : acc),
      0
    );
    const pct = questions.length ? Math.round((correctCount / questions.length) * 100) : 0;

    return (
      <div className="flex flex-col gap-gutter-lg animate-fade-up">
        {/* Page Header */}
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-gutter-md border-b border-outline-variant pb-5">
          <div className="flex flex-col gap-gutter-xs">
            <div className="flex flex-wrap items-center gap-gutter-sm">
              <h2 className="font-headline text-headline-md text-primary-navy">
                Smart Practice Quiz Generator
              </h2>
              <span className="px-2.5 py-0.5 rounded-full bg-primary-container text-on-primary-container font-label text-label-sm">
                MCQ Engine
              </span>
              <SourceBadge source={quizSource} model={quizModel} />
            </div>
            <p className="font-body text-body-md text-on-surface-variant">
              Generate custom multiple-choice quizzes with instant answer rationales and mastery scoring.
            </p>
          </div>
          <span className="inline-flex items-center gap-gutter-xs px-3.5 py-1.5 rounded-full bg-surface border border-outline-variant font-mono text-mono-sm text-primary-navy tabular-nums w-fit">
            <span className="material-symbols-outlined text-[16px] text-primary" aria-hidden="true">
              timer
            </span>
            <span>{formatTime(seconds)}</span>
          </span>
        </div>

        {/* Quiz Generator Config Form */}
        <form
          onSubmit={runGenerate}
          className="rounded-xl bg-surface border border-outline-variant p-6 flex flex-col gap-gutter-md"
        >
          <div className="grid grid-cols-1 md:grid-cols-12 gap-gutter-md">
            <div className="md:col-span-4 flex flex-col gap-gutter-sm">
              <label htmlFor="quiz-subject" className="font-label text-label-md text-primary-navy">
                Subject
              </label>
              <select
                id="quiz-subject"
                value={subject}
                onChange={(e) => setSubject(e.target.value)}
                className="w-full rounded-md border border-outline-variant bg-surface-container-lowest px-4 py-2.5 font-body text-body-md text-on-surface focus:border-primary focus-visible:ring-2 focus-visible:ring-primary focus:outline-none"
              >
                {SUBJECTS.map((s) => (
                  <option key={s} value={s}>
                    {s}
                  </option>
                ))}
              </select>
            </div>

            <div className="md:col-span-5 flex flex-col gap-gutter-sm">
              <label htmlFor="quiz-topic" className="font-label text-label-md text-primary-navy">
                Topic
              </label>
              <input
                id="quiz-topic"
                type="text"
                maxLength={200}
                value={topic}
                onChange={(e) => setTopic(e.target.value)}
                placeholder="Enter a topic to test..."
                className="w-full rounded-md border border-outline-variant bg-surface-container-lowest px-4 py-2.5 font-body text-body-md text-on-surface focus:border-primary focus:ring-2 focus:ring-primary/20 focus:outline-none"
              />
            </div>

            <div className="md:col-span-3 flex flex-col gap-gutter-sm">
              <label htmlFor="quiz-count" className="font-label text-label-md text-primary-navy">
                Questions
              </label>
              <select
                id="quiz-count"
                value={count}
                onChange={(e) => setCount(Number(e.target.value))}
                className="w-full rounded-md border border-outline-variant bg-surface-container-lowest px-4 py-2.5 font-body text-body-md text-on-surface focus:border-primary focus-visible:ring-2 focus-visible:ring-primary focus:outline-none"
              >
                <option value={3}>3 Questions</option>
                <option value={5}>5 Questions</option>
              </select>
            </div>
          </div>

          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-gutter-md pt-1">
            <div className="flex items-center gap-gutter-sm">
              <span className="font-label text-label-md text-primary-navy">Difficulty:</span>
              <div
                role="radiogroup"
                aria-label="Quiz difficulty"
                className="inline-flex items-center p-1 rounded-md bg-surface-container-lowest border border-outline-variant"
              >
                {['Beginner', 'Intermediate', 'Advanced'].map((level) => (
                  <button
                    key={level}
                    type="button"
                    onClick={() => setDifficulty(level)}
                    className={`px-3 py-1 rounded-sm font-label text-label-md transition-colors duration-state-change ${
                      difficulty === level
                        ? 'bg-primary-container text-on-primary-container'
                        : 'text-on-surface hover:text-primary-navy'
                    }`}
                  >
                    {level}
                  </button>
                ))}
              </div>
            </div>

            <button
              type="submit"
              disabled={isGenerating}
              className="inline-flex items-center justify-center gap-gutter-sm px-5 py-2.5 rounded-md bg-gradient-to-r from-purple to-blue-deep text-on-primary shadow-sm hover:opacity-95 transition-opacity duration-state-change whitespace-nowrap disabled:opacity-60"
            >
              <span className="material-symbols-outlined text-[18px]" aria-hidden="true">
                auto_awesome
              </span>
              <span className="font-label text-label-lg">
                {isGenerating ? 'Generating...' : 'Generate Quiz ✨'}
              </span>
            </button>
          </div>
        </form>

        {errorBanner && (
          <div className="rounded-lg border border-error/30 bg-error-container/30 px-4 py-3 flex flex-wrap items-center justify-between gap-gutter-sm">
            <p className="font-body text-body-sm text-primary-navy">{errorBanner}</p>
            <button
              type="button"
              onClick={() => runGenerate()}
              className="px-3 py-1 rounded-md border border-outline-variant bg-surface-container-lowest font-label text-label-sm text-primary-navy hover:bg-surface-container-low"
            >
              Retry
            </button>
          </div>
        )}

        {/* Quiz Runner or Result Card */}
        {isGenerating ? (
          <div className="rounded-xl border border-primary/30 bg-primary-container/40 p-8 flex flex-col items-center justify-center gap-gutter-md text-center">
            <div className="w-12 h-12 rounded-full bg-gradient-to-r from-purple to-blue-deep text-on-primary flex items-center justify-center animate-ai-pulse">
              <span className="material-symbols-outlined text-[24px]" aria-hidden="true">
                quiz
              </span>
            </div>
            <p className="font-headline text-title-lg text-primary-navy">
              Building {count} targeted MCQs for {topic || subject}...
            </p>
          </div>
        ) : !submitted ? (
          <div className="rounded-xl bg-surface border border-outline-variant p-6 flex flex-col gap-gutter-md">
            <div className="flex flex-col gap-gutter-sm">
              <div className="flex items-center justify-between">
                <span className="font-label text-label-md text-primary tabular-nums">
                  Question {currentIdx + 1} of {questions.length}
                </span>
                <span className="font-mono text-mono-sm text-on-surface-variant tabular-nums">
                  {answeredCount}/{questions.length} answered
                </span>
              </div>
              <div className="w-full h-2 rounded-full bg-surface-container-low overflow-hidden">
                <div
                  className="h-full rounded-full bg-gradient-to-r from-purple to-blue-deep transition-all duration-surface-enter"
                  style={{
                    width: `${((currentIdx + 1) / Math.max(questions.length, 1)) * 100}%`,
                  }}
                />
              </div>
            </div>

            <h3 className="font-headline text-title-lg text-primary-navy pt-2">
              {questions[currentIdx]?.q}
            </h3>

            <div className="grid grid-cols-1 gap-gutter-sm">
              {questions[currentIdx]?.options.map((opt, idx) => {
                const selected = answers[currentIdx] === idx;
                return (
                  <button
                    key={idx}
                    type="button"
                    onClick={() => {
                      const next = [...answers];
                      next[currentIdx] = idx;
                      setAnswers(next);
                    }}
                    className={`w-full text-left p-4 rounded-md border transition-colors duration-state-change flex items-center gap-gutter-md ${
                      selected
                        ? 'border-primary bg-primary-container/50 text-primary-navy'
                        : 'border-outline-variant bg-surface-container-lowest text-on-surface hover:bg-surface-container-low'
                    }`}
                  >
                    <span
                      className={`w-7 h-7 rounded-full flex items-center justify-center font-mono text-mono-sm shrink-0 ${
                        selected
                          ? 'bg-primary text-on-primary'
                          : 'bg-surface-container-low text-primary-navy'
                      }`}
                    >
                      {letters[idx]}
                    </span>
                    <span className="font-body text-body-md">{opt}</span>
                  </button>
                );
              })}
            </div>

            <div className="flex flex-wrap items-center justify-between gap-gutter-sm pt-3 border-t border-outline-variant">
              <div className="flex items-center gap-gutter-sm">
                <button
                  type="button"
                  disabled={currentIdx === 0}
                  onClick={() => setCurrentIdx((i) => Math.max(0, i - 1))}
                  className="px-4 py-2 rounded-md border border-outline-variant bg-surface-container-lowest font-label text-label-lg text-primary-navy hover:bg-surface-container-low disabled:opacity-40 disabled:pointer-events-none"
                >
                  Previous
                </button>
                <button
                  type="button"
                  disabled={currentIdx >= questions.length - 1}
                  onClick={() =>
                    setCurrentIdx((i) => Math.min(questions.length - 1, i + 1))
                  }
                  className="px-4 py-2 rounded-md border border-outline-variant bg-surface-container-lowest font-label text-label-lg text-primary-navy hover:bg-surface-container-low disabled:opacity-40 disabled:pointer-events-none"
                >
                  Next
                </button>
              </div>
              <button
                type="button"
                onClick={handleSubmitQuiz}
                className="px-5 py-2.5 rounded-md bg-gradient-to-r from-purple to-blue-deep text-on-primary font-label text-label-lg shadow-sm hover:opacity-95 whitespace-nowrap"
              >
                Submit Quiz
              </button>
            </div>
          </div>
        ) : (
          <div className="rounded-xl bg-surface border border-outline-variant p-6 flex flex-col gap-gutter-md animate-fade-up">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-gutter-md border-b border-outline-variant pb-5">
              <div className="flex items-center gap-gutter-md">
                <div className="w-14 h-14 rounded-full bg-tertiary-container text-on-tertiary-container flex items-center justify-center shrink-0">
                  <span className="material-symbols-outlined text-[28px]" aria-hidden="true">
                    emoji_events
                  </span>
                </div>
                <div>
                  <p className="font-label text-label-md text-on-surface-variant">
                    Quiz Results · Completed in {formatTime(seconds)}
                  </p>
                  <h3 className="font-headline text-headline-sm text-primary-navy tabular-nums">
                    You scored {correctCount} out of {questions.length} ({pct}%)
                  </h3>
                </div>
              </div>
              <button
                type="button"
                onClick={handleRetake}
                className="px-4 py-2 rounded-md border border-outline-variant bg-surface-container-lowest font-label text-label-lg text-primary-navy hover:bg-surface-container-low whitespace-nowrap"
              >
                Retake Quiz
              </button>
            </div>

            <div className="flex flex-col gap-gutter-sm">
              {questions.map((qObj, i) => {
                const ok = answers[i] === qObj.answer;
                const userChoice =
                  answers[i] !== null && qObj.options[answers[i]]
                    ? qObj.options[answers[i]]
                    : 'Not answered';
                return (
                  <div
                    key={i}
                    className={`p-4 rounded-md border flex items-start justify-between gap-gutter-md ${
                      ok
                        ? 'border-success/30 bg-tertiary-container/25'
                        : 'border-error/30 bg-error-container/25'
                    }`}
                  >
                    <div className="flex flex-col gap-gutter-xs">
                      <p className="font-label text-label-md text-primary-navy">
                        Q{i + 1}: {qObj.q}
                      </p>
                      {!ok && (
                        <p className="font-body text-body-sm text-error">
                          <strong>Your choice:</strong> {userChoice}
                        </p>
                      )}
                      <p className="font-body text-body-sm text-on-surface">
                        <strong>Correct:</strong> {qObj.options[qObj.answer]} — {qObj.why}
                      </p>
                    </div>
                    <span
                      className={`material-symbols-outlined text-[20px] shrink-0 ${
                        ok ? 'text-success' : 'text-error'
                      }`}
                      aria-hidden="true"
                    >
                      {ok ? 'check_circle' : 'cancel'}
                    </span>
                  </div>
                );
              })}
            </div>
          </div>
        )}
      </div>
    );
  }

  global.EduRescueComponents = global.EduRescueComponents || {};
  global.EduRescueComponents.PracticeQuiz = PracticeQuiz;
})(window);
