const { GoogleGenAI } = require("@google/genai");

const getAIClient = () => {
  if (!process.env.GEMINI_API_KEY) return null;
  try {
    return new GoogleGenAI({
      apiKey: process.env.GEMINI_API_KEY,
    });
  } catch (err) {
    console.warn('[AI Service] Failed to initialize GoogleGenAI client:', err.message);
    return null;
  }
};

/**
 * Generate interview questions based on category, difficulty, experience, and resume data
 * Uses Gemini API with proper @google/genai SDK, falls back to randomized question bank
 */
const generateInterviewQuestions = async ({
  category,
  difficulty,
  experienceYears,
  totalQuestions = 5,
  resumeData = null,
}) => {
  const genAI = getAIClient();
  console.log("Category:", category);
  console.log("Difficulty:", difficulty);
  console.log("Gemini Client:", genAI ? "Connected" : "Not Connected");

  if (genAI) {
    try {
      // Use a randomization seed so questions are different every session
      const sessionSeed = Date.now() + Math.random().toString(36).substring(2);

      const prompt = `You are a Senior Technical Interviewer with 15+ years of experience conducting interviews at top tech companies.

TASK: Generate exactly ${totalQuestions} unique, high-quality interview questions.

INTERVIEW PARAMETERS:
- Technical Domain: ${category}
- Difficulty Level: ${difficulty}
- Candidate Experience: ${experienceYears} years
- Session ID (for variety): ${sessionSeed}
${resumeData ? `- Resume Context: Skills (${(resumeData.skills || []).join(', ')}), Experience (${JSON.stringify(resumeData.experience || [])})` : ''}

CRITICAL RULES:
1. ALL questions MUST be specifically about "${category}" — do NOT ask questions about unrelated topics.
2. Questions must be DIFFERENT from any common/default set — use the Session ID to ensure variety.
3. Match difficulty to "${difficulty}" level:
   - Easy: Fundamental concepts, basic syntax, simple use-cases
   - Medium: Intermediate patterns, real-world scenarios, trade-offs
   - Hard: Advanced internals, complex architecture, optimization problems
   - Expert: Deep system design, cutting-edge patterns, production-scale challenges
4. Match experience level of ${experienceYears} years — junior candidates get foundational questions, senior candidates get architectural/leadership questions.
5. Include a good MIX of question types: conceptual, coding, system-design, behavioral.
6. Each question must be self-contained and clearly worded.

TOPIC-SPECIFIC GUIDANCE:
${getCategoryGuidance(category)}

Respond ONLY with a valid JSON array of objects. No markdown, no backticks, no explanation. Each object must have:
- "questionId": unique string (e.g., "${category.toLowerCase().replace(/\s+/g, '-')}-${difficulty.toLowerCase()}-1")
- "type": one of ["conceptual", "coding", "system-design", "behavioral"]
- "questionText": the interview question string
- "codeSnippet": string (starter code template if type is "coding", otherwise empty string "")
- "hints": array of 2-3 hint strings
- "testCases": array of objects { "input": string, "expectedOutput": string, "isHidden": boolean } (only if type is "coding", otherwise empty array [])`;

      console.log("[AI Service] Sending prompt to Gemini for category:", category);

      const result = await genAI.models.generateContent({
        model: "gemini-2.0-flash",
        contents: prompt,
      });

      const text = result.text;
      const cleanJson = text.replace(/```json/g, '').replace(/```/g, '').trim();
      const parsed = JSON.parse(cleanJson);
      console.log("[AI Service] Generated", parsed.length, "questions via Gemini for", category);

      if (Array.isArray(parsed) && parsed.length > 0) {
        return parsed;
      }
    } catch (err) {
      console.error("========== GEMINI ERROR ==========");
      console.error("Message:", err.message);
      console.error("Status:", err.status);
      if (err.response?.data) {
        console.error("Response:", JSON.stringify(err.response.data).substring(0, 500));
      }
      console.error("==================================");
      console.warn("[AI Service] Using fallback questions for:", category);
    }
  }

  // Fallback: use expanded, randomized question bank
  return generateFallbackQuestions(category, difficulty, totalQuestions);
};

/**
 * Get category-specific guidance for the AI prompt
 */
function getCategoryGuidance(category) {
  const guidance = {
    'Frontend': 'Focus on HTML/CSS, JavaScript, browser APIs, React/Vue/Angular, accessibility, performance (Core Web Vitals), responsive design, state management, bundlers, and testing.',
    'Backend': 'Focus on server architecture, RESTful APIs, GraphQL, databases (SQL/NoSQL), authentication, caching, message queues, microservices, and Node.js/Express/Django/Spring.',
    'Full Stack': 'Cover both frontend and backend: API design, database modeling, deployment, CI/CD, full application architecture, and end-to-end development workflows.',
    'Python': 'Focus on Python-specific concepts: decorators, generators, context managers, GIL, asyncio, type hints, data structures, OOP in Python, testing (pytest), virtual environments, and popular frameworks (Django, Flask, FastAPI).',
    'Java': 'Focus on Java-specific concepts: JVM internals, garbage collection, multithreading, Spring Boot, design patterns, collections framework, streams API, generics, exception handling, and enterprise patterns.',
    'Machine Learning': 'Focus on ML algorithms, supervised/unsupervised learning, neural networks, feature engineering, model evaluation metrics, overfitting/underfitting, regularization, gradient descent, and ML system design.',
    'Data Science': 'Focus on statistics, data analysis, pandas/numpy, data visualization, hypothesis testing, A/B testing, SQL for analytics, ETL pipelines, and data storytelling.',
    'DevOps': 'Focus on CI/CD pipelines, Docker, Kubernetes, infrastructure as code (Terraform), monitoring (Prometheus/Grafana), logging, deployment strategies, and site reliability engineering.',
    'Cloud': 'Focus on AWS/Azure/GCP services, serverless architecture, cloud-native design, auto-scaling, load balancing, CDN, cloud security, cost optimization, and multi-cloud strategies.',
    'React': 'Focus specifically on React: hooks, component lifecycle, state management (Redux, Zustand, Context), React Router, Server Components, Suspense, performance optimization, testing (React Testing Library), and Next.js.',
    'NodeJS': 'Focus specifically on Node.js: event loop, streams, clustering, worker threads, Express.js middleware, error handling, package management, security best practices, and performance profiling.',
    'System Design': 'Focus on large-scale system design: distributed systems, database sharding, caching strategies, load balancing, CAP theorem, message queues, microservices vs monoliths, and real-world system architectures.',
    'HR': 'Focus on HR and people management: conflict resolution, team leadership, project management methodologies, stakeholder communication, hiring practices, and organizational culture.',
    'Behavioral': 'Focus on behavioral competencies: STAR method responses, leadership examples, conflict resolution, teamwork, adaptability, problem-solving under pressure, and career growth decisions.',
    'Custom Interview': 'Generate a balanced mix of technical and behavioral questions covering software engineering fundamentals, problem-solving, and professional skills.',
  };
  return guidance[category] || guidance['Custom Interview'];
}

/**
 * Evaluate candidate's answer for a single question
 */
