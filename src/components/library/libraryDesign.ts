export const libraryDesign = {
  colors: {
    base: 'var(--library-base)',
    emerald: 'var(--library-neon)',
    mint: 'var(--library-mint)',
    amber: 'var(--library-amber)',
  },
  glass: { base: 'library-glass', raised: 'library-glass-raised', overlay: 'library-glass-overlay' },
  radius: { panel: 'var(--library-radius-panel)', control: 'var(--library-radius-control)' },
  motion: { fast: 'var(--library-motion-fast)', normal: 'var(--library-motion-normal)' },
} as const

export const libraryUi = {
  en: {
    searchPlaceholder: 'Search the NSS knowledge archive…',
    status: '1,240 TITLES · 86 PAST PAPERS · SYNCED 20 SEP 2026',
    continueReading: 'Continue reading',
    recentlyAdded: 'Recently added',
    pastPapers: 'Past papers by year',
    browseSubjects: 'Browse by subject',
    viewAll: 'View all',
    tutorNote: 'Answers are based on library content.',
  },
  fr: { searchPlaceholder: 'Rechercher dans les ressources NSS…', status: '1 240 TITRES · 86 ÉPREUVES · SYNCHRONISÉ LE 20 SEP 2026', continueReading: 'Continuer la lecture', recentlyAdded: 'Ajouts récents', pastPapers: 'Épreuves par année', browseSubjects: 'Explorer par matière', viewAll: 'Voir tout', tutorNote: 'Les réponses sont basées sur le contenu de la bibliothèque.' },
  rw: { searchPlaceholder: 'Shakisha mu bubiko bwa NSS…', status: 'IBITABO 1,240 · IBIZAMINI 86 · BYAHUZWEMO 20 SEP 2026', continueReading: 'Komeza gusoma', recentlyAdded: 'Byongewe vuba', pastPapers: 'Ibizamini hakurikijwe umwaka', browseSubjects: 'Shakisha ku isomo', viewAll: 'Reba byose', tutorNote: 'Ibisubizo bishingiye ku biri mu bubiko.' },
} as const

export type LibraryLanguage = keyof typeof libraryUi
