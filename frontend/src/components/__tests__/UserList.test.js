import { render, screen, fireEvent } from '@testing-library/react';
import UserList from '../UserList';

describe('UserList Component', () => {
  const mockUsers = [
    { id: 1, name: 'John Doe', email: 'john@example.com', phone: '123-456-7890' },
    { id: 2, name: 'Jane Smith', email: 'jane@example.com', phone: '098-765-4321' },
  ];

  const mockOnEdit = jest.fn();
  const mockOnDelete = jest.fn();

  beforeEach(() => {
    jest.clearAllMocks();
  });

  test('renders user list', () => {
    render(<UserList users={mockUsers} onEdit={mockOnEdit} onDelete={mockOnDelete} />);
    
    expect(screen.getByText('Users')).toBeInTheDocument();
    expect(screen.getByText('John Doe')).toBeInTheDocument();
    expect(screen.getByText('Jane Smith')).toBeInTheDocument();
  });

  test('renders empty state', () => {
    render(<UserList users={[]} onEdit={mockOnEdit} onDelete={mockOnDelete} />);
    
    expect(screen.getByText(/no users found/i)).toBeInTheDocument();
  });

  test('calls onEdit when edit button is clicked', () => {
    render(<UserList users={mockUsers} onEdit={mockOnEdit} onDelete={mockOnDelete} />);
    
    const editButtons = screen.getAllByText('Edit');
    fireEvent.click(editButtons[0]);

    expect(mockOnEdit).toHaveBeenCalledWith(mockUsers[0]);
  });

  test('calls onDelete when delete button is clicked', () => {
    window.confirm = jest.fn(() => true);
    
    render(<UserList users={mockUsers} onEdit={mockOnEdit} onDelete={mockOnDelete} />);
    
    const deleteButtons = screen.getAllByText('Delete');
    fireEvent.click(deleteButtons[0]);

    expect(mockOnDelete).toHaveBeenCalledWith(1);
  });

  test('displays user data correctly', () => {
    render(<UserList users={mockUsers} onEdit={mockOnEdit} onDelete={mockOnDelete} />);
    
    expect(screen.getByText('1')).toBeInTheDocument();
    expect(screen.getByText('john@example.com')).toBeInTheDocument();
    expect(screen.getByText('123-456-7890')).toBeInTheDocument();
  });
});

