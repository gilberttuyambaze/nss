import { useState, useEffect, useMemo } from 'react';
import { collection, onSnapshot, getDocs, doc, getDoc } from 'firebase/firestore';
import { db } from '@/firebase';
import {
  AiMessage,
  AiStudyMode,
  BookReservation,
  CurriculumSubject,
  EducationLevel,
  LibraryBookmark,
  LibraryResource,
  ReadingProgressItem,
  StudentCombination,
  StudentPrivateNote,
  StudyGoal,
} from '@/types/library';
import rebBooksData from '@/data/rebBooks.json';
import {
  saveReadingProgressFirestore,
  getUserReadingProgressFirestore,
  saveLibraryBookmarkFirestore,
  getUserLibraryBookmarksFirestore,
  deleteLibraryBookmarkFirestore,
  saveLibraryNoteFirestore,
  getUserLibraryNotesFirestore,
  deleteLibraryNoteFirestore,
  createBookReservationFirestore,
  getLibraryReservationsFirestore,
  updateBookReservationStatusFirestore,
  createBookRequestFirestore,
  getLibraryRequestsFirestore,
  syncRebBooksToFirestore,
} from './firestoreService';

// Local storage key constants
export const STORAGE_KEYS = {
  READING_PROGRESS: 'nss_library_reading_progress',
  BOOKMARKS: 'nss_library_bookmarks',
  NOTES: 'nss_library_student_notes',
  RESERVATIONS: 'nss_library_reservations',
  GOALS: 'nss_library_study_goals',
  REQUESTS: 'nss_library_resource_requests',
};

// Pure function to map Firestore documents / raw objects into LibraryResource
export const mapDocToLibraryResource = (b: any): LibraryResource => {
  const sanitizeText = (txt?: string) =>
    (txt || '')
      .replace(/Rwanda Basic Education Board\s*\((?:REB|reb)\)/gi, 'National Curriculum Council')
      .replace(/Rwanda Basic Education Board/gi, 'National Curriculum Council')
      .replace(/\bREB\b/g, 'National Curriculum')
      .replace(/\breb\b/g, 'National Curriculum');

  const rawLevels = Array.isArray(b.levels) && b.levels.length > 0
    ? b.levels
    : Array.isArray(b.nss_levels) && b.nss_levels.length > 0
    ? b.nss_levels
    : [b.class_name || b.grade || 'General'];

  return {
    id: String(b.id),
    title: sanitizeText(b.title) || 'Untitled Educational Resource',
    subtitle: b.subtitle || `Official Rwanda CBC Resource (${b.class_code || b.grade || (b.class_codes && b.class_codes[0]) || 'Curriculum'})`,
    authors: Array.isArray(b.authors)
      ? b.authors.map((a: string) => sanitizeText(a))
      : [sanitizeText(b.authors || b.author_name || 'National Curriculum Council')],
    isbn: b.isbn || undefined,
    edition: b.edition || 'Official Curriculum Edition',
    publisher: b.publisher && !b.publisher.toLowerCase().includes('rwanda basic education')
      ? sanitizeText(b.publisher)
      : 'National Curriculum Publishing',
    year: Number(b.year) || 2025,
    subject: b.subject || (b.category_names && b.category_names[0]) || 'General Curriculum',
    topics: Array.isArray(b.topics) && b.topics.length > 0
      ? b.topics
      : [b.subject, b.class_name || b.grade, b.category, ...(b.category_names || [])].filter(Boolean),
    levels: rawLevels as EducationLevel[],
    combinations: (Array.isArray(b.combinations) && b.combinations.length > 0
      ? b.combinations
      : ['All Streams']) as any[],
    resourceType: b.resourceType || (b.type?.toLowerCase().includes('guide') ? 'study_guide' : b.type?.toLowerCase().includes('paper') ? 'past_paper' : 'textbook'),
    availability: b.availability || 'available',
    physicalLocation: b.physicalLocation || `Academic Complex · Shelf ${b.subject?.slice(0, 3)?.toUpperCase() || 'GEN'}-${b.class_code || 'CBC'}`,
    totalCopies: Number(b.totalCopies) || (b.physicalCopies ? Number(b.physicalCopies) : 10),
    availableCopies: Number(b.availableCopies) || (b.physicalCopies ? Number(b.physicalCopies) : 8),
    digitalAccess: b.digitalAccess || (b.file_url || b.downloadUrl ? 'open_access' : 'physical_only'),
    rating: Number(b.rating) || 4.9,
    pages: Number(b.pages) || 180,
    language: b.language === 'French' ? 'French' : b.language === 'Kinyarwanda' ? 'Kinyarwanda' : (b.language === 'Kiswahili' ? 'Kiswahili' : 'English'),
    coverUrl: b.cover_image_url || b.coverUrl || '/images/slider1.jpg',
    downloadUrl: b.file_url || b.downloadUrl,
    summary: b.summary
      ? sanitizeText(b.summary)
      : b.description
      ? sanitizeText(b.description)
      : `Official curriculum resource approved for ${b.class_name || b.grade || 'secondary education'}.`,
    tableOfContents: Array.isArray(b.tableOfContents) && b.tableOfContents.length > 0 ? b.tableOfContents : [
      'Unit 1: Fundamentals & Core Competencies',
      'Unit 2: Practical Applications & Laboratory Investigations',
      'Unit 3: Review Exercises, Summary & Evaluation',
    ],
    keyLearningOutcomes: Array.isArray(b.keyLearningOutcomes) && b.keyLearningOutcomes.length > 0 ? b.keyLearningOutcomes : [
      'Master key syllabus units aligned with national examinations',
      'Develop competency-based problem solving skills',
    ],
    sampleContent: b.sampleContent,
    fileSize: b.file_size ? `${(b.file_size / (1024 * 1024)).toFixed(1)} MB` : (b.fileSize || '14.2 MB'),
  };
};

