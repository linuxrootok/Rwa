import React, { useState, useEffect } from 'react';
import UserList from './UserList';
import UserForm from './UserForm';
import Login from './Login';
import Register from './Register';
import SearchBox from './SearchBox';
import Pagination from './Pagination';
import SortSelector from './SortSelector';
import { userService } from '../services/api';
import { authService } from '../services/authService';
import './App.css';

function App() {
  const [users, setUsers] = useState([]);
  const [editingUser, setEditingUser] = useState(null);
  const [loading, setLoading] = useState(false);
  const [isAuthenticated, setIsAuthenticated] = useState(false);
  const [showRegister, setShowRegister] = useState(false);
  const [currentUser, setCurrentUser] = useState(null);
  
  // Search, pagination, and sort state
  const [search, setSearch] = useState('');
  const [page, setPage] = useState(0);
  const [size] = useState(10);
  const [sortBy, setSortBy] = useState('id');
  const [sortDir, setSortDir] = useState('asc');
  const [pagination, setPagination] = useState(null);

  useEffect(() => {
    const token = authService.getToken();
    const user = authService.getUser();
    if (token && user) {
      setIsAuthenticated(true);
      setCurrentUser(user);
      loadUsers();
    }
  }, []);

  const handleLoginSuccess = (authResponse) => {
    setIsAuthenticated(true);
    setCurrentUser({
      id: authResponse.userId,
      email: authResponse.email,
      name: authResponse.name,
    });
    loadUsers();
  };

  const handleRegisterSuccess = (authResponse) => {
    setIsAuthenticated(true);
    setCurrentUser({
      id: authResponse.userId,
      email: authResponse.email,
      name: authResponse.name,
    });
    setShowRegister(false);
    loadUsers();
  };

  const handleLogout = () => {
    authService.logout();
    setIsAuthenticated(false);
    setCurrentUser(null);
    setUsers([]);
  };

  const loadUsers = async (searchTerm = search, pageNum = page, sortField = sortBy, sortDirection = sortDir) => {
    try {
      setLoading(true);
      const data = await userService.searchUsers(searchTerm, pageNum, size, sortField, sortDirection);
      
      // Check if response is paginated or simple array
      if (data.content !== undefined) {
        // Paginated response
        setUsers(data.content);
        setPagination({
          page: data.page,
          size: data.size,
          totalElements: data.totalElements,
          totalPages: data.totalPages,
          first: data.first,
          last: data.last,
        });
      } else {
        // Simple array (backward compatibility)
        setUsers(Array.isArray(data) ? data : []);
        setPagination(null);
      }
    } catch (error) {
      console.error('Error loading users:', error);
      alert('Failed to load users');
    } finally {
      setLoading(false);
    }
  };

  // Debounced search
  useEffect(() => {
    const timer = setTimeout(() => {
      if (isAuthenticated) {
        setPage(0); // Reset to first page on search
        loadUsers(search, 0, sortBy, sortDir);
      }
    }, 300); // 300ms debounce

    return () => clearTimeout(timer);
  }, [search]);

  // Reload when sort changes
  useEffect(() => {
    if (isAuthenticated) {
      loadUsers(search, page, sortBy, sortDir);
    }
  }, [sortBy, sortDir, page]);

  const handleCreateUser = async (userData) => {
    try {
      await userService.createUser(userData);
      loadUsers(search, page, sortBy, sortDir);
      alert('User created successfully');
    } catch (error) {
      console.error('Error creating user:', error);
      alert('Failed to create user');
    }
  };

  const handleUpdateUser = async (id, userData) => {
    try {
      await userService.updateUser(id, userData);
      loadUsers(search, page, sortBy, sortDir);
      setEditingUser(null);
      alert('User updated successfully');
    } catch (error) {
      console.error('Error updating user:', error);
      alert('Failed to update user');
    }
  };

  const handleDeleteUser = async (id) => {
    if (window.confirm('Are you sure you want to delete this user?')) {
      try {
        await userService.deleteUser(id);
        loadUsers(search, page, sortBy, sortDir);
        alert('User deleted successfully');
      } catch (error) {
        console.error('Error deleting user:', error);
        alert('Failed to delete user');
      }
    }
  };

  const handleSearchChange = (value) => {
    setSearch(value);
  };

  const handlePageChange = (newPage) => {
    setPage(newPage);
  };

  const handleSortChange = (newSortBy, newSortDir) => {
    setSortBy(newSortBy);
    if (newSortDir) {
      setSortDir(newSortDir);
    }
  };

  const handleEditUser = (user) => {
    setEditingUser(user);
  };

  const handleCancelEdit = () => {
    setEditingUser(null);
  };

  if (!isAuthenticated) {
    return (
      <div className="app">
        <header className="app-header">
          <h1>User Management System</h1>
        </header>
        <main className="app-main">
          {showRegister ? (
            <>
              <Register onRegisterSuccess={handleRegisterSuccess} />
              <div style={{ textAlign: 'center', marginTop: '20px' }}>
                <button
                  className="btn btn-link"
                  onClick={() => setShowRegister(false)}
                  style={{ background: 'none', border: 'none', color: '#282c34', cursor: 'pointer', textDecoration: 'underline' }}
                >
                  Already have an account? Login
                </button>
              </div>
            </>
          ) : (
            <>
              <Login onLoginSuccess={handleLoginSuccess} />
              <div style={{ textAlign: 'center', marginTop: '20px' }}>
                <button
                  className="btn btn-link"
                  onClick={() => setShowRegister(true)}
                  style={{ background: 'none', border: 'none', color: '#282c34', cursor: 'pointer', textDecoration: 'underline' }}
                >
                  Don't have an account? Register
                </button>
              </div>
            </>
          )}
        </main>
      </div>
    );
  }

  return (
    <div className="app">
      <header className="app-header">
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', width: '100%' }}>
          <h1>User Management System</h1>
          <div style={{ display: 'flex', alignItems: 'center', gap: '20px' }}>
            {currentUser && <span>Welcome, {currentUser.name}</span>}
            <button onClick={handleLogout} className="btn btn-secondary" style={{ padding: '8px 16px' }}>
              Logout
            </button>
          </div>
        </div>
      </header>
      <main className="app-main">
        <div className="container">
          <UserForm
            user={editingUser}
            onSubmit={editingUser 
              ? (data) => handleUpdateUser(editingUser.id, data)
              : handleCreateUser
            }
            onCancel={editingUser ? handleCancelEdit : null}
          />
          
          <div className="search-controls">
            <SearchBox
              value={search}
              onChange={handleSearchChange}
              placeholder="Search by name, email, or phone..."
            />
            <SortSelector
              sortBy={sortBy}
              sortDir={sortDir}
              onSortChange={handleSortChange}
            />
          </div>

          {loading ? (
            <div className="loading">Loading users...</div>
          ) : (
            <>
              {pagination && (
                <div className="pagination-info">
                  Showing {users.length} of {pagination.totalElements} users
                  {search && ` (filtered)`}
                </div>
              )}
              <UserList
                users={users}
                onEdit={handleEditUser}
                onDelete={handleDeleteUser}
              />
              {pagination && (
                <Pagination
                  page={pagination.page}
                  totalPages={pagination.totalPages}
                  onPageChange={handlePageChange}
                />
              )}
            </>
          )}
        </div>
      </main>
    </div>
  );
}

export default App;

