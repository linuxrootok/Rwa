import React from 'react';
import './SearchBox.css';

function SearchBox({ value, onChange, placeholder = "Search users..." }) {
  return (
    <div className="search-box">
      <input
        type="text"
        className="search-input"
        placeholder={placeholder}
        value={value}
        onChange={(e) => onChange(e.target.value)}
      />
      <span className="search-icon">🔍</span>
    </div>
  );
}

export default SearchBox;


