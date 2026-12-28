jest.mock('@/services/sessionsApi', () => ({ getSessions: jest.fn() }));
jest.mock('@/services/bookingsApi', () => ({ getBookings: jest.fn().mockResolvedValue([]) }));
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { render, waitFor } from '@testing-library/react-native';
import SessionsScreen from '@/app/(tabs)';
import { AuthProvider } from '@/context/AuthContext';
import { getSessions } from '@/services/sessionsApi';
import type { TutorSession } from '@/types/tutoring';
const mockGetSessions = getSessions as jest.MockedFunction<typeof getSessions>;
const clients: QueryClient[] = [];
afterEach(() => { clients.forEach((client) => client.clear()); clients.length = 0; });
const sample: TutorSession = { id: 9, subject: 'Discrete Math', tutor: 'Nina Flores', category: 'Math', description: 'Logic and proofs.', day: 'Fri', start_time: '14:00', end_time: '15:30', room: 'Science Hall', lat: 8.45, lng: 124.63, seats: 4, color: '#DB2777' };
async function renderScreen() { const client = new QueryClient({ defaultOptions: { queries: { retry: false } } }); clients.push(client); return render(<QueryClientProvider client={client}><AuthProvider><SessionsScreen /></AuthProvider></QueryClientProvider>); }
describe('SessionsScreen', () => {
  it('renders sessions from the service', async () => { mockGetSessions.mockResolvedValueOnce([sample]); const screen = await renderScreen(); await waitFor(() => expect(screen.getByText('Discrete Math')).toBeTruthy()); });
  it('shows a retry state when the service fails', async () => { mockGetSessions.mockRejectedValueOnce(new Error('offline')); const screen = await renderScreen(); await waitFor(() => expect(screen.getByText('Could not load sessions')).toBeTruthy()); expect(screen.getByRole('button', { name: 'Retry' })).toBeTruthy(); });
});