// In-memory cache initially seeded with local bundled data for zero-delay initial render
export let cachedLibraryResources: LibraryResource[] = (rebBooksData as any[]).map(mapDocToLibraryResource);

// Backward-compatible exports
export const rebLibraryResources: LibraryResource[] = cachedLibraryResources;
export const initialLibraryResources: LibraryResource[] = cachedLibraryResources;

// Real-time React Hook connected directly to Firebase Firestore reb_books collection
export function useLibraryResources() {
  const [resources, setResources] = useState<LibraryResource[]>(cachedLibraryResources);
  const [loading, setLoading] = useState(cachedLibraryResources.length === 0);
  const [isFromFirestore, setIsFromFirestore] = useState(false);

  useEffect(() => {
    let unsubscribe: (() => void) | undefined;
    try {
      const rebCollection = collection(db, 'reb_books');
      unsubscribe = onSnapshot(
        rebCollection,
        (snapshot) => {
          if (!snapshot.empty) {
            const liveBooks = snapshot.docs.map((d) => mapDocToLibraryResource({ id: d.id, ...d.data() }));
            cachedLibraryResources = liveBooks;
            setResources(liveBooks);
            setIsFromFirestore(true);
            setLoading(false);
          } else {
            // Firestore collection is currently empty: auto-bootstrap into Firestore
            syncRebBooksToFirestore().catch((e) => {
              console.warn('Auto-bootstrap reb_books to Firestore notice:', e);
            });
            setLoading(false);
          }
        },
        (error) => {
          console.warn('Firestore reb_books snapshot warning:', error);
          setLoading(false);
        }
      );
    } catch (err) {
      console.warn('Firestore listener initialization warning:', err);
      setLoading(false);
    }

    return () => {
      if (unsubscribe) unsubscribe();
    };
  }, []);

  return { resources, loading, isFromFirestore };
}

// Single resource hook connected to Firebase Firestore
export function useLibraryResource(id?: string) {
  const { resources, loading, isFromFirestore } = useLibraryResources();
  const [directResource, setDirectResource] = useState<LibraryResource | undefined>(undefined);
  const [directLoading, setDirectLoading] = useState(false);

  useEffect(() => {
    if (!id) return;
    const existing = resources.find(
      (r) => r.id === id || r.id === `reb-${id}` || String(r.id).replace('reb-', '') === id
    );
    if (!existing) {
      setDirectLoading(true);
      fetchResourceByIdFromFirestore(id).then((fetched) => {
        if (fetched) setDirectResource(fetched);
        setDirectLoading(false);
      }).catch(() => setDirectLoading(false));
    }
  }, [id, resources]);

  const resource = useMemo(() => {
    if (!id) return undefined;
    return (
      resources.find((r) => r.id === id || r.id === `reb-${id}` || String(r.id).replace('reb-', '') === id) ||
      directResource
    );
  }, [resources, id, directResource]);

  return { resource, loading: loading || directLoading, isFromFirestore };
}

