import '@testing-library/jest-dom';

// Set environment variables for Jest
process.env.VITE_API_BASE_URL = process.env.VITE_API_BASE_URL || 'http://localhost:8080/api';

// Mock localStorage
const localStorageMock = {
  getItem: jest.fn(),
  setItem: jest.fn(),
  removeItem: jest.fn(),
  clear: jest.fn(),
};
global.localStorage = localStorageMock;

// Mock import.meta.env for Vite (if needed)
if (typeof global.import === 'undefined') {
  Object.defineProperty(global, 'import', {
    value: {
      meta: {
        env: {
          VITE_API_BASE_URL: 'http://localhost:8080/api',
        },
      },
    },
  });
}
