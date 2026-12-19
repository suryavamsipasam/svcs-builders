import { render, screen } from '@testing-library/react';
import App from './App';

test('renders Sri Venkateswara Constructions branding', () => {
  render(<App />);
  const brandElements = screen.getAllByText(/Sri Venkateswara/i);
  expect(brandElements.length).toBeGreaterThan(0);
});
