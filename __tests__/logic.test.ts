import type { TutorSession } from '@/types/tutoring';
import { filterSessions } from '@/utils/filterSessions';
import { hasConflict } from '@/utils/hasConflict';
import { distanceM } from '@/utils/distance';

const base: TutorSession = { id: 1, subject: 'Data Structures', tutor: 'Ana Cruz', category: 'Programming', description: 'Practice', day: 'Mon', start_time: '15:00', end_time: '16:30', room: 'ICT 2', lat: 8.4542, lng: 124.6319, seats: 5, color: '#2563EB' };
const session = (overrides: Partial<TutorSession>): TutorSession => ({ ...base, ...overrides });

describe('filterSessions', () => {
  it('matches a subject without case sensitivity', () => expect(filterSessions([base], 'data', 'All')).toHaveLength(1));
  it('matches a tutor name', () => expect(filterSessions([base], 'ANA', 'All')).toHaveLength(1));
  it('combines category and search filters', () => expect(filterSessions([base, session({ id: 2, subject: 'Calculus', category: 'Math' })], 'cal', 'Math')).toHaveLength(1));
  it('returns no result for a nonmatch', () => expect(filterSessions([base], 'biology', 'All')).toHaveLength(0));
});

describe('hasConflict', () => {
  it('finds an overlapping session', () => expect(hasConflict(session({ id: 2, start_time: '16:00', end_time: '17:00' }), [base])?.id).toBe(1));
  it('allows sessions that only touch', () => expect(hasConflict(session({ id: 2, start_time: '16:30', end_time: '17:00' }), [base])).toBeNull());
  it('ignores sessions on another day', () => expect(hasConflict(session({ id: 2, day: 'Tue' }), [base])).toBeNull());
  it('returns null for an empty booking list', () => expect(hasConflict(base, [])).toBeNull());
});

describe('distanceM', () => {
  it('returns zero for the same point', () => expect(distanceM(8, 124, 8, 124)).toBe(0));
  it('returns a positive distance for separate points', () => expect(distanceM(8, 124, 8.001, 124)).toBeGreaterThan(100));
});
