import React from 'react';
import './UserList.css';

// XSS防护：转义HTML特殊字符
function escapeHtml(text) {
  if (!text) return '';
  const map = {
    '&': '&amp;',
    '<': '&lt;',
    '>': '&gt;',
    '"': '&quot;',
    "'": '&#039;'
  };
  return text.replace(/[&<>"']/g, (m) => map[m]);
}

function UserList({ users, onEdit, onDelete }) {
  if (users.length === 0) {
    return (
      <div className="user-list-empty">
        <p>No users found. Create your first user above!</p>
      </div>
    );
  }

  return (
    <div className="user-list">
      <h2>Users</h2>
      <table className="user-table">
        <thead>
          <tr>
            <th>ID</th>
            <th>Name</th>
            <th>Email</th>
            <th>Phone</th>
            <th>Actions</th>
          </tr>
        </thead>
        <tbody>
          {users.map((user) => (
            <tr key={user.id}>
              <td>{user.id}</td>
              <td>{escapeHtml(user.name)}</td>
              <td>{escapeHtml(user.email)}</td>
              <td>{user.phone ? escapeHtml(user.phone) : 'N/A'}</td>
              <td>
                <button
                  className="btn btn-edit"
                  onClick={() => onEdit(user)}
                >
                  Edit
                </button>
                <button
                  className="btn btn-delete"
                  onClick={() => onDelete(user.id)}
                >
                  Delete
                </button>
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}

export default UserList;

