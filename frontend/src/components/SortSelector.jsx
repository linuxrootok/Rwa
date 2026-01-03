import React from 'react';
import './SortSelector.css';

function SortSelector({ sortBy, sortDir, onSortChange }) {
  const sortOptions = [
    { value: 'id', label: 'ID' },
    { value: 'name', label: 'Name' },
    { value: 'email', label: 'Email' },
    { value: 'phone', label: 'Phone' },
  ];

  return (
    <div className="sort-selector">
      <label htmlFor="sort-by">Sort by:</label>
      <select
        id="sort-by"
        className="sort-select"
        value={sortBy}
        onChange={(e) => onSortChange(e.target.value, sortDir)}
      >
        {sortOptions.map((option) => (
          <option key={option.value} value={option.value}>
            {option.label}
          </option>
        ))}
      </select>
      <button
        className="sort-direction-btn"
        onClick={() => onSortChange(sortBy, sortDir === 'asc' ? 'desc' : 'asc')}
        title={`Sort ${sortDir === 'asc' ? 'Descending' : 'Ascending'}`}
      >
        {sortDir === 'asc' ? '↑' : '↓'}
      </button>
    </div>
  );
}

export default SortSelector;


