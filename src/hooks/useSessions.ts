import { useQuery } from '@tanstack/react-query';
import { getSessions } from '@/services/sessionsApi';
export const sessionKeys = { all: ['sessions'] as const };
export function useSessions() { return useQuery({ queryKey: sessionKeys.all, queryFn: getSessions, staleTime: 60_000 }); }
