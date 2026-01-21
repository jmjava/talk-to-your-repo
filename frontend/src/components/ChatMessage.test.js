import { render, screen } from '@testing-library/react';
import ChatMessage from './ChatMessage';

describe('ChatMessage', () => {
  test('renders user message', () => {
    const message = {
      id: 1,
      text: 'Test message',
      sender: 'user',
      timestamp: new Date(),
    };

    render(<ChatMessage message={message} />);
    expect(screen.getByText('Test message')).toBeInTheDocument();
    expect(screen.getByText('You')).toBeInTheDocument();
  });

  test('renders assistant message', () => {
    const message = {
      id: 2,
      text: 'Assistant response',
      sender: 'assistant',
      timestamp: new Date(),
    };

    render(<ChatMessage message={message} />);
    expect(screen.getByText('Assistant response')).toBeInTheDocument();
    expect(screen.getByText('Assistant')).toBeInTheDocument();
  });

  test('renders error message', () => {
    const message = {
      id: 3,
      text: 'Error occurred',
      sender: 'assistant',
      isError: true,
      timestamp: new Date(),
    };

    render(<ChatMessage message={message} />);
    expect(screen.getByText('Error occurred')).toBeInTheDocument();
  });
});
