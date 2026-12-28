import type { Category, TutorSession } from '@/types/tutoring';

export function filterSessions(sessions: TutorSession[], query: string, category: Category | 'All'): TutorSession[] {
  const needle = query.trim().toLocaleLowerCase();
  return sessions.filter((session) => {
    const matchesText = !needle || `${session.subject} ${session.tutor}`.toLocaleLowerCase().includes(needle);
    return matchesText && (category === 'All' || session.category === category);
  });
}
