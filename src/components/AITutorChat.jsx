/**
 * Interactive AI Tutor Chat Component
 * Connects to server-side Gemini API (/api/tutor) with conversation history,
 * Direct/Socratic modes, and clear Gemini AI vs. Offline Fallback indicators.
 */
(function (global) {
  function AITutorChat({ initialSubject, initialTopic }) {
    const { SUBJECTS } = global.EduRescueData;
    const { generateTutorReply } = global.EduRescueAI;
    const { SourceBadge } = global.EduRescueComponents;

    const [subject, setSubject] = React.useState(initialSubject || 'Computer Science');
    const [tutorMode, setTutorMode] = React.useState('Direct');
    const [inputText, setInputText] = React.useState('');
    const [isTyping, setIsTyping] = React.useState(false);
    const [chatNotice, setChatNotice] = React.useState('');
    const feedRef = React.useRef(null);

    const activeTopic = initialTopic || 'Recursion & Memoization';

    const [messages, setMessages] = React.useState([
      {
        id: 'm1',
        role: 'ai',
        label: 'EduRescue Tutor',
        source: 'fallback',
        text: `Hi! I am ready to help you master ${activeTopic}. Where do you feel stuck—visualizing the intuition, key definitions, or edge cases?`,
      },
      {
        id: 'm2',
        role: 'user',
        text: 'Why does naive recursive Fibonacci get so slow, and how does memoization fix it?',
      },
      {
        id: 'm3',
        role: 'ai',
        label: 'EduRescue Tutor · Direct Mode',
        source: 'fallback',
        text: 'Without memoization, computing fib(5) recalculates fib(3) twice and fib(2) three times, exploding to O(2^n) calls. Storing each result in memo[n] returns repeat calls in O(1), dropping runtime to O(n).',
      },
    ]);

    React.useEffect(() => {
      if (initialSubject) setSubject(initialSubject);
    }, [initialSubject]);

    React.useEffect(() => {
      if (feedRef.current) {
        feedRef.current.scrollTop = feedRef.current.scrollHeight;
      }
    }, [messages, isTyping]);

    const sendMessage = async (text) => {
      const trimmed = text.trim();
      if (!trimmed || isTyping) return;

      const userMsg = { id: `u-${Date.now()}`, role: 'user', text: trimmed };
      const historySnapshot = [...messages, userMsg].map((m) => ({
        role: m.role,
        text: m.text,
      }));

      setChatNotice('');
      setMessages((prev) => [...prev, userMsg]);
      setIsTyping(true);

      try {
        const res = await generateTutorReply({
          subject,
          topic: activeTopic,
          mode: tutorMode,
          message: trimmed,
          history: historySnapshot,
        });

        if (res.source === 'fallback' && res.fallbackReason && res.errorCode !== 'NO_API_KEY') {
          setChatNotice(`Offline fallback reply shown: ${res.fallbackReason}`);
        }

        setMessages((prev) => [
          ...prev,
          {
            id: `a-${Date.now()}`,
            role: 'ai',
            label: `EduRescue Tutor · ${tutorMode} Mode`,
            source: res.source || 'fallback',
            model: res.model || '',
            text: res.reply,
          },
        ]);
      } catch (err) {
        setChatNotice(err.message);
      } finally {
        setIsTyping(false);
      }
    };

    const handleSubmit = (e) => {
      e.preventDefault();
      if (!inputText.trim()) return;
      const msg = inputText;
      setInputText('');
      sendMessage(msg);
    };

    const handleReset = () => {
      setChatNotice('');
      setMessages([
        {
          id: `reset-${Date.now()}`,
          role: 'ai',
          label: 'EduRescue Tutor',
          source: 'fallback',
          text: `Thread reset! Ask any question about ${activeTopic} (${subject}) to begin.`,
        },
      ]);
    };

    return (
      <div className="flex flex-col gap-gutter-lg animate-fade-up">
        {/* Header & Controls */}
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-gutter-md border-b border-outline-variant pb-5">
          <div className="flex flex-col gap-gutter-xs">
            <div className="flex items-center gap-gutter-sm">
              <h2 className="font-headline text-headline-md text-primary-navy">
                Interactive AI Tutor Chat
              </h2>
              <span className="px-2.5 py-0.5 rounded-full bg-primary-container text-on-primary-container font-label text-label-sm">
                Live Tutor
              </span>
            </div>
            <p className="font-body text-body-md text-on-surface-variant">
              Ask anything about a tough concept, request analogies, or step through derivations together.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-gutter-sm">
            <select
              aria-label="Select subject"
              value={subject}
              onChange={(e) => setSubject(e.target.value)}
              className="rounded-md border border-outline-variant bg-surface px-3.5 py-2 font-label text-label-md text-primary-navy focus:border-primary focus-visible:ring-2 focus-visible:ring-primary focus:outline-none"
            >
              {SUBJECTS.map((s) => (
                <option key={s} value={s}>
                  {s}
                </option>
              ))}
            </select>

            <div
              role="radiogroup"
              aria-label="Tutor mode"
              className="inline-flex items-center p-1 rounded-md bg-surface-container-low border border-outline-variant"
            >
              {['Direct', 'Socratic'].map((mode) => (
                <button
                  key={mode}
                  type="button"
                  onClick={() => setTutorMode(mode)}
                  className={`px-3 py-1.5 rounded-sm font-label text-label-md transition-colors duration-state-change ${
                    tutorMode === mode
                      ? 'bg-surface-container-lowest text-primary shadow-sm'
                      : 'text-on-surface hover:text-primary-navy'
                  }`}
                >
                  {mode}
                </button>
              ))}
            </div>
          </div>
        </div>

        {/* Active Context Banner */}
        <div className="rounded-lg bg-surface border border-outline-variant px-4 py-3 flex flex-wrap items-center justify-between gap-gutter-sm">
          <div className="flex items-center gap-gutter-sm">
            <span className="material-symbols-outlined text-[18px] text-primary" aria-hidden="true">
              menu_book
            </span>
            <span className="font-label text-label-md text-primary-navy">Active Context:</span>
            <span className="font-body text-body-sm text-on-surface">
              {subject} · {activeTopic}
            </span>
          </div>
          <button
            type="button"
            onClick={handleReset}
            className="font-label text-label-md text-on-surface-variant hover:text-primary-navy"
          >
            Reset Thread
          </button>
        </div>

        {chatNotice && (
          <div className="rounded-lg border border-error/30 bg-error-container/30 px-4 py-2.5 font-body text-body-sm text-primary-navy">
            {chatNotice}
          </div>
        )}

        {/* Chat Messages Feed */}
        <div
          ref={feedRef}
          className="rounded-xl bg-surface border border-outline-variant p-5 flex flex-col gap-gutter-md min-h-[360px] max-h-[480px] overflow-y-auto"
        >
          {messages.map((msg) =>
            msg.role === 'user' ? (
              <div
                key={msg.id}
                className="flex items-start justify-end gap-gutter-sm self-end max-w-xl animate-fade-up"
              >
                <div className="rounded-xl rounded-tr-sm bg-secondary text-on-secondary p-4 shadow-sm">
                  <p className="font-body text-body-md">{msg.text}</p>
                </div>
              </div>
            ) : (
              <div
                key={msg.id}
                className="flex items-start gap-gutter-sm max-w-2xl animate-fade-up"
              >
                <div className="w-8 h-8 rounded-full bg-gradient-to-br from-purple to-blue-deep text-on-primary flex items-center justify-center shrink-0">
                  <span className="material-symbols-outlined text-[16px]" aria-hidden="true">
                    auto_awesome
                  </span>
                </div>
                <div className="rounded-xl rounded-tl-sm bg-surface-container-lowest border border-outline-variant p-4 shadow-sm flex flex-col gap-gutter-xs">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <span className="font-label text-label-sm text-primary">{msg.label}</span>
                    {msg.source && <SourceBadge source={msg.source} model={msg.model} />}
                  </div>
                  <p className="font-body text-body-md text-on-surface">{msg.text}</p>
                </div>
              </div>
            )
          )}
        </div>

        {/* Typing Indicator */}
        {isTyping && (
          <div className="flex items-center gap-gutter-sm px-2 text-on-surface-variant">
            <span
              className="material-symbols-outlined text-[18px] text-primary animate-pulse"
              aria-hidden="true"
            >
              auto_awesome
            </span>
            <span className="font-body text-body-sm">EduRescue Tutor is thinking...</span>
          </div>
        )}

        {/* Quick Prompt Chips */}
        <div className="flex flex-wrap items-center gap-gutter-sm">
          <span className="font-label text-label-sm text-on-surface-variant">Quick prompts:</span>
          {[
            'Give me a real-life analogy',
            'Show a step-by-step trace',
            'Test me with a quick question',
          ].map((chip) => (
            <button
              key={chip}
              type="button"
              onClick={() => sendMessage(chip)}
              className="px-3 py-1.5 rounded-full bg-surface border border-outline-variant font-label text-label-sm text-on-surface hover:border-primary hover:text-primary transition-colors duration-state-change"
            >
              {chip}
            </button>
          ))}
        </div>

        {/* Message Composer */}
        <form
          onSubmit={handleSubmit}
          className="flex flex-col sm:flex-row items-stretch sm:items-center gap-gutter-sm"
        >
          <input
            type="text"
            required
            maxLength={1000}
            value={inputText}
            onChange={(e) => setInputText(e.target.value)}
            placeholder="Ask a follow-up question or paste a problem..."
            className="flex-1 rounded-md border border-outline-variant bg-surface px-4 py-3 font-body text-body-md text-on-surface placeholder:text-on-surface-variant focus:border-primary focus:ring-2 focus:ring-primary/20 focus:outline-none"
          />
          <button
            type="submit"
            disabled={isTyping}
            className="inline-flex items-center justify-center gap-gutter-sm px-6 py-3 rounded-md bg-gradient-to-r from-purple to-blue-deep text-on-primary shadow-sm hover:opacity-95 transition-opacity duration-state-change whitespace-nowrap disabled:opacity-60"
          >
            <span className="font-label text-label-lg">Ask Tutor</span>
            <span className="material-symbols-outlined text-[18px]" aria-hidden="true">
              send
            </span>
          </button>
        </form>
      </div>
    );
  }

  global.EduRescueComponents = global.EduRescueComponents || {};
  global.EduRescueComponents.AITutorChat = AITutorChat;
})(window);