const evaluateCandidateAnswer = async ({
  questionText,
  userAnswer,
  userCode,
  category,
  difficulty,
}) => {
  const genAI = getAIClient();

  if (genAI) {
    try {
      const prompt = `You are a Senior Technical Interviewer evaluating a candidate's answer.

Question: "${questionText}"
Candidate's Text Answer: "${userAnswer || 'No text answer provided'}"
Candidate's Code/Diagram: "${userCode || 'No code provided'}"
Category: ${category}
Difficulty: ${difficulty}

Evaluate thoroughly and respond ONLY with a valid JSON object (no markdown, no backticks):
{
  "score": number (0 to 100),
  "technicalScore": number (0 to 100),
  "communicationScore": number (0 to 100),
  "problemSolvingScore": number (0 to 100),
  "feedback": "string explaining strengths and key observations",
  "suggestedImprovement": "string with specific actionable improvements",
  "sampleAnswer": "concise exemplar solution"
}`;

      const result = await genAI.models.generateContent({
        model: "gemini-2.0-flash",
        contents: prompt,
      });

      const text = result.text;
      const cleanJson = text.replace(/```json/g, '').replace(/```/g, '').trim();
      return JSON.parse(cleanJson);
    } catch (err) {
      console.warn('[AI Service Warning] Answer evaluation fallback used:', err.message);
    }
  }

  // Fallback evaluation algorithm
  const textLen = (userAnswer || '').trim().length;
  const codeLen = (userCode || '').trim().length;
  const combinedLen = textLen + codeLen;

  let baseScore = 70;
  if (combinedLen > 150) baseScore = 88;
  else if (combinedLen > 50) baseScore = 78;
  else if (combinedLen < 15) baseScore = 45;

  return {
    score: baseScore,
    technicalScore: Math.min(100, baseScore + 4),
    communicationScore: Math.min(100, baseScore - 2),
    problemSolvingScore: Math.min(100, baseScore + 2),
    feedback: `Good attempt! Your response provided core points regarding ${category}. Consider expanding on edge cases and scalability trade-offs.`,
    suggestedImprovement: 'Include concrete code snippets or step-by-step logic walkthroughs to strengthen technical clarity.',
    sampleAnswer: `A comprehensive response should cover core conceptual mechanisms, space/time complexity, and real-world application examples.`,
  };
};

/**
 * Generate full post-interview diagnostic report
 */
const generateFinalReportAI = async ({ interview, questionsWithAnswers }) => {
  const genAI = getAIClient();
  console.log("Gemini API Key Loaded:", !!process.env.GEMINI_API_KEY);

  if (genAI) {
    try {
      const prompt = `Generate an in-depth candidate assessment report for an interview in ${interview.category} (${interview.difficulty}).
Candidate Answers Summary: ${JSON.stringify(questionsWithAnswers)}

Respond ONLY with a valid JSON object without markdown formatting:
{
  "overallScore": number (0-100),
  "technicalScore": number (0-100),
  "communicationScore": number (0-100),
  "grammarScore": number (0-100),
  "confidenceScore": number (0-100),
  "codingScore": number (0-100),
  "problemSolvingScore": number (0-100),
  "strengths": ["string1", "string2", "string3"],
  "weaknesses": ["string1", "string2", "string3"],
  "recommendations": ["string1", "string2", "string3"],
  "personalizedRoadmap": [
    { "step": 1, "topic": "string", "description": "string", "estimatedDays": 3 }
  ],
  "learningResources": [
    { "title": "string", "type": "Documentation", "url": "https://developer.mozilla.org" }
  ]
}`;

      const result = await genAI.models.generateContent({
        model: "gemini-2.0-flash",
        contents: prompt,
      });

      const text = result.text;
      const cleanJson = text.replace(/```json/g, '').replace(/```/g, '').trim();
      return JSON.parse(cleanJson);
    } catch (err) {
      console.warn('[AI Service Warning] Report generation fallback used:', err.message);
    }
  }

  // Fallback calculation
  const totalScoreSum = questionsWithAnswers.reduce(
    (acc, q) => acc + (q.evaluation?.score || 70),
    0
  );
  const avgScore = Math.round(totalScoreSum / (questionsWithAnswers.length || 1));

  return {
    overallScore: avgScore,
    technicalScore: Math.min(100, avgScore + 3),
    communicationScore: Math.min(100, avgScore - 1),
    grammarScore: 90,
    confidenceScore: Math.min(100, avgScore + 5),
    codingScore: Math.min(100, avgScore - 2),
    problemSolvingScore: Math.min(100, avgScore + 1),
    strengths: [
      `Solid baseline knowledge in ${interview.category} core principles`,
      'Structured response formatting and logical problem decomposition',
      'Demonstrated enthusiasm and clear technical jargon usage',
    ],
    weaknesses: [
      'Edge-case handling in async execution and exception states',
      'Deep-dive architecture metrics (latency, caching strategy)',
    ],
    recommendations: [
      'Practice hands-on coding under strict time constraints',
      'Review system design patterns like circuit breakers and load balancing',
    ],
    personalizedRoadmap: [
      {
        step: 1,
        topic: 'Advanced Core Patterns',
        description: 'Deepen understanding of asynchronous concurrency and memory management',
        estimatedDays: 4,
      },
      {
        step: 2,
        topic: 'System Scalability & Design',
        description: 'Study caching, database sharding, and message queues',
        estimatedDays: 7,
      },
      {
        step: 3,
        topic: 'Mock Coding Drills',
        description: 'Solve timed algorithm challenges focusing on optimal space/time complexity',
        estimatedDays: 5,
      },
    ],
    learningResources: [
      {
        title: 'MDN Web Docs & Architecture Guide',
        type: 'Documentation',
        url: 'https://developer.mozilla.org',
      },
      {
        title: 'System Design Primer Repository',
        type: 'Article',
        url: 'https://github.com/donnemartin/system-design-primer',
      },
    ],
  };
};

/**
 * Helper: Shuffle an array using Fisher-Yates algorithm
 */
function shuffleArray(arr) {
  const shuffled = [...arr];
  for (let i = shuffled.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [shuffled[i], shuffled[j]] = [shuffled[j], shuffled[i]];
  }
  return shuffled;
}

/**
 * Generate curated fallback questions — expanded bank covering all categories
 * Questions are shuffled randomly so they differ every session
 */
