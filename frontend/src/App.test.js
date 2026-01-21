import { render, screen, waitFor, fireEvent } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import App from './App';

// Mock fetch
global.fetch = jest.fn();

describe('App', () => {
  beforeEach(() => {
    fetch.mockClear();
  });

  test('renders welcome message', () => {
    render(<App />);
    expect(screen.getByText(/Welcome!/i)).toBeInTheDocument();
    expect(screen.getByText(/Ask me anything about your codebase/i)).toBeInTheDocument();
  });

  test('renders example questions in welcome message', () => {
    render(<App />);
    expect(screen.getByText(/How does authentication work\?/i)).toBeInTheDocument();
    expect(screen.getByText(/Show me the main entry point/i)).toBeInTheDocument();
    expect(screen.getByText(/What are the API endpoints\?/i)).toBeInTheDocument();
  });

  test('sends message and displays response', async () => {
    const user = userEvent.setup();
    const mockResponse = {
      response: 'Test response from API',
      references: [],
    };

    fetch.mockResolvedValueOnce({
      ok: true,
      json: async () => mockResponse,
    });

    render(<App />);

    // Find input and button
    const input = screen.getByPlaceholderText(/Ask a question about your codebase/i);
    const button = screen.getByRole('button', { name: /Send/i });

    // Type and send message
    await user.type(input, 'Test question');
    await user.click(button);

    // Wait for user message to appear
    await waitFor(() => {
      expect(screen.getByText('Test question')).toBeInTheDocument();
      expect(screen.getByText('You')).toBeInTheDocument();
    });

    // Wait for assistant response
    await waitFor(() => {
      expect(screen.getByText('Test response from API')).toBeInTheDocument();
      expect(screen.getByText('Assistant')).toBeInTheDocument();
    });

    // Verify fetch was called correctly
    expect(fetch).toHaveBeenCalledWith(
      expect.stringContaining('/api/v1/chat'),
      expect.objectContaining({
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({ message: 'Test question' }),
      })
    );
  });

  test('displays references when provided in response', async () => {
    const user = userEvent.setup();
    const mockResponse = {
      response: 'Test response',
      references: [
        {
          file: 'App.java',
          path: 'src/main/java/App.java',
          line: 42,
          content: 'public void main()',
        },
      ],
    };

    fetch.mockResolvedValueOnce({
      ok: true,
      json: async () => mockResponse,
    });

    render(<App />);

    const input = screen.getByPlaceholderText(/Ask a question about your codebase/i);
    const button = screen.getByRole('button', { name: /Send/i });

    await user.type(input, 'Test question');
    await user.click(button);

    // Wait for references to appear
    await waitFor(() => {
      expect(screen.getByText('References')).toBeInTheDocument();
      expect(screen.getByText('App.java')).toBeInTheDocument();
    });
  });

  test('shows loading message while fetching', async () => {
    const user = userEvent.setup();

    // Create a promise we can control
    let resolveFetch;
    const fetchPromise = new Promise((resolve) => {
      resolveFetch = resolve;
    });

    fetch.mockReturnValueOnce(fetchPromise);

    render(<App />);

    const input = screen.getByPlaceholderText(/Ask a question about your codebase/i);
    const button = screen.getByRole('button', { name: /Send/i });

    await user.type(input, 'Test question');
    await user.click(button);

    // Wait for loading message
    await waitFor(() => {
      expect(screen.getByText(/Thinking.../i)).toBeInTheDocument();
    });

    // Resolve the fetch
    resolveFetch({
      ok: true,
      json: async () => ({ response: 'Done', references: [] }),
    });

    // Wait for loading to disappear
    await waitFor(() => {
      expect(screen.queryByText(/Thinking.../i)).not.toBeInTheDocument();
    });
  });

  test('handles HTTP error responses', async () => {
    const user = userEvent.setup();

    fetch.mockResolvedValueOnce({
      ok: false,
      status: 500,
      json: async () => ({ error: 'Internal server error' }),
    });

    render(<App />);

    const input = screen.getByPlaceholderText(/Ask a question about your codebase/i);
    const button = screen.getByRole('button', { name: /Send/i });

    await user.type(input, 'Test question');
    await user.click(button);

    // Wait for error message
    await waitFor(() => {
      expect(screen.getByText(/Error: HTTP error! status: 500/i)).toBeInTheDocument();
    });
  });

  test('handles fetch network error', async () => {
    const user = userEvent.setup();

    fetch.mockRejectedValueOnce(new Error('Network error'));

    render(<App />);

    const input = screen.getByPlaceholderText(/Ask a question about your codebase/i);
    const button = screen.getByRole('button', { name: /Send/i });

    await user.type(input, 'Test question');
    await user.click(button);

    // Wait for error message
    await waitFor(() => {
      expect(screen.getByText(/Error: Network error/i)).toBeInTheDocument();
      expect(screen.getByText(/Make sure the backend is running/i)).toBeInTheDocument();
    });
  });

  test('handles response with message field instead of response', async () => {
    const user = userEvent.setup();
    const mockResponse = {
      message: 'Response using message field',
      references: [],
    };

    fetch.mockResolvedValueOnce({
      ok: true,
      json: async () => mockResponse,
    });

    render(<App />);

    const input = screen.getByPlaceholderText(/Ask a question about your codebase/i);
    const button = screen.getByRole('button', { name: /Send/i });

    await user.type(input, 'Test question');
    await user.click(button);

    // Wait for message to appear
    await waitFor(() => {
      expect(screen.getByText('Response using message field')).toBeInTheDocument();
    });
  });

  test('clears references when sending new message', async () => {
    const user = userEvent.setup();

    // First message with references
    fetch.mockResolvedValueOnce({
      ok: true,
      json: async () => ({
        response: 'First response',
        references: [{ file: 'First.java', path: 'src/First.java' }],
      }),
    });

    render(<App />);

    const input = screen.getByPlaceholderText(/Ask a question about your codebase/i);
    const button = screen.getByRole('button', { name: /Send/i });

    await user.type(input, 'First question');
    await user.click(button);

    await waitFor(() => {
      expect(screen.getByText('First.java')).toBeInTheDocument();
    });

    // Second message without references
    fetch.mockResolvedValueOnce({
      ok: true,
      json: async () => ({
        response: 'Second response',
        references: [],
      }),
    });

    const input2 = screen.getByPlaceholderText(/Ask a question about your codebase/i);
    await user.type(input2, 'Second question');
    await user.click(button);

    // References should be cleared
    await waitFor(() => {
      expect(screen.queryByText('First.java')).not.toBeInTheDocument();
    });
  });
});
