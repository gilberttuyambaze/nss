export type ResourceType =
  | 'textbook'
  | 'reference_book'
  | 'past_paper'
  | 'study_guide'
  | 'lab_manual'
  | 'research_paper'
  | 'formula_sheet';

export type AvailabilityStatus = 'available' | 'borrowed' | 'reserved' | 'reference_only';

export type DigitalAccessType = 'open_access' | 'licensed_ebook' | 'physical_only' | 'preview_available';

export type EducationLevel =
  | 'Senior 1'
  | 'Senior 2'
  | 'Senior 3'
  | 'Senior 4'
  | 'Senior 5'
  | 'Senior 6'
  | 'Primary 1'
  | 'Primary 2'
  | 'Primary 3'
  | 'Primary 4'
  | 'Primary 5'
  | 'Primary 6'
  | 'Nursery 1'
  | 'Nursery 2'
  | 'Nursery 3'
  | 'General';

/**
 * Rwanda MINEDUC Learning Pathways & Streams (Upper Secondary S4-S6):
 * 1. Mathematics and Sciences:
 *    - Stream 1: Mathematics + Sciences (Math, Physics, Chemistry, Biology) -> Medicine, Engineering, Agriculture, Tech
 *    - Stream 2: Math + Economics + Geography + Physics -> Business, Logistics, Finance, Statistics, GIS, Data Science
 * 2. Arts and Humanities:
 *    - Core: History, Geography, Literature, Psychology -> Law, Governance, Education, Social Sciences
 * 3. Languages:
 *    - Core: English, French, Kinyarwanda, Kiswahili -> Journalism, Diplomacy, Translation, Tourism
 * 4. Common Core (Mandatory to all pathways):
 *    - Mathematics, English, ICT, Entrepreneurship
 * 5. Ordinary Level (S1-S3 Foundation)
 */
export type AcademicStream =
  | 'Math & Sciences (Stream 1)'
  | 'Math, Economics & Geo (Stream 2)'
  | 'Arts & Humanities'
  | 'Languages'
  | 'Common Core (All Streams)'
  | 'O-Level Foundation'
  | 'All Streams';

// Backward compatibility alias
export type StudentCombination = AcademicStream;

export interface LearningPathwayInfo {
  id: string;
  streamName: AcademicStream;
  pathwayGroup: 'Mathematics & Sciences' | 'Arts & Humanities' | 'Languages' | 'Common Core' | 'Ordinary Level';
  title: string;
  code: string;
  badge: string;
  subjects: string[];
  careerOpportunities: string[];
  mandatoryCommonSubjects: string[];
  description: string;
  iconName: string;
}

export type SubjectDifficulty = 'easier' | 'moderate' | 'challenging' | 'very_challenging' | 'not_applicable';

export interface LibraryResource {
  id: string;
  title: string;
  subtitle?: string;
  authors: string[];
  isbn?: string;
  edition?: string;
  publisher?: string;
  year: number;
  subject: string;
  topics: string[];
  levels: EducationLevel[];
  combinations: AcademicStream[];
  streams?: AcademicStream[];
  resourceType: ResourceType;
  availability: AvailabilityStatus;
  physicalLocation: string; // e.g., "Academic Resource Library · Shelf PHY-04"
  totalCopies: number;
  availableCopies: number;
  digitalAccess: DigitalAccessType;
  rating: number;
  pages: number;
  language: 'English' | 'Kinyarwanda' | 'French';
  coverUrl: string;
  summary: string;
  tableOfContents: string[];
  keyLearningOutcomes: string[];
  sampleContent?: string;
  relatedPastPaperIds?: string[];
  relatedTopicIds?: string[];
  fileSize?: string;
  downloadUrl?: string;
}

export interface CurriculumTopic {
  id: string;
  subjectId: string;
  title: string;
  level: EducationLevel;
  term: 'Term 1' | 'Term 2' | 'Term 3';
  summary: string;
  coreConcepts: string[];
  recommendedResourceIds: string[];
  pastPaperQuestionCount: number;
  labExperimentCount: number;
  difficulty?: 'moderate' | 'challenging' | 'very_challenging';
  examWeight?: string;
}

export interface CurriculumSubject {
  id: string;
  name: string;
  code: string;
  category: 'Sciences' | 'Technology' | 'Mathematics' | 'Humanities' | 'Languages' | 'Arts & Sports';
  description: string;
  levels: EducationLevel[];
  topics: CurriculumTopic[];
  totalResourcesCount: number;
  iconName: string;
  gradeDifficulty: Record<'S1' | 'S2' | 'S3' | 'S4' | 'S5' | 'S6', SubjectDifficulty>;
  hardestTopics: string[];
  studyFirstAdvice: string;
  difficultySpikeYears: string;
}

export interface ReadingProgressItem {
  resourceId: string;
  title: string;
  subject: string;
  coverUrl: string;
  progressPercent: number;
  currentPage: number;
  totalPages: number;
  lastReadDate: string;
  status: 'reading' | 'completed' | 'saved';
}

export interface LibraryBookmark {
  id: string;
  resourceId: string;
  resourceTitle: string;
  chapter: string;
  page: number;
  note: string;
  createdAt: string;
}

export interface StudentPrivateNote {
  id: string;
  resourceId: string;
  resourceTitle: string;
  chapter: string;
  page: number;
  content: string;
  createdAt: string;
}

export interface BookReservation {
  id: string;
  resourceId: string;
  resourceTitle: string;
  shelfLocation: string;
  studentName: string;
  studentId: string;
  combination: string;
  reservedAt: string;
  pickupDeadline: string;
  status: 'pending' | 'ready_for_pickup' | 'borrowed' | 'cancelled';
}

export interface StudyGoal {
  targetBooks: number;
  completedBooks: number;
  weeklyTargetHours: number;
  completedHours: number;
  streakDays: number;
}

export interface StudentResourceRequest {
  id: string;
  title: string;
  subject: string;
  level: string;
  reason: string;
  studentName: string;
  requestedAt: string;
  status: 'under_review' | 'ordered' | 'available';
}

export type AiStudyMode =
  | 'library_search'
  | 'explain_concept'
  | 'practice_quiz'
  | 'study_planner'
  | 'ask_book'
  | 'research_companion';

export interface AiMessage {
  id: string;
  sender: 'user' | 'assistant';
  content: string;
  timestamp: string;
  mode?: AiStudyMode;
  citations?: {
    resourceId: string;
    title: string;
    chapter?: string;
    page?: number;
    quote?: string;
  }[];
  suggestedFollowUps?: string[];
  quizQuestions?: {
    question: string;
    options: string[];
    correctIndex: number;
    explanation: string;
    topic: string;
  }[];
  studyPlanDays?: {
    day: string;
    topic: string;
    duration: string;
    targetResourceId: string;
    targetResourceTitle: string;
    action: string;
  }[];
}