function generateFallbackQuestions(category, difficulty, totalQuestions) {
  const baseBank = {
    Frontend: [
      {
        type: 'conceptual',
        questionText: 'Explain the Virtual DOM mechanism in React and how Reconciliation differs from direct DOM manipulation.',
        hints: ['Mention Fiber architecture, diffing algorithm, and batching.'],
        testCases: [],
      },
      {
        type: 'coding',
        questionText: 'Implement a custom JavaScript `debounce` higher-order function that delays invoking a callback until after a specified wait time.',
        codeSnippet: 'function debounce(fn, delay) {\n  // Implement here\n}',
        hints: ['Use setTimeout, clearTimeout, and closure variables.'],
        testCases: [{ input: 'call rapidly within 100ms', expectedOutput: 'trigger once after delay', isHidden: false }],
      },
      {
        type: 'conceptual',
        questionText: 'How do browser rendering pipelines work (HTML parsing → CSSOM → Layout → Paint → Composite)?',
        hints: ['Discuss reflows, repaints, and how CSS transform bypasses layout.'],
        testCases: [],
      },
      {
        type: 'system-design',
        questionText: 'Design a micro-frontend architecture for a high-traffic e-commerce portal.',
        hints: ['Module Federation, shared state, asset loading, isolated styling.'],
        testCases: [],
      },
      {
        type: 'behavioral',
        questionText: 'Describe a situation where you had to optimize web performance under strict deadline constraints.',
        hints: ['Focus on metrics (LCP, FID, CLS) and trade-offs made.'],
        testCases: [],
      },
      {
        type: 'conceptual',
        questionText: 'What are Web Components and Shadow DOM? How do they achieve encapsulation?',
        hints: ['Custom elements, shadow root, slots, CSS isolation.'],
        testCases: [],
      },
      {
        type: 'coding',
        questionText: 'Write a function that deeply clones a JavaScript object, handling nested objects, arrays, dates, and circular references.',
        codeSnippet: 'function deepClone(obj, visited = new WeakMap()) {\n  // Implement here\n}',
        hints: ['WeakMap for circular refs, handle Date/RegExp/Array separately.'],
        testCases: [{ input: '{a: {b: 1}, c: [2,3]}', expectedOutput: 'deep copy with no shared refs', isHidden: false }],
      },
      {
        type: 'conceptual',
        questionText: 'Explain the CSS Box Model and how box-sizing: border-box changes element sizing calculations.',
        hints: ['Content, padding, border, margin. Default content-box vs border-box.'],
        testCases: [],
      },
      {
        type: 'coding',
        questionText: 'Implement an Intersection Observer wrapper that lazy-loads images when they enter the viewport.',
        codeSnippet: 'function lazyLoadImages(selector) {\n  // Implement here\n}',
        hints: ['IntersectionObserver API, data-src attribute pattern, unobserve after load.'],
        testCases: [],
      },
      {
        type: 'conceptual',
        questionText: 'What is the Critical Rendering Path and how would you optimize it to improve First Contentful Paint?',
        hints: ['Minimize render-blocking CSS/JS, async/defer scripts, preload hints.'],
        testCases: [],
      },
    ],
    Backend: [
      {
        type: 'conceptual',
        questionText: 'Explain Node.js Event Loop phases (Timers, Poll, Check, Close) and how non-blocking I/O is achieved.',
        hints: ['libuv, thread pool, process.nextTick vs setImmediate.'],
        testCases: [],
      },
      {
        type: 'coding',
        questionText: 'Write a Node.js Express middleware for Rate Limiting requests by IP address using a token bucket algorithm.',
        codeSnippet: 'function rateLimiter(req, res, next) {\n  // Code here\n}',
        hints: ['Store request timestamps or token count per IP in memory or Redis.'],
        testCases: [{ input: '10 requests in 1 sec', expectedOutput: '429 Too Many Requests', isHidden: false }],
      },
      {
        type: 'system-design',
        questionText: 'Design a scalable URL shortener service handling 100M daily active users.',
        hints: ['Base62 encoding, caching layer (Redis), database sharding, unique key generator.'],
        testCases: [],
      },
      {
        type: 'conceptual',
        questionText: 'Compare SQL (ACID) vs NoSQL (BASE) databases and when to pick MongoDB over PostgreSQL.',
        hints: ['Transactions, horizontal vs vertical scaling, document schema flexibility.'],
        testCases: [],
      },
      {
        type: 'behavioral',
        questionText: 'How do you handle production incidents when a backend microservice encounters memory leaks?',
        hints: ['Heap dumps, profiling, automated rollback, graceful degradation.'],
        testCases: [],
      },
      {
        type: 'conceptual',
        questionText: 'Explain the difference between authentication and authorization. How would you implement JWT-based auth with refresh tokens?',
        hints: ['Access vs refresh tokens, token rotation, httpOnly cookies.'],
        testCases: [],
      },
      {
        type: 'coding',
        questionText: 'Implement a simple in-memory cache with TTL (time-to-live) expiration in Node.js.',
        codeSnippet: 'class TTLCache {\n  constructor(defaultTTL) {\n    // Implement here\n  }\n  set(key, value, ttl) {}\n  get(key) {}\n}',
        hints: ['Use Map, store timestamp with value, check expiry on get.'],
        testCases: [{ input: 'set("a", 1, 1000) then get("a") after 2s', expectedOutput: 'undefined', isHidden: false }],
      },
      {
        type: 'system-design',
        questionText: 'Design a real-time notification system for a social media platform with millions of users.',
        hints: ['WebSockets vs SSE, message queues (Kafka/RabbitMQ), fan-out strategies.'],
        testCases: [],
      },
      {
        type: 'conceptual',
        questionText: 'What is database connection pooling and why is it critical for backend performance?',
        hints: ['Reuse connections, pgBouncer/HikariCP, max pool size tuning.'],
        testCases: [],
      },
      {
        type: 'coding',
        questionText: 'Write an Express middleware that logs request method, URL, response time, and status code.',
        codeSnippet: 'function requestLogger(req, res, next) {\n  // Implement here\n}',
        hints: ['Use res.on("finish") event, track start time with Date.now().'],
        testCases: [],
      },
    ],
    'Full Stack': [
      {
        type: 'system-design',
        questionText: 'Design a full-stack real-time collaborative document editor (like Google Docs). Explain your tech stack choices.',
        hints: ['Operational Transformation or CRDTs, WebSocket, rich text editor, conflict resolution.'],
        testCases: [],
      },
      {
        type: 'conceptual',
        questionText: 'Explain how server-side rendering (SSR), static site generation (SSG), and client-side rendering (CSR) differ. When would you choose each?',
        hints: ['SEO, TTFB, hydration, data freshness requirements.'],
        testCases: [],
      },
      {
        type: 'coding',
        questionText: 'Build a RESTful API endpoint with Express that supports pagination, filtering, and sorting for a products collection.',
        codeSnippet: 'router.get("/products", async (req, res) => {\n  // Implement pagination, filtering, sorting\n});',
        hints: ['Query params: page, limit, sort, filter. MongoDB skip/limit or SQL OFFSET/LIMIT.'],
        testCases: [{ input: 'GET /products?page=2&limit=10&sort=-price', expectedOutput: 'paginated sorted results', isHidden: false }],
      },
      {
        type: 'conceptual',
        questionText: 'How do you handle state management across frontend and backend in a full-stack application? Compare approaches like Redux, Zustand, React Query.',
        hints: ['Server state vs client state, cache invalidation, optimistic updates.'],
        testCases: [],
      },
      {
        type: 'behavioral',
        questionText: 'Describe a full-stack feature you built end-to-end. What were the biggest challenges in coordinating frontend and backend development?',
        hints: ['API contract design, deployment coordination, data migration.'],
        testCases: [],
      },
      {
        type: 'system-design',
        questionText: 'Design the architecture for a multi-tenant SaaS application. How do you handle data isolation, authentication, and billing?',
        hints: ['Shared vs isolated DB schemas, tenant-aware middleware, Stripe integration.'],
        testCases: [],
      },
      {
        type: 'coding',
        questionText: 'Write a custom React hook useApi() that handles loading, error, and data states for API calls with automatic retry.',
        codeSnippet: 'function useApi(url, options = {}) {\n  // Implement here\n}',
        hints: ['useState for loading/error/data, useEffect for fetching, retry with exponential backoff.'],
        testCases: [],
      },
      {
        type: 'conceptual',
        questionText: 'What is CORS and how does preflight work? How do you configure it properly for a full-stack app with separate frontend/backend origins?',
        hints: ['OPTIONS request, Access-Control headers, credentials mode, allowed origins.'],
        testCases: [],
      },
      {
        type: 'system-design',
        questionText: 'Design a file upload system that supports large files (>1GB), progress tracking, resumable uploads, and virus scanning.',
        hints: ['Chunked uploads, presigned URLs (S3), multipart form data, background scanning.'],
        testCases: [],
      },
      {
        type: 'conceptual',
        questionText: 'Explain database migrations in a full-stack context. How do you handle schema changes without downtime?',
        hints: ['Blue-green deployments, backward-compatible migrations, migration rollback strategies.'],
        testCases: [],
      },
    ],
    Python: [
      {
        type: 'conceptual',
        questionText: 'Explain Python decorators with examples. How do you create a decorator that accepts arguments?',
        hints: ['Function wrapping, @wraps, nested function pattern for parameterized decorators.'],
        testCases: [],
      },
      {
        type: 'coding',
        questionText: 'Implement a Python generator function that yields Fibonacci numbers lazily without storing the entire sequence in memory.',
        codeSnippet: 'def fibonacci():\n    # Implement here\n    pass',
        hints: ['Use yield keyword, maintain two variables for previous values.'],
        testCases: [{ input: 'next(fib) called 6 times', expectedOutput: '0, 1, 1, 2, 3, 5', isHidden: false }],
      },
      {
        type: 'conceptual',
        questionText: 'What is the Global Interpreter Lock (GIL) in CPython? How does it affect multithreaded programs and what are the workarounds?',
        hints: ['multiprocessing module, asyncio for I/O-bound, C extensions releasing GIL.'],
        testCases: [],
      },
      {
        type: 'coding',
        questionText: 'Write a Python context manager (using both class-based and @contextmanager decorator approaches) for database connection handling.',
        codeSnippet: 'from contextlib import contextmanager\n\n@contextmanager\ndef db_connection(url):\n    # Implement here\n    pass',
        hints: ['__enter__/__exit__ methods, yield in contextmanager, ensure cleanup in finally.'],
        testCases: [],
      },
      {
        type: 'conceptual',
        questionText: 'Explain the difference between lists, tuples, sets, and dictionaries in Python. When would you use each?',
        hints: ['Mutability, hashability, ordering, lookup performance O(1) for sets/dicts.'],
        testCases: [],
      },
      {
        type: 'coding',
        questionText: 'Implement a memoization decorator in Python that caches function results based on arguments.',
        codeSnippet: 'def memoize(func):\n    # Implement here\n    pass',
        hints: ['Use a dictionary for cache, handle args/kwargs as keys.'],
        testCases: [{ input: 'memoize(fib)(10) called twice', expectedOutput: 'second call returns cached result', isHidden: false }],
      },
      {
        type: 'system-design',
        questionText: 'Design a web scraping pipeline in Python that handles rate limiting, retries, data extraction, and storage at scale.',
        hints: ['asyncio/aiohttp, BeautifulSoup/Scrapy, queue-based architecture, robots.txt compliance.'],
        testCases: [],
      },
      {
        type: 'conceptual',
        questionText: 'Explain metaclasses in Python. What are they used for and how do they differ from regular class inheritance?',
        hints: ['type() as metaclass, __new__ vs __init__, class factory pattern.'],
        testCases: [],
      },
      {
        type: 'coding',
        questionText: 'Write an async Python function using asyncio that fetches multiple URLs concurrently and returns results as they complete.',
        codeSnippet: 'import asyncio\nimport aiohttp\n\nasync def fetch_all(urls):\n    # Implement here\n    pass',
        hints: ['asyncio.gather or as_completed, aiohttp.ClientSession, timeout handling.'],
        testCases: [],
      },
      {
        type: 'behavioral',
        questionText: 'Describe a Python project where you had to refactor legacy code. What patterns did you introduce?',
        hints: ['SOLID principles, type hints migration, testing coverage improvement.'],
        testCases: [],
      },
    ],
    Java: [
      {
        type: 'conceptual',
        questionText: 'Explain the Java Memory Model: Stack vs Heap, how garbage collection works, and the different GC algorithms (G1, ZGC, Shenandoah).',
        hints: ['Young/Old generation, GC roots, pause times, tuning flags.'],
        testCases: [],
      },
      {
        type: 'coding',
        questionText: 'Implement a thread-safe Singleton pattern in Java using double-checked locking with volatile.',
        codeSnippet: 'public class Singleton {\n    // Implement here\n}',
        hints: ['volatile keyword, synchronized block, lazy initialization.'],
        testCases: [],
      },
      {
        type: 'conceptual',
        questionText: 'Explain Java Streams API. How do intermediate vs terminal operations work? What is lazy evaluation?',
        hints: ['map, filter, reduce, collect, parallel streams, short-circuit operations.'],
        testCases: [],
      },
      {
        type: 'coding',
        questionText: 'Write a Java program that uses CompletableFuture to run three async tasks in parallel and combine their results.',
        codeSnippet: 'CompletableFuture<String> result = // Implement here',
        hints: ['supplyAsync, thenCombine, allOf, exception handling with exceptionally.'],
        testCases: [],
      },
      {
        type: 'system-design',
        questionText: 'Design a Spring Boot microservice architecture with API Gateway, service discovery, and circuit breaker pattern.',
        hints: ['Spring Cloud Gateway, Eureka, Resilience4j, config server.'],
        testCases: [],
      },
      {
        type: 'conceptual',
        questionText: 'What is the difference between abstract classes and interfaces in Java? How did default methods in Java 8 change this?',
        hints: ['Multiple inheritance, state vs behavior, diamond problem resolution.'],
        testCases: [],
      },
      {
        type: 'coding',
        questionText: 'Implement a custom generic LinkedList in Java with add, remove, find, and reverse operations.',
        codeSnippet: 'public class LinkedList<T> {\n    // Implement here\n}',
        hints: ['Node inner class, head/tail pointers, generic type parameter.'],
        testCases: [{ input: 'add(1), add(2), add(3), reverse()', expectedOutput: '[3, 2, 1]', isHidden: false }],
      },
      {
        type: 'conceptual',
        questionText: 'Explain dependency injection in Spring. What are the differences between constructor, setter, and field injection?',
        hints: ['@Autowired, @Inject, testability, circular dependency handling.'],
        testCases: [],
      },
      {
        type: 'behavioral',
        questionText: 'Tell me about a time you had to migrate a legacy Java application to a newer version or framework. What challenges did you face?',
        hints: ['Backward compatibility, testing strategy, phased rollout.'],
        testCases: [],
      },
      {
        type: 'coding',
        questionText: 'Write a Java function that detects and removes cycles in a linked list using Floyd\'s cycle detection algorithm.',
        codeSnippet: 'public ListNode removeCycle(ListNode head) {\n    // Implement here\n}',
        hints: ['Slow/fast pointer technique, find cycle start, break the link.'],
        testCases: [],
      },
    ],
    'Machine Learning': [
      {
        type: 'conceptual',
        questionText: 'Explain the bias-variance tradeoff. How do you diagnose and address underfitting vs overfitting?',
        hints: ['Learning curves, regularization (L1/L2), cross-validation, model complexity.'],
        testCases: [],
      },
      {
        type: 'coding',
        questionText: 'Implement gradient descent from scratch in Python for linear regression with mean squared error loss.',
        codeSnippet: 'def gradient_descent(X, y, lr=0.01, epochs=100):\n    # Implement here\n    pass',
        hints: ['Compute gradients, update weights, track loss per epoch.'],
        testCases: [],
      },
      {
        type: 'conceptual',
        questionText: 'What are the differences between bagging and boosting ensemble methods? Compare Random Forest with XGBoost.',
        hints: ['Parallel vs sequential, variance vs bias reduction, feature importance.'],
        testCases: [],
      },
      {
        type: 'system-design',
        questionText: 'Design an ML pipeline for a recommendation system serving 10M+ users in real-time.',
        hints: ['Collaborative filtering, content-based, feature store, A/B testing, model serving.'],
        testCases: [],
      },
      {
        type: 'conceptual',
        questionText: 'Explain backpropagation in neural networks. How are gradients computed through multiple layers?',
        hints: ['Chain rule, computational graph, vanishing/exploding gradients, activation functions.'],
        testCases: [],
      },
      {
        type: 'coding',
        questionText: 'Implement k-nearest neighbors (KNN) classification from scratch without using scikit-learn.',
        codeSnippet: 'import numpy as np\n\nclass KNN:\n    def __init__(self, k=3):\n        pass\n    def fit(self, X, y):\n        pass\n    def predict(self, X):\n        pass',
        hints: ['Euclidean distance, majority voting, numpy broadcasting.'],
        testCases: [],
      },
      {
        type: 'conceptual',
        questionText: 'What are precision, recall, F1-score, and AUC-ROC? When would you prioritize one metric over another?',
        hints: ['Imbalanced datasets, medical diagnosis (recall), spam detection (precision).'],
        testCases: [],
      },
      {
        type: 'conceptual',
        questionText: 'Explain transfer learning. How does fine-tuning a pretrained model like BERT or ResNet work?',
        hints: ['Freeze layers, learning rate scheduling, domain adaptation, feature extraction.'],
        testCases: [],
      },
      {
        type: 'behavioral',
        questionText: 'Describe an ML project where your model performed well in training but poorly in production. How did you debug it?',
        hints: ['Data drift, feature engineering, monitoring, retraining pipeline.'],
        testCases: [],
      },
      {
        type: 'system-design',
        questionText: 'Design a fraud detection system using ML that processes millions of transactions in real-time.',
        hints: ['Feature engineering, streaming architecture, model serving latency, feedback loops.'],
        testCases: [],
      },
    ],
    'Data Science': [
      {
        type: 'conceptual',
        questionText: 'Explain the central limit theorem and its significance in statistical inference and hypothesis testing.',
        hints: ['Sample means distribution, sample size requirements, confidence intervals.'],
        testCases: [],
      },
      {
        type: 'coding',
        questionText: 'Write a Python function using pandas to clean a dataset: handle missing values, remove duplicates, and detect outliers using IQR.',
        codeSnippet: 'import pandas as pd\n\ndef clean_dataset(df):\n    # Implement here\n    pass',
        hints: ['fillna/dropna, IQR = Q3-Q1, boolean indexing for outliers.'],
        testCases: [],
      },
      {
        type: 'conceptual',
        questionText: 'What is the difference between Type I and Type II errors? How does significance level (alpha) relate to p-values?',
        hints: ['False positive vs false negative, power of a test, effect size.'],
        testCases: [],
      },
      {
        type: 'system-design',
        questionText: 'Design an A/B testing framework for a large-scale web application. How do you ensure statistical significance?',
        hints: ['Sample size calculation, randomization, sequential testing, guardrail metrics.'],
        testCases: [],
      },
      {
        type: 'coding',
        questionText: 'Write a SQL query to find the top 5 products by revenue, grouped by category, with month-over-month growth percentage.',
        codeSnippet: 'SELECT -- Write your query here',
        hints: ['Window functions (LAG), GROUP BY, CTE or subquery for ranking.'],
        testCases: [],
      },
      {
        type: 'conceptual',
        questionText: 'Explain the difference between correlation and causation. How would you design an experiment to establish causality?',
        hints: ['Randomized controlled trials, confounding variables, Granger causality.'],
        testCases: [],
      },
      {
        type: 'coding',
        questionText: 'Create a data pipeline using pandas that reads CSV data, performs feature engineering, and generates a summary report.',
        codeSnippet: 'def data_pipeline(filepath):\n    # Implement here\n    pass',
        hints: ['pd.read_csv, apply/transform, groupby aggregation, describe().'],
        testCases: [],
      },
      {
        type: 'behavioral',
        questionText: 'Describe a time when your data analysis contradicted stakeholder expectations. How did you communicate your findings?',
        hints: ['Data storytelling, visualization, presenting uncertainty, actionable recommendations.'],
        testCases: [],
      },
      {
        type: 'conceptual',
        questionText: 'What is multicollinearity and how does it affect linear regression? How do you detect and handle it?',
        hints: ['VIF (Variance Inflation Factor), correlation matrix, PCA, feature selection.'],
        testCases: [],
      },
      {
        type: 'system-design',
        questionText: 'Design an ETL pipeline that ingests data from multiple sources and creates an analytics-ready data warehouse.',
        hints: ['Star/snowflake schema, data quality checks, incremental loading, orchestration (Airflow).'],
        testCases: [],
      },
    ],
    DevOps: [
      {
        type: 'conceptual',
        questionText: 'Explain the difference between CI and CD. How do you design a CI/CD pipeline for a microservices architecture?',
        hints: ['Build → Test → Deploy, GitOps, branch strategies, rollback mechanisms.'],
        testCases: [],
      },
      {
        type: 'coding',
        questionText: 'Write a Dockerfile for a Node.js application using multi-stage builds to minimize the final image size.',
        codeSnippet: '# Stage 1: Build\nFROM node:20-alpine AS builder\n# Implement here',
        hints: ['COPY package*.json first for layer caching, non-root user, .dockerignore.'],
        testCases: [],
      },
      {
        type: 'system-design',
        questionText: 'Design a Kubernetes deployment strategy with zero-downtime deployments, auto-scaling, and monitoring.',
        hints: ['Rolling updates, readiness/liveness probes, HPA, Prometheus/Grafana stack.'],
        testCases: [],
      },
      {
        type: 'conceptual',
        questionText: 'What is Infrastructure as Code (IaC)? Compare Terraform, Pulumi, and CloudFormation.',
        hints: ['Declarative vs imperative, state management, drift detection, modules.'],
        testCases: [],
      },
      {
        type: 'behavioral',
        questionText: 'Describe a major production outage you handled. What was your incident response process?',
        hints: ['Detection, triage, communication, root cause analysis, post-mortem.'],
        testCases: [],
      },
      {
        type: 'conceptual',
        questionText: 'Explain blue-green vs canary vs rolling deployment strategies. What are the trade-offs of each?',
        hints: ['Resource cost, risk mitigation, traffic shifting, database schema compatibility.'],
        testCases: [],
      },
      {
        type: 'coding',
        questionText: 'Write a GitHub Actions workflow that builds, tests, and deploys a web application to AWS S3/CloudFront.',
        codeSnippet: 'name: CI/CD Pipeline\non:\n  push:\n    branches: [main]\n# Add jobs here',
        hints: ['Checkout, setup-node, npm ci/test, aws-actions/configure-aws-credentials.'],
        testCases: [],
      },
      {
        type: 'conceptual',
        questionText: 'What are the key metrics for monitoring application health? Explain the RED and USE methods.',
        hints: ['Rate, Errors, Duration / Utilization, Saturation, Errors. SLOs, SLIs, SLAs.'],
        testCases: [],
      },
      {
        type: 'system-design',
        questionText: 'Design a logging and observability stack for a distributed microservices system.',
        hints: ['ELK/EFK stack, distributed tracing (Jaeger/Zipkin), structured logging, alerting.'],
        testCases: [],
      },
      {
        type: 'coding',
        questionText: 'Write a Terraform configuration to provision a VPC with public/private subnets, NAT gateway, and security groups on AWS.',
        codeSnippet: 'resource "aws_vpc" "main" {\n  # Implement here\n}',
        hints: ['CIDR blocks, route tables, internet gateway, subnet associations.'],
        testCases: [],
      },
    ],
    Cloud: [
      {
        type: 'conceptual',
        questionText: 'Compare serverless (Lambda/Cloud Functions) vs containerized (ECS/GKE) architectures. When would you choose each?',
        hints: ['Cold starts, execution time limits, cost model, state management.'],
        testCases: [],
      },
      {
        type: 'system-design',
        questionText: 'Design a cloud-native e-commerce platform on AWS that handles Black Friday traffic spikes.',
        hints: ['Auto-scaling groups, CloudFront CDN, ElastiCache, SQS for order processing, Aurora.'],
        testCases: [],
      },
      {
        type: 'conceptual',
        questionText: 'Explain the Shared Responsibility Model in cloud security. What are you responsible for vs the cloud provider?',
        hints: ['Security OF the cloud vs IN the cloud, IAM, encryption, network security.'],
        testCases: [],
      },
      {
        type: 'coding',
        questionText: 'Write an AWS Lambda function (Node.js) that processes S3 upload events, resizes images, and stores them in a different bucket.',
        codeSnippet: 'exports.handler = async (event) => {\n  // Implement here\n};',
        hints: ['S3 event structure, Sharp library, putObject to destination bucket.'],
        testCases: [],
      },
      {
        type: 'conceptual',
        questionText: 'What is the CAP theorem? How do cloud-managed databases (DynamoDB, Cosmos DB, Cloud Spanner) handle consistency vs availability?',
        hints: ['Eventual vs strong consistency, partition tolerance, multi-region replication.'],
        testCases: [],
      },
      {
        type: 'system-design',
        questionText: 'Design a multi-region disaster recovery architecture with RPO < 15 minutes and RTO < 1 hour.',
        hints: ['Active-passive vs active-active, data replication, DNS failover, runbook automation.'],
        testCases: [],
      },
      {
        type: 'conceptual',
        questionText: 'Explain cloud cost optimization strategies. How do you identify and reduce unnecessary cloud spending?',
        hints: ['Right-sizing, reserved instances, spot instances, cost allocation tags, FinOps.'],
        testCases: [],
      },
      {
        type: 'behavioral',
        questionText: 'Describe a cloud migration project you led. What challenges did you face and how did you handle them?',
        hints: ['Lift-and-shift vs re-architect, data migration, testing, stakeholder management.'],
        testCases: [],
      },
      {
        type: 'conceptual',
        questionText: 'What is a service mesh (Istio, Linkerd)? How does it handle traffic management, security, and observability?',
        hints: ['Sidecar proxy, mTLS, traffic splitting, circuit breaking.'],
        testCases: [],
      },
      {
        type: 'system-design',
        questionText: 'Design an event-driven architecture using cloud services for a real-time analytics platform.',
        hints: ['Kinesis/Pub-Sub, Lambda/Cloud Functions, data lake (S3/GCS), streaming ETL.'],
        testCases: [],
      },
    ],
    React: [
      {
        type: 'conceptual',
        questionText: 'Explain the React component lifecycle. How do hooks (useEffect, useLayoutEffect) map to class lifecycle methods?',
        hints: ['Mounting/updating/unmounting, cleanup function, dependency array.'],
        testCases: [],
      },
      {
        type: 'coding',
        questionText: 'Build a custom React hook `useFetch(url)` that handles loading, error, data states, and aborts requests on unmount.',
        codeSnippet: 'function useFetch(url) {\n  // Implement here\n}',
        hints: ['AbortController, useEffect cleanup, useState for each state.'],
        testCases: [],
      },
      {
        type: 'conceptual',
        questionText: 'What are React Server Components? How do they differ from Client Components and what problems do they solve?',
        hints: ['Zero bundle size, async rendering, server-only code, serialization boundary.'],
        testCases: [],
      },
      {
        type: 'coding',
        questionText: 'Implement a virtualized list component in React that efficiently renders 10,000+ items without performance degradation.',
        codeSnippet: 'function VirtualizedList({ items, itemHeight, containerHeight }) {\n  // Implement here\n}',
        hints: ['Calculate visible range, absolute positioning, scroll event handling, overscan.'],
        testCases: [],
      },
      {
        type: 'conceptual',
        questionText: 'How does React Suspense work? Explain data fetching with Suspense and how it integrates with Error Boundaries.',
        hints: ['Promise throwing, fallback UI, streaming SSR, use() hook.'],
        testCases: [],
      },
      {
        type: 'coding',
        questionText: 'Create a compound component pattern (like Tabs/TabPanel) in React using Context API for implicit state sharing.',
        codeSnippet: 'function Tabs({ children, defaultTab }) {\n  // Implement compound components\n}',
        hints: ['React.createContext, cloneElement or Context.Provider, controlled/uncontrolled pattern.'],
        testCases: [],
      },
      {
        type: 'conceptual',
        questionText: 'What are the key performance optimization techniques in React? Explain React.memo, useMemo, useCallback, and when NOT to use them.',
        hints: ['Unnecessary re-renders, referential equality, profiler tool, premature optimization.'],
        testCases: [],
      },
      {
        type: 'system-design',
        questionText: 'Design the state management architecture for a complex React dashboard with real-time data, filters, and user preferences.',
        hints: ['Server state (React Query/SWR) vs UI state (Zustand), optimistic updates, normalization.'],
        testCases: [],
      },
      {
        type: 'behavioral',
        questionText: 'Tell me about a time you had to refactor a large React codebase. What patterns did you introduce and what were the results?',
        hints: ['Component decomposition, custom hooks extraction, testing coverage.'],
        testCases: [],
      },
      {
        type: 'coding',
        questionText: 'Implement a drag-and-drop kanban board in React with state persistence and animated transitions.',
        codeSnippet: 'function KanbanBoard({ columns, onMove }) {\n  // Implement here\n}',
        hints: ['HTML Drag and Drop API or pointer events, state update on drop, CSS transitions.'],
        testCases: [],
      },
    ],
    NodeJS: [
      {
        type: 'conceptual',
        questionText: 'Explain the Node.js event loop in detail. What are the phases and how do microtasks (Promises) fit in?',
        hints: ['Timers, pending callbacks, poll, check, close. Microtask queue runs between each phase.'],
        testCases: [],
      },
      {
        type: 'coding',
        questionText: 'Implement a simple HTTP server using only the built-in `http` module that serves static files and handles 404s.',
        codeSnippet: 'const http = require("http");\nconst fs = require("fs");\nconst path = require("path");\n\n// Implement here',
        hints: ['fs.createReadStream, content-type headers based on extension, security (path traversal).'],
        testCases: [],
      },
      {
        type: 'conceptual',
        questionText: 'What are Node.js streams? Explain the difference between Readable, Writable, Duplex, and Transform streams.',
        hints: ['Backpressure, pipe(), highWaterMark, chunk processing.'],
        testCases: [],
      },
      {
        type: 'coding',
        questionText: 'Write a Node.js worker thread pool that distributes CPU-intensive tasks across multiple threads.',
        codeSnippet: 'const { Worker } = require("worker_threads");\n\nclass WorkerPool {\n  // Implement here\n}',
        hints: ['Worker constructor, message passing, task queue, round-robin or least-busy.'],
        testCases: [],
      },
      {
        type: 'system-design',
        questionText: 'Design a real-time chat application using Node.js with WebSocket, message persistence, and horizontal scaling.',
        hints: ['Socket.io or ws, Redis pub/sub for scaling, message queue, room management.'],
        testCases: [],
      },
      {
        type: 'conceptual',
        questionText: 'How does Node.js handle errors? Compare try/catch, error-first callbacks, Promise rejection, and process-level error events.',
        hints: ['unhandledRejection, uncaughtException, domain module (deprecated), graceful shutdown.'],
        testCases: [],
      },
      {
        type: 'coding',
        questionText: 'Implement a simple Express.js authentication middleware using JWT with token refresh logic.',
        codeSnippet: 'function authMiddleware(req, res, next) {\n  // Implement here\n}',
        hints: ['jsonwebtoken verify, Bearer token extraction, refresh token rotation.'],
        testCases: [],
      },
      {
        type: 'conceptual',
        questionText: 'Explain the cluster module in Node.js. How does it utilize multi-core CPUs and how does load balancing work?',
        hints: ['Master/worker architecture, round-robin, shared server handles, sticky sessions.'],
        testCases: [],
      },
      {
        type: 'behavioral',
        questionText: 'Describe a Node.js performance issue you diagnosed in production. What tools did you use and what was the solution?',
        hints: ['clinic.js, node --prof, heap snapshots, event loop lag monitoring.'],
        testCases: [],
      },
      {
        type: 'coding',
        questionText: 'Create a custom Transform stream that parses newline-delimited JSON (NDJSON) data.',
        codeSnippet: 'const { Transform } = require("stream");\n\nclass NDJSONParser extends Transform {\n  // Implement here\n}',
        hints: ['Buffer partial lines, split on newline, JSON.parse each line, push objects.'],
        testCases: [],
      },
    ],
    'System Design': [
      {
        type: 'system-design',
        questionText: 'Design a distributed rate limiter that works across multiple server instances for an API gateway.',
        hints: ['Sliding window, Redis/Lua scripting, token bucket, consensus for distributed state.'],
        testCases: [],
      },
      {
        type: 'system-design',
        questionText: 'Design Twitter/X\'s home timeline feed generation system. How do you handle fan-out for users with millions of followers?',
        hints: ['Push vs pull model, hybrid approach, denormalization, timeline cache.'],
        testCases: [],
      },
      {
        type: 'conceptual',
        questionText: 'Explain the CAP theorem with real-world examples. How do different databases make trade-offs between Consistency, Availability, and Partition Tolerance?',
        hints: ['CP (MongoDB), AP (Cassandra), CA (single-node RDBMS), PACELC theorem.'],
        testCases: [],
      },
      {
        type: 'system-design',
        questionText: 'Design a video streaming platform like YouTube/Netflix. Focus on upload processing, CDN delivery, and adaptive bitrate streaming.',
        hints: ['Transcoding pipeline, HLS/DASH, edge servers, recommendation engine, storage tiers.'],
        testCases: [],
      },
      {
        type: 'system-design',
        questionText: 'Design a ride-sharing service like Uber. Cover geospatial matching, surge pricing, and real-time tracking.',
        hints: ['Geohashing, quadtrees, supply-demand pricing, WebSocket for tracking, CQRS.'],
        testCases: [],
      },
      {
        type: 'conceptual',
        questionText: 'What are the trade-offs between monolithic, microservices, and serverless architectures? When should you choose each?',
        hints: ['Team size, deployment independence, operational complexity, cost model.'],
        testCases: [],
      },
      {
        type: 'system-design',
        questionText: 'Design a global payment processing system that handles idempotency, reconciliation, and cross-currency transactions.',
        hints: ['Two-phase commit, saga pattern, ledger architecture, PCI compliance, dead letter queues.'],
        testCases: [],
      },
      {
        type: 'system-design',
        questionText: 'Design a distributed search engine like Elasticsearch. How do you handle indexing, sharding, and ranked retrieval?',
        hints: ['Inverted index, TF-IDF/BM25, shard routing, replication, scroll API.'],
        testCases: [],
      },
      {
        type: 'behavioral',
        questionText: 'Describe a system you designed that had to evolve significantly as requirements changed. How did you handle backward compatibility?',
        hints: ['API versioning, feature flags, database migration strategy, strangler fig pattern.'],
        testCases: [],
      },
      {
        type: 'system-design',
        questionText: 'Design a notification system supporting push, email, SMS, and in-app notifications with user preferences and batching.',
        hints: ['Fan-out service, template engine, priority queues, delivery tracking, unsubscribe.'],
        testCases: [],
      },
    ],
    HR: [
      {
        type: 'behavioral',
        questionText: 'Tell me about yourself and what motivates you in your career. Where do you see yourself in 5 years?',
        hints: ['Career narrative, growth trajectory, alignment with role.'],
        testCases: [],
      },
      {
        type: 'behavioral',
        questionText: 'Describe a time when you had a conflict with a team member. How did you resolve it?',
        hints: ['STAR method, active listening, empathy, compromise, outcome.'],
        testCases: [],
      },
      {
        type: 'behavioral',
        questionText: 'Why are you looking to leave your current role? What are you looking for in your next position?',
        hints: ['Growth opportunities, culture fit, technical challenges, avoid negativity.'],
        testCases: [],
      },
      {
        type: 'behavioral',
        questionText: 'How do you handle tight deadlines and pressure? Give a specific example.',
        hints: ['Prioritization, communication, time management, quality vs speed trade-off.'],
        testCases: [],
      },
      {
        type: 'behavioral',
        questionText: 'What is your leadership style? How do you motivate team members?',
        hints: ['Servant leadership, mentoring, recognition, feedback culture.'],
        testCases: [],
      },
      {
        type: 'behavioral',
        questionText: 'Describe a situation where you had to learn a new technology or skill quickly. How did you approach it?',
        hints: ['Learning strategy, resources used, practical application, time management.'],
        testCases: [],
      },
      {
        type: 'behavioral',
        questionText: 'How do you handle receiving critical feedback? Can you share an example?',
        hints: ['Growth mindset, actionable steps, follow-up, self-improvement.'],
        testCases: [],
      },
      {
        type: 'behavioral',
        questionText: 'Tell me about a time you failed at something. What did you learn from it?',
        hints: ['Accountability, lessons learned, process improvement, resilience.'],
        testCases: [],
      },
      {
        type: 'behavioral',
        questionText: 'How do you prioritize tasks when you have multiple competing deadlines?',
        hints: ['Eisenhower matrix, stakeholder communication, delegation, focus on impact.'],
        testCases: [],
      },
      {
        type: 'behavioral',
        questionText: 'What questions do you have about our company and this role?',
        hints: ['Team structure, growth opportunities, tech stack, company culture.'],
        testCases: [],
      },
    ],
    Behavioral: [
      {
        type: 'behavioral',
        questionText: 'Describe a project where you had to influence a decision without having direct authority over the team.',
        hints: ['Stakeholder management, data-driven persuasion, building consensus.'],
        testCases: [],
      },
      {
        type: 'behavioral',
        questionText: 'Tell me about a time you had to make a critical decision with incomplete information.',
        hints: ['Risk assessment, reversible vs irreversible decisions, gathering available data.'],
        testCases: [],
      },
      {
        type: 'behavioral',
        questionText: 'Describe a situation where you went above and beyond for a project or client.',
        hints: ['Initiative, impact measurement, sustainability, recognition.'],
        testCases: [],
      },
      {
        type: 'behavioral',
        questionText: 'How do you handle disagreements about technical approaches within your team?',
        hints: ['Pros/cons analysis, prototyping, data-driven decisions, compromise.'],
        testCases: [],
      },
      {
        type: 'behavioral',
        questionText: 'Tell me about a time you mentored a junior developer. What was your approach and what was the outcome?',
        hints: ['Teaching methodology, patience, measuring growth, code review practices.'],
        testCases: [],
      },
      {
        type: 'behavioral',
        questionText: 'Describe your most challenging cross-functional collaboration. What made it difficult and how did you navigate it?',
        hints: ['Communication gaps, different priorities, shared goals, documentation.'],
        testCases: [],
      },
      {
        type: 'behavioral',
        questionText: 'How do you ensure quality in your work while maintaining delivery speed?',
        hints: ['Automated testing, code reviews, technical debt management, definition of done.'],
        testCases: [],
      },
      {
        type: 'behavioral',
        questionText: 'Tell me about a time you received pushback on a technical recommendation. How did you handle it?',
        hints: ['Evidence gathering, empathy, alternative solutions, outcome tracking.'],
        testCases: [],
      },
      {
        type: 'behavioral',
        questionText: 'Describe how you stay updated with new technologies and industry trends.',
        hints: ['Continuous learning, conferences, communities, side projects, reading.'],
        testCases: [],
      },
      {
        type: 'behavioral',
        questionText: 'Tell me about a time you had to deliver bad news to a stakeholder or client.',
        hints: ['Transparency, solution-oriented, timing, empathy, follow-up plan.'],
        testCases: [],
      },
    ],
    'Custom Interview': [
      {
        type: 'conceptual',
        questionText: 'Explain the SOLID principles in software engineering with practical examples for each.',
        hints: ['Single Responsibility, Open/Closed, Liskov, Interface Segregation, Dependency Inversion.'],
        testCases: [],
      },
      {
        type: 'coding',
        questionText: 'Implement a basic LRU (Least Recently Used) cache with O(1) get and put operations.',
        codeSnippet: 'class LRUCache {\n  constructor(capacity) {\n    // Implement here\n  }\n  get(key) {}\n  put(key, value) {}\n}',
        hints: ['Doubly linked list + hash map, move accessed nodes to front, evict from tail.'],
        testCases: [{ input: 'put(1,1), put(2,2), get(1), put(3,3)', expectedOutput: 'evicts key 2 (LRU)', isHidden: false }],
      },
      {
        type: 'system-design',
        questionText: 'Design a task scheduling system that supports one-time and recurring tasks with retry and failure handling.',
        hints: ['Priority queue, cron parsing, dead letter queue, idempotency, worker pool.'],
        testCases: [],
      },
      {
        type: 'behavioral',
        questionText: 'What is your approach to debugging complex production issues? Walk me through your process.',
        hints: ['Reproduce, isolate, log analysis, hypothesis testing, post-mortem.'],
        testCases: [],
      },
      {
        type: 'conceptual',
        questionText: 'Compare REST, GraphQL, and gRPC. When would you choose each for building APIs?',
        hints: ['Over/under-fetching, type safety, streaming, browser support, tooling ecosystem.'],
        testCases: [],
      },
      {
        type: 'coding',
        questionText: 'Write a function to flatten a deeply nested array without using Array.flat().',
        codeSnippet: 'function flatten(arr) {\n  // Implement here\n}',
        hints: ['Recursion or stack-based iteration, check Array.isArray().'],
        testCases: [{ input: '[1, [2, [3, [4]]], 5]', expectedOutput: '[1, 2, 3, 4, 5]', isHidden: false }],
      },
      {
        type: 'conceptual',
        questionText: 'What are design patterns? Explain the Observer, Strategy, and Factory patterns with use cases.',
        hints: ['Event emitters (Observer), payment processors (Strategy), database connectors (Factory).'],
        testCases: [],
      },
      {
        type: 'system-design',
        questionText: 'Design a content management system (CMS) that supports versioning, scheduling, and multi-language content.',
        hints: ['Document model, workflow engine, CDN integration, localization framework.'],
        testCases: [],
      },
      {
        type: 'coding',
        questionText: 'Implement a simple event emitter class with on(), emit(), off(), and once() methods.',
        codeSnippet: 'class EventEmitter {\n  // Implement here\n}',
        hints: ['Map of event names to listener arrays, splice for removal, flag for once.'],
        testCases: [],
      },
      {
        type: 'behavioral',
        questionText: 'Describe a technical decision you made that you later regretted. What would you do differently?',
        hints: ['Honest reflection, lessons learned, decision-making framework improvement.'],
        testCases: [],
      },
    ],
  };

  // Find matching pool — try exact match, then partial match, then default
  let pool = baseBank[category];
  if (!pool) {
    // Try partial matching (e.g., "React" matches "React", "Node" matches "NodeJS")
    const categoryLower = category.toLowerCase();
    const matchedKey = Object.keys(baseBank).find(
      (key) => key.toLowerCase().includes(categoryLower) || categoryLower.includes(key.toLowerCase())
    );
    pool = baseBank[matchedKey] || baseBank['Custom Interview'];
  }

  // Shuffle to ensure different questions each session
  const shuffled = shuffleArray(pool);

  const results = [];
  for (let i = 0; i < totalQuestions; i++) {
    const item = shuffled[i % shuffled.length];
    results.push({
      ...item,
      codeSnippet: item.codeSnippet || '',
      questionId: `${category.toLowerCase().replace(/\s+/g, '-')}-${difficulty.toLowerCase()}-${i + 1}-${Date.now()}`,
    });
  }

  return results;
}

module.exports = {
  generateInterviewQuestions,
  evaluateCandidateAnswer,
  generateFinalReportAI,
};
