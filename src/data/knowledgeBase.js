/**
 * Shared academic knowledge base, 5-question MCQ banks, and initial planner schedules
 * Preserved from Google Stitch prototypes and expanded to meet PRD.md 5-MCQ MVP scope.
 */
(function (global) {
  const SUBJECTS = [
    'Computer Science',
    'Mathematics',
    'Physics',
    'Biology',
    'Chemistry',
  ];

  const QUICK_TOPICS = [
    { subject: 'Computer Science', topic: 'Recursion & Memoization', label: 'Recursion & Memoization' },
    { subject: 'Mathematics', topic: 'Eigenvalues & Eigenvectors', label: 'Eigenvalues & Eigenvectors' },
    { subject: 'Physics', topic: 'Quantum Entanglement', label: 'Quantum Entanglement' },
    { subject: 'Biology', topic: 'CRISPR-Cas9 Gene Editing', label: 'CRISPR-Cas9' },
    { subject: 'Chemistry', topic: 'Chemical Equilibrium', label: 'Chemical Equilibrium' },
  ];

  const KNOWLEDGE_BASE = {
    'Computer Science': {
      defaultTopic: 'Recursion & Memoization',
      simple:
        "Recursion solves a complex problem by breaking it into smaller, identical sub-problems until it reaches a stopping point called the base case. Memoization caches each sub-problem's answer in memory so repeated work is eliminated.",
      steps: [
        'Identify the smallest trivial input where the answer is known immediately (the base case).',
        'Express the general problem in terms of one or more smaller sub-problems of the same structure.',
        'Trace the call stack unwinding from the base case back up to the original call.',
        'Add a dictionary/array cache (memo) to store solved sub-problems before returning.',
      ],
      definitions: [
        ['Base Case', 'The stopping condition that prevents infinite recursive calls.'],
        ['Call Stack', 'The LIFO memory structure tracking active function frames waiting to return.'],
        ['Memoization', 'Top-down caching of computed sub-problem results for O(1) lookup.'],
      ],
      example:
        "Imagine asking someone in a movie theater row which row they are in. Each person asks the person in front until Row 1 (base case), then adds 1 on the way back. Writing your row on a sticky note so others don't re-ask is memoization.",
      takeaways: [
        'Always define and test the base case before writing the recursive call.',
        'Memoization reduces overlapping sub-problem trees from exponential O(2^n) to linear O(n).',
      ],
      examTip:
        'Check both termination (base case reached on every branch) and space complexity (stack depth + cache size).',
      quiz: [
        {
          q: 'What is the primary role of a base case in a recursive function?',
          options: [
            'To allocate extra heap memory',
            'To terminate recursion and prevent stack overflow',
            'To sort the input array automatically',
            'To bypass the call stack',
          ],
          answer: 1,
          why: 'A base case provides the stopping condition so recursion unwinds safely.',
        },
        {
          q: 'What problem does memoization specifically solve in recursion?',
          options: [
            'Syntax errors in loops',
            'Recomputing identical overlapping sub-problems',
            'Network latency',
            'Missing return types',
          ],
          answer: 1,
          why: 'Memoization caches results of sub-problems for O(1) reuse.',
        },
        {
          q: 'Which data structure does the runtime use to track active recursive calls?',
          options: ['Queue', 'Hash Set', 'Call Stack', 'Binary Heap'],
          answer: 2,
          why: 'Each function invocation pushes a frame onto the LIFO call stack.',
        },
        {
          q: 'Adding memoization to a naive recursive Fibonacci function improves time complexity from O(2^n) to:',
          options: ['O(n)', 'O(n^2)', 'O(log n)', 'O(1)'],
          answer: 0,
          why: 'Each state from 0 to n is computed at most once.',
        },
        {
          q: 'What happens if a recursive function lacks an achievable base case?',
          options: [
            'It compiles into a faster while-loop',
            'It returns undefined immediately',
            'It triggers infinite recursion and a stack overflow error',
            'It clears the memoization table',
          ],
          answer: 2,
          why: 'Without a reachable base case, stack frames keep piling up until call stack memory is exhausted.',
        },
      ],
    },
    Mathematics: {
      defaultTopic: 'Eigenvalues & Eigenvectors',
      simple:
        'An eigenvector of a linear transformation is a special non-zero vector that only gets stretched or squished—never rotated off its span—when the matrix is applied. The eigenvalue is the exact scaling factor.',
      steps: [
        'Start with the eigenvalue equation Av = λv, meaning matrix A only scales vector v.',
        'Rewrite it as (A - λI)v = 0 so non-zero solutions exist only when the matrix is singular.',
        'Solve the characteristic polynomial det(A - λI) = 0 to find each scalar eigenvalue λ.',
        'Substitute each λ back into (A - λI)v = 0 to solve for the corresponding eigenvector directions.',
      ],
      definitions: [
        ['Eigenvector', 'A non-zero vector v whose direction stays invariant under matrix A (Av = λv).'],
        ['Eigenvalue (λ)', 'The scalar factor by which the eigenvector is scaled.'],
        ['Characteristic Equation', 'det(A - λI) = 0, used to solve for all eigenvalues.'],
      ],
      example:
        'Think of stretching a rubber sheet horizontally by 2x and vertically by 0.5x. Vectors pointing purely horizontally or vertically keep their exact direction—those are your eigenvectors, with eigenvalues 2 and 0.5.',
      takeaways: [
        'Eigenvectors reveal the natural axes along which a transformation acts cleanly.',
        'Used everywhere from Google PageRank to Principal Component Analysis (PCA).',
      ],
      examTip:
        'Remember: eigenvalues can be zero, negative, or complex, but eigenvectors must always be non-zero.',
      quiz: [
        {
          q: 'Which equation defines an eigenvector v and eigenvalue λ for matrix A?',
          options: ['Av = v + λ', 'Av = λv', 'A + v = λ', 'det(v) = λA'],
          answer: 1,
          why: 'Multiplying A by an eigenvector only scales it by λ.',
        },
        {
          q: 'What happens geometrically to an eigenvector when multiplied by its matrix?',
          options: [
            'It rotates 90 degrees',
            'It collapses to zero',
            'It stays on the same line (scaled by λ)',
            'It becomes orthogonal to itself',
          ],
          answer: 2,
          why: 'Its direction remains invariant along its span.',
        },
        {
          q: 'Which equation is solved to find the eigenvalues of matrix A?',
          options: ['det(A - λI) = 0', 'A^T A = I', 'trace(A) = 1', 'Av = 0'],
          answer: 0,
          why: 'Non-trivial solutions to (A - λI)v = 0 require a zero determinant.',
        },
        {
          q: 'Can the zero vector ever be considered an eigenvector?',
          options: ['Yes, always', 'Only for 2x2 matrices', 'No, eigenvectors must be non-zero', 'Only when λ = 1'],
          answer: 2,
          why: 'By definition, eigenvectors must be non-zero so direction is well-defined.',
        },
        {
          q: 'If a matrix has an eigenvalue λ = 0, what does that imply about the matrix?',
          options: [
            'The matrix is the identity matrix',
            'The matrix is singular (non-invertible, det(A) = 0)',
            'All entries of the matrix are zero',
            'The matrix has no eigenvectors',
          ],
          answer: 1,
          why: 'Av = 0v = 0 for a non-zero v means A has a non-trivial nullspace, so det(A) = 0.',
        },
      ],
    },
    Physics: {
      defaultTopic: 'Quantum Entanglement',
      simple:
        'Quantum entanglement links two or more particles into a single shared quantum state so that measuring a property of one instantly determines the corresponding property of the other, regardless of distance.',
      steps: [
        'Prepare two quantum particles in a joint non-separable Bell state rather than independent states.',
        'Separate the particles spatially without disturbing or measuring either one.',
        'Measure one particle, projecting the shared wavefunction onto a definite outcome.',
        'Observe the perfectly correlated outcome on the partner particle while noting no FTL signal is sent.',
      ],
      definitions: [
        ['Entangled State', 'A combined quantum state that cannot be factored into independent single-particle states.'],
        ['Superposition', 'A system existing in a linear combination of multiple basis states until measured.'],
        ['Bell Inequality', 'A mathematical test proving quantum correlations exceed classical local hidden-variable limits.'],
      ],
      example:
        'Imagine a pair of magic shoes placed in two identical boxes sent to opposite cities. The moment you open your box and see a left shoe, you instantaneously know the other box holds the right shoe—except in quantum mechanics, neither shoe had a fixed handedness until observed.',
      takeaways: [
        'Entanglement creates instant state correlation, not faster-than-light messaging.',
        'Forms the backbone of quantum key distribution and quantum computing gates.',
      ],
      examTip:
        'Always emphasize the No-Communication Theorem: correlation is instantaneous, but information transfer still needs a classical channel.',
      quiz: [
        {
          q: 'Does quantum entanglement allow faster-than-light communication?',
          options: [
            'Yes, via binary pulses',
            'No, measurement outcomes remain random without a classical channel',
            'Only in a vacuum',
            'Yes, for photons only',
          ],
          answer: 1,
          why: 'No usable signal can be transmitted without classical comparison.',
        },
        {
          q: 'What defines an entangled two-particle state mathematically?',
          options: [
            'It cannot be written as a simple product of individual states',
            'Both particles have zero mass',
            'Its energy is infinite',
            'The particles must touch',
          ],
          answer: 0,
          why: 'Entangled states are non-separable joint wavefunctions.',
        },
        {
          q: "What did Bell's theorem and experiments demonstrate?",
          options: [
            'Gravity is quantized',
            'Classical local hidden variables cannot explain quantum correlations',
            'Electrons are classical spheres',
            'Light has no momentum',
          ],
          answer: 1,
          why: 'Experimental violations of Bell inequalities rule out local realism.',
        },
        {
          q: 'Which technology directly relies on entanglement?',
          options: ['Steam turbines', 'Quantum Key Distribution (QKD)', 'Internal combustion', 'AM Radio'],
          answer: 1,
          why: 'QKD protocols detect eavesdropping via entangled photon correlations.',
        },
        {
          q: 'Once one particle of an entangled Bell pair is measured, what happens to the shared state?',
          options: [
            'Both particles vanish',
            'The joint state collapses consistently for both particles',
            'The second particle reverses its spin randomly',
            'Entanglement strength doubles',
          ],
          answer: 1,
          why: 'Measuring one subsystem projects the joint state onto a definite correlated outcome.',
        },
      ],
    },
    Biology: {
      defaultTopic: 'CRISPR-Cas9 Gene Editing',
      simple:
        'CRISPR-Cas9 is a programmable molecular scissors system adapted from bacterial immune defenses. A short guide RNA leads the Cas9 enzyme to an exact DNA sequence so scientists can cut, disable, or edit a target gene.',
      steps: [
        'Design a 20-nucleotide guide RNA (gRNA) complementary to the target DNA sequence.',
        'Bind the gRNA to the Cas9 endonuclease to form an active search complex.',
        'Scan DNA for a required PAM motif (such as NGG) and verify RNA-DNA base pairing.',
        'Cleave both DNA strands so the cell repairs the break via NHEJ (knockout) or HDR (precise edit).',
      ],
      definitions: [
        ['Guide RNA (gRNA)', 'A custom 20-nucleotide RNA sequence that directs Cas9 to the matching DNA target.'],
        ['Cas9 Endonuclease', 'The protein enzyme that creates a double-strand break at the target DNA site.'],
        ['PAM Sequence', 'A short DNA motif (like NGG) required right next to the target for Cas9 to bind.'],
      ],
      example:
        "Think of CRISPR-Cas9 like 'Find & Replace' in a word processor: the guide RNA is your search query, Cas9 is the cursor that cuts out the typo, and the cell's DNA repair machinery pastes in the corrected text.",
      takeaways: [
        'Precision targeting depends on both the guide RNA match and an adjacent PAM sequence.',
        'Cells repair the cut via NHEJ (gene knockout) or HDR (precise gene insertion).',
      ],
      examTip:
        'Distinguish NHEJ (fast, error-prone, creates knockouts) from HDR (requires a donor template for precise edits).',
      quiz: [
        {
          q: 'Which molecule guides Cas9 to the exact target DNA sequence?',
          options: ['Transfer RNA', 'Guide RNA (gRNA)', 'Ribosomal protein', 'ATP synthase'],
          answer: 1,
          why: 'The 20-nt spacer in gRNA hybridizes with the target DNA.',
        },
        {
          q: 'What must be adjacent to the DNA target for Cas9 to cut?',
          options: ['A PAM sequence', 'A lipid bilayer', 'A start codon only', 'A methylated histone'],
          answer: 0,
          why: 'Cas9 requires a Protospacer Adjacent Motif (e.g., NGG) to bind.',
        },
        {
          q: 'Where was the CRISPR-Cas9 system originally discovered?',
          options: [
            'Human liver cells',
            'Bacterial adaptive immune systems',
            'Deep-sea vents',
            'Plant chloroplasts',
          ],
          answer: 1,
          why: 'Bacteria use CRISPR to defend against invading bacteriophages.',
        },
        {
          q: 'Which repair pathway is used to insert a specific new DNA template?',
          options: ['Glycolysis', 'Homology-Directed Repair (HDR)', 'Osmosis', 'Mitosis'],
          answer: 1,
          why: 'HDR uses a donor template to perform precise edits.',
        },
        {
          q: 'What type of DNA break does standard Cas9 create at the target site?',
          options: [
            'Single-strand RNA nick',
            'Double-strand DNA break (DSB)',
            'Peptide bond cleavage',
            'Methylation removal',
          ],
          answer: 1,
          why: 'Cas9 uses its HNH and RuvC nuclease domains to cut both DNA strands.',
        },
      ],
    },
    Chemistry: {
      defaultTopic: 'Chemical Equilibrium',
      simple:
        'Chemical equilibrium is a dynamic balance where the forward reaction rate equals the reverse reaction rate. Both reactions keep happening continuously, so reactant and product concentrations stay constant over time.',
      steps: [
        'Start with reactants combining at a high forward rate while products begin forming.',
        'Observe the reverse reaction accelerating as product concentration builds up.',
        'Reach dynamic equilibrium when forward rate equals reverse rate and net concentrations stabilize.',
        "Apply Le Chatelier's Principle to predict shifts when concentration, pressure, or temperature changes.",
      ],
      definitions: [
        ['Dynamic Equilibrium', 'A state where forward and reverse rates are equal, yielding constant macroscopic concentrations.'],
        ['Equilibrium Constant (K)', 'The ratio of product to reactant concentrations at equilibrium, dependent only on temperature.'],
        ["Le Chatelier's Principle", 'A system at equilibrium shifts to counteract any imposed change in concentration, pressure, or temperature.'],
      ],
      example:
        'Picture a busy escalator where 10 people walk up per minute and 10 people ride down per minute. People are constantly moving, yet the number of people on each floor stays unchanged.',
      takeaways: [
        'Equal rates do NOT mean equal concentrations of reactants and products.',
        'Catalysts speed up reaching equilibrium without shifting the equilibrium constant K.',
      ],
      examTip:
        'Pure solids and pure liquids are omitted from the equilibrium constant expression K.',
      quiz: [
        {
          q: 'At chemical equilibrium, what is true about the forward and reverse reaction rates?',
          options: [
            'Both rates drop to zero',
            'Forward rate equals reverse rate',
            'Forward rate is twice the reverse rate',
            'Reverse rate stops',
          ],
          answer: 1,
          why: 'Dynamic equilibrium means equal opposing rates.',
        },
        {
          q: 'Adding a catalyst to a system at equilibrium will:',
          options: [
            'Increase K',
            'Shift equilibrium toward products',
            'Reach equilibrium faster without changing K',
            'Stop the reverse reaction',
          ],
          answer: 2,
          why: 'Catalysts lower activation energy equally for both directions.',
        },
        {
          q: 'Which factor actually changes the numerical value of the equilibrium constant K?',
          options: ['Temperature', 'Adding a catalyst', 'Changing initial concentration', 'Changing container volume'],
          answer: 0,
          why: 'K is strictly temperature-dependent.',
        },
        {
          q: "According to Le Chatelier's Principle, adding more reactant causes the system to:",
          options: ['Shift toward products', 'Shift toward reactants', 'Freeze', 'Lower temperature to 0 K'],
          answer: 0,
          why: 'The system consumes added reactant by shifting right.',
        },
        {
          q: 'Which statement is true about concentrations at chemical equilibrium?',
          options: [
            '[Reactants] must always equal [Products]',
            'Concentrations remain constant over time, though not necessarily equal',
            'Reactant concentration drops to zero',
            'Product concentration becomes infinite',
          ],
          answer: 1,
          why: 'Equal forward and reverse rates keep concentrations steady, regardless of their ratio.',
        },
      ],
    },
  };

  const PLANNER_DAYS = [
    { id: 'mon', label: 'Mon', date: 'Dec 15', today: true },
    { id: 'tue', label: 'Tue', date: 'Dec 16', today: false },
    { id: 'wed', label: 'Wed', date: 'Dec 17', today: false },
    { id: 'thu', label: 'Thu', date: 'Dec 18', today: false },
    { id: 'fri', label: 'Fri', date: 'Dec 19', today: false },
    { id: 'sat', label: 'Sat', date: 'Dec 20', today: false },
    { id: 'sun', label: 'Sun', date: 'Dec 21', today: false },
  ];

  const INITIAL_WEEKLY_SCHEDULE = {
    mon: [
      {
        id: 'mon-1',
        time: '09:00 – 09:30',
        duration: '30 min',
        subject: 'Computer Science',
        title: 'Recursion & Memoization Deep Dive',
        desc: 'Review call-stack intuition and solve 2 tree-recursion exercises.',
        done: true,
      },
      {
        id: 'mon-2',
        time: '14:00 – 14:30',
        duration: '30 min',
        subject: 'Mathematics',
        title: 'Eigenvalues & Characteristic Equations',
        desc: 'Work through 3x3 determinant problems and geometric intuition.',
        done: true,
      },
      {
        id: 'mon-3',
        time: '17:30 – 18:00',
        duration: '30 min',
        subject: 'Computer Science',
        title: 'Smart MCQ Active Recall Sprint',
        desc: 'Complete 5-question diagnostic quiz without notes.',
        done: false,
      },
      {
        id: 'mon-4',
        time: '20:00 – 20:30',
        duration: '30 min',
        subject: 'Physics',
        title: 'Quantum Entanglement Summary',
        desc: 'Map Bell inequality definitions to real-world analogies.',
        done: false,
      },
    ],
    tue: [
      {
        id: 'tue-1',
        time: '09:30 – 10:00',
        duration: '30 min',
        subject: 'Mathematics',
        title: 'Diagonalization Practice',
        desc: 'Verify Av = λv on two symmetric matrices.',
        done: false,
      },
      {
        id: 'tue-2',
        time: '16:00 – 16:30',
        duration: '30 min',
        subject: 'Computer Science',
        title: 'Dynamic Programming Tabulation',
        desc: 'Convert memoized recursion into bottom-up DP tables.',
        done: false,
      },
    ],
    wed: [
      {
        id: 'wed-1',
        time: '10:00 – 10:30',
        duration: '30 min',
        subject: 'Biology',
        title: 'CRISPR-Cas9 Mechanism Review',
        desc: 'Trace gRNA binding and PAM sequence recognition.',
        done: false,
      },
      {
        id: 'wed-2',
        time: '18:00 – 18:30',
        duration: '30 min',
        subject: 'Chemistry',
        title: "Le Chatelier's Principle Drills",
        desc: 'Predict equilibrium shifts under pressure and temperature changes.',
        done: false,
      },
    ],
    thu: [
      {
        id: 'thu-1',
        time: '09:00 – 09:30',
        duration: '30 min',
        subject: 'Computer Science',
        title: 'Graph Traversal (BFS vs DFS)',
        desc: 'Compare queue vs stack memory footprints on dense graphs.',
        done: false,
      },
    ],
    fri: [
      {
        id: 'fri-1',
        time: '11:00 – 11:30',
        duration: '30 min',
        subject: 'Mathematics',
        title: 'Timed Linear Algebra Mock Quiz',
        desc: 'Score 85%+ across 5 mixed eigenvalue questions.',
        done: false,
      },
    ],
    sat: [
      {
        id: 'sat-1',
        time: '10:30 – 11:00',
        duration: '30 min',
        subject: 'Computer Science',
        title: 'Weekly Synthesis & Flashcards',
        desc: 'Consolidate missed MCQ concepts from Monday–Friday.',
        done: false,
      },
    ],
    sun: [
      {
        id: 'sun-1',
        time: '16:00 – 16:30',
        duration: '30 min',
        subject: 'All Subjects',
        title: 'Light Review & Next-Week Plan',
        desc: 'Preview upcoming midterm topics and reset weekly targets.',
        done: false,
      },
    ],
  };

  function buildThirtyMinuteBlocks(topic, subject, difficulty) {
    const cleanTopic = (topic || subject || 'Core Concepts').trim();
    const level = (difficulty || 'Intermediate').toLowerCase();
    return [
      {
        id: 'sprint-1',
        time: '00 – 08 min',
        duration: '8 min',
        title: 'Core Intuition & Mental Model',
        desc: `Read the simplified breakdown of ${cleanTopic} and write a 2-sentence summary in your own words.`,
        done: false,
      },
      {
        id: 'sprint-2',
        time: '08 – 16 min',
        duration: '8 min',
        title: 'Definitions & Real-Life Mapping',
        desc: 'Review the 3 key terms and trace how the real-life analogy maps to the formal concept.',
        done: false,
      },
      {
        id: 'sprint-3',
        time: '16 – 24 min',
        duration: '8 min',
        title: 'Active Recall 5-MCQ Sprint',
        desc: 'Complete all 5 Practice Quiz questions without notes, then review any missed concepts.',
        done: false,
      },
      {
        id: 'sprint-4',
        time: '24 – 30 min',
        duration: '6 min',
        title: 'Edge Cases & Consolidation',
        desc: `Test one ${level} edge case for ${cleanTopic} and lock in the key takeaways.`,
        done: false,
      },
    ];
  }

  global.EduRescueData = {
    SUBJECTS,
    QUICK_TOPICS,
    KNOWLEDGE_BASE,
    PLANNER_DAYS,
    INITIAL_WEEKLY_SCHEDULE,
    buildThirtyMinuteBlocks,
  };
})(window);
