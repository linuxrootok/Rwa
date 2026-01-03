import { render, screen } from '@testing-library/react';
import App from '../App';

test('renders user management system header', () => {
  render(<App />);
  const headerElement = screen.getByText(/User Management System/i);
  expect(headerElement).toBeInTheDocument();
});