// Asynchronous fetch directly from Firestore
export async function fetchLibraryResourcesFromFirestore(): Promise<LibraryResource[]> {
  try {
    const snapshot = await getDocs(collection(db, 'reb_books'));
    if (!snapshot.empty) {
      const docs = snapshot.docs.map((d) => mapDocToLibraryResource({ id: d.id, ...d.data() }));
      cachedLibraryResources = docs;
      return docs;
    }
  } catch (error) {
    console.warn('Error fetching reb_books from Firestore, falling back to cache:', error);
  }
  return cachedLibraryResources;
}

export async function fetchResourceByIdFromFirestore(id: string): Promise<LibraryResource | undefined> {
  try {
    const docRef = doc(db, 'reb_books', id.startsWith('reb-') ? id : `reb-${id}`);
    const snapshot = await getDoc(docRef);
    if (snapshot.exists()) {
      return mapDocToLibraryResource({ id: snapshot.id, ...snapshot.data() });
    }
    // Try raw id if not found with prefix
    const rawRef = doc(db, 'reb_books', id);
    const rawSnap = await getDoc(rawRef);
    if (rawSnap.exists()) {
      return mapDocToLibraryResource({ id: rawSnap.id, ...rawSnap.data() });
    }
  } catch (error) {
    console.warn(`Error fetching reb_books/${id} from Firestore:`, error);
  }
  return cachedLibraryResources.find((r) => r.id === id || r.id === `reb-${id}` || String(r.id).replace('reb-', '') === id);
}

// Subject categorization metadata mapping
const SUBJECT_META: Record<string, { category: CurriculumSubject['category']; iconName: string; description: string }> = {
  'mathematics': {
    category: 'Mathematics',
    iconName: 'Calculator',
    description: 'Rwandan Competency-Based Curriculum for Mathematics covering algebra, calculus, vectors, trigonometry, and statistical probability.',
  },
  'physics': {
    category: 'Sciences',
    iconName: 'Atom',
    description: 'Exploration of classical mechanics, fluid dynamics, thermal physics, optics, electromagnetism, and atomic modern physics.',
  },
  'chemistry': {
    category: 'Sciences',
    iconName: 'FlaskConical',
    description: 'Systematic study of matter, chemical bonding, periodicity, stoichiometry, organic reaction mechanisms, and kinetics.',
  },
  'biology': {
    category: 'Sciences',
    iconName: 'Dna',
    description: 'Cell biology, genetics, ecology, plant and animal physiology, and human anatomy aligned with national syllabus standards.',
  },
  'ict': {
    category: 'Technology',
    iconName: 'Cpu',
    description: 'Computer science principles, algorithms, data structures, networking, web development, and digital literacy.',
  },
  'history': {
    category: 'Humanities',
    iconName: 'History',
    description: 'Pre-colonial Rwanda, African history, world civilizations, national unity, and civic governance.',
  },
  'geography': {
    category: 'Humanities',
    iconName: 'Globe',
    description: 'Physical landscape of Rwanda, climatology, geological formations, river drainage, and environmental resource management.',
  },
  'economics': {
    category: 'Humanities',
    iconName: 'TrendingUp',
    description: 'Microeconomics, macroeconomics, market structures, public finance, international trade, and Rwandan economic policy.',
  },
  'entrepreneurship': {
    category: 'Humanities',
    iconName: 'TrendingUp',
    description: 'Business ideation, financial literacy, market research, business planning, and enterprise ethics.',
  },
  'english': {
    category: 'Languages',
    iconName: 'BookOpen',
    description: 'English language skills, grammar, literature analysis, essay writing, and academic comprehension.',
  },
  'kinyarwanda': {
    category: 'Languages',
    iconName: 'BookOpen',
    description: "Ikinyarwanda cy'umwimerere, ubuvanganzo, ikibonezamvugo, no kubungabunga umuco nyarwanda.",
  },
  'french': {
    category: 'Languages',
    iconName: 'BookOpen',
    description: 'Langue française, grammaire, littérature, compréhension orale et écrite selon le curriculum CBC.',
  },
  'kiswahili': {
    category: 'Languages',
    iconName: 'BookOpen',
    description: 'Sarufi ya Kiswahili, fasihi, mazungumzo, na ufahamu wa lugha ya Afrika Mashariki.',
  },
  'religious studies': {
    category: 'Humanities',
    iconName: 'Award',
    description: 'Religious and moral education, ethics, social values, and philosophical foundations.',
  },
};

