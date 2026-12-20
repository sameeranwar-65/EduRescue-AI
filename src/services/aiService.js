/**
 * Frontend AI Service Client — Communicates strictly with EduRescue AI's secure
 * server-side Gemini proxy (/api/*). Never holds or sends API keys in browser code.
 * Falls back cleanly to offline demo content if the server has no key, hits rate limits,
 * or encounters model/network issues.
 */
(function (global) {
  const REQUEST_TIMEOUT_MS = 25000;

  async function postServerAPI(path, body) {
    const controller = new AbortController();
    const timeoutId = setTimeout(() => controller.abort(), REQUEST_TIMEOUT_MS);

    try {
      const response = await fetch(path, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(body),
        signal: controller.signal,
      });

      const data = await response.json().catch(() => ({}));
      if (!response.ok) {
        const err = new Error(data.error || `Server returned ${response.status}`);
        err.status = response.status;
        err.code = data.code || 'API_ERROR';
        throw err;
      }
      return data;
    } catch (err) {
      if (err.name === 'AbortError') {
        const timeoutErr = new Error('AI request timed out. Showing offline fallback.');
        timeoutErr.code = 'TIMEOUT';
        throw timeoutErr;
      }
      throw err;
    } finally {
      clearTimeout(timeoutId);
    }
  }

  async function checkServerHealth() {
    try {
      const resp = await fetch('/api/health', { cache: 'no-store' });
      if (!resp.ok) {
        return { ok: false, configured: false, model: 'gemini-2.5-flash', mode: 'fallback' };
      }
      return await resp.json();
    } catch {
      return { ok: false, configured: false, model: 'gemini-2.5-flash', mode: 'fallback' };
    }
  }

  function buildLocalExplanation({ subject, topic, difficulty, fallbackReason, errorCode }) {
    const { KNOWLEDGE_BASE } = global.EduRescueData;
    const base = KNOWLEDGE_BASE[subject] || KNOWLEDGE_BASE['Computer Science'];
    const cleanTopic = (topic || base.defaultTopic).trim();
    const isCustom =
      cleanTopic.toLowerCase() !== base.defaultTopic.toLowerCase();

    const depthNote =
      difficulty === 'Beginner'
        ? ' (Explained from first principles in simple language.)'
        : difficulty === 'Advanced'
        ? ' (Includes asymptotic, formal, and edge-case rigor.)'
        : '';

    if (!isCustom) {
      return {
        topic: cleanTopic,
        subject,
        difficulty,
        summary: base.simple + depthNote,
        steps: base.steps || [],
        definitions: base.definitions,
        example: base.example,
        takeaways: base.takeaways,
        examTip: base.examTip,
        codeExample: null,
        source: 'fallback',
        fallbackReason: fallbackReason || null,
        errorCode: errorCode || null,
      };
    }

    return {
      topic: cleanTopic,
      subject,
      difficulty,
      summary: `${cleanTopic} in ${subject} focuses on how core principles interact systematically to solve real problems without ambiguity.${depthNote}`,
      steps: [
        `Step 1: Define the core goal and known inputs for ${cleanTopic}.`,
        `Step 2: Apply the fundamental ${subject} rule governing ${cleanTopic}.`,
        `Step 3: Walk through a concrete example and check boundary conditions.`,
        `Step 4: Summarize key formulas or patterns for quick exam recall.`,
      ],
      definitions: [
        [
          'Core Principle',
          `The foundational rule that governs how ${cleanTopic} behaves under standard conditions.`,
        ],
        [
          'Boundary Condition',
          `The edge case or constraint where ${cleanTopic} requires special handling.`,
        ],
        [
          'Practical Application',
          `How ${cleanTopic} translates from theory into exam problems and real systems.`,
        ],
      ],
      example: `Think of ${cleanTopic} like following a clear recipe in ${subject}: identify your inputs first, apply the core rule step by step, and verify your result against boundary cases.`,
      takeaways: [
        `Start ${cleanTopic} problems by writing down known variables and constraints.`,
        `Connect ${cleanTopic} back to foundational ${subject} rules when checking exam answers.`,
      ],
      examTip: `Double-check units, assumptions, and boundary conditions whenever ${cleanTopic} appears in a multi-step question.`,
      codeExample: null,
      source: 'fallback',
      fallbackReason: fallbackReason || null,
      errorCode: errorCode || null,
    };
  }

  function buildLocalQuiz({ subject, topic, difficulty, count = 5, fallbackReason, errorCode }) {
    const { KNOWLEDGE_BASE } = global.EduRescueData;
    const base = KNOWLEDGE_BASE[subject] || KNOWLEDGE_BASE['Computer Science'];
    const cleanTopic = (topic || base.defaultTopic).trim();
    const targetCount = count === 3 ? 3 : 5;

    return {
      topic: cleanTopic,
      subject,
      difficulty,
      questions: base.quiz.slice(0, targetCount).map((item, idx) => ({
        id: idx + 1,
        q: item.q,
        options: item.options,
        answer: item.answer,
        why: item.why,
      })),
      source: 'fallback',
      fallbackReason: fallbackReason || null,
      errorCode: errorCode || null,
    };
  }

  function buildLocalStudyPlan({ subject, topic, difficulty, dailyBudget = 30, fallbackReason, errorCode }) {
    const { buildThirtyMinuteBlocks } = global.EduRescueData;
    const cleanTopic = (topic || subject || 'Focused Study').trim();
    const budget = Number(dailyBudget) || 30;
    return {
      topic: cleanTopic,
      subject,
      difficulty,
      thirtyMinPlan: buildThirtyMinuteBlocks(cleanTopic, subject, difficulty),
      priorityBlock: {
        id: `local-sprint-${Date.now()}`,
        time: '08:00 – 08:30',
        duration: '30 min',
        subject: subject === 'All Subjects' ? 'Computer Science' : subject,
        title: `Priority Sprint: ${cleanTopic}`,
        desc: `Focused 30-minute study block aligned to your ${budget} min/day budget (${difficulty} level).`,
        done: false,
      },
      source: 'fallback',
      fallbackReason: fallbackReason || null,
      errorCode: errorCode || null,
    };
  }

  function buildLocalTutorReply({ subject, topic, mode, message, fallbackReason, errorCode }) {
    const q = (message || '').toLowerCase();
    let reply = '';
    if (/\b(code|program|script|implement|function|class)\b/.test(q)) {
      reply = 'I can only generate new programming code while the live Gemini API is available. Reconnect the live API and ask again with your preferred language, such as Python or JavaScript.';
    } else if (mode === 'Socratic') {
      reply = `Great question in ${subject}! Before I reveal the full answer about "${topic}", think about the smallest possible case—what happens right at the boundary condition?`;
    } else if (q.includes('analogy')) {
      reply = `Think of ${topic} in ${subject} like bookmarking solved steps on a sticky note: once you derive a piece once, you reuse it immediately instead of rebuilding from scratch.`;
    } else if (q.includes('trace') || q.includes('step')) {
      reply = `Step 1: Identify the base/stopping rule. Step 2: Break the main input into one smaller sub-problem. Step 3: Store or verify the intermediate result before combining back up.`;
    } else if (q.includes('test') || q.includes('quiz')) {
      reply = `Quick check on ${topic}: What happens if you skip the stopping condition or boundary check? Switch to Practice Quiz to test 5 full MCQs!`;
    } else {
      reply = `In ${subject}, breaking "${message}" around ${topic} becomes much clearer when you isolate the core rule first, check one concrete example, and then test edge cases.`;
    }

    return {
      reply,
      mode,
      source: 'fallback',
      fallbackReason: fallbackReason || null,
      errorCode: errorCode || null,
    };
  }

  async function generateTopicExplanation({ subject, topic, difficulty }) {
    const cleanTopic = (topic || '').trim();
    try {
      return await postServerAPI('/api/explain', {
        subject,
        topic: cleanTopic,
        difficulty,
      });
    } catch (err) {
      if (err.code === 'VALIDATION_ERROR') throw err;
      return buildLocalExplanation({
        subject,
        topic: cleanTopic,
        difficulty,
        fallbackReason: err.message,
        errorCode: err.code,
      });
    }
  }

  async function generateQuizQuestions({ subject, topic, difficulty, count = 5 }) {
    const cleanTopic = (topic || '').trim();
    const targetCount = Number(count) === 3 ? 3 : 5;
    try {
      return await postServerAPI('/api/mcq', {
        subject,
        topic: cleanTopic,
        difficulty,
        count: targetCount,
      });
    } catch (err) {
      if (err.code === 'VALIDATION_ERROR') throw err;
      return buildLocalQuiz({
        subject,
        topic: cleanTopic,
        difficulty,
        count: targetCount,
        fallbackReason: err.message,
        errorCode: err.code,
      });
    }
  }

  async function generateStudyPlan({ subject, topic, difficulty, dailyBudget = 30 }) {
    const cleanTopic = (topic || '').trim();
    try {
      return await postServerAPI('/api/plan', {
        subject,
        topic: cleanTopic,
        difficulty,
        dailyBudget,
      });
    } catch (err) {
      if (err.code === 'VALIDATION_ERROR') throw err;
      return buildLocalStudyPlan({
        subject,
        topic: cleanTopic,
        difficulty,
        dailyBudget,
        fallbackReason: err.message,
        errorCode: err.code,
      });
    }
  }

  async function generateTutorReply({ subject, topic, mode, message, history }) {
    try {
      return await postServerAPI('/api/tutor', {
        subject,
        topic,
        mode,
        message,
        history,
      });
    } catch (err) {
      if (err.code === 'VALIDATION_ERROR') throw err;
      return buildLocalTutorReply({
        subject,
        topic,
        mode,
        message,
        fallbackReason: err.message,
        errorCode: err.code,
      });
    }
  }

  global.EduRescueAI = {
    checkServerHealth,
    generateTopicExplanation,
    generateQuizQuestions,
    generateStudyPlan,
    generateTutorReply,
    buildLocalExplanation,
  };
})(window);
