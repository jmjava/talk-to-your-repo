import { render, screen, fireEvent } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import InputArea from './InputArea';

describe('InputArea', () => {
  test('renders input field and send button', () => {
    const mockSendMessage = jest.fn();
    render(<InputArea onSendMessage={mockSendMessage} />);

    expect(screen.getByPlaceholderText(/Ask a question about your codebase/i)).toBeInTheDocument();
    expect(screen.getByRole('button', { name: /Send/i })).toBeInTheDocument();
  });

  test('calls onSendMessage when form is submitted', () => {
    const mockSendMessage = jest.fn();
    render(<InputArea onSendMessage={mockSendMessage} />);

    const input = screen.getByPlaceholderText(/Ask a question about your codebase/i);
    const button = screen.getByRole('button', { name: /Send/i });

    fireEvent.change(input, { target: { value: 'Test question' } });
    fireEvent.click(button);

    expect(mockSendMessage).toHaveBeenCalledWith('Test question');
  });

  test('calls onSendMessage when Enter key is pressed', async () => {
    const user = userEvent.setup();
    const mockSendMessage = jest.fn();
    render(<InputArea onSendMessage={mockSendMessage} />);

    const input = screen.getByPlaceholderText(/Ask a question about your codebase/i);

    await user.type(input, 'Test question');
    await user.keyboard('{Enter}');

    expect(mockSendMessage).toHaveBeenCalledWith('Test question');
  });

  test('does not send message when Shift+Enter is pressed', async () => {
    const user = userEvent.setup();
    const mockSendMessage = jest.fn();
    render(<InputArea onSendMessage={mockSendMessage} />);

    const input = screen.getByPlaceholderText(/Ask a question about your codebase/i);

    await user.type(input, 'Test question');
    await user.keyboard('{Shift>}{Enter}{/Shift}');

    expect(mockSendMessage).not.toHaveBeenCalled();
  });

  test('does not send empty message', () => {
    const mockSendMessage = jest.fn();
    render(<InputArea onSendMessage={mockSendMessage} />);

    const input = screen.getByPlaceholderText(/Ask a question about your codebase/i);
    const button = screen.getByRole('button', { name: /Send/i });

    // Try to send empty message
    fireEvent.click(button);

    expect(mockSendMessage).not.toHaveBeenCalled();
  });

  test('does not send message with only whitespace', () => {
    const mockSendMessage = jest.fn();
    render(<InputArea onSendMessage={mockSendMessage} />);

    const input = screen.getByPlaceholderText(/Ask a question about your codebase/i);
    const button = screen.getByRole('button', { name: /Send/i });

    fireEvent.change(input, { target: { value: '   ' } });
    fireEvent.click(button);

    expect(mockSendMessage).not.toHaveBeenCalled();
  });

  test('clears input after sending', () => {
    const mockSendMessage = jest.fn();
    render(<InputArea onSendMessage={mockSendMessage} />);

    const input = screen.getByPlaceholderText(/Ask a question about your codebase/i);
    const button = screen.getByRole('button', { name: /Send/i });

    fireEvent.change(input, { target: { value: 'Test question' } });
    fireEvent.click(button);

    expect(input.value).toBe('');
  });

  test('disables input when disabled prop is true', () => {
    render(<InputArea onSendMessage={jest.fn()} disabled={true} />);

    const input = screen.getByPlaceholderText(/Ask a question about your codebase/i);
    const button = screen.getByRole('button', { name: /Sending.../i });

    expect(input).toBeDisabled();
    expect(button).toBeDisabled();
  });

  test('send button is disabled when input is empty', () => {
    render(<InputArea onSendMessage={jest.fn()} />);

    const input = screen.getByPlaceholderText(/Ask a question about your codebase/i);
    const button = screen.getByRole('button', { name: /Send/i });

    expect(input.value).toBe('');
    expect(button).toBeDisabled();
  });

  test('send button is enabled when input has content', () => {
    render(<InputArea onSendMessage={jest.fn()} />);

    const input = screen.getByPlaceholderText(/Ask a question about your codebase/i);
    const button = screen.getByRole('button', { name: /Send/i });

    fireEvent.change(input, { target: { value: 'Test question' } });

    expect(button).not.toBeDisabled();
  });
});
