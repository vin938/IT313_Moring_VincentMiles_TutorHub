import { fireEvent, render } from '@testing-library/react-native';
import { SessionCard } from '@/components/SessionCard';
import type { TutorSession } from '@/types/tutoring';
const session: TutorSession = { id: 1, subject: 'Data Structures', tutor: 'Ana Cruz', category: 'Programming', description: 'Practice stacks and queues.', day: 'Mon', start_time: '15:00', end_time: '16:30', room: 'Lab 2', lat: 8.45, lng: 124.63, seats: 4, color: '#2563EB' };
describe('SessionCard', () => {
  it('shows the subject and schedule', async () => { const screen = await render(<SessionCard session={session} onPress={() => undefined} />); expect(screen.getByText('Data Structures')).toBeTruthy(); expect(screen.getByText('Programming · Mon, 15:00–16:30')).toBeTruthy(); });
  it('shows the booked badge and responds to a press', async () => { const onPress = jest.fn(); const screen = await render(<SessionCard session={session} booked onPress={onPress} />); fireEvent.press(screen.getByRole('button')); expect(screen.getByText('BOOKED')).toBeTruthy(); expect(onPress).toHaveBeenCalledWith(session); });
});
