import { useQuery } from '@tanstack/react-query';
import { getBookings } from '@/services/bookingsApi';
export const bookingKeys = { all: (userId: string) => ['bookings', userId] as const };
export function useBookings(userId: string) { return useQuery({ queryKey: bookingKeys.all(userId), queryFn: () => getBookings(userId), staleTime: 15_000 }); }
