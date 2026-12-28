import type { TutorSession } from '@/types/tutoring';

function minutes(time: string): number {
  const [hours, mins] = time.split(':').map(Number);
  return hours * 60 + mins;
}

export function hasConflict(candidate: TutorSession, bookedSessions: TutorSession[]): TutorSession | null {
  return bookedSessions.find((booked) => booked.id !== candidate.id && booked.day === candidate.day && minutes(candidate.start_time) < minutes(booked.end_time) && minutes(candidate.end_time) > minutes(booked.start_time)) ?? null;
}
