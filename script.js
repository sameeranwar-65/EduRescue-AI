/* EduRescue AI frontend: plain JavaScript, no React or JSX runtime. */
(function () {
  'use strict';

  const data = window.EduRescueData;
  const ai = window.EduRescueAI;
  const storageKey = 'edurescue_state_v1';
  const root = document.getElementById('app');
  const modalRoot = document.getElementById('modal-root');
  const navItems = [
    { id: 'overview', icon: 'dashboard', label: 'Overview' },
    { id: 'ai-explainer', icon: 'auto_stories', label: 'AI Topic Explainer' },
    { id: 'ai-tutor', icon: 'auto_awesome', label: 'AI Tutor Chat' },
    { id: 'practice-quiz', icon: 'quiz', label: 'Practice Quiz' },
    { id: 'study-planner', icon: 'calendar_today', label: 'Study Planner' },
    { id: 'my-progress', icon: 'insights', label: 'My Progress' },
  ];

  function defaultState() {
    return {
      subject: 'Computer Science',
      topic: 'Recursion & Memoization',
      difficulty: 'Intermediate',
      studiedTopics: [
        { id: 'seed-1', topic: 'Dynamic Programming', subject: 'Computer Science', difficulty: 'Intermediate', timestamp: 'Today' },
        { id: 'seed-2', topic: 'Quantum Entanglement', subject: 'Physics', difficulty: 'Beginner', timestamp: 'Yesterday' },
        { id: 'seed-3', topic: 'Recursion & Memoization', subject: 'Computer Science', difficulty: 'Intermediate', timestamp: 'Just now' },
      ],
      quizAttempts: [
        { id: 'quiz-seed-1', topic: 'Dynamic Programming', subject: 'Computer Science', difficulty: 'Intermediate', score: 5, total: 5, percentage: 100, completedAt: 'Today' },
        { id: 'quiz-seed-2', topic: 'Quantum Entanglement', subject: 'Physics', difficulty: 'Beginner', score: 3, total: 5, percentage: 60, completedAt: 'Yesterday' },
      ],
      thirtyMinPlan: data.buildThirtyMinuteBlocks('Recursion & Memoization', 'Computer Science', 'Intermediate'),
      weeklySchedule: JSON.parse(JSON.stringify(data.INITIAL_WEEKLY_SCHEDULE)),
      userName: '',
    };
  }

  function loadState() {
    try {
      const saved = JSON.parse(localStorage.getItem(storageKey) || 'null');
      if (!saved || typeof saved !== 'object' || Array.isArray(saved)) return defaultState();
      delete saved.apiKey;
      return { ...defaultState(), ...saved };
    } catch (error) {
      console.warn('Saved study data could not be read; starting with the default data.', error);
      return defaultState();
    }
  }

  const state = {
    app: loadState(),
    activeSection: 'home',
    activeTab: 'ai-explainer',
    activeResultTab: 'explanation',
    isGenerating: false,
    serverHealth: { ok: false, configured: false, model: 'gemini-2.5-flash', mode: 'fallback' },
    explanation: null,
    inlineQuestions: null,
    inlineAnswers: [],
    inlineQuestionIndex: 0,
    inlineSubmitted: false,
    inlineScore: null,
    quiz: null,
    plannerDay: 'mon',
    plannerNotice: '',
    plannerBusy: false,
    tutorMode: 'Direct',
    tutorMessages: [],
    tutorBusy: false,
    tutorNotice: '',
    modal: '',
    signinFeedback: '',
    contactFeedback: '',
    toastTimer: 0,
  };

  function escapeHtml(value) {
    return String(value == null ? '' : value)
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;')
      .replace(/'/g, '&#39;');
  }

  function saveState() {
    try {
      const safeState = { ...state.app };
      delete safeState.apiKey;
      localStorage.setItem(storageKey, JSON.stringify(safeState));
    } catch (error) {
      showToast('Progress could not be saved in this browser.', 'error');
      console.error('Unable to save study data to LocalStorage.', error);
    }
  }

  function getBase(subject) {
    return data.KNOWLEDGE_BASE[subject] || data.KNOWLEDGE_BASE['Computer Science'];
  }

  function getInitialExplanation() {
    const base = getBase(state.app.subject);
    return {
      topic: state.app.topic || base.defaultTopic,
      subject: state.app.subject,
      difficulty: state.app.difficulty,
      summary: base.simple,
      steps: base.steps,
      definitions: base.definitions,
      example: base.example,
      takeaways: base.takeaways,
      examTip: base.examTip,
      codeExample: null,
      source: 'fallback',
    };
  }

  function getInitialQuiz(subject, count) {
    return getBase(subject).quiz.slice(0, count || 5);
  }

  state.explanation = getInitialExplanation();
  state.inlineQuestions = getInitialQuiz(state.app.subject, 5);
  state.inlineAnswers = new Array(state.inlineQuestions.length).fill(null);
  state.quiz = {
    subject: state.app.subject,
    topic: state.app.topic,
    difficulty: state.app.difficulty,
    count: 5,
    questions: getInitialQuiz(state.app.subject, 5),
    answers: new Array(5).fill(null),
    current: 0,
    submitted: false,
    seconds: 0,
    source: 'fallback',
    model: '',
    notice: '',
    busy: false,
  };
  state.tutorMessages = [
    {
      role: 'ai',
      label: 'EduRescue Tutor',
      text: `Hi! Ask me a question about ${state.app.topic}, and I’ll help you work through it.`,
      source: 'fallback',
    },
  ];

  function showToast(message, kind) {
    let toast = document.querySelector('.app-toast');
    if (!toast) {
      toast = document.createElement('div');
      toast.className = 'app-toast';
      toast.setAttribute('role', 'status');
      document.body.appendChild(toast);
    }
    toast.dataset.kind = kind || 'info';
    toast.textContent = message;
    window.clearTimeout(state.toastTimer);
    state.toastTimer = window.setTimeout(() => toast.remove(), 3600);
  }

  function sourceBadge(source, model) {
    const live = source === 'gemini';
    const label = live ? `Gemini AI${model ? ` · ${model}` : ''}` : 'Offline fallback';
    const color = live ? 'bg-tertiary-container text-on-tertiary-container' : 'bg-primary-container text-on-primary-container';
    return `<span class="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full ${color} font-label text-label-sm" title="${escapeHtml(label)}"><span class="material-symbols-outlined text-[14px]" aria-hidden="true">${live ? 'bolt' : 'offline_bolt'}</span>${escapeHtml(label)}</span>`;
  }

  function subjectOptions(selected) {
    return data.SUBJECTS.map((subject) =>
      `<option value="${escapeHtml(subject)}" ${subject === selected ? 'selected' : ''}>${escapeHtml(subject)}</option>`
    ).join('');
  }

  function progressBar(pct) {
    const value = Math.max(0, Math.min(100, Number(pct) || 0));
    return `<div class="w-full h-2 rounded-full bg-surface-container-low overflow-hidden"><div class="h-full rounded-full bg-gradient-to-r from-purple to-blue-deep transition-all duration-surface-enter" style="width:${value}%"></div></div>`;
  }

  function sectionLink(target, label, extra) {
    return `<a href="#${escapeHtml(target)}" data-action="navigate" data-target="${escapeHtml(target)}"${extra ? ` data-tab="${escapeHtml(extra)}"` : ''}>${label}</a>`;
  }

  function renderHeader() {
    const configured = Boolean(state.serverHealth.configured);
    const mobileOpen = document.body.classList.contains('mobile-menu-open');
    const navLink = (target, label) =>
      `<a href="#${target}" data-action="navigate" data-target="${target}" class="font-label text-label-lg transition-colors duration-state-change ${state.activeSection === target ? 'text-primary-navy' : 'text-on-surface-variant hover:text-primary'}">${label}</a>`;

    return `
      <header class="sticky top-0 z-40 bg-surface-container-lowest/95 backdrop-blur-md border-b border-outline-variant">
        <div class="max-w-7xl mx-auto px-gutter-md sm:px-gutter-lg h-16 flex items-center justify-between gap-gutter-md">
          <a href="#home" data-action="navigate" data-target="home" class="flex items-center gap-gutter-sm group">
            <span class="w-9 h-9 rounded-md bg-gradient-to-br from-purple to-blue-deep flex items-center justify-center text-on-primary shadow-sm">
              <span class="material-symbols-outlined" aria-hidden="true">auto_awesome</span>
            </span>
            <span class="font-headline text-title-lg text-primary-navy leading-none">EduRescue <span class="text-primary">AI</span></span>
          </a>
          <nav aria-label="Primary navigation" class="hidden md:flex items-center gap-gutter-lg">
            ${navLink('home', 'Home')}
            ${navLink('features', 'Features')}
            ${navLink('how-it-works', 'How It Works')}
            ${navLink('dashboard', 'Dashboard')}
          </nav>
          <div class="flex items-center gap-gutter-sm">
            <button type="button" data-action="open-modal" data-modal="status" title="Check server-side Gemini status" class="hidden sm:inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full border border-outline-variant bg-surface text-on-surface-variant hover:border-primary hover:text-primary font-label text-label-sm transition-colors">
              <span data-health-indicator class="w-2 h-2 rounded-full ${configured ? 'bg-success' : 'bg-electric-blue'}"></span>
              <span data-health-label="desktop">${configured ? 'Gemini Live' : 'Offline Fallback'}</span>
            </button>
            <button type="button" data-action="open-modal" data-modal="signin" class="hidden sm:inline-flex items-center justify-center px-4 py-2 rounded-md font-label text-label-lg text-primary-navy hover:bg-surface-container-low">${escapeHtml(state.app.userName || 'Sign In')}</button>
            <a href="#dashboard" data-action="navigate" data-target="dashboard" data-tab="ai-explainer" class="inline-flex items-center justify-center gap-gutter-xs px-3.5 sm:px-4 py-2 rounded-md bg-gradient-to-r from-purple to-blue-deep text-on-primary shadow-sm hover:opacity-95 whitespace-nowrap">
              <span class="font-label text-label-lg">Get Started</span>
            </a>
            <button type="button" data-action="toggle-mobile" aria-label="Toggle navigation menu" aria-expanded="${mobileOpen}" class="md:hidden inline-flex items-center justify-center w-10 h-10 rounded-md border border-outline-variant bg-surface-container-lowest text-primary-navy">
              <span class="material-symbols-outlined" aria-hidden="true">${mobileOpen ? 'close' : 'menu'}</span>
            </button>
          </div>
        </div>
        <div id="mobile-menu" class="${mobileOpen ? '' : 'hidden'} md:hidden border-t border-outline-variant bg-surface-container-lowest px-gutter-md py-gutter-md">
          <nav aria-label="Mobile navigation" class="flex flex-col gap-gutter-sm">
            ${['home', 'features', 'how-it-works', 'dashboard'].map((target) =>
              `<a href="#${target}" data-action="navigate" data-target="${target}" ${target === 'dashboard' ? 'data-tab="ai-explainer"' : ''} class="px-3 py-2 rounded-md font-label text-label-lg text-primary-navy hover:bg-surface-container-low">${target === 'how-it-works' ? 'How It Works' : target.charAt(0).toUpperCase() + target.slice(1)}</a>`
            ).join('')}
            <button type="button" data-action="open-modal" data-modal="status" data-health-label="mobile" class="px-3 py-2 rounded-md font-label text-label-lg text-primary text-left hover:bg-surface-container-low">${configured ? 'AI Engine (Gemini Live)' : 'AI Engine (Offline Fallback)'}</button>
            <button type="button" data-action="open-modal" data-modal="signin" class="px-3 py-2 rounded-md font-label text-label-lg text-left text-primary-navy hover:bg-surface-container-low">${escapeHtml(state.app.userName || 'Sign In')}</button>
          </nav>
        </div>
      </header>`;
  }

  function renderHome() {
    const latest = state.app.quizAttempts[0];
    const sprintDone = state.app.thirtyMinPlan.filter((block) => block.done).length;
    const pct = state.app.thirtyMinPlan.length ? Math.round((sprintDone / state.app.thirtyMinPlan.length) * 100) : 0;
    return `
      <section id="home" class="scroll-mt-20">
        <div class="max-w-7xl mx-auto px-gutter-md sm:px-gutter-lg py-12 md:py-20 grid grid-cols-1 lg:grid-cols-2 gap-10 items-center">
          <div class="flex flex-col gap-gutter-md">
            <span class="inline-flex items-center gap-2 w-fit px-3 py-1 rounded-full bg-primary-container text-on-primary-container font-label text-label-md">
              <span class="material-symbols-outlined text-[16px]" aria-hidden="true">auto_awesome</span>AI-Powered Learning Assistant
            </span>
            <h1 class="font-headline text-display-lg text-primary-navy leading-tight">Stop Struggling.<br><span class="text-primary">Start Understanding.</span></h1>
            <p class="font-body text-body-lg text-on-surface-variant max-w-xl">Your personal AI learning companion. Understand difficult topics, practice smarter, and achieve more.</p>
            <div class="flex flex-wrap gap-gutter-sm">
              <a href="#dashboard" data-action="navigate" data-target="dashboard" data-tab="ai-explainer" class="inline-flex items-center gap-gutter-sm px-5 py-3 rounded-md bg-gradient-to-r from-purple to-blue-deep text-on-primary shadow-sm font-label text-label-lg">Start Learning <span class="material-symbols-outlined" aria-hidden="true">arrow_forward</span></a>
              <a href="#features" data-action="navigate" data-target="features" class="inline-flex items-center px-5 py-3 rounded-md border border-outline-variant bg-surface-container-lowest text-primary-navy font-label text-label-lg hover:border-primary">Explore Features</a>
            </div>
            <div class="flex flex-wrap gap-gutter-lg pt-2 text-on-surface-variant font-label text-label-md">
              <span class="inline-flex items-center gap-2"><span class="material-symbols-outlined text-success" aria-hidden="true">verified</span>Turn Confusion Into Clarity</span>
              <span class="inline-flex items-center gap-2"><span class="material-symbols-outlined text-primary" aria-hidden="true">bolt</span>30-Min Mastery Plans</span>
            </div>
          </div>
          <div class="rounded-xl border border-outline-variant bg-surface-container-lowest shadow-xl overflow-hidden">
            <div class="flex items-center justify-between p-5 border-b border-outline-variant">
              <div class="flex items-center gap-gutter-sm"><span class="w-10 h-10 rounded-lg bg-primary-container text-primary flex items-center justify-center"><span class="material-symbols-outlined" aria-hidden="true">psychology</span></span><div><p class="font-label text-label-lg text-primary-navy">Live AI Clarity Preview</p><p class="font-body text-body-sm text-on-surface-variant">${escapeHtml(state.app.subject)} · ${escapeHtml(state.app.difficulty)}</p></div></div>
              <span class="inline-flex items-center gap-1 text-success font-label text-label-sm"><span class="material-symbols-outlined text-[16px]" aria-hidden="true">check_circle</span>Ready</span>
            </div>
            <div class="p-6 flex flex-col gap-gutter-md">
              <div class="flex items-center justify-between"><span class="font-label text-label-md text-primary">AI Topic Explanation</span>${sourceBadge(state.explanation.source)}</div>
              <h2 class="font-headline text-headline-sm text-primary-navy">${escapeHtml(state.explanation.topic)}</h2>
              <p class="font-body text-body-md text-on-surface-variant">${escapeHtml(state.explanation.summary)}</p>
              <div class="grid grid-cols-2 gap-3 pt-2">
                <div class="rounded-lg bg-surface-container-low p-4"><span class="font-label text-label-sm text-on-surface-variant">Latest Quiz Score</span><p class="font-display text-headline-md text-primary-navy">${latest ? `${latest.percentage}%` : '—'}</p><p class="font-body text-body-sm text-on-surface-variant">${latest ? `${latest.score}/${latest.total} completed` : 'Take a practice quiz'}</p></div>
                <div class="rounded-lg bg-surface-container-low p-4"><span class="font-label text-label-sm text-on-surface-variant">Study Progress</span><p class="font-display text-headline-md text-primary-navy">${pct}%</p><p class="font-body text-body-sm text-on-surface-variant">${sprintDone} / ${state.app.thirtyMinPlan.length} blocks done</p></div>
              </div>
            </div>
          </div>
        </div>
      </section>`;
  }

  function renderFeatures() {
    const features = [
      ['ai-explainer', 'menu_book', 'AI Topic Explainer', 'Turn difficult concepts into clear explanations, key terms, and examples.'],
      ['practice-quiz', 'psychology', 'Smart MCQ Generator', 'Generate practice questions with answer rationales and mastery scoring.'],
      ['study-planner', 'calendar_month', 'Personalized Study Planner', 'Build a practical 30-minute plan and manage your weekly schedule.'],
      ['my-progress', 'monitoring', 'Learning Progress', 'Track studied topics, quiz scores, and completed study sessions.'],
    ];
    return `
      <section id="features" class="scroll-mt-20 py-16 md:py-20 bg-surface-container-low">
        <div class="max-w-7xl mx-auto px-gutter-md sm:px-gutter-lg">
          <div class="max-w-2xl mb-10"><span class="font-label text-label-lg text-primary">Core Capabilities</span><h2 class="font-headline text-headline-lg text-primary-navy mt-2">Everything you need to master complex subjects</h2><p class="font-body text-body-md text-on-surface-variant mt-3">Structured clarity, active recall, and focused study sessions—all in one learning workspace.</p></div>
          <div class="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
            ${features.map(([tab, icon, title, description]) => `
              <button type="button" data-action="feature" data-tab="${tab}" class="text-left rounded-lg bg-surface-container-lowest border border-outline-variant p-5 hover:border-primary hover:shadow-md transition-all">
                <span class="w-10 h-10 rounded-md bg-primary-container text-primary flex items-center justify-center"><span class="material-symbols-outlined" aria-hidden="true">${icon}</span></span>
                <h3 class="font-headline text-title-md text-primary-navy mt-4">${title}</h3>
                <p class="font-body text-body-sm text-on-surface-variant mt-2">${description}</p>
              </button>`).join('')}
          </div>
        </div>
      </section>`;
  }

  function renderHowItWorks() {
    const steps = [
      ['1', 'Choose Subject & Topic', 'Select your subject, enter a topic, and choose the level of detail.'],
      ['2', 'Read & Practice', 'Review the explanation, key definitions, and analogies, then test your knowledge.'],
      ['3', 'Follow Your Study Plan', 'Complete the focused timeline and track your progress as you learn.'],
    ];
    return `
      <section id="how-it-works" class="scroll-mt-20 py-16 md:py-20">
        <div class="max-w-7xl mx-auto px-gutter-md sm:px-gutter-lg">
          <div class="flex flex-col md:flex-row md:items-end justify-between gap-4 mb-8"><div><span class="font-label text-label-lg text-primary">How It Works</span><h2 class="font-headline text-headline-lg text-primary-navy mt-2">From stuck to confident in three steps</h2></div><p class="font-body text-body-md text-on-surface-variant max-w-xl">Enter a difficult concept and EduRescue AI builds a clear learning path around it.</p></div>
          <div class="grid grid-cols-1 md:grid-cols-3 gap-4">
            ${steps.map(([number, title, description]) => `<div class="rounded-lg bg-surface-container-lowest border border-outline-variant p-5"><span class="w-10 h-10 rounded-full bg-primary-container text-primary font-display text-title-lg flex items-center justify-center">${number}</span><h3 class="font-headline text-title-md text-primary-navy mt-4">${title}</h3><p class="font-body text-body-sm text-on-surface-variant mt-2">${description}</p></div>`).join('')}
          </div>
        </div>
      </section>`;
  }

  function renderDashboard() {
    const studied = state.app.studiedTopics.length;
    const streak = Math.max(35, Math.min(100, Math.round((studied / 6) * 100)));
    return `
      <section id="dashboard" class="scroll-mt-20 pb-20 pt-4">
        <div class="max-w-7xl mx-auto px-gutter-md sm:px-gutter-lg">
          <div class="rounded-xl bg-surface-container-lowest border border-outline-variant shadow-xl overflow-hidden grid grid-cols-1 lg:grid-cols-12">
            <aside aria-label="Dashboard navigation" class="lg:col-span-3 bg-surface-container-low border-b lg:border-b-0 lg:border-r border-outline-variant p-4 lg:p-6 flex flex-col justify-between gap-gutter-lg">
              <div class="flex flex-col gap-gutter-md">
                <div class="hidden lg:flex items-center justify-between px-2"><span class="font-label text-label-md text-on-surface">Study Workspace</span><span data-health-label="dashboard" class="px-2 py-0.5 rounded-full bg-primary-container text-on-primary-container font-label text-label-sm">${state.serverHealth.configured ? 'Gemini Live' : 'Offline Mode'}</span></div>
                <nav aria-label="Dashboard sections" class="flex lg:flex-col gap-gutter-xs overflow-x-auto pb-1 lg:pb-0">
                  ${navItems.map((item) => `<button type="button" data-action="select-tab" data-tab="${item.id}" aria-current="${state.activeTab === item.id ? 'page' : 'false'}" class="inline-flex items-center gap-gutter-sm px-3.5 py-2.5 rounded-md font-label text-label-lg transition-colors whitespace-nowrap ${state.activeTab === item.id ? 'bg-surface-container-lowest text-primary shadow-sm border border-outline-variant' : 'text-on-surface hover:bg-surface-container-lowest hover:text-primary-navy'}"><span class="material-symbols-outlined text-[20px]" aria-hidden="true">${item.icon}</span><span>${item.label}</span></button>`).join('')}
                </nav>
              </div>
              <div class="hidden lg:flex flex-col gap-gutter-sm rounded-lg bg-surface-container-lowest border border-outline-variant p-4">
                <div class="flex items-center justify-between"><span class="font-label text-label-md text-on-surface-variant">Weekly Streak</span><span class="font-label text-label-md text-success">5 Days</span></div>
                ${progressBar(streak)}
                <p class="font-body text-body-sm text-on-surface-variant">${studied} ${studied === 1 ? 'topic' : 'topics'} studied this week</p>
              </div>
            </aside>
            <div class="lg:col-span-9 p-5 sm:p-6 lg:p-8 flex flex-col gap-gutter-lg bg-surface-container-lowest">
              <div class="flex flex-col sm:flex-row sm:items-center justify-between gap-gutter-md border-b border-outline-variant pb-5">
                <div><h2 class="font-headline text-headline-md text-primary-navy">Welcome to Your Learning Space${state.app.userName ? `, ${escapeHtml(state.app.userName)}` : ''} 👋</h2><p class="font-body text-body-md text-on-surface-variant">What would you like to learn today?</p></div>
                <span class="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-primary-container text-on-primary-container font-label text-label-md"><span class="material-symbols-outlined text-[16px]" aria-hidden="true">school</span>${escapeHtml(state.app.subject)} · ${escapeHtml(state.app.difficulty)}</span>
              </div>
              <div id="workspace-content" class="min-w-0">${renderActiveTab()}</div>
            </div>
          </div>
        </div>
      </section>`;
  }

  function renderFooter() {
    return `
      <footer class="bg-secondary text-on-secondary">
        <div class="max-w-7xl mx-auto px-gutter-md sm:px-gutter-lg py-10 flex flex-col md:flex-row items-start md:items-center justify-between gap-gutter-lg">
          <div class="max-w-sm"><div class="flex items-center gap-gutter-sm"><span class="w-8 h-8 rounded-md bg-gradient-to-br from-purple to-blue-deep flex items-center justify-center"><span class="material-symbols-outlined" aria-hidden="true">auto_awesome</span></span><span class="font-headline text-title-lg">EduRescue AI</span></div><p class="font-body text-body-sm text-slate-300 mt-3">Turn Confusion Into Clarity. Your personal AI learning companion for mastering complex concepts faster.</p></div>
          <nav aria-label="Footer navigation" class="flex flex-wrap gap-gutter-lg font-label text-label-md"><a href="#features" data-action="navigate" data-target="features" class="hover:text-white">Features</a><a href="#how-it-works" data-action="navigate" data-target="how-it-works" class="hover:text-white">About</a><button type="button" data-action="open-modal" data-modal="contact" class="hover:text-white">Contact</button></nav>
        </div>
        <div class="border-t border-white/10"><div class="max-w-7xl mx-auto px-gutter-md sm:px-gutter-lg py-4 flex flex-col sm:flex-row items-center justify-between gap-gutter-sm"><p class="font-body text-body-sm text-slate-300">© ${new Date().getFullYear()} EduRescue AI. All rights reserved.</p><p class="font-body text-body-sm text-slate-300">Built for focused learners.</p></div></div>
      </footer>`;
  }

  function renderActiveTab() {
    switch (state.activeTab) {
      case 'overview':
      case 'my-progress':
        return renderProgress();
      case 'ai-tutor':
        return renderTutor();
      case 'practice-quiz':
        return renderQuiz();
      case 'study-planner':
        return renderPlanner();
      case 'ai-explainer':
      default:
        return renderExplainer();
    }
  }

  function renderExplainer() {
    const explanation = state.explanation || getInitialExplanation();
    const activeTab = state.activeResultTab;
    const quickTopics = data.QUICK_TOPICS;
    return `
      <div class="flex flex-col gap-gutter-lg animate-fade-up">
        <div class="flex flex-col gap-gutter-xs">
          <div class="flex flex-wrap items-center gap-gutter-sm"><h3 class="font-headline text-headline-md text-primary-navy">AI Topic Explainer</h3>${sourceBadge(explanation.source, explanation.model)}</div>
          <p class="font-body text-body-md text-on-surface-variant">Enter a topic to create a clear explanation, practice quiz, and focused study plan. You can also request programming code in your preferred language.</p>
        </div>
        <form data-form="generate-all" class="rounded-xl bg-surface border border-outline-variant p-5 sm:p-6 flex flex-col gap-gutter-md">
          <div class="grid grid-cols-1 md:grid-cols-12 gap-gutter-md">
            <label class="md:col-span-4 flex flex-col gap-gutter-sm"><span class="font-label text-label-md text-primary-navy">Subject</span><select name="subject" class="w-full rounded-md border border-outline-variant bg-surface-container-lowest px-4 py-2.5 font-body text-body-md">${subjectOptions(state.app.subject)}</select></label>
            <label class="md:col-span-8 flex flex-col gap-gutter-sm"><span class="font-label text-label-md text-primary-navy">Topic</span><input name="topic" value="${escapeHtml(state.app.topic)}" type="text" maxlength="200" required minlength="2" placeholder="Enter a difficult topic..." class="w-full rounded-md border border-outline-variant bg-surface-container-lowest px-4 py-2.5 font-body text-body-md"></label>
          </div>
          <div class="flex flex-col gap-gutter-sm"><span class="font-label text-label-md text-primary-navy">Quick topics</span><div class="flex flex-wrap gap-2">${quickTopics.map((item) => `<button type="button" data-action="quick-topic" data-subject="${escapeHtml(item.subject)}" data-topic="${escapeHtml(item.topic)}" class="px-3 py-1.5 rounded-full bg-surface-container-lowest border border-outline-variant font-label text-label-sm text-on-surface hover:border-primary hover:text-primary">${escapeHtml(item.label)}</button>`).join('')}</div></div>
          <div class="flex flex-col sm:flex-row sm:items-center justify-between gap-gutter-md">
            <div class="flex flex-wrap items-center gap-2"><span class="font-label text-label-md text-primary-navy">Difficulty:</span>${['Beginner', 'Intermediate', 'Advanced'].map((level) => `<button type="button" data-action="set-difficulty" data-level="${level}" class="px-3 py-1 rounded-sm font-label text-label-md ${state.app.difficulty === level ? 'bg-primary-container text-on-primary-container' : 'text-on-surface hover:text-primary-navy'}">${level}</button>`).join('')}</div>
            <button type="submit" ${state.isGenerating ? 'disabled' : ''} class="inline-flex items-center justify-center gap-gutter-sm px-5 py-2.5 rounded-md bg-gradient-to-r from-purple to-blue-deep text-on-primary shadow-sm disabled:opacity-60"><span class="material-symbols-outlined text-[18px]" aria-hidden="true">${state.isGenerating ? 'hourglass_top' : 'auto_awesome'}</span><span class="font-label text-label-lg">${state.isGenerating ? 'Generating...' : 'Generate Explanation & Plan ✨'}</span></button>
          </div>
        </form>
        ${state.isGenerating ? `<div class="rounded-xl border border-primary/30 bg-primary-container/40 p-8 text-center animate-ai-pulse"><p class="font-headline text-title-lg text-primary-navy">Preparing your explanation, quiz, and study plan...</p></div>` : ''}
        <div class="rounded-xl bg-surface-container-lowest border border-outline-variant overflow-hidden">
          <div class="flex flex-wrap items-center justify-between gap-gutter-sm border-b border-outline-variant p-4 sm:px-6">
            <div role="tablist" aria-label="Learning results" class="flex flex-wrap gap-2">
              ${[['explanation', 'AI Explanation'], ['quiz', 'Practice Quiz'], ['plan', '30-Min Study Plan']].map(([id, label]) => `<button type="button" role="tab" aria-selected="${activeTab === id}" data-action="result-tab" data-tab="${id}" class="px-3 py-2 rounded-md font-label text-label-md ${activeTab === id ? 'bg-primary-container text-on-primary-container' : 'text-on-surface-variant hover:bg-surface-container-low'}">${label}</button>`).join('')}
            </div>
            <div class="flex flex-wrap gap-2">${activeTab === 'quiz' ? `<button type="button" data-action="open-quiz" class="font-label text-label-md text-primary hover:underline">Open full quiz →</button>` : ''}${activeTab === 'plan' ? `<button type="button" data-action="select-tab" data-tab="study-planner" class="font-label text-label-md text-primary hover:underline">Open planner →</button>` : ''}</div>
          </div>
          <div class="p-5 sm:p-6">${activeTab === 'quiz' ? renderInlineQuiz() : activeTab === 'plan' ? renderInlinePlan() : renderExplanation(explanation)}</div>
        </div>
      </div>`;
  }

  function renderExplanation(explanation) {
    return `
      <article class="flex flex-col gap-gutter-md animate-fade-up">
        <div class="flex flex-wrap items-center justify-between gap-2"><div><h3 class="font-headline text-title-lg text-primary-navy">${escapeHtml(explanation.topic)}</h3><p class="font-body text-body-sm text-on-surface-variant">${escapeHtml(explanation.subject)} · ${escapeHtml(explanation.difficulty)}</p></div>${sourceBadge(explanation.source, explanation.model)}</div>
        <p class="font-body text-body-md text-on-surface">${escapeHtml(explanation.summary)}</p>
        <div class="grid grid-cols-1 lg:grid-cols-2 gap-4">
          <section class="rounded-lg bg-surface border border-outline-variant p-4"><h4 class="font-headline text-title-md text-primary-navy mb-3">Step-by-Step Learning</h4><ol class="flex flex-col gap-2 list-decimal list-inside">${(explanation.steps || []).map((step) => `<li class="font-body text-body-sm text-on-surface">${escapeHtml(step)}</li>`).join('')}</ol></section>
          <section class="rounded-lg bg-surface border border-outline-variant p-4"><h4 class="font-headline text-title-md text-primary-navy mb-3">Important Definitions</h4><dl class="flex flex-col gap-2">${(explanation.definitions || []).map(([term, definition]) => `<div><dt class="inline font-label text-label-md text-primary-navy">${escapeHtml(term)}: </dt><dd class="inline font-body text-body-sm text-on-surface-variant">${escapeHtml(definition)}</dd></div>`).join('')}</dl></section>
        </div>
        <div class="grid grid-cols-1 md:grid-cols-2 gap-4">
          <section class="rounded-lg bg-primary-container/40 border border-primary/20 p-4"><h4 class="font-headline text-title-md text-primary-navy mb-2">Real-Life Example</h4><p class="font-body text-body-sm text-on-surface">${escapeHtml(explanation.example)}</p></section>
          <section class="rounded-lg bg-surface border border-outline-variant p-4"><h4 class="font-headline text-title-md text-primary-navy mb-2">Key Takeaways</h4><ul class="list-disc list-inside flex flex-col gap-1">${(explanation.takeaways || []).map((item) => `<li class="font-body text-body-sm text-on-surface">${escapeHtml(item)}</li>`).join('')}</ul><p class="font-body text-body-sm text-on-surface mt-3"><strong>Exam Tip:</strong> ${escapeHtml(explanation.examTip)}</p></section>
        </div>
        ${explanation.codeExample ? `<section class="rounded-lg bg-surface border border-outline-variant p-4"><div class="flex items-center justify-between gap-2 mb-3"><h4 class="font-headline text-title-md text-primary-navy">Requested Programming Code</h4><span class="font-mono text-mono-sm text-on-surface-variant">${escapeHtml(explanation.codeExample.language || 'Code')}</span></div><pre class="overflow-x-auto rounded-md bg-slate-950 p-4 text-sm text-slate-50"><code>${escapeHtml(explanation.codeExample.code)}</code></pre>${explanation.codeExample.explanation ? `<p class="font-body text-body-sm text-on-surface-variant mt-3">${escapeHtml(explanation.codeExample.explanation)}</p>` : ''}</section>` : ''}
      </article>`;
  }

  function renderInlineQuiz() {
    const questions = state.inlineQuestions || [];
    if (!questions.length) return '<p class="font-body text-body-md text-on-surface-variant">Generate a topic first to create practice questions.</p>';
    if (state.inlineSubmitted) {
      return `<div class="rounded-lg bg-surface-container-low p-5 flex flex-col gap-gutter-sm"><h3 class="font-headline text-title-lg text-primary-navy">Quiz complete: ${state.inlineScore}/${questions.length}</h3><p class="font-body text-body-md text-on-surface-variant">${Math.round((state.inlineScore / questions.length) * 100)}% correct. Your score has been saved to Learning Progress.</p><button type="button" data-action="inline-retake" class="w-fit px-4 py-2 rounded-md bg-primary text-on-primary font-label text-label-md">Try again</button></div>`;
    }
    const idx = Math.min(state.inlineQuestionIndex, questions.length - 1);
    const question = questions[idx];
    return `
      <div class="flex flex-col gap-gutter-md">
        <div class="flex items-center justify-between"><span class="font-label text-label-md text-primary">Question ${idx + 1} of ${questions.length}</span><span class="font-body text-body-sm text-on-surface-variant">${state.inlineAnswers.filter((answer) => answer !== null).length}/${questions.length} answered</span></div>
        ${progressBar(((idx + 1) / questions.length) * 100)}
        <h3 class="font-headline text-title-md text-primary-navy">${escapeHtml(question.q)}</h3>
        <div class="grid grid-cols-1 gap-2">${question.options.map((option, optionIndex) => `<button type="button" data-action="inline-answer" data-answer="${optionIndex}" class="text-left rounded-md border px-4 py-3 font-body text-body-sm ${state.inlineAnswers[idx] === optionIndex ? 'border-primary bg-primary-container/50 text-primary-navy' : 'border-outline-variant bg-surface hover:border-primary'}">${String.fromCharCode(65 + optionIndex)}. ${escapeHtml(option)}</button>`).join('')}</div>
        <div class="flex flex-wrap justify-between gap-2"><button type="button" data-action="inline-prev" ${idx === 0 ? 'disabled' : ''} class="px-4 py-2 rounded-md border border-outline-variant font-label text-label-md disabled:opacity-50">Previous</button>${idx < questions.length - 1 ? `<button type="button" data-action="inline-next" class="px-4 py-2 rounded-md bg-primary text-on-primary font-label text-label-md">Next</button>` : `<button type="button" data-action="inline-submit" class="px-4 py-2 rounded-md bg-gradient-to-r from-purple to-blue-deep text-on-primary font-label text-label-md">Submit Quiz</button>`}</div>
      </div>`;
  }

  function renderInlinePlan() {
    const blocks = state.app.thirtyMinPlan || [];
    const complete = blocks.filter((block) => block.done).length;
    return `
      <div class="flex flex-col gap-gutter-md">
        <div class="flex flex-wrap items-center justify-between gap-2"><div><h3 class="font-headline text-title-lg text-primary-navy">30-Minute Study Plan</h3><p class="font-body text-body-sm text-on-surface-variant">A focused session for ${escapeHtml(state.app.topic)}.</p></div><span class="font-mono text-mono-sm text-primary">${complete}/${blocks.length} complete</span></div>
        ${progressBar(blocks.length ? (complete / blocks.length) * 100 : 0)}
        <div class="grid grid-cols-1 md:grid-cols-2 gap-3">${blocks.map((block, index) => `<label class="flex items-start gap-3 rounded-lg bg-surface border border-outline-variant p-4"><input type="checkbox" data-action="toggle-sprint" data-index="${index}" ${block.done ? 'checked' : ''} class="mt-1 rounded border-outline-variant text-primary focus:ring-primary"><span><span class="font-label text-label-sm text-primary">${escapeHtml(block.time)} · ${escapeHtml(block.duration)}</span><strong class="block font-headline text-title-md text-primary-navy">${escapeHtml(block.title)}</strong><span class="font-body text-body-sm text-on-surface-variant">${escapeHtml(block.desc)}</span></span></label>`).join('')}</div>
        <button type="button" data-action="select-tab" data-tab="study-planner" class="w-fit font-label text-label-md text-primary hover:underline">Open full Study Planner →</button>
      </div>`;
  }

  function renderQuiz() {
    const quiz = state.quiz;
    const questions = quiz.questions;
    const total = questions.length;
    const current = questions[Math.min(quiz.current, total - 1)];
    const answered = quiz.answers.slice(0, total).filter((answer) => answer !== null).length;
    const correct = questions.reduce((sum, question, index) => sum + (quiz.answers[index] === question.answer ? 1 : 0), 0);
    const percent = total ? Math.round((correct / total) * 100) : 0;
    return `
      <div class="flex flex-col gap-gutter-lg animate-fade-up">
        <div class="flex flex-col sm:flex-row sm:items-center justify-between gap-gutter-md border-b border-outline-variant pb-5">
          <div><div class="flex flex-wrap items-center gap-gutter-sm"><h3 class="font-headline text-headline-md text-primary-navy">Smart Practice Quiz Generator</h3>${sourceBadge(quiz.source, quiz.model)}</div><p class="font-body text-body-md text-on-surface-variant mt-1">Generate custom multiple-choice questions with answer rationales and mastery scoring.</p></div>
          <span id="quiz-timer" class="font-mono text-mono-sm text-primary-navy">${formatTime(quiz.seconds)}</span>
        </div>
        <form data-form="quiz-generate" class="rounded-xl bg-surface border border-outline-variant p-5 sm:p-6 flex flex-col gap-gutter-md">
          <div class="grid grid-cols-1 md:grid-cols-12 gap-gutter-md">
            <label class="md:col-span-4 flex flex-col gap-gutter-sm"><span class="font-label text-label-md">Subject</span><select name="subject" class="rounded-md border border-outline-variant bg-surface px-4 py-2.5">${subjectOptions(quiz.subject)}</select></label>
            <label class="md:col-span-5 flex flex-col gap-gutter-sm"><span class="font-label text-label-md">Topic</span><input name="topic" required minlength="2" maxlength="200" value="${escapeHtml(quiz.topic)}" class="rounded-md border border-outline-variant bg-surface px-4 py-2.5"></label>
            <label class="md:col-span-3 flex flex-col gap-gutter-sm"><span class="font-label text-label-md">Questions</span><select name="count" class="rounded-md border border-outline-variant bg-surface px-4 py-2.5"><option value="3" ${quiz.count === 3 ? 'selected' : ''}>3 Questions</option><option value="5" ${quiz.count === 5 ? 'selected' : ''}>5 Questions</option></select></label>
          </div>
          <div class="flex flex-col sm:flex-row sm:items-center justify-between gap-gutter-md"><div class="flex flex-wrap items-center gap-2"><span class="font-label text-label-md">Difficulty:</span>${['Beginner', 'Intermediate', 'Advanced'].map((level) => `<button type="button" data-action="quiz-difficulty" data-level="${level}" class="px-3 py-1 rounded-sm font-label text-label-md ${quiz.difficulty === level ? 'bg-primary-container text-on-primary-container' : 'text-on-surface'}">${level}</button>`).join('')}</div><button type="submit" ${quiz.busy ? 'disabled' : ''} class="px-5 py-2.5 rounded-md bg-gradient-to-r from-purple to-blue-deep text-on-primary font-label text-label-lg disabled:opacity-60">${quiz.busy ? 'Generating...' : 'Generate Quiz ✨'}</button></div>
        </form>
        ${quiz.notice ? `<div role="alert" class="rounded-lg border border-outline-variant bg-surface-container-low px-4 py-3 font-body text-body-sm">${escapeHtml(quiz.notice)}</div>` : ''}
        ${quiz.submitted ? `
          <section class="rounded-xl bg-surface border border-outline-variant p-6 flex flex-col gap-gutter-md"><h3 class="font-headline text-headline-md text-primary-navy">Quiz Results</h3><p class="font-display text-headline-lg text-primary">${correct}/${total} correct · ${percent}%</p><div class="flex flex-col gap-3">${questions.map((question, index) => `<div class="rounded-md bg-surface-container-low p-4"><p class="font-label text-label-md text-primary-navy">${index + 1}. ${escapeHtml(question.q)}</p><p class="font-body text-body-sm ${quiz.answers[index] === question.answer ? 'text-success' : 'text-error'}">${quiz.answers[index] === question.answer ? 'Correct' : `Correct answer: ${escapeHtml(question.options[question.answer])}`}</p><p class="font-body text-body-sm text-on-surface-variant">${escapeHtml(question.why)}</p></div>`).join('')}</div><button type="button" data-action="quiz-retake" class="w-fit px-4 py-2 rounded-md bg-primary text-on-primary font-label text-label-md">Retake Quiz</button></section>
        ` : `
          <section class="rounded-xl bg-surface border border-outline-variant p-5 sm:p-6 flex flex-col gap-gutter-md">
            <div><div class="flex items-center justify-between"><span class="font-label text-label-md text-primary">Question ${quiz.current + 1} of ${total}</span><span class="font-body text-body-sm text-on-surface-variant">${answered}/${total} answered</span></div><div class="mt-2">${progressBar(total ? ((quiz.current + 1) / total) * 100 : 0)}</div></div>
            <h4 class="font-headline text-title-lg text-primary-navy">${escapeHtml(current ? current.q : 'Generate a quiz to begin.')}</h4>
            <div class="grid grid-cols-1 gap-2">${(current ? current.options : []).map((option, index) => `<button type="button" data-action="quiz-answer" data-answer="${index}" class="text-left rounded-md border px-4 py-3 font-body text-body-sm ${quiz.answers[quiz.current] === index ? 'border-primary bg-primary-container/50' : 'border-outline-variant bg-surface-container-lowest hover:border-primary'}">${String.fromCharCode(65 + index)}. ${escapeHtml(option)}</button>`).join('')}</div>
            <div class="flex flex-wrap justify-between gap-2"><button type="button" data-action="quiz-prev" ${quiz.current === 0 ? 'disabled' : ''} class="px-4 py-2 rounded-md border border-outline-variant font-label text-label-md disabled:opacity-50">Previous</button>${quiz.current < total - 1 ? `<button type="button" data-action="quiz-next" class="px-4 py-2 rounded-md bg-primary text-on-primary font-label text-label-md">Next</button>` : `<button type="button" data-action="quiz-submit" ${answered === 0 ? 'disabled' : ''} class="px-4 py-2 rounded-md bg-gradient-to-r from-purple to-blue-deep text-on-primary font-label text-label-md disabled:opacity-50">Submit Quiz</button>`}</div>
          </section>
        `}
      </div>`;
  }

  function formatTime(seconds) {
    const minutes = Math.floor(seconds / 60);
    const remainder = seconds % 60;
    return `${String(minutes).padStart(2, '0')}:${String(remainder).padStart(2, '0')}`;
  }

  function renderPlanner() {
    const days = data.PLANNER_DAYS;
    const blocks = state.app.weeklySchedule[state.plannerDay] || [];
    const done = blocks.filter((block) => block.done).length;
    const allBlocks = Object.values(state.app.weeklySchedule).flat();
    const weeklyDone = allBlocks.filter((block) => block.done).length;
    const weeklyPct = allBlocks.length ? Math.round((weeklyDone / allBlocks.length) * 100) : 0;
    const sprintDone = state.app.thirtyMinPlan.filter((block) => block.done).length;
    const sprintPct = state.app.thirtyMinPlan.length ? Math.round((sprintDone / state.app.thirtyMinPlan.length) * 100) : 0;
    return `
      <div class="flex flex-col gap-gutter-lg animate-fade-up">
        <div class="flex flex-col sm:flex-row sm:items-center justify-between gap-gutter-md border-b border-outline-variant pb-5"><div><div class="flex flex-wrap items-center gap-gutter-sm"><h3 class="font-headline text-headline-md text-primary-navy">Personalized Study Planner</h3>${sourceBadge(state.planSource || 'fallback')}</div><p class="font-body text-body-md text-on-surface-variant mt-1">Build a focused 30-minute plan and organize your weekly study schedule.</p></div><button type="button" data-action="auto-schedule" class="px-4 py-2.5 rounded-md bg-gradient-to-r from-purple to-blue-deep text-on-primary font-label text-label-lg">Auto-Schedule Week</button></div>
        <div class="grid grid-cols-1 sm:grid-cols-3 gap-4">
          ${metricCard('Weekly Study Target', `${Math.round(allBlocks.length * 30 / 60 * 10) / 10} hrs`, `${weeklyDone} / ${allBlocks.length} weekly blocks done`)}
          ${metricCard('30-Min Active Sprint', `${sprintPct}%`, `${sprintDone} / ${state.app.thirtyMinPlan.length} sprint blocks done`)}
          ${metricCard('Plan Adherence', `${weeklyPct}%`, `${weeklyDone} of ${allBlocks.length} weekly tasks done`)}
        </div>
        <form data-form="planner-generate" class="rounded-xl bg-surface border border-outline-variant p-5 sm:p-6 flex flex-col gap-gutter-md">
          <div><h4 class="font-headline text-title-lg text-primary-navy">Generate an AI study plan</h4><p class="font-body text-body-sm text-on-surface-variant">Use your server-side Gemini integration to build a focused sprint.</p></div>
          <div class="grid grid-cols-1 md:grid-cols-12 gap-gutter-md">
            <label class="md:col-span-4 flex flex-col gap-2"><span class="font-label text-label-md">Subject</span><select name="subject" class="rounded-md border border-outline-variant bg-surface-container-lowest px-4 py-2.5">${subjectOptions(state.app.subject)}</select></label>
            <label class="md:col-span-5 flex flex-col gap-2"><span class="font-label text-label-md">Study topic</span><input name="topic" required minlength="2" maxlength="200" value="${escapeHtml(state.app.topic)}" class="rounded-md border border-outline-variant bg-surface-container-lowest px-4 py-2.5"></label>
            <label class="md:col-span-3 flex flex-col gap-2"><span class="font-label text-label-md">Daily budget (minutes)</span><input name="budget" type="number" min="30" max="180" step="15" value="60" class="rounded-md border border-outline-variant bg-surface-container-lowest px-4 py-2.5"></label>
          </div>
          <button type="submit" ${state.plannerBusy ? 'disabled' : ''} class="w-fit px-5 py-2.5 rounded-md bg-gradient-to-r from-purple to-blue-deep text-on-primary font-label text-label-lg disabled:opacity-60">${state.plannerBusy ? 'Creating plan...' : 'Generate Study Plan ✨'}</button>
        </form>
        ${state.plannerNotice ? `<div role="status" class="rounded-lg border border-outline-variant bg-surface-container-low px-4 py-3 font-body text-body-sm">${escapeHtml(state.plannerNotice)}</div>` : ''}
        <section class="rounded-xl bg-surface border border-outline-variant p-5 sm:p-6 flex flex-col gap-gutter-md">
          <div class="flex flex-wrap items-center justify-between gap-2"><div><h4 class="font-headline text-title-lg text-primary-navy">Current 30-Minute Study Plan</h4><p class="font-body text-body-sm text-on-surface-variant">${escapeHtml(state.app.topic)} · ${escapeHtml(state.app.difficulty)}</p></div><span class="font-mono text-mono-sm text-primary">${sprintDone}/${state.app.thirtyMinPlan.length} complete · ${sprintPct}%</span></div>
          ${progressBar(sprintPct)}
          <div class="grid grid-cols-1 md:grid-cols-2 gap-3">${state.app.thirtyMinPlan.map((block, index) => `<label class="flex items-start gap-3 rounded-lg bg-surface-container-lowest border border-outline-variant p-4"><input type="checkbox" data-action="toggle-sprint" data-index="${index}" ${block.done ? 'checked' : ''} class="mt-1 rounded border-outline-variant text-primary"><span><span class="font-label text-label-sm text-primary">${escapeHtml(block.time)} · ${escapeHtml(block.duration)}</span><strong class="block font-headline text-title-md text-primary-navy">${escapeHtml(block.title)}</strong><span class="font-body text-body-sm text-on-surface-variant">${escapeHtml(block.desc)}</span></span></label>`).join('')}</div>
        </section>
        <section class="rounded-xl bg-surface border border-outline-variant p-5 sm:p-6 flex flex-col gap-gutter-md">
          <div class="flex flex-wrap items-center justify-between gap-2"><div><h4 class="font-headline text-title-lg text-primary-navy">Weekly Schedule</h4><p class="font-body text-body-sm text-on-surface-variant">${done} of ${blocks.length} blocks complete on ${state.plannerDay.toUpperCase()}</p></div>${progressBar(blocks.length ? (done / blocks.length) * 100 : 0)}</div>
          <div role="tablist" aria-label="Schedule days" class="flex gap-2 overflow-x-auto pb-1">${days.map((day) => `<button type="button" role="tab" aria-selected="${state.plannerDay === day.id}" data-action="planner-day" data-day="${day.id}" class="min-w-16 px-3 py-2 rounded-md border font-label text-label-sm ${state.plannerDay === day.id ? 'border-primary bg-primary-container text-on-primary-container' : 'border-outline-variant bg-surface-container-lowest text-on-surface'}">${day.label}</button>`).join('')}</div>
          <div class="flex flex-col gap-2">${blocks.length ? blocks.map((block, index) => `<label class="flex items-start gap-3 rounded-lg border border-outline-variant bg-surface-container-lowest p-4"><input type="checkbox" data-action="toggle-weekly" data-index="${index}" ${block.done ? 'checked' : ''} class="mt-1 rounded border-outline-variant text-primary"><span class="flex-1"><span class="font-label text-label-sm text-primary">${escapeHtml(block.time)} · ${escapeHtml(block.duration)} · ${escapeHtml(block.subject)}</span><strong class="block font-headline text-title-md text-primary-navy">${escapeHtml(block.title)}</strong><span class="font-body text-body-sm text-on-surface-variant">${escapeHtml(block.desc)}</span></span></label>`).join('') : '<p class="font-body text-body-sm text-on-surface-variant">No study blocks on this day yet. Add one below.</p>'}</div>
          <form data-form="add-block" class="grid grid-cols-1 sm:grid-cols-[1fr_auto_auto] gap-2 pt-2"><input name="title" required maxlength="120" placeholder="Add a study block" class="rounded-md border border-outline-variant bg-surface-container-lowest px-4 py-2.5"><select name="subject" class="rounded-md border border-outline-variant bg-surface-container-lowest px-4 py-2.5">${subjectOptions(state.app.subject)}</select><button type="submit" class="px-4 py-2.5 rounded-md bg-primary text-on-primary font-label text-label-md">Add Block</button></form>
        </section>
      </div>`;
  }

  function metricCard(label, value, note) {
    return `<div class="rounded-lg bg-surface border border-outline-variant p-5 flex flex-col gap-gutter-xs"><span class="font-label text-label-md text-on-surface-variant">${escapeHtml(label)}</span><span class="font-display text-headline-lg text-primary-navy tabular-nums">${escapeHtml(value)}</span><span class="font-body text-body-sm text-on-surface-variant">${escapeHtml(note)}</span></div>`;
  }

  function renderProgress() {
    const attempts = state.app.quizAttempts;
    const average = attempts.length ? Math.round(attempts.reduce((sum, attempt) => sum + Number(attempt.percentage || 0), 0) / attempts.length) : 0;
    const sprintDone = state.app.thirtyMinPlan.filter((block) => block.done).length;
    const weeklyDone = Object.values(state.app.weeklySchedule).flat().filter((block) => block.done).length;
    const totalMinutes = sprintDone * 8 + weeklyDone * 30;
    const weakTopics = attempts.filter((attempt) => attempt.percentage < 70);
    return `
      <div class="flex flex-col gap-gutter-lg animate-fade-up">
        <div class="grid grid-cols-1 sm:grid-cols-3 gap-4">${metricCard('Topics Studied', state.app.studiedTopics.length, 'Tracked in active history')}${metricCard('Average Quiz Score', `${average}%`, `Across ${attempts.length} ${attempts.length === 1 ? 'quiz' : 'quizzes'}`)}${metricCard('Focused Study Time', `${totalMinutes} min`, `${sprintDone + weeklyDone} completed study blocks`)}</div>
        ${weakTopics.length ? `<section class="rounded-lg bg-error-container/30 border border-error/30 p-5"><h3 class="font-headline text-title-md text-primary-navy mb-3">Needs Review (Score &lt; 70%)</h3><div class="grid grid-cols-1 md:grid-cols-2 gap-3">${weakTopics.map((item) => `<div class="rounded-md bg-surface-container-lowest border border-outline-variant p-4 flex items-center justify-between gap-3"><div><p class="font-headline text-title-md text-primary-navy">${escapeHtml(item.topic)}</p><p class="font-body text-body-sm text-on-surface-variant">${escapeHtml(item.subject)} · ${item.score}/${item.total} (${item.percentage}%)</p></div><div class="flex gap-2"><button type="button" data-action="open-explainer-topic" data-subject="${escapeHtml(item.subject)}" data-topic="${escapeHtml(item.topic)}" data-difficulty="${escapeHtml(item.difficulty)}" class="px-2.5 py-1.5 rounded-md border border-outline-variant font-label text-label-sm">Re-Explain</button><button type="button" data-action="open-quiz-topic" data-subject="${escapeHtml(item.subject)}" data-topic="${escapeHtml(item.topic)}" data-difficulty="${escapeHtml(item.difficulty)}" class="px-2.5 py-1.5 rounded-md bg-primary text-on-primary font-label text-label-sm">Retake</button></div></div>`).join('')}</div></section>` : ''}
        <section class="rounded-lg bg-surface border border-outline-variant p-5 sm:p-6 flex flex-col gap-gutter-md"><div class="flex flex-wrap items-center justify-between gap-2"><h3 class="font-headline text-title-lg text-primary-navy">Completed Quizzes &amp; Latest Scores</h3><button type="button" data-action="select-tab" data-tab="ai-explainer" class="font-label text-label-md text-primary hover:underline">Open AI Explainer →</button></div>${attempts.length ? `<div class="grid grid-cols-1 md:grid-cols-2 gap-3">${attempts.map((attempt) => `<div class="rounded-md bg-surface-container-lowest border border-outline-variant p-4 flex items-center justify-between gap-3"><div><p class="font-headline text-title-md text-primary-navy">${escapeHtml(attempt.topic)}</p><p class="font-body text-body-sm text-on-surface-variant">${escapeHtml(attempt.subject)} · ${escapeHtml(attempt.difficulty)} · ${escapeHtml(attempt.completedAt)}</p></div><span class="px-2.5 py-1 rounded-full font-label text-label-sm ${attempt.percentage >= 70 ? 'bg-tertiary-container text-on-tertiary-container' : 'bg-error-container text-on-error-container'}">${attempt.score}/${attempt.total} (${attempt.percentage}%)</span></div>`).join('')}</div>` : '<p class="font-body text-body-sm text-on-surface-variant">No quizzes completed yet.</p>'}</section>
        <section class="rounded-lg bg-surface border border-outline-variant p-5 sm:p-6 flex flex-col gap-gutter-md"><div class="flex flex-wrap items-center justify-between gap-2"><h3 class="font-headline text-title-lg text-primary-navy">Studied Topics</h3><button type="button" data-action="reset-data" class="px-3 py-1.5 rounded-md border border-outline-variant font-label text-label-sm text-error">Reset Demo Data</button></div><div class="grid grid-cols-1 md:grid-cols-2 gap-3">${state.app.studiedTopics.map((item) => `<div class="rounded-md bg-surface-container-lowest border border-outline-variant p-4 flex items-center justify-between gap-3"><div><p class="font-headline text-title-md text-primary-navy">${escapeHtml(item.topic)}</p><p class="font-body text-body-sm text-on-surface-variant">${escapeHtml(item.subject)} · ${escapeHtml(item.difficulty)} · ${escapeHtml(item.timestamp)}</p></div><button type="button" data-action="open-explainer-topic" data-subject="${escapeHtml(item.subject)}" data-topic="${escapeHtml(item.topic)}" data-difficulty="${escapeHtml(item.difficulty)}" class="px-3 py-1.5 rounded-md bg-primary-container text-on-primary-container font-label text-label-sm">Open</button></div>`).join('')}</div></section>
      </div>`;
  }

  function renderTutor() {
    return `
      <div class="flex flex-col gap-gutter-lg animate-fade-up">
        <div class="flex flex-col md:flex-row md:items-center justify-between gap-gutter-md border-b border-outline-variant pb-5"><div><h3 class="font-headline text-headline-md text-primary-navy">Interactive AI Tutor Chat</h3><p class="font-body text-body-md text-on-surface-variant">Ask about a tough concept, request a step-by-step trace, or ask for code in any programming language.</p></div><div class="flex flex-wrap items-center gap-gutter-sm"><select id="tutor-subject" aria-label="Select subject" class="rounded-md border border-outline-variant bg-surface px-3.5 py-2 font-label text-label-md">${subjectOptions(state.app.subject)}</select><div role="radiogroup" aria-label="Tutor mode" class="inline-flex items-center p-1 rounded-md bg-surface-container-low border border-outline-variant">${['Direct', 'Socratic'].map((mode) => `<button type="button" data-action="tutor-mode" data-mode="${mode}" class="px-3 py-1.5 rounded-sm font-label text-label-md ${state.tutorMode === mode ? 'bg-surface-container-lowest text-primary shadow-sm' : 'text-on-surface'}">${mode}</button>`).join('')}</div></div></div>
        <div class="rounded-lg bg-surface border border-outline-variant px-4 py-3 flex flex-wrap items-center justify-between gap-2"><span class="font-body text-body-sm text-on-surface"><strong>Active Context:</strong> ${escapeHtml(state.app.subject)} · ${escapeHtml(state.app.topic)}</span><button type="button" data-action="tutor-reset" class="font-label text-label-md text-on-surface-variant hover:text-primary">Reset Thread</button></div>
        ${state.tutorNotice ? `<div role="alert" class="rounded-lg border border-outline-variant bg-surface-container-low px-4 py-2.5 font-body text-body-sm">${escapeHtml(state.tutorNotice)}</div>` : ''}
        <div id="chat-feed" class="chat-feed rounded-xl bg-surface border border-outline-variant p-5 flex flex-col gap-gutter-md">${state.tutorMessages.map((message) => message.role === 'user' ? `<div class="chat-message self-end max-w-xl rounded-xl rounded-tr-sm bg-secondary text-on-secondary p-4 shadow-sm"><p class="font-body text-body-md">${escapeHtml(message.text)}</p></div>` : `<div class="chat-message flex items-start gap-gutter-sm max-w-2xl"><span class="w-8 h-8 rounded-full bg-gradient-to-br from-purple to-blue-deep text-on-primary flex items-center justify-center shrink-0"><span class="material-symbols-outlined text-[16px]" aria-hidden="true">auto_awesome</span></span><div class="rounded-xl rounded-tl-sm bg-surface-container-lowest border border-outline-variant p-4 shadow-sm flex flex-col gap-gutter-xs"><div class="flex flex-wrap items-center gap-2"><span class="font-label text-label-sm text-primary">${escapeHtml(message.label || 'EduRescue Tutor')}</span>${sourceBadge(message.source || 'fallback', message.model)}</div><div class="font-body text-body-md text-on-surface whitespace-pre-wrap break-words">${renderTutorText(message.text)}</div></div></div>`).join('')}${state.tutorBusy ? '<p class="font-body text-body-sm text-primary animate-ai-pulse">EduRescue Tutor is thinking...</p>' : ''}</div>
        <div class="flex flex-wrap items-center gap-gutter-sm"><span class="font-label text-label-sm text-on-surface-variant">Quick prompts:</span>${['Give me a real-life analogy', 'Show a step-by-step trace', 'Test me with a quick question'].map((prompt) => `<button type="button" data-action="tutor-prompt" data-prompt="${escapeHtml(prompt)}" class="px-3 py-1.5 rounded-full bg-surface border border-outline-variant font-label text-label-sm text-on-surface hover:border-primary hover:text-primary">${escapeHtml(prompt)}</button>`).join('')}</div>
        <form data-form="tutor" class="flex flex-col sm:flex-row items-stretch sm:items-center gap-gutter-sm"><input id="tutor-input" name="message" type="text" required maxlength="1000" placeholder="Ask a question or request code (e.g. write a Python program)..." class="flex-1 rounded-md border border-outline-variant bg-surface px-4 py-3 font-body text-body-md"><button type="submit" ${state.tutorBusy ? 'disabled' : ''} class="inline-flex items-center justify-center gap-gutter-sm px-6 py-3 rounded-md bg-gradient-to-r from-purple to-blue-deep text-on-primary font-label text-label-lg disabled:opacity-60">Ask Tutor <span class="material-symbols-outlined text-[18px]" aria-hidden="true">send</span></button></form>
      </div>`;
  }

  function renderTutorText(text) {
    const parts = escapeHtml(text).split(/```([a-zA-Z0-9_+#.-]*)\r?\n([\s\S]*?)```/g);
    const rendered = [];
    for (let i = 0; i < parts.length; i += 3) {
      if (parts[i].trim()) {
        rendered.push(`<p class="whitespace-pre-wrap">${parts[i]}</p>`);
      }
      if (i + 2 < parts.length) {
        const language = parts[i + 1] ? `<span class="mb-2 block font-mono text-xs text-slate-300">${parts[i + 1]}</span>` : '';
        const code = parts[i + 2].replace(/^\r?\n|\r?\n$/g, '');
        rendered.push(`<pre class="overflow-x-auto rounded-md bg-slate-950 p-4 text-sm text-slate-50">${language}<code>${code}</code></pre>`);
      }
    }
    return rendered.join('');
  }

  function renderModals() {
    if (!state.modal) {
      modalRoot.innerHTML = '';
      return;
    }
    if (state.modal === 'signin') {
      modalRoot.innerHTML = `<div data-action="close-modal" class="fixed inset-0 z-50 flex items-center justify-center p-4 bg-primary-navy/50 backdrop-blur-sm"><section role="dialog" aria-modal="true" aria-labelledby="signin-modal-title" class="w-full max-w-md rounded-xl bg-surface-container-lowest border border-outline-variant p-6 shadow-xl flex flex-col gap-gutter-md animate-fade-up" data-modal-panel><div class="flex items-center justify-between"><h2 id="signin-modal-title" class="font-headline text-headline-sm text-primary-navy">Sign in to EduRescue AI</h2><button type="button" data-action="close-modal" aria-label="Close sign in dialog" class="w-9 h-9 rounded-md border border-outline-variant">×</button></div><form data-form="signin" class="flex flex-col gap-gutter-md"><label class="flex flex-col gap-1"><span class="font-label text-label-md">Email</span><input type="email" name="email" required placeholder="alex@university.edu" class="rounded-md border border-outline-variant bg-surface px-4 py-2.5"></label><label class="flex flex-col gap-1"><span class="font-label text-label-md">Password</span><input type="password" name="password" required placeholder="Password" class="rounded-md border border-outline-variant bg-surface px-4 py-2.5"></label><p class="font-body text-body-sm text-on-surface-variant">This demo stores a display name locally; it does not create an account or send credentials.</p><button type="submit" class="w-full py-3 rounded-md bg-gradient-to-r from-purple to-blue-deep text-on-primary font-label text-label-lg">Continue</button></form><p id="signin-feedback" role="status" class="font-body text-body-sm text-success text-center">${escapeHtml(state.signinFeedback)}</p></section></div>`;
      return;
    }
    if (state.modal === 'contact') {
      modalRoot.innerHTML = `<div data-action="close-modal" class="fixed inset-0 z-50 flex items-center justify-center p-4 bg-primary-navy/50 backdrop-blur-sm"><section role="dialog" aria-modal="true" aria-labelledby="contact-modal-title" class="w-full max-w-md rounded-xl bg-surface-container-lowest border border-outline-variant p-6 shadow-xl flex flex-col gap-gutter-md animate-fade-up" data-modal-panel><div class="flex items-center justify-between"><h2 id="contact-modal-title" class="font-headline text-headline-sm text-primary-navy">Contact EduRescue AI</h2><button type="button" data-action="close-modal" aria-label="Close contact dialog" class="w-9 h-9 rounded-md border border-outline-variant">×</button></div><p class="font-body text-body-md text-on-surface-variant">Share feedback or an institutional inquiry. This form is local-only and is not connected to a mail service.</p><form data-form="contact" class="flex flex-col gap-gutter-md"><input type="email" name="email" required placeholder="Your email address" class="w-full rounded-md border border-outline-variant bg-surface px-4 py-2.5"><textarea name="message" rows="3" required placeholder="How can we help?" class="w-full rounded-md border border-outline-variant bg-surface px-4 py-2.5"></textarea><button type="submit" class="w-full py-3 rounded-md bg-gradient-to-r from-purple to-blue-deep text-on-primary font-label text-label-lg">Save Feedback</button></form><p id="contact-feedback" role="status" class="font-body text-body-sm text-success text-center">${escapeHtml(state.contactFeedback)}</p></section></div>`;
      return;
    }
    const configured = Boolean(state.serverHealth.configured);
    modalRoot.innerHTML = `<div data-action="close-modal" class="fixed inset-0 z-50 flex items-center justify-center p-4 bg-primary-navy/50 backdrop-blur-sm"><section role="dialog" aria-modal="true" aria-labelledby="api-modal-title" class="w-full max-w-md rounded-xl bg-surface-container-lowest border border-outline-variant p-6 shadow-xl flex flex-col gap-gutter-md animate-fade-up" data-modal-panel><div class="flex items-center justify-between"><h2 id="api-modal-title" class="font-headline text-headline-sm text-primary-navy">Server AI Engine Status</h2><button type="button" data-action="close-modal" aria-label="Close AI status dialog" class="w-9 h-9 rounded-md border border-outline-variant">×</button></div><div class="rounded-lg border p-4 ${configured ? 'border-success/40 bg-tertiary-container/30' : 'border-primary/30 bg-primary-container/40'}"><div class="flex items-center justify-between"><span class="font-label text-label-md">Connection Mode</span><span class="px-2.5 py-0.5 rounded-full font-label text-label-sm">${configured ? 'Gemini AI Live' : 'Offline Fallback Active'}</span></div><p class="font-body text-body-sm mt-2">Model: <span class="font-mono text-mono-sm">${escapeHtml(state.serverHealth.model || 'gemini-2.5-flash')}</span></p><p class="font-body text-body-sm text-on-surface-variant mt-2">${configured ? 'AI requests use the server-side Gemini integration. The API key is not sent to the browser.' : 'No Gemini API key is configured on the server. Built-in offline learning content remains available.'}</p></div>${!configured ? '<p class="font-body text-body-sm text-on-surface-variant">Copy .env.example to .env, add GEMINI_API_KEY on the server, and restart the app. Never put the key in frontend code.</p>' : ''}<div class="flex items-center justify-end gap-gutter-sm"><button type="button" data-action="refresh-health" class="px-4 py-2 rounded-md border border-outline-variant font-label text-label-md">Recheck Server</button><button type="button" data-action="close-modal" class="px-5 py-2 rounded-md bg-gradient-to-r from-purple to-blue-deep text-on-primary font-label text-label-lg">Done</button></div></section></div>`;
  }

  function render() {
    root.innerHTML = `${renderHeader()}<main>${renderHome()}${renderFeatures()}${renderHowItWorks()}${renderDashboard()}</main>${renderFooter()}`;
    renderModals();
    updateHashlessNavigation();
    const feed = document.getElementById('chat-feed');
    if (feed) feed.scrollTop = feed.scrollHeight;
  }

  function updateHashlessNavigation() {
    document.querySelectorAll('[data-action="navigate"]').forEach((link) => {
      if (link.dataset.target === state.activeSection) link.setAttribute('aria-current', 'page');
      else link.removeAttribute('aria-current');
    });
  }

  function navigate(target, tab) {
    if (tab && navItems.some((item) => item.id === tab)) state.activeTab = tab;
    state.activeSection = target;
    document.body.classList.remove('mobile-menu-open');
    render();
    window.setTimeout(() => {
      const section = document.getElementById(target);
      if (section) section.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }, 30);
  }

  function addStudiedTopic(subject, topic, difficulty) {
    const exists = state.app.studiedTopics.some((item) => item.topic.toLowerCase() === topic.toLowerCase());
    if (!exists) {
      state.app.studiedTopics.unshift({
        id: `topic-${Date.now()}`,
        topic,
        subject,
        difficulty,
        timestamp: 'Just now',
      });
    }
  }

  function logQuizScore({ topic, subject, difficulty, score, total }) {
    const percentage = total ? Math.round((score / total) * 100) : 0;
    state.app.quizAttempts.unshift({
      id: `quiz-${Date.now()}`,
      topic,
      subject,
      difficulty,
      score,
      total,
      percentage,
      completedAt: 'Just now',
    });
    saveState();
  }

  async function generateAll(form) {
    const values = new FormData(form);
    const subject = String(values.get('subject') || state.app.subject);
    const topic = String(values.get('topic') || '').trim();
    if (topic.length < 2) {
      showToast('Please enter a topic with at least 2 characters.', 'error');
      return;
    }
    state.app.subject = subject;
    state.app.topic = topic;
    saveState();
    state.isGenerating = true;
    state.activeResultTab = 'explanation';
    render();
    try {
      const [explanation, quiz, plan] = await Promise.all([
        ai.generateTopicExplanation({ subject, topic, difficulty: state.app.difficulty }),
        ai.generateQuizQuestions({ subject, topic, difficulty: state.app.difficulty, count: 5 }),
        ai.generateStudyPlan({ subject, topic, difficulty: state.app.difficulty, dailyBudget: 30 }),
      ]);
      state.explanation = explanation;
      state.inlineQuestions = quiz.questions;
      state.inlineAnswers = new Array(quiz.questions.length).fill(null);
      state.inlineQuestionIndex = 0;
      state.inlineSubmitted = false;
      state.inlineScore = null;
      state.planSource = plan.source || 'fallback';
      if (plan.thirtyMinPlan && plan.thirtyMinPlan.length) state.app.thirtyMinPlan = plan.thirtyMinPlan;
      addStudiedTopic(subject, topic, state.app.difficulty);
      saveState();
    } catch (error) {
      showToast(error.message || 'Unable to generate learning materials.', 'error');
      console.error('Learning material generation failed.', error);
    } finally {
      state.isGenerating = false;
      render();
    }
  }

  function submitInlineQuiz() {
    const questions = state.inlineQuestions || [];
    if (state.inlineAnswers.slice(0, questions.length).some((answer) => answer === null)) {
      showToast('Answer every question before submitting.', 'error');
      return;
    }
    const score = questions.reduce((sum, question, index) => sum + (state.inlineAnswers[index] === question.answer ? 1 : 0), 0);
    state.inlineScore = score;
    state.inlineSubmitted = true;
    logQuizScore({ topic: state.app.topic, subject: state.app.subject, difficulty: state.app.difficulty, score, total: questions.length });
    render();
  }

  async function generateQuiz(form) {
    const values = new FormData(form);
    const subject = String(values.get('subject') || state.app.subject);
    const topic = String(values.get('topic') || '').trim();
    const count = Number(values.get('count')) === 3 ? 3 : 5;
    const difficulty = state.quiz.difficulty;
    if (topic.length < 2) {
      state.quiz.notice = 'Please enter a topic with at least 2 characters.';
      render();
      return;
    }
    Object.assign(state.quiz, { subject, topic, count, busy: true, notice: '', submitted: false, current: 0, seconds: 0 });
    render();
    try {
      const result = await ai.generateQuizQuestions({ subject, topic, difficulty, count });
      Object.assign(state.quiz, {
        questions: result.questions,
        answers: new Array(result.questions.length).fill(null),
        source: result.source || 'fallback',
        model: result.model || '',
        notice: result.source === 'fallback' && result.fallbackReason && result.errorCode !== 'NO_API_KEY'
          ? `Offline fallback shown: ${result.fallbackReason}`
          : '',
      });
      state.app.subject = subject;
      state.app.topic = topic;
      state.app.difficulty = difficulty;
      addStudiedTopic(subject, topic, difficulty);
      saveState();
    } catch (error) {
      state.quiz.notice = error.message || 'Quiz generation failed.';
      console.error('Quiz generation failed.', error);
    } finally {
      state.quiz.busy = false;
      render();
    }
  }

  function submitQuiz() {
    const quiz = state.quiz;
    const total = quiz.questions.length;
    if (quiz.answers.slice(0, total).some((answer) => answer === null)) {
      showToast('Answer every question before submitting.', 'error');
      return;
    }
    const score = quiz.questions.reduce((sum, question, index) => sum + (quiz.answers[index] === question.answer ? 1 : 0), 0);
    quiz.submitted = true;
    logQuizScore({ topic: quiz.topic, subject: quiz.subject, difficulty: quiz.difficulty, score, total });
    render();
  }

  async function generatePlanner(form) {
    const values = new FormData(form);
    const subject = String(values.get('subject') || state.app.subject);
    const topic = String(values.get('topic') || '').trim();
    const dailyBudget = Number(values.get('budget')) || 30;
    if (topic.length < 2) {
      state.plannerNotice = 'Please enter a study goal with at least 2 characters.';
      render();
      return;
    }
    state.plannerBusy = true;
    state.plannerNotice = '';
    render();
    try {
      const result = await ai.generateStudyPlan({ subject, topic, difficulty: state.app.difficulty, dailyBudget });
      state.planSource = result.source || 'fallback';
      if (result.thirtyMinPlan && result.thirtyMinPlan.length) state.app.thirtyMinPlan = result.thirtyMinPlan;
      if (result.priorityBlock) {
        const day = state.plannerDay;
        state.app.weeklySchedule[day] = [result.priorityBlock, ...(state.app.weeklySchedule[day] || [])];
      }
      if (result.source === 'fallback' && result.fallbackReason && result.errorCode !== 'NO_API_KEY') {
        state.plannerNotice = `Offline fallback shown: ${result.fallbackReason}`;
      }
      state.app.subject = subject;
      state.app.topic = topic;
      addStudiedTopic(subject, topic, state.app.difficulty);
      saveState();
    } catch (error) {
      state.plannerNotice = error.message || 'Could not create the study plan.';
      console.error('Study plan generation failed.', error);
    } finally {
      state.plannerBusy = false;
      render();
    }
  }

  async function sendTutorMessage(message) {
    const text = String(message || '').trim();
    if (!text || state.tutorBusy) return;
    const history = [...state.tutorMessages, { role: 'user', text }].map((item) => ({ role: item.role, text: item.text }));
    state.tutorMessages.push({ role: 'user', text });
    state.tutorBusy = true;
    state.tutorNotice = '';
    render();
    try {
      const result = await ai.generateTutorReply({
        subject: state.app.subject,
        topic: state.app.topic,
        mode: state.tutorMode,
        message: text,
        history,
      });
      if (result.source === 'fallback' && result.fallbackReason && result.errorCode !== 'NO_API_KEY') {
        state.tutorNotice = `Offline fallback reply shown: ${result.fallbackReason}`;
      }
      state.tutorMessages.push({
        role: 'ai',
        label: `EduRescue Tutor · ${state.tutorMode} Mode`,
        text: result.reply,
        source: result.source || 'fallback',
        model: result.model || '',
      });
    } catch (error) {
      state.tutorNotice = error.message || 'Tutor request failed.';
      console.error('Tutor request failed.', error);
    } finally {
      state.tutorBusy = false;
      render();
    }
  }

  function openExplainerTopic(subject, topic, difficulty) {
    state.app.subject = subject;
    state.app.topic = topic;
    state.app.difficulty = difficulty;
    state.explanation = getInitialExplanation();
    state.activeTab = 'ai-explainer';
    saveState();
    navigate('dashboard', 'ai-explainer');
  }

  function openQuizTopic(subject, topic, difficulty) {
    Object.assign(state.quiz, {
      subject,
      topic,
      difficulty,
      questions: getInitialQuiz(subject, 5),
      answers: new Array(5).fill(null),
      current: 0,
      submitted: false,
      source: 'fallback',
      notice: '',
    });
    state.app.subject = subject;
    state.app.topic = topic;
    state.app.difficulty = difficulty;
    saveState();
    navigate('dashboard', 'practice-quiz');
  }

  function setDifficulty(level) {
    if (!['Beginner', 'Intermediate', 'Advanced'].includes(level)) return;
    state.app.difficulty = level;
    state.quiz.difficulty = level;
    saveState();
    render();
  }

  function handleClick(event) {
    const button = event.target.closest('[data-action]');
    if (!button) return;
    const action = button.dataset.action;

    if (action === 'navigate') {
      event.preventDefault();
      navigate(button.dataset.target, button.dataset.tab);
    } else if (action === 'feature') {
      navigate('dashboard', button.dataset.tab);
    } else if (action === 'select-tab') {
      state.activeTab = button.dataset.tab;
      render();
    } else if (action === 'open-modal') {
      state.modal = button.dataset.modal;
      state.signinFeedback = '';
      state.contactFeedback = '';
      renderModals();
    } else if (action === 'close-modal') {
      const backdrop = modalRoot.firstElementChild;
      if (button === backdrop && event.target.closest('[data-modal-panel]')) return;
      state.modal = '';
      renderModals();
    } else if (action === 'toggle-mobile') {
      document.body.classList.toggle('mobile-menu-open');
      render();
    } else if (action === 'quick-topic') {
      state.app.subject = button.dataset.subject;
      state.app.topic = button.dataset.topic;
      saveState();
      render();
    } else if (action === 'set-difficulty' || action === 'quiz-difficulty') {
      setDifficulty(button.dataset.level);
    } else if (action === 'result-tab') {
      state.activeResultTab = button.dataset.tab;
      render();
    } else if (action === 'open-quiz') {
      openQuizTopic(state.app.subject, state.app.topic, state.app.difficulty);
    } else if (action === 'inline-answer') {
      state.inlineAnswers[state.inlineQuestionIndex] = Number(button.dataset.answer);
      render();
    } else if (action === 'inline-prev') {
      state.inlineQuestionIndex = Math.max(0, state.inlineQuestionIndex - 1);
      render();
    } else if (action === 'inline-next') {
      state.inlineQuestionIndex = Math.min(state.inlineQuestions.length - 1, state.inlineQuestionIndex + 1);
      render();
    } else if (action === 'inline-submit') {
      submitInlineQuiz();
    } else if (action === 'inline-retake') {
      state.inlineAnswers = new Array(state.inlineQuestions.length).fill(null);
      state.inlineQuestionIndex = 0;
      state.inlineSubmitted = false;
      state.inlineScore = null;
      render();
    } else if (action === 'toggle-sprint') {
      const index = Number(button.dataset.index);
      if (state.app.thirtyMinPlan[index]) state.app.thirtyMinPlan[index].done = button.checked;
      saveState();
      render();
    } else if (action === 'toggle-weekly') {
      const blocks = state.app.weeklySchedule[state.plannerDay] || [];
      const index = Number(button.dataset.index);
      if (blocks[index]) blocks[index].done = button.checked;
      saveState();
      render();
    } else if (action === 'planner-day') {
      state.plannerDay = button.dataset.day;
      render();
    } else if (action === 'auto-schedule') {
      autoScheduleWeek();
    } else if (action === 'quiz-answer') {
      state.quiz.answers[state.quiz.current] = Number(button.dataset.answer);
      render();
    } else if (action === 'quiz-prev') {
      state.quiz.current = Math.max(0, state.quiz.current - 1);
      render();
    } else if (action === 'quiz-next') {
      state.quiz.current = Math.min(state.quiz.questions.length - 1, state.quiz.current + 1);
      render();
    } else if (action === 'quiz-submit') {
      submitQuiz();
    } else if (action === 'quiz-retake') {
      state.quiz.answers = new Array(state.quiz.questions.length).fill(null);
      state.quiz.current = 0;
      state.quiz.submitted = false;
      state.quiz.seconds = 0;
      render();
    } else if (action === 'tutor-mode') {
      state.tutorMode = button.dataset.mode;
      render();
    } else if (action === 'tutor-reset') {
      state.tutorMessages = [{ role: 'ai', label: 'EduRescue Tutor', text: `Thread reset. Ask about ${state.app.topic} to begin.`, source: 'fallback' }];
      state.tutorNotice = '';
      render();
    } else if (action === 'tutor-prompt') {
      sendTutorMessage(button.dataset.prompt);
    } else if (action === 'reset-data') {
      if (window.confirm('Reset saved study progress to the original demo data?')) {
        state.app = defaultState();
        state.explanation = getInitialExplanation();
        state.inlineQuestions = getInitialQuiz(state.app.subject, 5);
        state.inlineAnswers = new Array(state.inlineQuestions.length).fill(null);
        state.quiz = { subject: state.app.subject, topic: state.app.topic, difficulty: state.app.difficulty, count: 5, questions: getInitialQuiz(state.app.subject, 5), answers: new Array(5).fill(null), current: 0, submitted: false, seconds: 0, source: 'fallback', model: '', notice: '', busy: false };
        saveState();
        render();
      }
    } else if (action === 'open-explainer-topic') {
      openExplainerTopic(button.dataset.subject, button.dataset.topic, button.dataset.difficulty);
    } else if (action === 'open-quiz-topic') {
      openQuizTopic(button.dataset.subject, button.dataset.topic, button.dataset.difficulty);
    } else if (action === 'refresh-health') {
      refreshHealth();
    }
  }

  function autoScheduleWeek() {
    const dayIds = data.PLANNER_DAYS.map((day) => day.id);
    const pending = [];
    const next = {};
    for (const dayId of dayIds) {
      const blocks = state.app.weeklySchedule[dayId] || [];
      next[dayId] = blocks.filter((block) => block.done);
      blocks.filter((block) => !block.done).forEach((block) => pending.push(block));
    }
    pending.forEach((block, index) => {
      const dayId = dayIds[index % dayIds.length];
      next[dayId].push(block);
    });
    state.app.weeklySchedule = next;
    saveState();
    showToast(`Balanced ${pending.length} pending study blocks across the week.`);
    render();
  }

  function handleSubmit(event) {
    const form = event.target;
    const formType = form.dataset.form;
    if (!formType) return;
    event.preventDefault();
    if (formType === 'generate-all') {
      generateAll(form);
    } else if (formType === 'quiz-generate') {
      generateQuiz(form);
    } else if (formType === 'planner-generate') {
      generatePlanner(form);
    } else if (formType === 'add-block') {
      const values = new FormData(form);
      const title = String(values.get('title') || '').trim();
      if (!title) return;
      const dayBlocks = state.app.weeklySchedule[state.plannerDay] || [];
      dayBlocks.push({
        id: `blk-${Date.now()}`,
        time: '21:00 – 21:30',
        duration: '30 min',
        subject: String(values.get('subject') || state.app.subject),
        title,
        desc: 'Custom study block added to your personalized timeline.',
        done: false,
      });
      state.app.weeklySchedule[state.plannerDay] = dayBlocks;
      saveState();
      render();
    } else if (formType === 'tutor') {
      const input = form.elements.message;
      const message = input.value;
      input.value = '';
      sendTutorMessage(message);
    } else if (formType === 'signin') {
      const email = String(new FormData(form).get('email') || '');
      const displayName = email.split('@')[0] || 'Student';
      state.app.userName = displayName.charAt(0).toUpperCase() + displayName.slice(1);
      saveState();
      state.signinFeedback = `Welcome, ${state.app.userName}. Your name is saved on this device.`;
      const feedback = modalRoot.querySelector('#signin-feedback');
      if (feedback) feedback.textContent = state.signinFeedback;
      modalRoot.querySelectorAll('[data-form="signin"]').forEach((signinForm) => {
        signinForm.elements.password.value = '';
      });
      document.querySelectorAll('header [data-modal="signin"]').forEach((button) => {
        button.textContent = state.app.userName;
      });
    } else if (formType === 'contact') {
      state.contactFeedback = 'Feedback is shown here only; this project has no contact-service backend yet.';
      const feedback = modalRoot.querySelector('#contact-feedback');
      if (feedback) feedback.textContent = state.contactFeedback;
    }
  }

  function handleChange(event) {
    const target = event.target;
    if (target.id === 'tutor-subject') {
      state.app.subject = target.value;
      saveState();
      render();
      return;
    }
    if (target.dataset.action === 'toggle-sprint') {
      const index = Number(target.dataset.index);
      if (state.app.thirtyMinPlan[index]) state.app.thirtyMinPlan[index].done = target.checked;
      saveState();
      render();
      return;
    }
    if (target.dataset.action === 'toggle-weekly') {
      const blocks = state.app.weeklySchedule[state.plannerDay] || [];
      const index = Number(target.dataset.index);
      if (blocks[index]) blocks[index].done = target.checked;
      saveState();
      render();
    }
  }

  async function refreshHealth() {
    state.serverHealth = await ai.checkServerHealth();
    const configured = Boolean(state.serverHealth.configured);
    document.querySelectorAll('[data-health-label]').forEach((label) => {
      if (label.dataset.healthLabel === 'mobile') {
        label.textContent = `AI Engine (${configured ? 'Gemini Live' : 'Offline Fallback'})`;
      } else {
        label.textContent = configured ? 'Gemini Live' : label.dataset.healthLabel === 'dashboard' ? 'Offline Mode' : 'Offline Fallback';
      }
    });
    document.querySelectorAll('[data-health-indicator]').forEach((indicator) => {
      indicator.classList.toggle('bg-success', configured);
      indicator.classList.toggle('bg-electric-blue', !configured);
    });
    if (state.modal === 'status') renderModals();
  }

  function attachEvents() {
    document.addEventListener('click', handleClick);
    document.addEventListener('submit', handleSubmit);
    document.addEventListener('change', handleChange);
    document.addEventListener('keydown', (event) => {
      if (event.key === 'Escape' && state.modal) {
        state.modal = '';
        renderModals();
      }
    });
    window.setInterval(() => {
      if (state.activeTab === 'practice-quiz' && !state.quiz.submitted && !state.quiz.busy) {
        state.quiz.seconds += 1;
        const timer = document.getElementById('quiz-timer');
        if (timer) timer.textContent = formatTime(state.quiz.seconds);
      }
    }, 1000);
  }

  attachEvents();
  render();
  refreshHealth();
})();