// Pure dynamic generator creating curriculum taxonomy directly from real library records
export const deriveCurriculumSubjects = (resources: LibraryResource[] = cachedLibraryResources): CurriculumSubject[] => {
  const subjectMap = new Map<string, { name: string; books: LibraryResource[] }>();

  resources.forEach((r) => {
    const rawSub = (r.subject || 'General Curriculum').trim();
    const key = rawSub.toLowerCase();
    if (!subjectMap.has(key)) {
      subjectMap.set(key, { name: rawSub, books: [] });
    }
    subjectMap.get(key)!.books.push(r);
  });

  const derived: CurriculumSubject[] = [];

  subjectMap.forEach(({ name, books }, key) => {
    const meta = SUBJECT_META[key] || {
      category: 'Sciences' as const,
      iconName: 'BookOpen',
      description: `Official Rwanda Basic Education Board curriculum resources and textbooks for ${name}.`,
    };

    const levels = Array.from(
      new Set(books.flatMap((b) => b.levels).filter(Boolean))
    ) as EducationLevel[];

    const topics = books.slice(0, 8).map((b, idx) => ({
      id: `top-${key}-${b.id || idx}`,
      subjectId: key,
      title: b.title,
      level: b.levels[0] || ('Senior 1' as EducationLevel),
      term: (idx % 3 === 0 ? 'Term 1' : idx % 3 === 1 ? 'Term 2' : 'Term 3') as any,
      summary: b.summary || `Approved syllabus textbook for ${b.title}.`,
      coreConcepts: Array.isArray(b.topics) && b.topics.length > 0 ? b.topics : [name, b.levels[0] || 'General'],
      recommendedResourceIds: [b.id],
      pastPaperQuestionCount: 0,
      labExperimentCount: 0,
      difficulty: 'moderate' as const,
      examWeight: 'Official Curriculum',
    }));

    derived.push({
      id: key.replace(/\s+/g, '-'),
      name,
      code: name.slice(0, 3).toUpperCase(),
      category: meta.category,
      description: meta.description,
      levels: levels.length > 0 ? levels : ['Senior 1', 'Senior 2', 'Senior 3', 'Senior 4', 'Senior 5', 'Senior 6'],
      topics,
      totalResourcesCount: books.length,
      iconName: meta.iconName,
      gradeDifficulty: {
        S1: 'easier',
        S2: 'moderate',
        S3: 'challenging',
        S4: 'challenging',
        S5: 'very_challenging',
        S6: 'very_challenging',
      },
      hardestTopics: books.slice(0, 4).map((b) => b.title),
      studyFirstAdvice: `Begin with foundational concepts in ${name} before progressing to advanced syllabus units.`,
      difficultySpikeYears: `Ordinary Level (S1-S3) builds core competence; Advanced Level (S4-S6) introduces in-depth analytical frameworks.`,
    });
  });

  return derived.sort((a, b) => b.totalResourcesCount - a.totalResourcesCount);
};

export const curriculumSubjects: CurriculumSubject[] = deriveCurriculumSubjects(cachedLibraryResources);

// Query catalog resources
export const getLibraryResources = (): LibraryResource[] => {
  return cachedLibraryResources;
};

export const getResourceById = (id: string): LibraryResource | undefined => {
  return cachedLibraryResources.find((r) => r.id === id || r.id === `reb-${id}` || String(r.id).replace('reb-', '') === id);
};

export const getCurriculumSubjects = (resources?: LibraryResource[]): CurriculumSubject[] => {
  return deriveCurriculumSubjects(resources || cachedLibraryResources);
};

export const getSubjectById = (id: string, resources?: LibraryResource[]): CurriculumSubject | undefined => {
  const list = getCurriculumSubjects(resources);
  return list.find((s) => s.id === id || s.name.toLowerCase() === id.toLowerCase());
};

export const getResourcesForCombination = (combination: StudentCombination | string, level?: EducationLevel): LibraryResource[] => {
  return cachedLibraryResources.filter((r) => {
    const matchCombo =
      combination === 'All' ||
      combination === 'All Streams' ||
      r.combinations.some((c) => String(c).toLowerCase().includes(String(combination).toLowerCase())) ||
      r.combinations.includes('All Streams' as any);
    const matchLevel = !level || level === 'General' || r.levels.includes(level) || r.levels.includes('General');
    return matchCombo && matchLevel;
  });
};

