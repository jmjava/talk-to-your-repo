import { render, screen } from '@testing-library/react';
import ReferenceList from './ReferenceList';

describe('ReferenceList', () => {
  test('renders nothing when references is empty', () => {
    const { container } = render(<ReferenceList references={[]} />);
    expect(container.firstChild).toBeNull();
  });

  test('renders nothing when references is null', () => {
    const { container } = render(<ReferenceList references={null} />);
    expect(container.firstChild).toBeNull();
  });

  test('renders references', () => {
    const references = [
      {
        file: 'App.java',
        path: 'src/main/java/com/example/App.java',
        line: 42,
        content: 'public void main()',
      },
    ];

    render(<ReferenceList references={references} />);
    expect(screen.getByText('References')).toBeInTheDocument();
    expect(screen.getByText('App.java')).toBeInTheDocument();
    expect(screen.getByText(/src\/main\/java/i)).toBeInTheDocument();
    expect(screen.getByText(/Line 42/i)).toBeInTheDocument();
  });

  test('renders reference with url', () => {
    const references = [
      {
        file: 'App.java',
        path: 'src/main/java/com/example/App.java',
        url: 'https://github.com/example/repo/blob/main/src/App.java',
      },
    ];

    render(<ReferenceList references={references} />);
    const link = screen.getByText('View source');
    expect(link).toHaveAttribute('href', references[0].url);
  });
});