// Reading Progress Helpers (Real localStorage sync + Firestore real-time)
export const getReadingProgress = (): ReadingProgressItem[] => {
  try {
    const stored = localStorage.getItem(STORAGE_KEYS.READING_PROGRESS);
    return stored ? JSON.parse(stored) : [];
  } catch {
    return [];
  }
};

export const updateReadingProgress = (item: ReadingProgressItem, userId?: string) => {
  const current = getReadingProgress();
  const existingIndex = current.findIndex((i) => i.resourceId === item.resourceId);
  let updated: ReadingProgressItem[];
  if (existingIndex >= 0) {
    updated = [...current];
    updated[existingIndex] = item;
  } else {
    updated = [item, ...current];
  }
  localStorage.setItem(STORAGE_KEYS.READING_PROGRESS, JSON.stringify(updated));

  // Persist to Firestore
  saveReadingProgressFirestore(item, userId);
};

// Bookmarks Helpers
export const getBookmarks = (): LibraryBookmark[] => {
  try {
    const stored = localStorage.getItem(STORAGE_KEYS.BOOKMARKS);
    return stored ? JSON.parse(stored) : [];
  } catch {
    return [];
  }
};

export const addBookmark = (bookmark: Omit<LibraryBookmark, 'id' | 'createdAt'>, userId?: string) => {
  const current = getBookmarks();
  const newBm: LibraryBookmark = {
    ...bookmark,
    id: `bm-${Date.now()}`,
    createdAt: new Date().toISOString().split('T')[0],
  };
  const updated = [newBm, ...current];
  localStorage.setItem(STORAGE_KEYS.BOOKMARKS, JSON.stringify(updated));

  // Persist to Firestore
  saveLibraryBookmarkFirestore(bookmark, userId);
  return newBm;
};

// Private Notes Helpers
export const getStudentNotes = (): StudentPrivateNote[] => {
  try {
    const stored = localStorage.getItem(STORAGE_KEYS.NOTES);
    return stored ? JSON.parse(stored) : [];
  } catch {
    return [];
  }
};

export const addStudentNote = (note: Omit<StudentPrivateNote, 'id' | 'createdAt'>, userId?: string) => {
  const current = getStudentNotes();
  const newNote: StudentPrivateNote = {
    ...note,
    id: `note-${Date.now()}`,
    createdAt: new Date().toISOString().split('T')[0],
  };
  const updated = [newNote, ...current];
  localStorage.setItem(STORAGE_KEYS.NOTES, JSON.stringify(updated));

  // Persist to Firestore
  saveLibraryNoteFirestore(note, userId);
  return newNote;
};

// Physical Reservations Helpers
export const getReservations = (): BookReservation[] => {
  try {
    const stored = localStorage.getItem(STORAGE_KEYS.RESERVATIONS);
    return stored ? JSON.parse(stored) : [];
  } catch {
    return [];
  }
};

export const createReservation = (reservation: Omit<BookReservation, 'id' | 'reservedAt' | 'status'>, userId?: string) => {
  const current = getReservations();
  const newRes: BookReservation = {
    ...reservation,
    id: `res-${Date.now()}`,
    reservedAt: new Date().toISOString().split('T')[0],
    status: 'ready_for_pickup',
  };
  const updated = [newRes, ...current];
  localStorage.setItem(STORAGE_KEYS.RESERVATIONS, JSON.stringify(updated));

  // Persist to Firestore
  createBookReservationFirestore(reservation, userId);
  return newRes;
};

// Study Goals Helpers
export const getStudyGoals = (): StudyGoal => {
  try {
    const stored = localStorage.getItem(STORAGE_KEYS.GOALS);
    if (stored) return JSON.parse(stored);
  } catch {
    // ignore
  }
  const reading = getReadingProgress();
  const completed = reading.filter((r) => r.progressPercent >= 100).length;
  return {
    targetBooks: Math.max(4, completed + 2),
    completedBooks: completed,
    weeklyTargetHours: 12,
    completedHours: Math.min(12, Math.round(reading.length * 1.8 * 10) / 10),
    streakDays: reading.length > 0 ? 3 : 0,
  };
};

// Socratic AI Study Assistant Response Generator using Real API backend
export const processAiStudyQuery = async (
  query: string,
  mode: AiStudyMode,
  context?: { level?: string; subject?: string; bookId?: string; language?: 'English' | 'Kinyarwanda' | 'French' }
): Promise<AiMessage> => {
  const book = context?.bookId ? getResourceById(context.bookId) : undefined;
  const activeSubject = context?.subject || book?.subject || 'Rwandan Academic Curriculum';
  const activeLevel = context?.level || (book?.levels ? book.levels.join(', ') : 'Secondary (S1-S6)');
  const lang = context?.language || 'English';

  try {
    const response = await fetch('/api/public-ai', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        message: query,
        assistantType: 'library_tutor',
        publicContext: {
          role: 'NSS Socratic AI Academic Study Tutor',
          curriculum: 'National Competency-Based Curriculum (CBC)',
          mode,
          subject: activeSubject,
          level: activeLevel,
          bookTitle: book?.title,
          language: lang,
          guidelines: [
            'Provide clear, rigorous, Socratic pedagogical explanations aligned with NESA examination standards.',
            'Include mathematical derivations, formula breakdowns, or step-by-step diagnostic reasoning where applicable.',
            'Maintain an encouraging, academic tone suitable for Rwandan secondary scholars.',
          ],
        },
      }),
    });

    if (response.ok) {
      const data = await response.json();
      if (data && data.reply) {
        return {
          id: `ai-${Date.now()}`,
          sender: 'assistant',
          content: data.reply,
          timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
          mode,
        };
      }
    }
  } catch (err) {
    console.warn('Backend AI endpoint call fallback:', err);
  }

  // Socratic explanation fallback
  await new Promise((resolve) => setTimeout(resolve, 600));
  const time = new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });

  if (mode === 'practice_quiz') {
    return {
      id: `ai-${Date.now()}`,
      sender: 'assistant',
      content: `Here is a diagnostic practice check for **${activeSubject} (${activeLevel})** to test your core conceptual mastery:`,
      timestamp: time,
      mode,
      quizQuestions: [
        {
          question: `In ${activeSubject}, which principle governs equilibrium conditions and fundamental conservation laws?`,
          options: [
            'Conservation of Energy / Governing Equations',
            'Arbitrary scalar approximation',
            'Empirical guess without boundary checks',
            'Non-uniform variable shift',
          ],
          correctOptionIndex: 0,
          explanation: 'Fundamental conservation theorems state that the total quantity in an isolated system remains constant over time.',
        },
      ],
      suggestedFollowUps: [
        'Explain question 1 in detail',
        'Generate another quiz question',
        'Show NESA past exam questions on this topic',
      ],
    };
  }

  if (mode === 'study_planner') {
    return {
      id: `ai-${Date.now()}`,
      sender: 'assistant',
      content: `### 5-Day Revision Schedule: **${activeSubject}** (${activeLevel})\n\n- **Day 1 (Foundation):** Review core definitions, terminology, and foundational formulas from Unit 1.\n- **Day 2 (Mechanics & Derivations):** Work through 5 step-by-step worked examples without checking solutions first.\n- **Day 3 (Diagnostic Problem Solving):** Complete end-of-chapter diagnostic exercises from the textbook.\n- **Day 4 (Past Paper Practice):** Solve 3 authentic NESA past examination questions under timed conditions.\n- **Day 5 (Review & Synthesis):** Summarize key takeaway notes into your private digital notebook and review flashcards.`,
      timestamp: time,
      mode,
      suggestedFollowUps: [
        'How to adjust this for exam week?',
        'Give me 3 diagnostic practice problems',
        'Add this to my study goals',
      ],
    };
  }

  return {
    id: `ai-${Date.now()}`,
    sender: 'assistant',
    content: `### Socratic Breakdown: **${query}**\n\nWhen analyzing this topic in **${activeSubject} (${activeLevel})**, consider the governing principles defined in the Rwanda CBC curriculum:\n\n1. **Core Concept:** Identify the physical parameters and state all initial assumptions.\n2. **Theoretical Formulation:** Apply the relevant governing equation or analytical relation.\n3. **Practical Application:** Connect the theoretical model with exam problem scenarios and laboratory observations.\n\n*Would you like to solve a diagnostic question on this or explore related chapters in the textbook?*`,
    timestamp: time,
    mode,
    suggestedFollowUps: [
      `Show sample exam questions for ${activeSubject}`,
      'Give me a practice quiz',
      'Explain step 2 in more detail',
    ],
  };
};
